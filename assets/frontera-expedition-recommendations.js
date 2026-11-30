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
   const hay=normalize([state.name,state.region,state.tagline,...(state.places||[]),...(state.activities||[])].join(' '));
   const score=q.split(' ').reduce((n,term)=>n+(hay.includes(term)?1:0),0);
   return {state,score};
  }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score||a.state.name.localeCompare(b.state.name)).slice(0,8).map(item=>item.state);
 }
 if(!matches.length){
  grid.innerHTML='<span class="expedition-recommendation-loading">No close match yet. Try a state, activity, landscape or destination—or browse all 50 states.</span>';
  return;
 }
 grid.innerHTML=matches.map(state=>{
  const place=(state.places||[])[0]||state.name;
  const dest=place+', '+state.name+', USA';
  return '<button class="expedition-recommendation" type="button" data-destination="'+esc(dest)+'" data-state="'+esc(state.name)+'"><strong>'+esc(place)+'</strong><span>'+esc(state.name)+' · '+esc(state.region)+'</span></button>';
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
