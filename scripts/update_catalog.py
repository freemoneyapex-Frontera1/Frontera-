#!/usr/bin/env python3
"""Refresh FRONTERA's catalog from explicitly approved JSON or CSV partner feeds.

Existing editorial/curated products are retained. Partner feeds are additive and
replace only the same supplier + SKU (or supplier + canonical URL) record.
"""
import csv
import io
import json
import os
import re
import sys
from datetime import datetime, timezone
from urllib.request import Request, urlopen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG = os.path.join(ROOT, "data", "feeds.json")
OUTPUT = os.path.join(ROOT, "data", "products.json")
NOW = datetime.now(timezone.utc).date().isoformat()

ALIASES = {
    "name": ["name", "title", "product_name", "product"],
    "brand": ["brand", "manufacturer", "vendor"],
    "price": ["price", "sale_price", "current_price", "amount"],
    "currency": ["currency", "price_currency"],
    "url": ["url", "link", "product_url", "affiliate_url", "tracking_url", "aw_deep_link"],
    "image": ["image", "image_url", "image_link", "main_image"],
    "description": ["description", "short_description", "summary"],
    "category": ["category", "product_type", "frontera_category"],
    "availability": ["availability", "stock", "stock_status"],
    "sku": ["sku", "id", "product_id", "item_id", "merchant_product_id"],
}

ALLOWED_CATEGORIES = {
    "shelter", "sleep", "apparel", "footwear", "cook", "water", "trail",
    "light", "power", "navigation", "safety", "offroad", "vehicles",
    "storage", "marine", "fishing", "food", "other",
}


def normalize_category(value):
    value = str(value or "").lower()
    mapping = {
        "shelter": ("tent", "shelter", "canopy", "tarp", "awning"),
        "sleep": ("sleep", "sleeping bag", "pad", "mattress"),
        "cook": ("cook", "stove", "kitchen", "cookware", "grill"),
        "trail": ("backpack", "pack", "hiking", "trekking"),
        "light": ("light", "lantern", "headlamp"),
        "power": ("power station", "battery", "solar generator", "inverter"),
        "water": ("water", "filter", "hydration", "purifier"),
        "food": ("food", "spice", "coffee", "seasoning", "snack"),
        "offroad": ("atv", "utv", "side-by-side", "side by side", "dirt bike",
                    "go-kart", "go kart", "powersports", "off-road", "offroad"),
        "marine": ("jet ski", "personal watercraft", "pwc", "kayak",
                   "paddleboard", "paddle board", "boat", "marine", "watersport"),
        "vehicles": ("rv", "motorhome", "camper van", "overland", "4x4",
                     "vehicle", "truck camper", "rooftop tent", "recovery gear"),
        "apparel": ("helmet", "riding gear", "motorcycle apparel", "boots",
                    "jacket", "protective gear", "outdoor clothing"),
        "fishing": ("fishing", "tackle", "fishing rod", "reel"),
    }
    for category, words in mapping.items():
        if any(word in value for word in words):
            return category
    return "other"


def first(record, keys):
    for key in keys:
        if record.get(key) not in (None, ""):
            return record[key]
    return None


def map_record(record, feed):
    field_map = feed.get("field_map", {})
    lowered = {str(k).lower(): v for k, v in record.items()}
    result = {}
    for field, aliases in ALIASES.items():
        source = field_map.get(field)
        value = lowered.get(str(source).lower()) if source else first(lowered, aliases)
        if value is not None:
            result[field] = str(value).strip() if field not in ("price",) else value

    name = str(result.get("name") or "").strip()
    url = str(result.get("url") or "").strip()
    if not name or not url or not re.match(r"^https://", url, re.I):
        return None

    raw_price = result.get("price")
    try:
        cleaned = re.sub(r"[^0-9.]", "", str(raw_price)) if raw_price not in (None, "") else ""
        result["price"] = float(cleaned) if cleaned else None
    except ValueError:
        result["price"] = None

    image = str(result.get("image") or "").strip()
    result["image"] = image if image.lower().startswith("https://") else None
    result["brand"] = str(result.get("brand") or feed.get("brand") or feed.get("name") or "Partner").strip()
    result["description"] = str(result.get("description") or name).strip()
    category = normalize_category(result.get("category") or name)
    result["category"] = category if category in ALLOWED_CATEGORIES else "other"
    result["availability"] = str(result.get("availability") or "Not provided by merchant")
    result["supplier"] = str(feed.get("brand") or feed.get("name") or result["brand"])
    result["source_feed"] = str(feed.get("name") or "approved_partner_feed")
    result["merchant_id"] = str(feed["merchant_id"]).strip()
    result["affiliate_status"] = "approved"
    result["commission_program"] = str(feed["commission_program"]).strip()
    result["tracking_verified"] = True
    result["updated_at"] = NOW
    return result


