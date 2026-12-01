(()=>{
'use strict';
if(document.getElementById('frontera-search-launch')) return;
const scriptPath=new URL(document.currentScript.src).pathname.split('/');
scriptPath.pop();scriptPath.pop();
const basePath=scriptPath.join('/')+'/';
const routes=[
{title:'Explore destinations across the USA',desc:'Find states, regions, parks, trails and places to explore.',url:'/explore/',keys:'explore destination destinations state states national park parks trail trails hiking nature wildlife bird birds outdoors camping road trip travel family'},
{title:'Passes & Entry — official park access links',desc:'Find federal recreation passes and state-by-state official park pass, fee, permit and reservation resources.',url:'/passes/',keys:'passes pass entrance entry admission fees fee permit permits reservation reservations timed entry annual discover pass america beautiful national parks state parks camping day use vehicle off highway ohv fishing license hunting license access'},
{title:'Arizona outdoor guide',desc:'Explore Arizona destinations, desert country, lakes and outdoor inspiration.',url:'/destinations/arizona.html',keys:'arizona phoenix tucson sedona flagstaff desert saguaro sonoran lake family near phoenix'},
{title:'Utah outdoor guide',desc:'Explore Utah destinations, red-rock country, parks and outdoor inspiration.',url:'/destinations/utah.html',keys:'utah moab zion arches canyon salt lake'},
{title:'Fishing & Marine',desc:'Discover fishing, boating, paddling and marine resources.',url:'/categories/fishing-marine.html',keys:'fish fishing angler anglers tackle rods reels boat boats boating marine kayak kayaking canoe paddle paddleboard sup water'},
{title:'Off-Road & Powersports',desc:'Discover ATVs, UTVs, off-road vehicles, upgrades, fitment and places to ride.',url:'/categories/off-road.html',keys:'offroad off-road atv utv side by side sxs rzr ranger can am polaris dirt bike motocross electric dirt bike go kart go-kart powersports vehicles vehicle riding rentals'},
{title:'Outdoor experiences',desc:'Find guides, rentals, tours and adventures by state and activity.',url:'/experiences/',keys:'experience experiences guide guides rental rentals tours excursions charter charters fishing hunting rafting atv utv offroad off-road horseback climbing paragliding zipline lodging stay hotel cabin campground rv family'},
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
ziplining:'zipline zip lines canopy aerial tours',zipline:'ziplining zip lines canopy aerial tours',sandboarding:'sandboard sand boards sand sled sledding dunes',sandboard:'sandboarding sand sled dunes',bird:'birds birdwatching birding binoculars wildlife',birds:'bird birdwatching birding binoculars wildlife',birdwatching:'birds bird birding wildlife',
fishing:'fish angler anglers tackle rod reel charter',fish:'fishing anglers tackle',
food:'cooking cook recipes spices camp kitchen meals',cook:'cooking food kitchen grill stove',
camping:'camp tent shelter sleep sleeping bag campsite',tent:'tents shelter camping',
atv:'utv offroad off-road rentals tours',utv:'atv offroad off-road rentals',
phoenix:'arizona',family:'kids beginner accessible easy',
boat:'boating marine water kayak canoe paddle',
powersports:'atv utv off-road dirt bike side-by-side vehicles',sidebyside:'utv atv sxs side by side',dirtbike:'dirt bike electric dirt bike motocross'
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
.fr-search-label{font:700 10px 'DM Sans',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#77796d;margin:12px 0 2px}
.fr-search-result{display:block;background:#fff;border:1px solid #ded8ca;padding:14px 16px;text-decoration:none;color:#18251d}
.fr-search-result:hover,.fr-search-result:focus{border-color:#b85e3c;outline:2px solid #d5ad69}
.fr-search-result strong{display:block;font:600 19px Oswald;text-transform:uppercase}
.fr-search-result span{display:block;color:#6b7066;font-size:12px;margin-top:3px}
.fr-search-product{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center}
.fr-search-product img{width:64px;height:64px;object-fit:contain;background:#f5f1e8}
.fr-search-price{font-weight:800;white-space:nowrap;font-size:14px}
.fr-search-affiliate-note{grid-column:2/-1;font-size:10px!important;color:#77796d}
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
function routeScore(route,terms){const hay=(route.title+' '+route.desc+' '+route.keys).toLowerCase();return terms.reduce((n,t)=>n+(hay.includes(t)?(route.title.toLowerCase().includes(t)?4:route.keys.includes(t)?2:1):0),0)}
function productScore(p,terms){const hay=[p.name,p.brand,p.description,p.category,...(p.tags||[]),...(p.activities||[]),...(p.activity_fit||[]),...(p.environment_fit||[])].join(' ').toLowerCase();return terms.reduce((n,t)=>n+(hay.includes(t)?(String(p.name||'').toLowerCase().includes(t)?4:2):0),0)}
function loadProducts(){
 const root=basePath;
 const a=fetch(root+'data/products.json').then(r=>r.ok?r.json():null).catch(()=>null);
 const b=fetch(root+'data/topoak-products.json').then(r=>r.ok?r.json():null).catch(()=>null);
 Promise.all([a,b]).then(([base,feed])=>{
  const curated=Array.isArray(base)?base:(base&&Array.isArray(base.products)?base.products:[]);
   // Feed rows are eligible only when the exact TopOak Awin merchant and publisher IDs are present.
   const extras=Array.isArray(feed)?feed.map(row=>{
    const trackingUrl=String(row[2]||'');
    const approvedTopOakTracking=/^https:\/\/www\.awin1\.com\/cread\.php\?/i.test(trackingUrl)
      && /(?:\?|&)awinmid=108374(?:&|$)/.test(trackingUrl)
      && /(?:\?|&)awinaffid=3168539(?:&|$)/.test(trackingUrl);
    return {name:row[0],category:row[1],url:trackingUrl,price:row[3],image:row[4],availability:row[5],brand:'TopOak Overland',merchant_id:'topoak-overland',affiliate_status:approvedTopOakTracking?'approved':'unverified',commission_program:approvedTopOakTracking?'Awin 108374':null,tracking_verified:approvedTopOakTracking};
   }):[];
  const seen=new Set();
   const isCommissionReady=p=>p&&p.affiliate_status==='approved'&&p.tracking_verified===true&&Boolean(p.merchant_id)&&Boolean(p.commission_program)&&/^https:\/\//i.test(String(p.url||''));
   products=curated.concat(extras).filter(p=>{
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
function render(value){
 const q=value.trim();const terms=expandedTerms(q);
 results.innerHTML='';
 if(!q){
  const picks=routes.filter(r=>['Explore destinations across the USA','Outdoor experiences','Gear finder','Fishing & Marine','Camp cooking & food'].includes(r.title));
  results.innerHTML='<div class="fr-search-label">Popular places to start</div>'+picks.map(r=>'<a class="fr-search-result" href="'+esc(routeHref(r.url))+'"><strong>'+esc(r.title)+'</strong><span>'+esc(r.desc)+'</span></a>').join('');
  return;
 }
 const matchedRoutes=routes.map(r=>({r,score:routeScore(r,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
 const matchedProducts=products.map(p=>({p,score:productScore(p,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,6);
 if(matchedRoutes.length){results.innerHTML+='<div class="fr-search-label">Places, activities & helpful sections</div>'+matchedRoutes.map(x=>'<a class="fr-search-result" href="'+esc(routeHref(x.r.url))+'"><strong>'+esc(x.r.title)+'</strong><span>'+esc(x.r.desc)+'</span></a>').join('')}
 if(matchedProducts.length){
  results.innerHTML+='<div class="fr-search-label">Gear & products</div>'+matchedProducts.map(x=>{const p=x.p;const price=Number(p.price);return '<a class="fr-search-result fr-search-product product-buy" data-product-name="'+esc(p.name||'Outdoor product')+'" data-merchant-name="'+esc(p.brand||'FRONTERA listing')+'" href="'+esc(p.url)+'" target="_blank" rel="sponsored noopener noreferrer">'+(p.image?'<img src="'+esc(p.image)+'" alt="" loading="lazy">':'')+'<div><strong>'+esc(p.name||'Outdoor product')+'</strong><span>'+esc(p.brand||'FRONTERA listing')+' · '+esc(p.availability||'Check retailer for availability')+'</span></div><div class="fr-search-price">'+(Number.isFinite(price)&&price>0?'&#36;'+price.toLocaleString('en-US',{maximumFractionDigits:2}):'View item')+'</div><span class="fr-search-affiliate-note">FRONTERA may earn a commission on qualifying purchases.</span></a>'}).join('');
 }
 if(!matchedRoutes.length&&!matchedProducts.length){results.innerHTML='<div class="fr-search-result"><strong>Let’s keep exploring.</strong><span>No exact match yet. Try a broader term, or browse destinations and experiences.</span></div><a class="fr-search-result" href="'+esc(routeHref('/explore/'))+'"><strong>Browse Explore USA</strong><span>Start with places and regions.</span></a><a class="fr-search-result" href="'+esc(routeHref('/experiences/'))+'"><strong>Browse outdoor experiences</strong><span>Find guides, rentals and adventures.</span></a>'}
 const activityWords=['fishing','fish','hiking','camping','camp','kayak','paddling','rafting','hunting','atv','utv','offroad','birdwatching','climbing','boating','zipline','ziplining'];
 const locationWords=['arizona','phoenix','tucson','sedona','flagstaff','utah','moab','zion','california','colorado','florida','texas','alaska','maine','montana','arkansas'];
 const hasActivity=terms.some(t=>activityWords.includes(t));
 const hasPlace=terms.some(t=>locationWords.includes(t));
 const hasTripContext=terms.some(t=>['weekend','family','kids','trip','stay','lodging','hotel','cabin','rental','guide','charter'].includes(t));
 if((hasActivity&&hasPlace)||(hasActivity&&hasTripContext)||terms.length>=4){
  const planUrl=routeHref('/')+'?fr-search='+encodeURIComponent(q)+'#expedition';
  results.innerHTML+='<div class="fr-search-label">Make it an adventure</div><a class="fr-search-result" href="'+esc(planUrl)+'"><strong>Build this adventure ↗</strong><span>Carry your search into the FRONTERA expedition planner and start shaping your trip.</span></a>';
 }
 if(!catalogReady){results.innerHTML+='<div id="frontera-search-hint">Loading the latest product catalog…</div>'}
}
const searchForm=layer.querySelector('#frontera-search-form');
function goToBestMatch(){
 const q=input.value.trim();if(!q){input.focus();return;}
 const terms=expandedTerms(q);
 const bestRoute=routes.map(r=>({item:r,score:routeScore(r,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 const bestProduct=products.map(p=>({item:p,score:productScore(p,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 if(bestProduct&&(!bestRoute||bestProduct.score>bestRoute.score)){
  const target=bestProduct.item.url||routeHref('/#product-finder');window.open(target,'_blank','noopener');return;
 }
 if(bestRoute){window.location.href=routeHref(bestRoute.item.url);return;}
 window.location.href=routeHref('/explore/');
}
searchForm.addEventListener('submit',e=>{e.preventDefault();goToBestMatch()});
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
})();+price.toLocaleString('en-US',{maximumFractionDigits:2}):'View item')+'</div></a>'}).join('');
 }
 if(!matchedRoutes.length&&!matchedProducts.length){results.innerHTML='<div class="fr-search-result"><strong>Let’s keep exploring.</strong><span>No exact match yet. Try a broader term, or browse destinations and experiences.</span></div><a class="fr-search-result" href="'+esc(routeHref('/explore/'))+'"><strong>Browse Explore USA</strong><span>Start with places and regions.</span></a><a class="fr-search-result" href="'+esc(routeHref('/experiences/'))+'"><strong>Browse outdoor experiences</strong><span>Find guides, rentals and adventures.</span></a>'}
 const activityWords=['fishing','fish','hiking','camping','camp','kayak','paddling','rafting','hunting','atv','utv','offroad','birdwatching','climbing','boating','zipline','ziplining'];
 const locationWords=['arizona','phoenix','tucson','sedona','flagstaff','utah','moab','zion','california','colorado','florida','texas','alaska','maine','montana','arkansas'];
 const hasActivity=terms.some(t=>activityWords.includes(t));
 const hasPlace=terms.some(t=>locationWords.includes(t));
 const hasTripContext=terms.some(t=>['weekend','family','kids','trip','stay','lodging','hotel','cabin','rental','guide','charter'].includes(t));
 if((hasActivity&&hasPlace)||(hasActivity&&hasTripContext)||terms.length>=4){
  const planUrl=routeHref('/')+'?fr-search='+encodeURIComponent(q)+'#expedition';
  results.innerHTML+='<div class="fr-search-label">Make it an adventure</div><a class="fr-search-result" href="'+esc(planUrl)+'"><strong>Build this adventure ↗</strong><span>Carry your search into the FRONTERA expedition planner and start shaping your trip.</span></a>';
 }
 if(!catalogReady){results.innerHTML+='<div id="frontera-search-hint">Loading the latest product catalog…</div>'}
}
const searchForm=layer.querySelector('#frontera-search-form');
function goToBestMatch(){
 const q=input.value.trim();if(!q){input.focus();return;}
 const terms=expandedTerms(q);
 const bestRoute=routes.map(r=>({item:r,score:routeScore(r,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 const bestProduct=products.map(p=>({item:p,score:productScore(p,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 if(bestProduct&&(!bestRoute||bestProduct.score>bestRoute.score)){
  const target=bestProduct.item.url||routeHref('/#product-finder');window.open(target,'_blank','noopener');return;
 }
 if(bestRoute){window.location.href=routeHref(bestRoute.item.url);return;}
 window.location.href=routeHref('/explore/');
}
searchForm.addEventListener('submit',e=>{e.preventDefault();goToBestMatch()});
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
})();+price.toLocaleString('en-US',{maximumFractionDigits:2}):'View item')+'</div><span class="fr-search-affiliate-note">FRONTERA may earn a commission on qualifying purchases.</span></a>'}).join('');
 }
 if(!matchedRoutes.length&&!matchedProducts.length){results.innerHTML='<div class="fr-search-result"><strong>Let’s keep exploring.</strong><span>No exact match yet. Try a broader term, or browse destinations and experiences.</span></div><a class="fr-search-result" href="'+esc(routeHref('/explore/'))+'"><strong>Browse Explore USA</strong><span>Start with places and regions.</span></a><a class="fr-search-result" href="'+esc(routeHref('/experiences/'))+'"><strong>Browse outdoor experiences</strong><span>Find guides, rentals and adventures.</span></a>'}
 const activityWords=['fishing','fish','hiking','camping','camp','kayak','paddling','rafting','hunting','atv','utv','offroad','birdwatching','climbing','boating','zipline','ziplining'];
 const locationWords=['arizona','phoenix','tucson','sedona','flagstaff','utah','moab','zion','california','colorado','florida','texas','alaska','maine','montana','arkansas'];
 const hasActivity=terms.some(t=>activityWords.includes(t));
 const hasPlace=terms.some(t=>locationWords.includes(t));
 const hasTripContext=terms.some(t=>['weekend','family','kids','trip','stay','lodging','hotel','cabin','rental','guide','charter'].includes(t));
 if((hasActivity&&hasPlace)||(hasActivity&&hasTripContext)||terms.length>=4){
  const planUrl=routeHref('/')+'?fr-search='+encodeURIComponent(q)+'#expedition';
  results.innerHTML+='<div class="fr-search-label">Make it an adventure</div><a class="fr-search-result" href="'+esc(planUrl)+'"><strong>Build this adventure ↗</strong><span>Carry your search into the FRONTERA expedition planner and start shaping your trip.</span></a>';
 }
 if(!catalogReady){results.innerHTML+='<div id="frontera-search-hint">Loading the latest product catalog…</div>'}
}
const searchForm=layer.querySelector('#frontera-search-form');
function goToBestMatch(){
 const q=input.value.trim();if(!q){input.focus();return;}
 const terms=expandedTerms(q);
 const bestRoute=routes.map(r=>({item:r,score:routeScore(r,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 const bestProduct=products.map(p=>({item:p,score:productScore(p,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 if(bestProduct&&(!bestRoute||bestProduct.score>bestRoute.score)){
  const target=bestProduct.item.url||routeHref('/#product-finder');window.open(target,'_blank','noopener');return;
 }
 if(bestRoute){window.location.href=routeHref(bestRoute.item.url);return;}
 window.location.href=routeHref('/explore/');
}
searchForm.addEventListener('submit',e=>{e.preventDefault();goToBestMatch()});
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
})();+price.toLocaleString('en-US',{maximumFractionDigits:2}):'View item')+'</div></a>'}).join('');
 }
 if(!matchedRoutes.length&&!matchedProducts.length){results.innerHTML='<div class="fr-search-result"><strong>Let’s keep exploring.</strong><span>No exact match yet. Try a broader term, or browse destinations and experiences.</span></div><a class="fr-search-result" href="'+esc(routeHref('/explore/'))+'"><strong>Browse Explore USA</strong><span>Start with places and regions.</span></a><a class="fr-search-result" href="'+esc(routeHref('/experiences/'))+'"><strong>Browse outdoor experiences</strong><span>Find guides, rentals and adventures.</span></a>'}
 const activityWords=['fishing','fish','hiking','camping','camp','kayak','paddling','rafting','hunting','atv','utv','offroad','birdwatching','climbing','boating','zipline','ziplining'];
 const locationWords=['arizona','phoenix','tucson','sedona','flagstaff','utah','moab','zion','california','colorado','florida','texas','alaska','maine','montana','arkansas'];
 const hasActivity=terms.some(t=>activityWords.includes(t));
 const hasPlace=terms.some(t=>locationWords.includes(t));
 const hasTripContext=terms.some(t=>['weekend','family','kids','trip','stay','lodging','hotel','cabin','rental','guide','charter'].includes(t));
 if((hasActivity&&hasPlace)||(hasActivity&&hasTripContext)||terms.length>=4){
  const planUrl=routeHref('/')+'?fr-search='+encodeURIComponent(q)+'#expedition';
  results.innerHTML+='<div class="fr-search-label">Make it an adventure</div><a class="fr-search-result" href="'+esc(planUrl)+'"><strong>Build this adventure ↗</strong><span>Carry your search into the FRONTERA expedition planner and start shaping your trip.</span></a>';
 }
 if(!catalogReady){results.innerHTML+='<div id="frontera-search-hint">Loading the latest product catalog…</div>'}
}
const searchForm=layer.querySelector('#frontera-search-form');
function goToBestMatch(){
 const q=input.value.trim();if(!q){input.focus();return;}
 const terms=expandedTerms(q);
 const bestRoute=routes.map(r=>({item:r,score:routeScore(r,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 const bestProduct=products.map(p=>({item:p,score:productScore(p,terms)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0];
 if(bestProduct&&(!bestRoute||bestProduct.score>bestRoute.score)){
  const target=bestProduct.item.url||routeHref('/#product-finder');window.open(target,'_blank','noopener');return;
 }
 if(bestRoute){window.location.href=routeHref(bestRoute.item.url);return;}
 window.location.href=routeHref('/explore/');
}
searchForm.addEventListener('submit',e=>{e.preventDefault();goToBestMatch()});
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