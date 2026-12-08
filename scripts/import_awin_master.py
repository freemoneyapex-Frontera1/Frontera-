import csv, gzip, io, json, os, re
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urlsplit, parse_qs
from urllib.request import urlopen, Request
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data/partner-feeds"
MANIFEST = OUT / "manifest.json"
PUBLISHER = "3168539"

def download(url):
    if urlsplit(url).scheme != "https" or urlsplit(url).hostname not in {"ui.awin.com", "productdata.awin.com"}:
        raise ValueError("Unexpected feed host")
    with urlopen(Request(url, headers={"User-Agent":"FRONTERA catalog"}), timeout=90) as r:
        raw = r.read(100_000_001)
    if len(raw)>100_000_000: raise ValueError("Feed too large")
    return gzip.decompress(raw) if raw.startswith(b"\x1f\x8b") else raw

def records(raw):
    if raw.lstrip().startswith(b"<"):
        root=ET.fromstring(raw)
        for item in root.iter():
            if item.tag.split("}")[-1] in ("item","entry"):
                yield {c.tag.split("}")[-1]:c.text or "" for c in item}
    else:
        t=raw.decode("utf-8-sig")
        dialect=csv.Sniffer().sniff(t[:8192], delimiters=",\t;")
        yield from csv.DictReader(io.StringIO(t),dialect=dialect)

RULES=[
 ("shelter",r"\btent\b|awning|canopy|tarp"),
 ("sleep",r"sleeping bag|sleeping pad|camp mattress"),
 ("cook",r"camp stove|cookware|camp kitchen|grill|camping stove"),
 ("marine",r"\bboat\b|kayak|canoe|yacht|paddleboard|jet ski|watercraft"),
 ("fishing",r"fishing|tackle"),
 ("power",r"solar panel|power station|solar generator|portable power|inverter"),
 ("offroad",r"\batv\b|\butv\b|dirt bike|electric bike|e-bike|mountain bike|go.kart|off.road|winch|lift kit|recovery strap"),
 ("navigation",r"\bgps\b|compass|satellite messenger"),
 ("light",r"flashlight|headlamp|lantern|light bar"),
 ("trail",r"backpack|hiking|trekking|camping chair|camp table"),
 ("water",r"water filter|hydration|water purifier"),
 ("vehicles",r"roof rack|dash cam|carplay|truck camper|vehicle mount|crossbar"),
 ("safety",r"first aid|emergency kit|survival kit"),
 ("footwear",r"hiking boot|trail shoe"),
 ("apparel",r"outdoor jacket|rain jacket|hiking pants"),
 ("storage",r"dry bag|cooler|gear bag")
]

def normalize(row, merchant, brand):
    row={str(k).lower().removeprefix("g:"):str(v or "").strip() for k,v in row.items()}
    def get(*keys): return next((row[k] for k in keys if row.get(k)), "")
    name=get("product_name","title","name")
    image=get("merchant_image_url","image_link","aw_image_url","image_url")
    link=get("aw_deep_link","affiliate_link","tracking_link","link")
    u=urlsplit(link); q=parse_qs(u.query)
    if not name or u.scheme!="https" or u.hostname not in {"www.awin1.com","awin1.com"}: return
    if q.get("awinaffid")!=[PUBLISHER] or q.get("awinmid")!=[merchant]: return
    if urlsplit(image).scheme!="https": return
    category=next((c for c,pattern in RULES if re.search(pattern,name+" "+get("merchant_category","product_type","category_name"),re.I)),None)
    if not category: return
    raw=get("search_price","sale_price","price","store_price")
    currency=get("currency")
    if currency and currency.upper()!="USD": return
    if re.search(r"\b(?:EUR|GBP|CAD|AUD)\b",raw,re.I): return
    try:
        price=float(re.sub(r"[^0-9.]","",raw.replace(",","")))
        if not 0<price<1e12: price=None
    except ValueError: price=None
    return dict(name=name,brand=brand,category=category,url=link,image=image,price=price,
        description=get("description")[:700] or name,availability=get("availability","stock_status") or "See retailer",
        sku=get("merchant_product_id","id","aw_product_id"),merchant_id=merchant,
        affiliate_status="approved",tracking_verified=True,commission_program="Awin "+merchant,
        updated_at=datetime.now(timezone.utc).date().isoformat())

def main():
    master=os.environ["AWIN_MASTER_FEED_URL"]
    rows=list(csv.DictReader(io.StringIO(download(master).decode("utf-8-sig"))))
    manifest=json.loads(MANIFEST.read_text())
    partners=manifest["partners"]
    successes=0
    for row in rows:
        if row["Membership Status"].lower()!="active" or row["Primary Region"]!="US" or row["Language"].lower()!="english": continue
        merchant=row["Advertiser ID"]; brand=row["Advertiser Name"]; fid=row["Feed ID"]
        # Existing specialized boat and TopOak pipelines remain authoritative.
        if merchant in {"124170","108374"} or brand.lower().startswith(("boats group","topoak")): continue
        if not re.fullmatch(r"\d+",merchant) or not re.fullmatch(r"F?\d+",fid): continue
        try:
            items={}
            for rec in records(download(row["URL"])):
                p=normalize(rec,merchant,brand)
                if p: items[p["sku"] or p["url"]]=p
            if not items: raise ValueError("No verified relevant products")
            filename="awin-"+merchant+"-"+fid.lower()+".json"
            path=OUT/filename
            payload={"products":list(items.values())}
            encoded=json.dumps(payload,ensure_ascii=False,separators=(",",":"))
            if len(encoded.encode())>20_000_000: raise ValueError("Snapshot exceeds browser budget")
            tmp=path.with_suffix(".tmp"); tmp.write_text(encoded,encoding="utf-8"); tmp.replace(path)
            feed="./data/partner-feeds/"+filename
            entry=dict(brand=brand,feed=feed,product_count=len(items),lazy=False,categories=sorted({p["category"] for p in items.values()}),search_terms=[brand.lower()])
            partners=[p for p in partners if p.get("feed")!=feed]+[entry]
            successes+=1
            print("Imported feed",fid,len(items))
        except Exception:
            print("Skipped feed",fid,"; retained previous snapshot")
    if not successes: raise SystemExit("No new feeds imported; existing inventory untouched")
    manifest["partners"]=partners
    tmp=MANIFEST.with_suffix(".tmp"); tmp.write_text(json.dumps(manifest,indent=2)+"\n"); tmp.replace(MANIFEST)

if __name__=="__main__": main()