def fetch_feed(feed):
    # A product feed is not publishable merely because it has HTTPS links.
    # Require a documented, approved commission relationship before ingestion.
    if str(feed.get("affiliate_status") or "").lower() != "approved":
        raise ValueError("Feed is not marked affiliate_status=approved.")
    if feed.get("tracking_verified") is not True:
        raise ValueError("Feed tracking has not been verified.")
    if not str(feed.get("merchant_id") or "").strip():
        raise ValueError("Feed is missing merchant_id.")
    if not str(feed.get("commission_program") or "").strip():
        raise ValueError("Feed is missing commission_program.")
    url = str(feed.get("url") or "").strip()
    if not url.startswith("https://"):
        raise ValueError("Feed URL must use HTTPS.")
    request = Request(url, headers={"User-Agent": "FRONTERA-ProductCatalog/1.1"})
    with urlopen(request, timeout=45) as response:
        raw = response.read().decode("utf-8-sig")

    if str(feed.get("format", "json")).lower() == "csv":
        records = list(csv.DictReader(io.StringIO(raw)))
    else:
        data = json.loads(raw)
        key = feed.get("products_key", "products")
        records = data if isinstance(data, list) else data.get(key, [])
    if not isinstance(records, list):
        raise ValueError("Feed did not contain a product list.")

    products = []
    for record in records:
        if isinstance(record, dict):
            item = map_record(record, feed)
            if item:
                products.append(item)
    if not products:
        raise ValueError("Feed returned zero valid HTTPS-linked product records.")
    return products


def product_key(item):
    supplier = str(item.get("supplier") or item.get("brand") or "").casefold()
    sku = str(item.get("sku") or "").strip().casefold()
    if sku:
        return supplier + "|sku|" + sku
    url = str(item.get("url") or "").split("?", 1)[0].rstrip("/").casefold()
    return supplier + "|url|" + url


def main():
    with open(CONFIG, encoding="utf-8") as f:
        config = json.load(f)
    feeds = config.get("feeds", [])
    if not feeds:
        print("No approved partner feeds configured; existing catalog remains unchanged.")
        return

    with open(OUTPUT, encoding="utf-8") as f:
        current = json.load(f)
    existing = current.get("products", []) if isinstance(current, dict) else []
    merged = {}
    # Keep the existing curated catalog intact; approved feeds update matching
    # supplier records and add new products without deleting unrelated products.
    for item in existing:
        if isinstance(item, dict):
            merged[product_key(item)] = item

    errors = []
    successful_feeds = 0
    for feed in feeds:
        if feed.get("enabled", True) is False:
            continue
        try:
            items = fetch_feed(feed)
            for item in items:
                merged[product_key(item)] = item
            successful_feeds += 1
            print(f"Updated {feed.get('name', 'unnamed')}: {len(items)} valid products.")
        except Exception as exc:
            message = f"{feed.get('name', 'unnamed')}: {exc}"
            errors.append(message)
            print("Feed error: " + message, file=sys.stderr)

    if successful_feeds == 0:
        raise SystemExit("No partner feed refreshed successfully; refusing to publish a partial/empty refresh.")

    output = {
        "updated_at": NOW,
        "products": list(merged.values()),
        "feed_errors": errors,
    }
    temp = OUTPUT + ".tmp"
    with open(temp, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)
        f.write("\n")
    os.replace(temp, OUTPUT)
    print(f"Catalog now contains {len(merged)} products; {len(errors)} feed(s) reported errors.")


if __name__ == "__main__":
    main()
