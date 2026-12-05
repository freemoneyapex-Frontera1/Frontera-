#!/usr/bin/env python3
"""Fail closed if a FRONTERA shopping listing lacks an approved tracked destination."""
import gzip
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
    if parsed.netloc.lower() != tracking.get("domain", "").lower() or parsed.path != tracking.get("path"):
        return False
    if parsed.path == "/pclick.php":
        return (
            params.get("a", [None])[0] == tracking.get("publisher_parameter", "").split("=", 1)[-1]
            and params.get("m", [None])[0] == tracking.get("advertiser_parameter", "").split("=", 1)[-1]
            and bool(params.get("p", [None])[0])
        )
    return (
        params.get("awinaffid", [None])[0] == tracking.get("publisher_parameter", "").split("=", 1)[-1]
        and params.get("awinmid", [None])[0] == tracking.get("advertiser_parameter", "").split("=", 1)[-1]
    )


def is_valid_direct(url, merchant):
    if not isinstance(url, str) or not url.startswith("https://"):
        return False
    parsed = urlparse(url)
    params = parse_qs(parsed.query)
    tracking = merchant.get("tracking", {})
    domain = tracking.get("domain", "").lower()
    path_prefix = tracking.get("path_prefix", "/")
    parameter = tracking.get("publisher_parameter", "")
    key, _, expected = parameter.partition("=")
    return (
        parsed.netloc.lower() == domain
        and parsed.path.startswith(path_prefix)
        and params.get(key, [None])[0] == expected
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
    elif merchant.get("network") != "Awin" and not is_valid_direct(product.get("url"), merchant):
        errors.append(f"{label}: direct affiliate URL does not match the merchant's approved tracking format")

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



utvforge_path = ROOT / "data/partner-feeds/utvforge.json"
if utvforge_path.exists():
    utvforge_merchant = merchants.get("utvforge", {})
    if utvforge_merchant.get("status") != "approved" or not utvforge_merchant.get("product_tracking_ready"):
        errors.append("UTVForge feed: merchant is not approved for product-level listings")
    try:
        utvforge_payload = json.loads(utvforge_path.read_text(encoding="utf-8"))
        utvforge_products = utvforge_payload.get("products", [])
        if not isinstance(utvforge_products, list) or not utvforge_products:
            errors.append("UTVForge feed: catalog is empty or malformed")
        else:
            for index, product in enumerate(utvforge_products, 1):
                label = product.get("name", f"UTVForge product #{index}")
                if (product.get("merchant_id") != "utvforge"
                        or product.get("affiliate_status") != "approved"
                        or product.get("tracking_verified") is not True
                        or product.get("commission_program") != "UTVForge direct affiliate"):
                    errors.append(f"{label}: invalid UTVForge affiliate metadata")
                    continue
                if not is_valid_direct(product.get("url"), utvforge_merchant):
                    errors.append(f"{label}: UTVForge referral URL does not contain the approved ref=112 parameter")
    except Exception as exc:
        errors.append(f"UTVForge feed could not be validated: {exc}")


boats_path = ROOT / "data/partner-feeds/boats-group.json.gz"
if boats_path.exists():
    boats_merchant = merchants.get("boats-group", {})
    if boats_merchant.get("status") != "approved" or not boats_merchant.get("product_tracking_ready"):
        errors.append("Boats Group feed: merchant is not approved for product-level listings")
    try:
        with gzip.open(boats_path, "rt", encoding="utf-8") as handle:
            boats_payload = json.load(handle)
        boats_products = boats_payload.get("products", [])
        if not isinstance(boats_products, list) or not boats_products:
            errors.append("Boats Group feed: compressed catalog is empty or malformed")
        else:
            for index, product in enumerate(boats_products, 1):
                label = product.get("name", f"Boats Group product #{index}")
                if (product.get("merchant_id") != "boats-group"
                        or product.get("affiliate_status") != "approved"
                        or product.get("tracking_verified") is not True
                        or product.get("commission_program") != "Awin 124170"
                        or product.get("category") != "marine"):
                    errors.append(f"{label}: invalid Boats Group affiliate metadata")
                    continue
                if not is_valid_awin(product.get("url"), boats_merchant):
                    errors.append(f"{label}: Awin pclick URL does not match FRONTERA publisher and advertiser IDs")
    except Exception as exc:
        errors.append(f"Boats Group compressed feed could not be validated: {exc}")


if errors:
    print("AFFILIATE CATALOG VALIDATION FAILED:")
    for error in errors:
        print(f"- {error}")
    raise SystemExit(1)

print(f"Affiliate catalog validation passed: {len(curated)} curated products and {len(feed)} TopOak feed products have approved, publisher-specific tracking.")
