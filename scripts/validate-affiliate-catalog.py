#!/usr/bin/env python3
"""Fail closed if a FRONTERA shopping listing lacks an approved tracked destination."""
import json
from pathlib import Path
from urllib.parse import urlparse, parse_qs

ROOT = Path(__file__).resolve().parents[1]
registry = json.loads((ROOT / "data/merchant-programs.json").read_text(encoding="utf-8"))
merchants = {m["id"]: m for m in registry.get("merchants", [])}

def is_valid_awin(url, merchant):
    if not isinstance(url, str) or not url.startswith("https://"):
        return False
    parsed = urlparse(url)
    params = parse_qs(parsed.query)
    tracking = merchant.get("tracking", {})
    return (
        parsed.netloc.lower() == tracking.get("domain", "").lower()
        and parsed.path == tracking.get("path")
        and params.get("awinaffid", [None])[0] == tracking.get("publisher_parameter", "").split("=", 1)[-1]
        and params.get("awinmid", [None])[0] == tracking.get("advertiser_parameter", "").split("=", 1)[-1]
    )

errors = []
curated_path = ROOT / "data/products.json"
curated = json.loads(curated_path.read_text(encoding="utf-8")).get("products", [])
for index, product in enumerate(curated, 1):
    merchant_id = product.get("merchant_id")
    merchant = merchants.get(merchant_id)
    label = product.get("name", f"curated product #{index}")
    if not merchant or merchant.get("status") != "approved" or not merchant.get("product_tracking_ready"):
        errors.append(f"{label}: merchant is not approved for product-level listings")
        continue
    if product.get("affiliate_status") != "approved" or product.get("tracking_verified") is not True:
        errors.append(f"{label}: missing approved/verified affiliate metadata")
    if merchant.get("network") == "Awin" and not is_valid_awin(product.get("url"), merchant):
        errors.append(f"{label}: Awin tracking URL does not match approved publisher and advertiser IDs")
    elif merchant.get("network") != "Awin" and not product.get("url"):
        errors.append(f"{label}: missing tracked destination")

feed_path = ROOT / "data/topoak-products.json"
feed = json.loads(feed_path.read_text(encoding="utf-8"))
topoak = merchants.get("topoak-overland", {})
if topoak.get("status") != "approved" or not topoak.get("product_tracking_ready"):
    errors.append("TopOak feed: merchant is not approved for product-level listings")
for index, record in enumerate(feed, 1):
    if not isinstance(record, list) or len(record) < 5:
        errors.append(f"TopOak feed record #{index}: invalid record shape")
        continue
    if not is_valid_awin(record[2], topoak):
        errors.append(f"TopOak feed record #{index} ({record[0]}): unverified Awin tracking URL")

if errors:
    print("AFFILIATE CATALOG VALIDATION FAILED:")
    for error in errors:
        print(f"- {error}")
    raise SystemExit(1)

print(f"Affiliate catalog validation passed: {len(curated)} curated products and {len(feed)} TopOak feed products have approved, publisher-specific tracking.")
