#!/usr/bin/env python3
"""Import the approved Awin Boats Group CSV feed as a compact lazy-load catalog."""
import csv
import gzip
import io
import json
import os
import re
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data" / "partner-feeds" / "boats-group.json.gz"
EXPECTED_PUBLISHER = "3168539"
EXPECTED_ADVERTISER = "124170"


def parse_price(value):
    cleaned = str(value or "").replace(",", "")
    match = re.search(r"[0-9]+(?:\.[0-9]+)?", cleaned)
    if not match:
        return None
    price = float(match.group(0))
    return price if price >= 0 else None


def main():
    feed_url = os.environ.get("AWIN_BOATSGROUP_FEED_URL", "").strip()
    if not feed_url.startswith("https://"):
        raise SystemExit("Set the AWIN_BOATSGROUP_FEED_URL repository secret before running this workflow.")

    request = Request(feed_url, headers={
        "User-Agent": "FRONTERA-ApprovedCatalog/1.0",
        "Accept": "application/gzip,text/csv"
    })
    with urlopen(request, timeout=120) as response:
        compressed = response.read()

    try:
        raw = gzip.decompress(compressed)
    except OSError as exc:
        raise SystemExit("The Boats Group feed was not a valid gzip CSV file.") from exc

    reader = csv.DictReader(io.TextIOWrapper(io.BytesIO(raw), encoding="utf-8-sig", newline=""))
    required_columns = {
        "aw_deep_link", "product_name", "aw_product_id", "merchant_image_url",
        "description", "merchant_category", "search_price", "merchant_name",
        "merchant_id", "currency", "last_updated"
    }
    if not reader.fieldnames or not required_columns.issubset(set(reader.fieldnames)):
        raise SystemExit("The downloaded Awin feed is missing required product columns.")

    products = []
    seen_ids = set()
    invalid_tracking = 0
    skipped = 0
    for row in reader:
        if str(row.get("merchant_id") or "").strip() != EXPECTED_ADVERTISER:
            skipped += 1
            continue
        if str(row.get("currency") or "").strip().upper() != "USD":
            skipped += 1
            continue

        name = str(row.get("product_name") or "").strip()
        product_id = str(row.get("aw_product_id") or "").strip()
        link = str(row.get("aw_deep_link") or "").strip()
        parsed = urlparse(link)
        params = parse_qs(parsed.query)
        tracked = (
            parsed.scheme == "https"
            and parsed.netloc.lower() == "www.awin1.com"
            and parsed.path == "/pclick.php"
            and params.get("a", [None])[0] == EXPECTED_PUBLISHER
            and params.get("m", [None])[0] == EXPECTED_ADVERTISER
            and bool(params.get("p", [None])[0])
        )
        if not tracked:
            invalid_tracking += 1
            continue
        if not name or not product_id or product_id in seen_ids:
            skipped += 1
            continue

        image = str(row.get("merchant_image_url") or row.get("aw_image_url") or "").strip()
        if not image.startswith("https://"):
            image = None
        description = re.sub(r"\s+", " ", str(row.get("description") or "").strip())[:320]
        updated = str(row.get("last_updated") or "").strip()[:10]
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", updated):
            updated = datetime.now(timezone.utc).date().isoformat()

        products.append({
            "id": product_id,
            "sku": product_id,
            "name": name,
            "brand": "Boats Group",
            "description": description or name,
            "category": "marine",
            "subcategory": str(row.get("merchant_category") or row.get("category_name") or "Marine listings").strip(),
            "url": link,
            "price": parse_price(row.get("search_price")),
            "image": image,
            "availability": "See retailer for current availability",
            "updated_at": updated,
            "merchant_id": "boats-group",
            "affiliate_status": "approved",
            "commission_program": "Awin 124170",
            "tracking_verified": True
        })
        seen_ids.add(product_id)

    if invalid_tracking:
        raise SystemExit(f"Refusing to publish: {invalid_tracking} feed rows did not contain FRONTERA's verified Awin publisher and advertiser IDs.")
    if len(products) < 20:
        raise SystemExit(f"Only {len(products)} valid Boats Group listings were imported; refusing to replace the current catalog.")

    payload = {
        "updated_at": datetime.now(timezone.utc).date().isoformat(),
        "products": products
    }

    # Build a small, fast homepage showcase separately from the full 98k+ catalog.
    featured = []
    seen_images = set()
    for product in products:
        image = product.get("image")
        if not image or not product.get("url"):
            continue
        image_key = image.split("?", 1)[0].lower()
        if image_key in seen_images:
            continue
        seen_images.add(image_key)
        featured.append(product)
        if len(featured) >= 8:
            break
    if len(featured) < 4:
        raise SystemExit("Not enough image-backed Boats Group listings for the homepage showcase.")
    featured_path = ROOT / "data" / "partner-feeds" / "boats-group-featured.json"
    featured_path.write_text(json.dumps({
        "updated_at": payload["updated_at"],
        "products": featured
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    fd, temp_name = tempfile.mkstemp(prefix="boats-group-", suffix=".json.gz", dir=OUTPUT.parent)
    os.close(fd)
    try:
        with open(temp_name, "wb") as raw_file:
            with gzip.GzipFile(fileobj=raw_file, mode="wb", compresslevel=9, mtime=0) as zipped:
                zipped.write(json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
        os.replace(temp_name, OUTPUT)
    finally:
        if os.path.exists(temp_name):
            os.unlink(temp_name)

    manifest_path = ROOT / "data" / "partner-feeds" / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {"version": 1, "partners": []}
    partners = manifest.setdefault("partners", [])
    entry = {
        "brand": "Boats Group",
        "feed": "./data/partner-feeds/boats-group.json.gz",
        "featured_feed": "./data/partner-feeds/boats-group-featured.json",
        "product_count": len(products),
        "lazy": True,
        "categories": ["marine"],
        "search_terms": ["boat", "boats", "motor boat", "motorboats", "yacht", "yachts", "sailboat", "sailboats", "personal watercraft", "pwc", "jet ski", "waverunner", "fishing boat", "pontoon", "center console", "bass boat", "cruiser", "watercraft"]
    }
    partners[:] = [partner for partner in partners if partner.get("brand") != "Boats Group"]
    partners.append(entry)
    manifest["version"] = max(2, int(manifest.get("version", 1)))
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    size_mb = OUTPUT.stat().st_size / (1024 * 1024)
    print(f"Imported {len(products):,} Boats Group listings; skipped {skipped:,} non-matching or duplicate rows.")
    print(f"Compressed catalog size: {size_mb:.2f} MiB. Invalid tracking rows: {invalid_tracking}.")


if __name__ == "__main__":
    main()
