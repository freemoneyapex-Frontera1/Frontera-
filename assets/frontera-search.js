(()=>{
'use strict';
if(document.getElementById('frontera-search-launch')) return;
const scriptPath=new URL(document.currentScript.src).pathname.split('/');
scriptPath.pop();scriptPath.pop();
const basePath=scriptPath.join('/')+'/';
const routes=[
{title:'Explore destinations across the USA',desc:'Find states, regions, parks, trails and places to explore.',url:'/explore/',keys:'explore destination destinations state states national park parks trail trails hiking nature wildlife bird birds outdoors camping road trip travel family lakes lake rivers river ocean oceans sea beach beaches coast coastal desert deserts dunes forest forests woods mountains mountain peaks waterfall waterfalls hot springs campground campgrounds cabins lodging fishing boating swimming paddling kayaking rafting skiing snow offroad atv utv biking cycling climbing hunting'},
{title:'Passes & Entry — official park access links',desc:'Find federal recreation passes and state-by-state official park pass, fee, permit and reservation resources.',url:'/passes/',keys:'passes pass entrance entry admission fees fee permit permits reservation reservations timed entry annual discover pass america beautiful national parks state parks camping day use vehicle off highway ohv fishing license hunting license access'},
{title:'Arizona outdoor guide',desc:'Explore Arizona destinations, desert country, lakes and outdoor inspiration.',url:'/destinations/arizona.html',keys:'arizona phoenix tucson sedona flagstaff desert saguaro sonoran lake family near phoenix'},
{title:'Arizona ATV & UTV rentals',desc:'Find Arizona off-road rental options and guided rides. FRONTERA will show providers only when referral tracking is verified.',url:'/experiences/?state=Arizona&activity=ATV%20and%20UTV%20rentals',keys:'az arizona rental rentals atv utv off-road offroad powersports guided ride'},
{title:'Utah outdoor guide',desc:'Explore Utah destinations, red-rock country, parks and outdoor inspiration.',url:'/destinations/utah.html',keys:'utah moab zion arches canyon salt lake'},
{title:'Boats & Watercraft',desc:'Browse real boat and watercraft listings, then explore charters, rentals and water adventures.',url:'/categories/fishing-marine.html#gear',keys:'boat boats boating marine yacht yachts sailboat sailboats pontoon center console bass boat bowrider cruiser fishing boat jet ski jetski waverunner personal watercraft pwc watercraft'},
{title:'Off-Road & Powersports',desc:'Discover ATVs, UTVs, off-road vehicles, upgrades, fitment and places to ride.',url:'/categories/off-road.html',keys:'offroad off-road atv utv side by side sxs rzr ranger can am polaris dirt bike motocross electric dirt bike go kart go-kart powersports vehicles vehicle riding rentals'},
{title:'Outdoor experiences',desc:'Find guides, rentals, tours and adventures by state and activity.',url:'/experiences/',keys:'experience experiences guide guides rental rentals tours excursions charter charters fishing hunting rafting atv utv offroad off-road horseback climbing paragliding zipline lodging stay hotel cabin campground rv family boating sailing cruise cruises kayak canoe paddleboard watersports diving snorkeling scuba swimming hiking backpacking cycling mountain biking skiing snowboarding snowmobile birdwatching wildlife camping glamping desert dunes lake river ocean beach'},
{title:'Camp cooking & food',desc:'Find outdoor cooking inspiration, camp-kitchen ideas and field food.',url:'/#camp-kitchen',keys:'food cooking cook recipe recipes spices seasoning camp kitchen stove grill grilling coffee meals provisions barbecue bbq'},
{title:'Field Notes & nature guides',desc:'Read outdoor stories, wildlife knowledge and practical field guidance.',url:'/field-notes/desert-country.html',keys:'field notes stories article articles desert wildlife birds birdwatching birding animals nature guide safety heat water flash flood'},
{title:'Trail Rescue',desc:'Find independent off-road recovery resources and important limitations.',url:'/services/trail-rescue.html',keys:'rescue recovery stuck mud sand snow offroad off-road 4x4 winch emergency vehicle'},
{title:'Gear finder',desc:'Search outdoor products and compare available listings.',url:'/#product-finder',keys:'gear product products equipment tent tents sleeping bag backpack boots apparel clothing power battery solar water filter light lantern knife camping'}
];
routes.push(
{title:'Colorado sandboarding adventures',desc:'Ride sandboards and sand sleds at Great Sand Dunes, and find nearby rental information from the National Park Service.',url:'/destinations/colorado.html#sandboarding-adventures',keys:'colorado sandboarding sand board sandboards sand sled sledding dune dunes great sand dunes national park mosca alamosa blanca hooper oasis store spin drift'},
{title:'Arkansas zipline adventures',desc:'Discover guided canopy tours in the Ozarks, near the Buffalo River and in Hot Springs.',url:'/destinations/arkansas.html#zipline-adventures',keys:'arkansas zipline ziplining zip lines canopy aerial adventureworks ozark mountain ziplines buffalo outdoor center ponca eureka springs hot springs'},
{title:'Arizona state parks & camping',desc:'Find Arizona parks, campgrounds, cabins and reservation resources.',url:'/destinations/arizona.html#arizona-parks',keys:'arizona state parks campground campgrounds camping cabins reserve campsite park hiking swimming'},
{title:'Arizona fishing & lake map',desc:'Explore fishing waters, community lakes, stocking information and fishing rules.',url:'/destinations/arizona.html#arizona-fishing',keys:'arizona fishing fish lake lakes community fishing trout bass catfish stocking fish boat map angler'},
{title:'Arizona wildlife & birdwatching',desc:'Discover wildlife areas, birding destinations and responsible wildlife-viewing resources.',url:'/destinations/arizona.html#arizona-wildlife',keys:'arizona wildlife birds birding birdwatching cranes waterfowl wildlife area nature viewing'},
{title:'Arizona ATV, UTV & off-road guide',desc:'Find official OHV rules, route maps, safety information and responsible riding resources.',url:'/destinations/arizona.html#arizona-ohv',keys:'arizona atv utv ohv offroad off-road 4x4 side by side trail riding dirt bike off highway'},
{title:'Arizona hiking & backpacking trails',desc:'Explore Arizona Trail passages, maps, navigation and trail planning resources.',url:'/destinations/arizona.html#arizona-trails',keys:'arizona hiking backpacking trail trails mountain bike cycling equestrian Arizona Trail'},
{title:'Arizona boating & water adventures',desc:'Find Arizona boating, paddling, rafting, lake and water-safety resources.',url:'/destinations/arizona.html#arizona-water',keys:'arizona boating boat kayak canoe paddle paddleboard rafting river lake water jet ski watersports'}
);
const synonyms={
// Camping, shelter and camp kitchen
camping:'camp campsite campsites campground campgrounds tent tents shelter shelters backpacking',camp:'camping campsite campground tents outdoor stay',
tent:'tents shelter shelters camping campsite bivy bivouac',tents:'tent shelter shelters camping campsite',
sleepingbag:'sleeping bag sleeping bags sleep system sleeping pad camp bedding',sleep:'sleeping bag sleeping pad hammock camp bed',hammock:'hammocks camping sleep shelter',
cookware:'camp cookware pots pans cooking set camp kitchen stove',pot:'pots cookware camp cooking',pan:'pans cookware camp cooking',stove:'stoves camp stove burner cooking',grill:'grills barbecue bbq camp cooking',cooler:'coolers ice chest food storage',coffee:'camp coffee percolator kettle camp kitchen',
// Hiking, trail and cycling
hiking:'hike hikes trails trekking backpacking boots poles',hike:'hiking trails trekking',backpacking:'backpack packs hiking trekking campsite',trail:'trails hiking mountain biking off road route',trails:'trail hiking trekking mountain bike',bike:'bikes bicycle bicycles cycling mountain bike ebike e-bike',bicycle:'bike bicycles cycling mountain biking',ebike:'e-bike electric bike electric bicycle','e-bike':'ebike electric bike electric bicycle',
bird:'birds birdwatching birding binoculars wildlife',birds:'bird birdwatching birding wildlife',birdwatching:'birds bird birding wildlife',
// Off-road, motorsports and vehicles
atv:'atvs quad quads four wheeler four wheelers utv side by side sxs powersports',quad:'atv atvs four wheeler offroad',utv:'utvs side by side side-by-side sxs rzr ranger can-am polaris offroad',rzr:'utv side by side sxs polaris offroad',sxs:'utv side by side atv powersports',sidebyside:'utv side by side sxs atv',dirtbike:'dirt bike dirt bikes motocross enduro dual sport electric dirt bike',motorcycle:'motorcycles dirt bike dual sport adventure bike',offroad:'off-road ohv 4x4 atv utv trails recovery',offroadtires:'off-road tires atv tires utv tires truck tires',
powersports:'atv utv off-road dirt bike side-by-side vehicles',
// Boats, paddling and water sports
boat:'boats boating marine watercraft yacht yachts pontoon fishing boat sailboat kayak canoe',boats:'boat boating marine watercraft yacht pontoon fishing boat',boating:'boat boats marine watercraft launch ramp marina',yacht:'yachts boats cruisers sailboats',pontoon:'pontoon boat pontoon boats deck boat',jetski:'jet ski jetski personal watercraft pwc waverunner',pwc:'personal watercraft jet ski jetski waverunner',kayak:'kayaks kayaking paddle canoe paddling',canoe:'canoes canoeing kayak paddling',paddleboard:'paddle boards sup stand up paddleboard paddleboarding',sup:'stand up paddleboard paddleboard',raft:'rafting rafts whitewater river packraft',fishing:'fish angler anglers tackle rod reel bait lures fishing boat charter',fish:'fishing anglers tackle rods reels bait lures',// Snow, hunting and other outdoor pursuits
snowboarding:'snowboard snowboards winter snow sports',skiing:'ski skis alpine cross country snow sports',snowmobile:'snowmobiles sleds winter powersports',hunting:'hunt hunting gear blinds optics game wildlife license',climbing:'rock climbing bouldering harness rope carabiner',diving:'scuba snorkeling snorkel dive mask fins',
 // Destinations and outdoor places
lake:'lakes freshwater fishing boating swimming paddling',river:'rivers rafting kayaking paddling fishing water',ocean:'oceans sea coast beach boating sailing',beach:'beaches coast ocean swimming paddling',desert:'deserts dunes arid offroad hiking camping',dune:'dunes desert sandboarding offroad',forest:'forests woods hiking camping wildlife',mountain:'mountains peaks alpine hiking climbing skiing snow',waterfall:'waterfalls hiking swimming nature',campground:'campgrounds campsites camping rv tent cabin',park:'parks national park state park trails camping',
 // General
food:'cooking cook recipes spices camp kitchen meals',cook:'cooking food kitchen grill stove cookware',phoenix:'arizona',family:'kids beginner accessible easy'
};
const style=document.createElement('style');
style.textContent=`
#frontera-search-launch{position:fixed;right:18px;top:46%;z-index:1000;border:0;border-radius:3px;background:#18251d;color:#fff;padding:15px 17px;box-shadow:0 8px 28px #18251d33;font:800 10px/1.2 'DM Sans',sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;writing-mode:vertical-rl;transform:rotate(180deg)}
#frontera-search-launch:hover{background:#b85e3c}
#frontera-search-layer{position:fixed;inset:0;z-index:1100;background:#101a14b8;display:none;align-items:flex-start;justify-content:center;padding:9vh 18px 24px}
#frontera-search-layer.open{display:flex}
#frontera-search-panel{width:min(760px,100%);max-height:82vh;overflow:auto;background:#faf7ef;color:#18251d;box-shadow:0 22px 70px #0005;padding:clamp(20px,4vw,34px);border-top:5px solid #b85e3c}
#frontera-search-panel h2{font:600 clamp(28px,5vw,42px)/1.05 Oswald,sans-serif;text-transform:uppercase;margin:0 0 7px}
#frontera-search-panel p{color:#6b7066;font-size:13px;margin:0 0 18px}
#frontera-search-form{display:flex;gap:8px;align-items:stretch}#frontera-search-input{flex:1;min-width:0;padding:16px;border:1px solid #cfc8b8;background:#fff;color:#18251d;font:16px 'DM Sans',sans-serif}#frontera-search-submit{border:0;background:#18251d;color:#fff;padding:0 22px;font:800 11px 'DM Sans',sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}#frontera-search-submit:hover,#frontera-search-submit:focus{background:#b85e3c;outline:2px solid #d5ad69;outline-offset:2px}@media(max-width:430px){#frontera-search-form{flex-direction:column}#frontera-search-submit{padding:13px}}
#frontera-search-results{display:grid;gap:8px;margin-top:16px}
.fr-search-filters{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0 4px}
.fr-search-filter{border:1px solid #cfc8b8;background:#fff;color:#18251d;border-radius:24px;padding:8px 12px;font:700 10px 'DM Sans',sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
.fr-search-filter[aria-pressed="true"]{background:#18251d;color:#fff;border-color:#18251d}
.fr-search-filter:focus{outline:2px solid #b85e3c;outline-offset:2px}
.fr-search-filter-count{opacity:.7;margin-left:4px}

.fr-search-label{font:700 10px 'DM Sans',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#77796d;margin:12px 0 2px}
.fr-search-result{display:block;background:#fff;border:1px solid #ded8ca;padding:14px 16px;text-decoration:none;color:#18251d}
.fr-search-result:hover,.fr-search-result:focus{border-color:#b85e3c;outline:2px solid #d5ad69}
.fr-search-result strong{display:block;font:600 19px Oswald;text-transform:uppercase}
.fr-search-result span{display:block;color:#6b7066;font-size:12px;margin-top:3px}
.fr-search-product{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center}
.fr-search-product img{width:64px;height:64px;object-fit:contain;background:#f5f1e8}
.fr-search-price{font-weight:800;white-space:nowrap;font-size:14px}
.fr-search-affiliate-note{grid-column:2/-1;font-size:10px!important;color:#77796d}
#frontera-search-close{float:right;border:1px solid #ded8ca;background:transparent;padding:8px 12px;cursor:pointer;color:#18251d}
#frontera-search-hint{font-size:11px;color:#77796d;margin-top:14px}
.fr-search-chips{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}
.fr-search-chip{border:1px solid #ded8ca;background:#fff;color:#18251d;border-radius:30px;padding:7px 11px;font:600 11px 'DM Sans',sans-serif;cursor:pointer}
@media(max-width:700px){#frontera-search-launch{top:auto;right:14px;bottom:16px;writing-mode:horizontal-tb;transform:none;border-radius:40px;padding:14px 18px}#frontera-search-layer{padding:5vh 12px 16px}#frontera-search-panel{max-height:88vh}.fr-search-product{grid-template-columns:52px 1fr}.fr-search-product img{width:52px;height:52px}.fr-search-price{grid-column:2}}
@media(prefers-reduced-motion:reduce){#frontera-search-launch{transition:none}}
`;
document.head.appendChild(style);
const button=document.createElement('button');button.id='frontera-search-launch';button.type='button';button.textContent='⌕  Search FRONTERA';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','frontera-search-layer');
const layer=document.createElement('div');layer.id='frontera-search-layer';
layer.innerHTML='<section id="frontera-search-panel" role="dialog" aria-modal="true" aria-labelledby="frontera-search-title"><button id="frontera-search-close" type="button" aria-label="Close search">Close ✕</button><h2 id="frontera-search-title">What are you looking for?</h2><p>Search naturally. We’ll help you find your way around the outdoors.</p><form id="frontera-search-form" role="search"><input id="frontera-search-input" type="search" autocomplete="off" placeholder="Try fishing near Phoenix, camp food, birds, ATV rentals…" aria-label="Search all of FRONTERA"><button id="frontera-search-submit" type="submit">Search ↗</button></form><div class="fr-search-chips"><button class="fr-search-chip" type="button">Fishing</button><button class="fr-search-chip" type="button">Arizona</button><button class="fr-search-chip" type="button">Camp cooking</button><button class="fr-search-chip" type="button">Birdwatching</button></div><div id="frontera-search-results" aria-live="polite"></div><div id="frontera-search-hint">Search for a place, activity, product, service or idea.</div></section>';
document.body.append(button,layer);
const input=layer.querySelector('input'),results=layer.querySelector('#frontera-search-results'),close=layer.querySelector('#frontera-search-close');
let products=[],catalogReady=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const routeHref=url=>basePath+(url.charAt(0)==='/'?url.slice(1):url);
// Keep the primary navigation identical across every page that loads the FRONTERA discovery script.
const siteNav=document.getElementById('site-navigation');
if(siteNav){
 const primaryLinks=[
  ['Discover','/#product-finder'],
  ['Explore USA','/explore/'],
  ['Experiences','/experiences/'],
  ['Plan a trip','/#expedition'],
  ['Connect','/#connect']
 ];
 siteNav.innerHTML=primaryLinks.map(([label,url])=>'<a href="'+esc(routeHref(url))+'">'+label+'</a>').join('');
 const navCta=document.querySelector('.site-header .nav-cta, header .nav-cta');
 if(navCta){navCta.href=routeHref('/#product-finder');navCta.textContent='Start discovering ↗';}
}
function tokenize(q){return q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(t=>t.length>1)}
function expandedTerms(q){const terms=tokenize(q);return [...new Set(terms.concat(terms.flatMap(t=>synonyms[t]?tokenize(synonyms[t]):[])))];}
function routeScore(route,terms){const title=String(route.title||'').toLowerCase(),hay=(title+' '+route.desc+' '+route.keys).toLowerCase();return terms.reduce((n,t)=>n+(hay.includes(t)?(title.includes(t)?5:route.keys.toLowerCase().split(/[^a-z0-9]+/).includes(t)?3:1):0),0)}
function productScore(p,terms,originalTerms=[]){const name=String(p.name||'').toLowerCase(),hay=[p.name,p.brand,p.description,p.category,p.subcategory,...(p.tags||[]),...(p.activities||[]),...(p.activity_fit||[]),...(p.environment_fit||[])].join(' ').toLowerCase();const exact=originalTerms.reduce((n,t)=>n+(name.includes(t)?12:hay.split(/[^a-z0-9]+/).includes(t)?7:hay.includes(t)?3:0),0);const expanded=terms.filter(t=>!originalTerms.includes(t)).reduce((n,t)=>n+(name.includes(t)?3:hay.split(/[^a-z0-9]+/).includes(t)?2:0),0);return exact+expanded}
function loadProducts(){
 const root=basePath;
 const a=fetch(root+'data/products.json').then(r=>r.ok?r.json():null).catch(()=>null);
 const b=fetch(root+'data/topoak-products.json').then(r=>r.ok?r.json():null).catch(()=>null);
 const c=fetch(root+'data/partner-feeds/boats-group-featured.json').then(r=>r.ok?r.json():null).catch(()=>null);
 Promise.all([a,b,c]).then(([base,feed,boats])=>{
  const curated=Array.isArray(base)?base:(base&&Array.isArray(base.products)?base.products:[]);
   // Feed rows are eligible only when the exact TopOak Awin merchant and publisher IDs are present.
   const extras=Array.isArray(feed)?feed.map(row=>{
    const trackingUrl=String(row[2]||'');
    const approvedTopOakTracking=/^https:\/\/www\.awin1\.com\/cread\.php\?/i.test(trackingUrl)
      && /(?:\?|&)awinmid=108374(?:&|$)/.test(trackingUrl)
      && /(?:\?|&)awinaffid=3168539(?:&|$)/.test(trackingUrl);
    return {name:row[0],category:row[1],url:trackingUrl,price:row[3],image:row[4],availability:row[5],brand:'TopOak Overland',merchant_id:'topoak-overland',affiliate_status:approvedTopOakTracking?'approved':'unverified',commission_program:approvedTopOakTracking?'Awin 108374':null,tracking_verified:approvedTopOakTracking};
   }):[];
  const boatProducts=boats&&Array.isArray(boats.products)?boats.products:[];
  const seen=new Set();
   const isCommissionReady=p=>p&&p.affiliate_status==='approved'&&p.tracking_verified===true&&Boolean(p.merchant_id)&&Boolean(p.commission_program)&&/^https:\/\//i.test(String(p.url||''));
   products=curated.concat(extras,boatProducts).filter(p=>{
    if(!isCommissionReady(p))return false;
    const key=String(p.url||p.name||'').toLowerCase();
    if(!key||seen.has(key))return false;
    seen.add(key);return true;
   });
  catalogReady=true;
  if(layer.classList.contains('open')&&input.value.trim())render(input.value);
 }).catch(()=>{catalogReady=true});
}
function openSearch(query=''){layer.classList.add('open');input.value=String(query||'');render(input.value);setTimeout(()=>input.focus(),30)}
window.FRONTERA_OPEN_SEARCH=openSearch;
function closeSearch(){layer.classList.remove('open');button.focus()}
let selectedSearchFilter='all';
function categoryLabel(value){
 const v=String(value||'').toLowerCase();
 const labels={marine:'Boats & Watercraft',water:'Water & Paddling',shelter:'Tents & Shelter',sleep:'Sleep Systems',kitchen:'Camp Kitchen',camp_kitchen:'Camp Kitchen',offroad:'Off-Road & Recovery',vehicle:'Vehicles & Powersports',powersports:'Vehicles & Powersports',fishing:'Fishing',lighting:'Lighting',power:'Power',packs:'Packs & Trail',storage:'Storage',hunting:'Hunting',cycling:'Bikes & Cycling'};
 if(labels[v])return labels[v];
 return v.split(/[_-]+/).filter(Boolean).map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ')||'Other Gear';
}
function render(value){
 const q=value.trim(),terms=expandedTerms(q);
 results.innerHTML='';
 if(!q){
  selectedSearchFilter='all';
  const picks=routes.filter(r=>['Explore destinations across the USA','Outdoor experiences','Gear finder','Boats & Watercraft','Camp cooking & food'].includes(r.title));
  results.innerHTML='<div class="fr-search-label">Popular places to start</div>'+picks.map(r=>'<a class="fr-search-result" href="'+esc(routeHref(r.url))+'"><strong>'+esc(r.title)+'</strong><span>'+esc(r.desc)+'</span></a>').join('');
  return;
 }
 const originalTerms=tokenize(q);
 const matchedRoutes=routes.map(r=>({r,score:routeScore(r,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8);
 const matchedProducts=products.map(p=>({p,score:productScore(p,terms,originalTerms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,40);
 const productGroups=new Map();
 matchedProducts.forEach(x=>{const raw=x.p.category||x.p.subcategory||'other';const label=categoryLabel(raw);if(!productGroups.has(label))productGroups.set(label,[]);productGroups.get(label).push(x)});
 const filters=[{id:'all',label:'All results',count:matchedProducts.length+matchedRoutes.length+1},{id:'products',label:'Gear & vehicles',count:matchedProducts.length},{id:'places',label:'Places & activities',count:matchedRoutes.length}];
 [...productGroups.keys()].sort().forEach(label=>filters.push({id:'cat:'+label,label,count:productGroups.get(label).length}));
 const active=filters.some(f=>f.id===selectedSearchFilter)?selectedSearchFilter:'all';
 results.innerHTML='<div class="fr-search-label">FILTER BY CATEGORY</div><div class="fr-search-filters" role="group" aria-label="Filter search results">'+filters.map(f=>'<button type="button" class="fr-search-filter" data-search-filter="'+esc(f.id)+'" aria-pressed="'+(active===f.id?'true':'false')+'">'+esc(f.label)+'<span class="fr-search-filter-count">'+f.count+'</span></button>').join('')+'</div>';
 const showProducts=active==='all'||active==='products'||active.startsWith('cat:');
 const visibleProducts=active.startsWith('cat:')?(productGroups.get(active.slice(4))||[]):(showProducts?matchedProducts:[]);
 const showPlaces=active==='all'||active==='places';
 if(visibleProducts.length){
  results.innerHTML+='<div class="fr-search-label">GEAR & VEHICLES</div>'+visibleProducts.slice(0,16).map(x=>{const p=x.p,price=Number(p.price);return '<a class="fr-search-result fr-search-product product-buy" data-product-name="'+esc(p.name||'Outdoor product')+'" data-merchant-name="'+esc(p.brand||'FRONTERA listing')+'" href="'+esc(p.url)+'" target="_blank" rel="sponsored noopener noreferrer">'+(p.image?'<img src="'+esc(p.image)+'" alt="" loading="lazy">':'')+'<div><strong>'+esc(p.name||'Outdoor product')+'</strong><span>'+esc(p.brand||'FRONTERA listing')+'</span></div><div class="fr-search-price">'+(Number.isFinite(price)&&price>0?'&#36;'+price.toLocaleString('en-US',{maximumFractionDigits:2}):'View item')+'</div></a>'}).join('');
 }
 if(showPlaces&&matchedRoutes.length){
  results.innerHTML+='<div class="fr-search-label">PLACES & ACTIVITIES</div>'+matchedRoutes.map(x=>'<a class="fr-search-result" href="'+esc(routeHref(x.r.url))+'"><strong>'+esc(x.r.title)+'</strong></a>').join('');
 }
 if(active==='all'||active==='places'){
  const planUrl=routeHref('/')+'?fr-search='+encodeURIComponent(q)+'#expedition';
  results.innerHTML+='<div class="fr-search-label">NEXT STEP</div><a class="fr-search-result" href="'+esc(planUrl)+'"><strong>PLAN A TRIP ↗</strong></a>';
 }
 if(!matchedRoutes.length&&!matchedProducts.length){
  results.innerHTML='<div class="fr-search-result"><strong>No close match yet</strong><span>Try another outdoor term or browse destinations and experiences.</span></div><a class="fr-search-result" href="'+esc(routeHref('/explore/'))+'"><strong>Browse Explore USA ↗</strong></a><a class="fr-search-result" href="'+esc(routeHref('/experiences/'))+'"><strong>Browse outdoor experiences ↗</strong></a>';
 }
 if(!catalogReady)results.innerHTML+='<div id="frontera-search-hint">Loading the latest product catalog…</div>';
}
results.addEventListener('click',e=>{
 const filter=e.target.closest('[data-search-filter]');
 if(!filter)return;
 selectedSearchFilter=filter.getAttribute('data-search-filter')||'all';
 render(input.value);
});
const searchForm=layer.querySelector('#frontera-search-form');
function goToBestMatch(){
 const q=input.value.trim();if(!q){input.focus();return;}
 const terms=expandedTerms(q);
 const bestRoute=routes.map(r=>({item:r,score:routeScore(r,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 const bestProduct=products.map(p=>({item:p,score:productScore(p,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 if(bestProduct&&(!bestRoute||bestProduct.score>bestRoute.score||(bestProduct.item.category==='marine'&&terms.some(t=>['boat','boats','boating','yacht','yachts','sailboat','sailboats','pontoon','watercraft','pwc','jetski'].includes(t))))){
  const target=bestProduct.item.url||routeHref('/#product-finder');window.open(target,'_blank','noopener');return;
 }
 if(bestRoute){window.location.href=routeHref(bestRoute.item.url);return;}
 window.location.href=routeHref('/explore/');
}
searchForm.addEventListener('submit',e=>{e.preventDefault();render(input.value);results.scrollIntoView({behavior:'smooth',block:'nearest'})});
button.addEventListener('click',openSearch);close.addEventListener('click',closeSearch);input.addEventListener('input',()=>render(input.value));
layer.querySelectorAll('.fr-search-chip').forEach(chip=>chip.addEventListener('click',()=>{input.value=chip.textContent;render(input.value);input.focus()}));
layer.addEventListener('click',e=>{if(e.target===layer)closeSearch()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&layer.classList.contains('open'))closeSearch();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
function loadStateRoutes(){
 fetch(basePath+'data/state-guides.json').then(r=>r.ok?r.json():null).then(data=>{
  if(!data||!Array.isArray(data.states))return;
  data.states.forEach(s=>{
   const slug=String(s.name).toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
   const url='/destinations/'+slug+'.html';
   if(!routes.some(r=>r.url===url)){
    routes.push({title:'Explore '+s.name+' outdoor guide',desc:s.tagline+' Discover '+s.places.slice(0,3).join(', ')+'.',url,keys:[s.name,s.abbr,s.region,...s.places,...s.activities].join(' ')});
   }

   const anchors=s.name==='Arizona'
    ? ['#arizona-parks','#arizona-fishing','#arizona-wildlife','#arizona-ohv','#arizona-trails','#arizona-water']
    : ['#state-activity-1','#state-activity-2','#state-activity-3','#state-activity-4','#state-activity-5','#state-activity-6'];
   const entries=[
    ['parks & camping','parks camping campground campgrounds cabins reservations public lands','Find parks, public lands, campgrounds and reservation resources.'],
    ['fishing & water adventures','fishing fish boating boat lakes rivers kayak paddling rafting marine water','Find fishing, boating, paddling and water-adventure resources.'],
    ['wildlife & nature','wildlife birds birding birdwatching nature viewing tours animals','Find wildlife, birding and nature-viewing resources.'],
    ['off-road & OHV','atv utv ohv off-road offroad 4x4 powersports riding trails rentals','Find off-road, ATV, UTV and OHV resources.'],
    ['trails & guided travel','hiking backpacking climbing cycling trails guided walks','Find hiking, backpacking, climbing and guided trail resources.'],
    ['campgrounds & outdoor stays','campgrounds cabins rv rentals lodging stays outdoor hotels basecamp','Find campgrounds, cabins, RV rentals and outdoor stays.']
   ];
   entries.forEach((entry,index)=>{
    const anchor=anchors[index];
    const routeUrl=url+anchor;
    if(routes.some(r=>r.url===routeUrl))return;
    routes.push({title:s.name+' '+entry[0],desc:s.name+': '+entry[2],url:routeUrl,keys:s.name+' '+s.abbr+' '+s.region+' '+entry[1]});
   });
  });
  if(layer.classList.contains('open')&&input.value.trim())render(input.value);
 }).catch(()=>{});
}
loadStateRoutes();
loadProducts();
function applySearchToPlanner(){
 const params=new URLSearchParams(window.location.search),query=params.get('fr-search');
 if(!query)return;
 const destination=document.getElementById('exp-destination');
 if(!destination)return;
 const lower=query.toLowerCase();
 const place=(lower.match(/(?:near|around|in|at)\\s+([a-z][a-z .'-]{1,35})/i)||[])[1];
 if(place)destination.value=place.trim().replace(/[.,!?]+$/,'');
 else if(/arizona|phoenix|tucson|sedona|flagstaff/i.test(query))destination.value=(query.match(/arizona|phoenix|tucson|sedona|flagstaff/i)||[])[0];
 const duration=document.getElementById('exp-duration');
 if(duration&&/weekend|two days|2 days/i.test(lower))duration.value='2';
 const group=document.getElementById('exp-group');
 if(group&&/family|kids|children/i.test(lower))group.value='4';
 const terrain=document.getElementById('exp-terrain');
 if(terrain&&/fish|fishing|lake|river|kayak|paddl|boat/i.test(lower))terrain.value='River / lake';
 const boxes=document.querySelectorAll('#expedition-form input[name="activity"]');
 boxes.forEach(box=>{if(box.value==='Hiking')box.checked=false;if(/fish|fishing/.test(lower)&&box.value==='Fishing')box.checked=true;if(/camping|campground|camp\\s+out/i.test(lower)&&box.value==='Camping')box.checked=true;if(/kayak|paddl|raft|boat/.test(lower)&&/Packrafting|Water sports/.test(box.value))box.checked=true;});
 window.history.replaceState({},'',window.location.pathname+window.location.hash);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',applySearchToPlanner);else applySearchToPlanner();
})();

/* State discovery: compact, distinct destination cards; exact-title photo lookup. */
(function(){
 const run=async()=>{
 if(!/\/destinations\/[a-z-]+\.html$/.test(location.pathname))return;
 const main=document.querySelector('main'),hero=main?.querySelector('.hero'),grid=document.getElementById('destinations');if(!hero||!grid)return;
 const state=document.title.split('|')[0].replace(/^Explore\s+/i,'').trim();
 const old=document.getElementById('landscape-gallery');
 const original=old?.querySelector('figure');const originalName=original?.querySelector('figcaption')?.childNodes[0]?.textContent.trim();const originalImage=original?.querySelector('img')?.src;
 const style=document.createElement('style');style.textContent='.state-visual-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}.state-visual-card{background:#fff;color:#18251d;border:1px solid #ded8ca;border-radius:8px;overflow:hidden;min-width:0}.state-visual-card img{display:block;width:100%;height:170px;object-fit:cover}.state-visual-card .visual-body{padding:14px;display:grid;gap:8px}.state-visual-card h3{margin:0;font-size:23px}.state-visual-card a,.state-action{display:block;padding:11px;border:1px solid #36583d;border-radius:4px;color:#18251d;font-size:14px;text-decoration:none;min-height:44px}.state-visual-card a.primary,.state-action.primary{background:#36583d;color:white}.state-photo-credit{font-size:11px;overflow-wrap:anywhere}.state-photo-placeholder{height:170px;background:#e5e9df;display:grid;place-items:center;color:#36583d;font-size:32px}.state-compact .section{padding:28px 18px}.state-compact .hero{padding:55px 20px}.state-compact .hero h1{font-size:clamp(38px,7vw,76px)}.state-compact .hero .btn{font-size:13px;min-height:44px}.state-compact .chips{margin-bottom:18px}.state-compact .chips a{background:#fff;color:#18251d;padding:12px;border-radius:4px;text-decoration:none}.state-compact .site-header nav a{font-size:12px}@media(max-width:600px){.state-visual-grid{grid-template-columns:1fr}.state-visual-card img,.state-photo-placeholder{height:155px}}';style.textContent+=' .state-compact .state-visual-grid,.state-compact #state-adventure .grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}.state-compact .state-visual-card h3{font-size:clamp(18px,2vw,24px);overflow-wrap:anywhere}.state-compact .state-visual-card a,.state-compact .state-action{font-size:14px!important;line-height:1.35!important;box-sizing:border-box}.state-compact .state-visual-card .visual-body{gap:6px}.state-compact .hero p{display:none}.state-compact #state-adventure .card{min-width:0;overflow-wrap:anywhere}.state-compact #state-adventure .card h3{font-size:20px}.state-compact .chips a{font-size:14px;min-height:44px;box-sizing:border-box}@media(max-width:1100px),(pointer:coarse){.state-compact .state-visual-grid,.state-compact #state-adventure .grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:480px){.state-compact .state-visual-grid,.state-compact #state-adventure .grid{grid-template-columns:1fr!important}}';document.head.append(style);document.body.classList.add('state-compact');
 const names=[...new Set([...grid.querySelectorAll('h3')].map(h=>h.textContent.trim()))];
 const extras={Kentucky:['Lake Cumberland','Red River Gorge','Mammoth Cave National Park'],'North Carolina':['Cape Hatteras National Seashore','Linville Gorge','Lake Norman']};
 const all=[...new Set([...(extras[state]||[]),...names])];
 if(all.length<3)return;
 old?.remove();
 const section=grid.closest('section');section.querySelector('.intro').innerHTML='<h2>Explore '+state.replace(/[^a-zA-Z ]/g,'')+'</h2><p>Choose a destination to get outside.</p>';
 grid.className='state-visual-grid';grid.replaceChildren();
 function link(parent,label,url,primary=false){const a=document.createElement('a');a.textContent=label;a.href=url;if(primary)a.className='primary';parent.append(a);return a;}
 async function photo(name,holder,credit){
 if(name===originalName&&originalImage){const img=new Image();img.src=originalImage;img.alt=name;img.loading='lazy';img.onerror=()=>img.remove();holder.replaceChildren(img);credit.textContent='Photo: National Park Service';return;}
 try{
 const api='https://en.wikipedia.org/w/api.php?origin=*&action=query&format=json&redirects=1&prop=pageimages%7Cinfo&inprop=url&pithumbsize=640&titles='+encodeURIComponent(name);
 const response=await fetch(api);if(!response.ok)return;const json=await response.json();const page=Object.values(json.query?.pages||{})[0];if(!page?.thumbnail?.source||!page.pageimage)return;
 const commons='https://commons.wikimedia.org/w/api.php?origin=*&action=query&format=json&prop=imageinfo&iiprop=url%7Cextmetadata&titles='+encodeURIComponent('File:'+page.pageimage);
 const meta=await (await fetch(commons)).json();const info=Object.values(meta.query?.pages||{})[0]?.imageinfo?.[0];const m=info?.extmetadata;if(!m||!m.LicenseShortName?.value||!/^(CC BY|CC0|Public domain)/i.test(m.LicenseShortName.value))return;
 const img=new Image();img.alt=name;img.loading='lazy';img.src=page.thumbnail.source;img.onload=()=>{holder.replaceChildren(img);holder.style.height='auto';const plain=v=>new DOMParser().parseFromString(v||'','text/html').body.textContent;credit.textContent='Photo: '+plain(m.Artist?.value)+' · '+plain(m.LicenseShortName.value)+' ';link(credit,'Source / license',info.descriptionurl);};
 }catch(e){}
 }
 all.forEach((name,i)=>{const card=document.createElement('article');card.className='state-visual-card';const holder=document.createElement('div');holder.className='state-photo-placeholder';holder.textContent='Map & photos ↗';holder.style.fontSize='15px';holder.setAttribute('aria-label','Location photographs not yet loaded');card.append(holder);const body=document.createElement('div');body.className='visual-body';card.append(body);const h=document.createElement('h3');h.textContent=name;body.append(h);const place=name+', '+state;holder.style.cursor='pointer';holder.setAttribute('role','link');holder.tabIndex=0;const openMap=()=>location.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place);holder.addEventListener('click',openMap);holder.addEventListener('keydown',e=>{if(e.key==='Enter')openMap();});link(body,'Explore location','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place));const more=document.createElement('details');const summary=document.createElement('summary');summary.textContent='More options';more.append(summary);link(more,'Find experiences','../experiences/?state='+encodeURIComponent(state)+'&area='+encodeURIComponent(name)+'#find-adventure');body.append(more);link(body,'Plan this trip','../index.html?tripDestination='+encodeURIComponent(place)+'#expedition',true);const credit=document.createElement('div');credit.className='state-photo-credit';body.append(credit);grid.append(card);photo(name,holder,credit);});
 const activity=document.getElementById('state-adventure');if(activity){activity.querySelectorAll('.chips span').forEach(span=>{const a=document.createElement('a');a.textContent=span.textContent;a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(span.textContent+' near '+state);span.replaceWith(a);});activity.querySelectorAll('.card p,.wrap > p').forEach(p=>p.hidden=true);activity.querySelectorAll('.card .links a').forEach(a=>a.classList.add('state-action'));activity.querySelectorAll('.resources').forEach(el=>{const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Official resources & safety';details.append(summary);el.before(details);details.append(el);});}
 main.querySelectorAll(':scope > section').forEach(el=>{if(el===hero||el===section||el===activity||el.id==='passes-entry')return;const resources=el.querySelector('.resources');if(resources){const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Official planning information';details.append(summary);resources.before(details);details.append(resources);}const next=el.querySelector('.next');if(next){next.querySelectorAll('p,.eyebrow').forEach(p=>p.hidden=true);}});
 const passes=document.getElementById('passes-entry');if(passes)passes.querySelectorAll('p').forEach(p=>p.hidden=true);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
