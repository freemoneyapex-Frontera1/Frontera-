"""Discover active US English Awin feeds without exposing credentials or publishing inventory."""
import csv
import gzip
import io
import os
from urllib.parse import urlsplit
from urllib.request import urlopen

def main():
    url = os.environ.get("AWIN_MASTER_FEED_URL", "")
    if urlsplit(url).scheme != "https" or urlsplit(url).hostname != "ui.awin.com":
        raise SystemExit("Missing or invalid master feed secret")
    try:
        with urlopen(url, timeout=60) as response:
            raw = response.read(20_000_001)
        if len(raw) > 20_000_000:
            raise ValueError("Feed list too large")
        if raw.startswith(b"\x1f\x8b"):
            raw = gzip.decompress(raw)
        reader = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
        required = {"Advertiser ID", "Membership Status", "Primary Region", "Language", "Datafeed Format", "Feed ID", "URL"}
        if not required.issubset(reader.fieldnames or []):
            raise ValueError("Unexpected feed list format")
        active = [r for r in reader if r["Membership Status"].strip().lower() == "active" and r["Primary Region"].strip().upper() == "US" and r["Language"].strip().lower() == "english"]
        if not active:
            raise ValueError("No eligible feeds")
        print("Active US English feeds:", len(active))
        for fmt in sorted({r["Datafeed Format"] for r in active}):
            print(fmt, sum(r["Datafeed Format"] == fmt for r in active))
    except Exception:
        raise SystemExit("Awin discovery failed; inventory untouched") from None

if __name__ == "__main__":
    main()
