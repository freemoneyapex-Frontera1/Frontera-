"""Run manually from repository root. Candidates require visual review before publishing."""
import io
from PIL import Image, ImageOps
import json, pathlib, urllib.request, urllib.parse, time, re, html, hashlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'assets'/'state-photos'
OUT.mkdir(parents=True,exist_ok=True)
MANIFEST=OUT/'candidates.json'
records=json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
targets=json.loads((ROOT/'data/state-photo-targets.json').read_text())
def get(url, params=None):
    if params: url+='?'+urllib.parse.urlencode(params)
    req=urllib.request.Request(url,headers={'User-Agent':'FronteraOutdoorsPhotoLibrary/1.0 (https://fronteraoutdoors.com/)'})
    with urllib.request.urlopen(req,timeout=30) as response:
        return response.read(12000000)
def api(host,**params):
    time.sleep(1)
    return json.loads(get('https://'+host+'/w/api.php',dict(action='query',format='json',**params)))
def plain(value):
    return html.unescape(re.sub('<[^>]+>','',value or ''))
for state, groups in targets.items():
    for name in dict.fromkeys(n for group in groups.values() for n in group):
        key=state+'|'+name
        if key in records and (ROOT/records[key]['path']).exists(): continue
        try:
            pages=api('en.wikipedia.org',titles=name,redirects=1,prop='pageimages|info',inprop='url',piprop='name',pilicense='free')['query']['pages']
            page=next(iter(pages.values()))
            filename=page['pageimage']
            pages=api('commons.wikimedia.org',titles='File:'+filename,prop='imageinfo',iiprop='url|extmetadata|mime',iiurlwidth=800)['query']['pages']
            info=next(iter(pages.values()))['imageinfo'][0]
            meta=info['extmetadata']
            val=lambda k:plain(meta.get(k,{}).get('value',''))
            license=val('LicenseShortName').strip()
            if not re.fullmatch(r'CC BY(?:-SA)? [1234][.][05](?: [A-Za-z]+)?|CC0(?: 1.0)?|Public domain|PDM',license,re.I): raise ValueError('license not accepted: '+license)
            if not val('Artist') and license.lower()!='public domain': raise ValueError('missing author')
            if info.get('mime') not in ('image/jpeg','image/png','image/webp','image/tiff'): raise ValueError('unsupported image format')
            raw=get(info.get('thumburl') or info['url'])
            with Image.open(io.BytesIO(raw)) as im:
                im=ImageOps.exif_transpose(im).convert('RGB')
                im.thumbnail((800,800))
                buf=io.BytesIO(); im.save(buf,format='JPEG',quality=82,optimize=True); raw=buf.getvalue()
            digest=hashlib.sha256(raw).hexdigest()
            if any(x.get('sha256')==digest for x in records.values()): raise ValueError('duplicate image')
            path=OUT/(digest[:20]+'.jpg')
            path.write_bytes(raw)
            records[key]={'path':str(path.relative_to(ROOT)),'source':info['descriptionurl'],'article':page['fullurl'],'author':val('Artist'),'license':license,'license_url':val('LicenseUrl'),'sha256':digest,'approved':False}
            MANIFEST.write_text(json.dumps(records,indent=2,ensure_ascii=False))
            print('Candidate:',key,flush=True)
        except Exception as exc:
            print('Needs manual sourcing:',key,str(exc),flush=True)
MANIFEST.write_text(json.dumps(records,indent=2,ensure_ascii=False))
print('Candidates:',len(records),'— review location, image and attribution before publishing.')
