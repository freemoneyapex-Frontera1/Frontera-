# FRONTERA partner product feeds

This folder contains normalized product feeds from approved merchant partners.

## Register a partner

1. Obtain permission and an approved affiliate tracking method from the merchant/network.
2. Create a JSON file named with a lowercase slug, for example `kemimoto.json`.
3. Use the normalized structure below.
4. Add an entry to `manifest.json` with the exact public brand name and the relative feed path. For a large catalog, also set `lazy: true`, list its `categories`, and provide matching `search_terms`.
5. Test the feed and product links before publishing. Large catalogs should be stored as gzip-compressed JSON (`.json.gz`) and registered as lazy feeds so they load only when a matching category or search is selected.

Feed file example:

```json
{
  "updated_at": "YYYY-MM-DD",
  "products": [
    {
      "name": "Product name",
      "brand": "Merchant brand",
      "description": "Accurate merchant-supplied product description",
      "category": "marine",
      "url": "https://approved-affiliate-tracking-link",
      "price": 123.45,
      "image": "https://merchant-image-url",
      "availability": "In stock",
      "updated_at": "YYYY-MM-DD",
      "merchant_id": "approved-merchant-id",
      "affiliate_status": "approved",
      "commission_program": "network merchant/program ID",
      "tracking_verified": true
    }
  ]
}
```

Manifest example for a large catalog:

```json
{
  "partners": [
    {
      "brand": "Merchant brand",
      "feed": "./data/partner-feeds/merchant-name.json.gz",
      "lazy": true,
      "categories": ["marine"],
      "search_terms": ["boat", "yacht", "sailboat", "watercraft"]
    }
  ]
}
```


Allowed categories: `shelter`, `sleep`, `apparel`, `footwear`, `cook`, `water`, `trail`, `light`, `power`, `navigation`, `safety`, `offroad`, `vehicles`, `storage`, `marine`, `fishing`, `food`, `other`.

The storefront publishes a product only when it has a product name, HTTPS affiliate tracking URL, approved affiliate status, verified tracking, merchant ID, and commission-program identifier. Records missing any of these fields are rejected. The automated catalog refresh enforces the same requirements before publishing. A failed or unavailable partner feed is isolated: it must not prevent TopOak or other partner feeds from loading.

The Boats Group importer is `scripts/import_awin_boats_group.py`; it reads the private `AWIN_BOATSGROUP_FEED_URL` GitHub Actions secret, validates Awin publisher/advertiser tracking, writes a compressed catalog, and registers it in the manifest only after a successful import. Do not commit the private feed URL or API key to the public repository.

Do not add a merchant until its affiliate relationship and tracking links are approved. Do not invent prices, availability, product specifications, or images. Refresh prices and availability according to the merchant/network feed terms.
