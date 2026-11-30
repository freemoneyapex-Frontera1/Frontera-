(()=>{
'use strict';
const input=document.getElementById('exp-destination');
const list=document.getElementById('expedition-us-destinations');
const grid=document.getElementById('expedition-recommendation-grid');
if(!input||!list||!grid)return;
const base='./destinations/';
let states=[];
const normalize=value=>String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const esc=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const featured=['Alaska','Arizona','Arkansas','California','Colorado','Florida','Maine','Michigan'];
const activityMap=[
 {terms:['fish','fishing','angler','trout','bass'],activity:'Fishing'},
 {terms:['hike','hiking','trail','trek','backpack'],activity:'Hiking'},
 {terms:['camp','camping','campsite'],activity:'Camping'},
 {terms:['kayak','canoe','paddle','rafting','river'],activity:'Packrafting'},
 {terms:['boat','boating','watersport','water sports','snorkel','surf'],activity:'Water sports'},
 {terms:['climb','climbing','boulder','rappel'],activity:'Rappelling'},
 {terms:['off road','offroad','atv','utv','overland','4x4'],activity:'Overlanding'},
 {terms:['paraglid','air sport','flight','zipline'],activity:'Paragliding / air sports'}
];
function setActivityFromQuery(query){
 const q=normalize(query);
 const found=activityMap.find(item=>item.terms.some(term=>q.includes(term)));
 if(!found)return;
 document.querySelectorAll('#expedition-form input[name="activity"]').forEach(box=>{box.checked=false;});
 const checkbox=document.querySelector('#expedition-form input[name="activity"][value="'+CSS.escape(found.activity)+'"]');
 if(checkbox)checkbox.checked=true;
}
function render(query=''){
 const q=normalize(query);
 let matches;
 if(!q){
  matches=featured.map(name=>states.find(state=>state.name===name)).filter(Boolean);
 }else{
  matches=states.map(state=>{
   const terms=q.split(' ').filter(Boolean);
   const placeText=normalize((state.places||[]).join(' '));
   const activityText=normalize((state.activities||[]).join(' '));
   const stateText=normalize(state.name);
   const regionText=normalize(state.region);
   const taglineText=normalize(state.tagline);
   const score=terms.reduce((n,term)=>n+(placeText.includes(term)?5:activityText.includes(term)?4:stateText.includes(term)?3:taglineText.includes(term)?2:regionText.includes(term)?1:0),0);
   return {state,score,placeMatch:terms.some(term=>term.length>2&&placeText.includes(term)),activityMatch:terms.some(term=>term.length>2&&activityText.includes(term))};
  }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score||a.state.name.localeCompare(b.state.name)).slice(0,8);
 }
 if(!matches.length){
  grid.innerHTML='<span class="expedition-recommendation-loading">No close match yet. Try a state, activity, landscape or destination—or browse all 50 states.</span>';
  return;
 }
 grid.innerHTML=matches.map(item=>{
  const state=item.state||item;
  const specificPlace=item.placeMatch||!q;
  const place=specificPlace?((state.places||[])[0]||state.name):state.name;
  const dest=specificPlace?place+', '+state.name+', USA':state.name+', USA';
  const activity=(state.activities||[]).find(value=>q&&normalize(value).split(' ').some(term=>q.includes(term)))||'';
  const detail=item.activityMatch&&activity?activity+' · '+state.region:state.region;
  return '<button class="expedition-recommendation" type="button" data-destination="'+esc(dest)+'" data-state="'+esc(state.name)+'"><strong>'+esc(specificPlace?place:'Explore '+state.name)+'</strong><span>'+esc(detail)+'</span></button>';
 }).join('');
 grid.querySelectorAll('button[data-destination]').forEach(button=>button.addEventListener('click',()=>{
  input.value=button.dataset.destination;
  setActivityFromQuery(query);
  input.dispatchEvent(new Event('change',{bubbles:true}));
  input.focus();
  const status=document.getElementById('adventure-picker-status');
  if(status)status.textContent='USA destination idea selected: '+button.dataset.destination+'. Choose your dates and activities, then build your expedition.';
 }));
}
fetch('./data/state-guides.json',{cache:'no-cache'}).then(response=>{
 if(!response.ok)throw new Error('State guide data unavailable');
 return response.json();
}).then(data=>{
 states=Array.isArray(data.states)?data.states:[];
 const supplemental=[
  {name:'Arizona',abbr:'az',region:'Southwest & Texas',tagline:'Desert canyons, pine forests and high-country lakes',places:['Grand Canyon National Park','Saguaro National Park','Coconino National Forest','Lake Powell'],activities:['Hiking','camping','fishing','off-road riding','boating','wildlife viewing']},
  {name:'Utah',abbr:'ut',region:'Rocky Mountains',tagline:'Red-rock country, alpine peaks and extraordinary public lands',places:['Zion National Park','Arches National Park','Canyonlands National Park','Bryce Canyon National Park'],activities:['Hiking','camping','climbing','off-road touring','mountain biking','paddling']}
 ];
 supplemental.forEach(state=>{if(!states.some(existing=>existing.name===state.name))states.push(state);});
 const options=[];
 states.forEach(state=>{
  options.push('<option value="'+esc(state.name+', USA')+'">');
  (state.places||[]).forEach(place=>options.push('<option value="'+esc(place+', '+state.name+', USA')+'">'));
 });
 list.innerHTML=options.join('');
 render('');
}).catch(()=>{
 grid.innerHTML='<span class="expedition-recommendation-loading">Destination ideas are temporarily unavailable. You can still enter any US city, park or destination above.</span>';
});
input.addEventListener('input',()=>render(input.value));
})();
