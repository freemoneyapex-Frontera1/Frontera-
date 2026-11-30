# FRONTERA partner inventory feeds

This repository imports partner inventory only when FRONTERA has permission to use the supplied feed and display the included listing data.

## How the automatic refresh works

- GitHub Actions runs `.github/workflows/update-product-catalog.yml` every six hours and can also be started manually from the Actions tab.
- `scripts/update_catalog.py` reads `data/feeds.json`.
- Each enabled HTTPS JSON or CSV feed is downloaded and normalized.
- Existing curated catalog entries are retained. Matching partner records are updated; new records are added.
- A failed feed is reported. If no configured feed refreshes successfully, the importer refuses to publish a partial refresh.
- The workflow validates the resulting JSON and commits changes to `data/products.json`.

TopOak's Awin feed remains managed separately by `.github/workflows/awin-topoak-feed.yml` and is published to `data/topoak-products.json`.

## Add a partner only after approval

1. Obtain written approval and the partner's authorized feed URL or API access.
2. Confirm permitted fields, images, price/availability display, attribution links, refresh limits, and any expiry rules.
3. Add a feed entry to `data/feeds.json`. Keep credentials out of this file and out of public source code. Use GitHub Actions Secrets for private credentials and adapt the workflow to pass them as environment variables.
4. Set `format` to `csv` or `json`. JSON feeds default to a top-level `products` array; set `products_key` if the partner uses another key.
5. Use `field_map` when the partner's column names differ from the supported aliases in the importer.
6. Run the workflow manually and inspect the Actions summary and live catalog before announcing the new inventory.

Example configuration (replace the placeholder with a real, authorized feed URL; this example is not an active feed):

```json
{
  "feeds": [
    {
      "name": "Approved Partner Name",
      "brand": "Partner Brand",
      "enabled": true,
      "url": "https://partner.example/authorized-feed.csv",
      "format": "csv",
      "field_map": {
        "name": "product_title",
        "brand": "manufacturer",
        "price": "current_price",
        "url": "affiliate_url",
        "image": "image_url",
        "description": "description",
        "category": "category",
        "availability": "availability",
        "sku": "sku"
      }
    }
  ]
}
```

## Important safeguards

- Do not scrape ordinary product pages or copy inventory from marketplaces without permission.
- Do not add a partner until the publisher relationship and display rights are confirmed.
- Keep API keys, tokens, and private feed URLs in GitHub Actions Secrets when required.
- Do not imply real-time availability unless the partner feed actually supplies it and its refresh frequency supports that claim.
- Partner listings must retain their merchant identity and tracked outbound link.
