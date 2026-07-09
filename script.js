const D={anfahrt:'ca. 4h',checkin:'ca. 30min',abendessen:'ca. 2h',kino:'ca. 3h',therme:'ca. 8h',checkout:'ca. 15min',rueckfahrt:'ca. 4h',fruehstueck:'ca. 1h'};
const STORE='v16_';
const icons=['🏨','🏊','🎬','🎞️','🍽️','🍣','🥨','🥩','🔥','🍜','🍕','🍔','☕','🍰','📍','❤️','🌿','⭐','🥂','🧡'];
const defaults={locations:[
{id:'hotel',cat:'Hotel',icon:'🏨',name:'Premier Inn München Airport Ost Hotel',mapTitle:'Route Hotel öffnen',mapUrl:'Freisinger Str. 94, 85445 Oberding',extraTitle:'Homepage',extraUrl:'',img:''},
{id:'thermalbad',cat:'Thermalbad',icon:'🏊',name:'Thermalbad',mapTitle:'Route Thermalbad öffnen',mapUrl:'Thermenallee 1-5, 85435 Erding',extraTitle:'Homepage',extraUrl:'',img:''},
{id:'kino',cat:'Kino',icon:'🎬',name:'Gloria Palast',mapTitle:'Route Kino öffnen',mapUrl:'Karlsplatz 5, 80335 München-Altstadt-Lehel',extraTitle:'Kinoprogramm',extraUrl:'',img:''},
{id:'sushi',cat:'Restaurant',icon:'🍣',name:'Sushi/Fusion',mapTitle:'Route Sushi/Fusion öffnen',mapUrl:'Sen – Vietnamese Cuisine, Münchener Str. 118, 85435 Erding',extraTitle:'Speisekarte',extraUrl:'',img:''},
{id:'deutsch',cat:'Restaurant',icon:'🥨',name:'Gut Bürgerliche Küche',mapTitle:'Route Restaurant öffnen',mapUrl:'Blauer Hirsch, Bräuhausgasse, 85435 Erding',extraTitle:'Speisekarte',extraUrl:'',img:''},
{id:'steak',cat:'Restaurant',icon:'🥩',name:'Steakhouse',mapTitle:'Route Steakhouse öffnen',mapUrl:"Kathi's Steakhaus, Angerbadergasse 6, 85354 Freising",extraTitle:'Speisekarte',extraUrl:'',img:''},
{id:'korean',cat:'Restaurant',icon:'🔥',name:'Korean Barbecue (Tipp von Gerry)',mapTitle:'Route Korean Barbecue öffnen',mapUrl:'Soohu BBQ – Korean BBQ, Würmtalstraße 2, 81375 München',extraTitle:'Speisekarte',extraUrl:'',img:''},
{id:'movie1',cat:'Kinofilm',icon:'🎞️',name:'Kinofilm 1 (Tipp von Gerry)',mapTitle:'Route Kino öffnen',mapUrl:'Gloria Palast, Karlsplatz 5, 80335 München-Altstadt-Lehel',extraTitle:'Trailer / Infos',extraUrl:'',img:''},
{id:'movie2',cat:'Kinofilm',icon:'🎞️',name:'Kinofilm 2',mapTitle:'Route Kino öffnen',mapUrl:'Gloria Palast, Karlsplatz 5, 80335 München-Altstadt-Lehel',extraTitle:'Trailer / Infos',extraUrl:'',img:''}],
miles:[{id:'m1',num:'01',title:'Kennenlernen',text:'Der Anfang von allem.',img:''},{id:'m2',num:'02',title:'Zusammenziehen',text:'Aus Alltag wurde Zuhause.',img:''},{id:'m3',num:'03',title:'Hochzeit',text:'Ein Ja zueinander.',img:''}],moments:[]};
let locations=load('locations',defaults.locations).map(norm), miles=load('miles',defaults.miles), moments=load('moments',defaults.moments);
function load(k,d){try{return JSON.parse(localStorage.getItem(STORE+k))||d}catch{return d}}
function save(k,v){localStorage.setItem(STORE+k,JSON.stringify(v))}
function norm(l){return{id:l.id||'loc_'+Date.now(),cat:l.cat||'Anderer Vorschlag?',icon:l.icon||'📍',name:(l.name||'Neue Location').replace(/^Restaurant\s+/,'').trim(),mapTitle:l.mapTitle||'Route öffnen',mapUrl:l.mapUrl||l.map||'',extraTitle:l.extraTitle||'',extraUrl:l.extraUrl||'',img:l.img||''}}
function esc(s){return String(s||'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))}
function href(u){return String(u||'').trim().startsWith('http')?String(u).trim():'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(String(u||'').trim())}
function read(files,cb){
  Promise.all([...files].map(file=>compressImage(file))).then(cb);
}
function compressImage(file){
  return new Promise(resolve=>{
    if(!file || !file.type || !file.type.startsWith('image/')) return resolve('');
    const reader=new FileReader();
    reader.onload=()=>{
      const img=new Image();
      img.onload=()=>{
        const max=1600;
        let w=img.width,h=img.height;
        if(w>h && w>max){h=Math.round(h*max/w);w=max;}
        else if(h>=w && h>max){w=Math.round(w*max/h);h=max;}
        const canvas=document.createElement('canvas');
        canvas.width=w;canvas.height=h;
        const ctx=canvas.getContext('2d');
        ctx.drawImage(img,0,0,w,h);
        resolve(canvas.toDataURL('image/jpeg',0.75));
      };
      img.onerror=()=>resolve(reader.result);
      img.src=reader.result;
    };
    reader.onerror=()=>resolve('');
    reader.readAsDataURL(file);
  });
}
function move(a,i,d,k){let j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save(k,a);renderAll()}
function iconPicker(l){return `<details class="icon-details"><summary>${esc(l.icon)} Icon auswählen</summary><div class="icon-picker">${icons.map(ic=>`<button type="button" class="${ic===l.icon?'active':''}" data-icon="${esc(ic)}" data-id="${l.id}">${esc(ic)}</button>`).join('')}</div></details>`}
function linkBlock(kind,label,title,url){
  const cleanTitle=String(title||'').trim();
  const cleanUrl=String(url||'').trim();
  const empty=(!cleanTitle && !cleanUrl);
  const visible=kind==='map' ? (cleanTitle || 'Route öffnen') : (cleanTitle || 'Zusatzlink öffnen');
  const target=cleanUrl || cleanTitle;
  return `<div class="location-link-block ${empty?'empty':''}" data-link-block="${kind}"><span class="link-label">${esc(label)}:</span><a data-link-anchor="${kind}" href="${href(target)}" target="_blank" rel="noopener">${esc(visible)}</a></div>`;
}
function renderLocations(){
  const host=document.getElementById('locations');
  host.innerHTML=locations.map((l,i)=>`<article class="location" data-id="${l.id}">
    <button class="btn ghost small x edit-only" data-del="${l.id}" type="button">×</button>
    <label class="btn small upload edit-only">Bild<input type="file" accept="image/*" data-img="${l.id}" hidden></label>
    <div class="location-img ${l.img?'has-img':''}" style="${l.img?`background-image:url(${l.img})`:''}">${l.img?'':esc(l.icon)}</div>
    <div class="read">
      <div class="loc-title"><span class="loc-emoji" data-read="icon">${esc(l.icon)}</span><span data-read="name">${esc(l.name)}</span></div>
      <div class="location-links">
        ${linkBlock('map','Adresse / Maps-Link', l.mapTitle, l.mapUrl)}
        ${linkBlock('extra','Zusatzlink', l.extraTitle, l.extraUrl)}
      </div>
    </div>
    <div class="edit">
      <label>Kategorie<select class="edit-input locf" data-id="${l.id}" data-f="cat"><option ${l.cat==='Restaurant'?'selected':''}>Restaurant</option><option ${l.cat==='Kinofilm'?'selected':''}>Kinofilm</option><option ${l.cat==='Kino'?'selected':''}>Kino</option><option ${l.cat==='Hotel'?'selected':''}>Hotel</option><option ${l.cat==='Thermalbad'?'selected':''}>Thermalbad</option><option ${l.cat==='Anderer Vorschlag?'?'selected':''}>Anderer Vorschlag?</option></select></label>
      ${iconPicker(l)}
      <label>Name<input class="edit-input locf" data-id="${l.id}" data-f="name" value="${esc(l.name)}"></label>
      <label>Maps-Titel<input class="edit-input locf" data-id="${l.id}" data-f="mapTitle" value="${esc(l.mapTitle)}"></label>
      <label>Maps-URL / Adresse<input class="edit-input locf" data-id="${l.id}" data-f="mapUrl" value="${esc(l.mapUrl)}"></label>
      <label>Zusatzlink-Titel<input class="edit-input locf" data-id="${l.id}" data-f="extraTitle" value="${esc(l.extraTitle)}"></label>
      <label>Zusatzlink-URL<input class="edit-input locf" data-id="${l.id}" data-f="extraUrl" value="${esc(l.extraUrl)}"></label>
      <div class="actions"><button class="btn small" data-up="${i}" type="button">↑</button><button class="btn small" data-down="${i}" type="button">↓</button><button class="btn small" data-rmimg="${l.id}" type="button">Bild entfernen</button></div>
    </div>
  </article>`).join('');
  bindLoc(); fillSelects(); markPrint();
}
function refreshReadCard(id){
  const l=locations.find(x=>x.id===id); if(!l) return;
  const card=document.querySelector(`.location[data-id="${CSS.escape(id)}"]`); if(!card) return;
  const icon=card.querySelector('[data-read="icon"]'); if(icon) icon.textContent=l.icon||'📍';
  const name=card.querySelector('[data-read="name"]'); if(name) name.textContent=l.name||'Neue Location';
  const mapBlock=card.querySelector('[data-link-block="map"]');
  const mapA=card.querySelector('[data-link-anchor="map"]');
  const mapTitle=(l.mapTitle||'').trim(); const mapUrl=(l.mapUrl||'').trim();
  if(mapA){mapA.textContent=mapTitle||'Route öffnen'; mapA.href=href(mapUrl||mapTitle);}
  if(mapBlock) mapBlock.classList.toggle('empty',!mapTitle && !mapUrl);
  const extraBlock=card.querySelector('[data-link-block="extra"]');
  const extraA=card.querySelector('[data-link-anchor="extra"]');
  const extraTitle=(l.extraTitle||'').trim(); const extraUrl=(l.extraUrl||'').trim();
  if(extraA){extraA.textContent=extraTitle||'Zusatzlink öffnen'; extraA.href=href(extraUrl||extraTitle);}
  if(extraBlock) extraBlock.classList.toggle('empty',!extraTitle && !extraUrl);
}
function bindLoc(){
 document.querySelectorAll('[data-img]').forEach(x=>x.onchange=e=>{let f=e.target.files[0];if(!f)return;read([f],d=>{let l=locations.find(a=>a.id===x.dataset.img);if(l){l.img=d[0];save('locations',locations);renderLocations()}})});
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{locations=locations.filter(l=>l.id!==b.dataset.del);save('locations',locations);renderAll()});
 document.querySelectorAll('[data-icon]').forEach(b=>b.onclick=()=>{let l=locations.find(x=>x.id===b.dataset.id);if(l){l.icon=b.dataset.icon;save('locations',locations);renderAll()}});
 document.querySelectorAll('.locf').forEach(el=>{
   const handler=()=>{let l=locations.find(x=>x.id===el.dataset.id);if(l){l[el.dataset.f]=el.value;save('locations',locations);refreshReadCard(el.dataset.id);fillSelects();updatePlan()}};
   el.oninput=handler; el.onchange=handler; el.onblur=handler;
 });
 document.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>move(locations,+b.dataset.up,-1,'locations'));
 document.querySelectorAll('[data-down]').forEach(b=>b.onclick=()=>move(locations,+b.dataset.down,1,'locations'));
 document.querySelectorAll('[data-rmimg]').forEach(b=>b.onclick=()=>{let l=locations.find(x=>x.id===b.dataset.rmimg);if(l){l.img='';save('locations',locations);renderLocations()}});
}
addLocation.onclick=()=>{locations.push({id:'loc_'+Date.now(),cat:'Restaurant',icon:'📍',name:'Neue Location',mapTitle:'Route öffnen',mapUrl:'Adresse oder Maps-Link',extraTitle:'',extraUrl:'',img:''});save('locations',locations);renderAll()};
function fillSelects(){let r=restaurant.value,m=movie.value;restaurant.innerHTML='';locations.filter(l=>l.cat==='Restaurant').forEach(l=>restaurant.add(new Option(`${l.icon} ${l.name}`,l.id)));restaurant.add(new Option('Anderer Vorschlag?','other'));movie.innerHTML='';locations.filter(l=>l.cat==='Kinofilm').forEach(l=>movie.add(new Option(`${l.icon} ${l.name}`,l.id)));movie.add(new Option('Anderer Vorschlag?','other'));if([...restaurant.options].some(o=>o.value===r))restaurant.value=r;if([...movie.options].some(o=>o.value===m))movie.value=m}
function renderSimple(arr,id,k,kind){const host=document.getElementById(id);host.innerHTML=arr.map((m,i)=>`<article class="tile">${m.img?`<img src="${m.img}">`:`<div class="placeholder">${kind==='mile'?'⭐':'📷'}</div>`}${kind==='mile'?`<span class="num">${esc(m.num)}</span>`:''}<h3>${esc(m.title)}</h3><p>${esc(m.text)}</p><div class="edit"><input type="file" accept="image/*" data-${kind}-img="${m.id}" class="edit-input"><input class="edit-input ${kind}f" data-id="${m.id}" data-f="${kind==='mile'?'num':'title'}" value="${esc(kind==='mile'?m.num:m.title)}">${kind==='mile'?`<input class="edit-input milef" data-id="${m.id}" data-f="title" value="${esc(m.title)}">`:''}<textarea class="edit-input ${kind}f" data-id="${m.id}" data-f="text">${esc(m.text)}</textarea><div class="actions"><button class="btn small" data-${kind}-up="${i}" type="button">↑</button><button class="btn small" data-${kind}-down="${i}" type="button">↓</button><button class="btn small" data-${kind}-rmimg="${m.id}" type="button">Bild entfernen</button><button class="btn small" data-${kind}-del="${m.id}" type="button">Löschen</button></div></div></article>`).join('')||'<p class="hint edit-only">Noch nichts hinzugefügt.</p>';
 document.querySelectorAll(`[data-${kind}-img]`).forEach(inp=>inp.onchange=e=>{let f=e.target.files[0];if(!f)return;read([f],d=>{let it=arr.find(x=>x.id===inp.dataset[kind+'Img']);if(it){it.img=d[0];save(k,arr);renderAll()}})});
 document.querySelectorAll('.'+kind+'f').forEach(el=>{el.oninput=()=>{let it=arr.find(x=>x.id===el.dataset.id);if(it){it[el.dataset.f]=el.value;save(k,arr);}};el.onblur=()=>{renderAll();};});
 document.querySelectorAll(`[data-${kind}-up]`).forEach(b=>b.onclick=()=>move(arr,+b.dataset[kind+'Up'],-1,k));
 document.querySelectorAll(`[data-${kind}-down]`).forEach(b=>b.onclick=()=>move(arr,+b.dataset[kind+'Down'],1,k));
 document.querySelectorAll(`[data-${kind}-del]`).forEach(b=>b.onclick=()=>{arr.splice(arr.findIndex(x=>x.id===b.dataset[kind+'Del']),1);save(k,arr);renderAll()});
 document.querySelectorAll(`[data-${kind}-rmimg]`).forEach(b=>b.onclick=()=>{let it=arr.find(x=>x.id===b.dataset[kind+'Rmimg']);if(it){it.img='';save(k,arr);renderAll()}});
}
addMoment.onclick=()=>{moments.push({id:'g_'+Date.now(),title:'Neuer Moment',text:'Beschreibung eintragen',img:''});save('moments',moments);renderAll()};
addMile.onclick=()=>{miles.push({id:'m_'+Date.now(),num:String(miles.length+1).padStart(2,'0'),title:'Neuer Meilenstein',text:'Beschreibung eintragen',img:''});save('miles',miles);renderAll()};
function dur(){return document.querySelector('input[name="dur"]:checked').value}function checked(q){return [...document.querySelectorAll(q)].filter(x=>x.checked).map(x=>x.value)}function loc(id){return locations.find(l=>l.id===id)}function item(t,d){return `${t} <span class="duration">(${d})</span>`}function fd(w){return w.split('-')[0]}function sd(w){return String(+fd(w)+1).padStart(2,'0')}function ed(w){return w.split('-')[1].split('.')[0]}
function add(days,day,text,d){let x=days.find(y=>y.day===day);if(x)x.items.push(item(text,d))}
function enforce(ch){restaurantOther.style.display=restaurant.value==='other'?'block':'none';movieOther.style.display=movie.value==='other'?'block':'none';if(dur()==='2'){if(ch===dinnerOn&&dinnerOn.checked)cinemaOn.checked=false;if(ch===cinemaOn&&cinemaOn.checked)dinnerOn.checked=false;if(dinnerOn.checked&&cinemaOn.checked)cinemaOn.checked=false;document.querySelector('[name=rday][value=Freitag]').checked=true;document.querySelector('[name=kday][value=Freitag]').checked=true;restaurantWhen.style.display='none';movieWhen.style.display='none'}else{restaurantWhen.style.display=dinnerOn.checked?'block':'none';movieWhen.style.display=cinemaOn.checked?'block':'none';if(dinnerOn.checked&&cinemaOn.checked&&document.querySelector('[name=rday]:checked').value===document.querySelector('[name=kday]:checked').value){document.querySelector('[name=kday][value=Freitag]').checked=!document.querySelector('[name=rday][value=Freitag]').checked;document.querySelector('[name=kday][value=Samstag]').checked=!document.querySelector('[name=rday][value=Samstag]').checked}}restaurant.disabled=!dinnerOn.checked;movie.disabled=!cinemaOn.checked}
function selectedLocations(){let s=new Set(['hotel','thermalbad']);if(dinnerOn.checked&&restaurant.value!=='other')s.add(restaurant.value);if(cinemaOn.checked){s.add('kino');if(movie.value!=='other')s.add(movie.value)}return s}
function markPrint(){let s=selectedLocations();document.querySelectorAll('.location').forEach(c=>c.classList.toggle('pdf-hide',!s.has(c.dataset.id)))}
function updatePlan(ch){enforce(ch);let w=weekend.value,days=dur()==='3'?[{day:`Freitag (${fd(w)}.10.)`,items:[item('Anfahrt',D.anfahrt),item('Check-in Hotel',D.checkin),'1. Übernachtung im Hotel']},{day:`Samstag (${sd(w)}.10.)`,items:[item('Frühstück',D.fruehstueck),item('Thermalbad',D.therme),...checked('.thermal').map(x=>'↳ '+x),'2. Übernachtung im Hotel']},{day:`Sonntag (${ed(w)}.10.)`,items:[item('Frühstück',D.fruehstueck),item('Check-out',D.checkout),item('Rückfahrt',D.rueckfahrt)]}]:[{day:`Freitag (${fd(w)}.10.)`,items:[item('Anfahrt',D.anfahrt),item('Check-in Hotel',D.checkin),'1. Übernachtung im Hotel']},{day:`Samstag (${sd(w)}.10.)`,items:[item('Frühstück',D.fruehstueck),item('Thermalbad',D.therme),...checked('.thermal').map(x=>'↳ '+x),item('Check-out',D.checkout),item('Rückfahrt',D.rueckfahrt)]}];let rtext=restaurant.value==='other'?(restaurantOther.value||'Anderer Vorschlag? Restaurant'):(loc(restaurant.value)?.name||'Restaurant'),mtext=movie.value==='other'?(movieOther.value||'Sonstiger Film'):(loc(movie.value)?.name||'Kinofilm');if(dinnerOn.checked)add(days,dur()==='3'?document.querySelector('[name=rday]:checked').value+` (${document.querySelector('[name=rday]:checked').value==='Freitag'?fd(w):sd(w)}.10.)`:`Freitag (${fd(w)}.10.)`,rtext,D.abendessen);if(cinemaOn.checked)add(days,dur()==='3'?document.querySelector('[name=kday]:checked').value+` (${document.querySelector('[name=kday]:checked').value==='Freitag'?fd(w):sd(w)}.10.)`:`Freitag (${fd(w)}.10.)`,mtext,D.kino);plan.innerHTML=days.map(d=>`<div class="day"><h4>${d.day}</h4><ul>${d.items.map(i=>`<li>${i}</li>`).join('')}</ul></div>`).join('');markPrint()}
function renderAll(){renderLocations();renderSimple(moments,'moments','moments','moment');renderSimple(miles,'milestones','miles','mile');updatePlan()}
renderAll();
document.querySelectorAll('input,select')
  .forEach(x => x.addEventListener('change', () => updatePlan(x)));
document.querySelectorAll('.free')
  .forEach(x => x.addEventListener('input', () => updatePlan(x)));
function updateEditableState() {
  const editing =
    document.body.classList.contains('editing');
  document
    .querySelectorAll('[contenteditable]')
    .forEach(el => {
      el.contentEditable =
        editing ? 'true' : 'false';
    });
}
updateEditableState();
editBtn.onclick = () => {
  document.body.classList.toggle('editing');
  editBtn.textContent =
    document.body.classList.contains('editing')
      ? 'Bearbeiten: An'
      : 'Bearbeiten: Aus';
  updateEditableState();
  if (!document.body.classList.contains('editing'))
    renderLocations();
};
reset.onclick=()=>{Object.keys(localStorage).filter(k=>k.startsWith(STORE)).forEach(k=>localStorage.removeItem(k));location.reload()};
function renderBg(){let h=localStorage.getItem(STORE+'hero'),w=localStorage.getItem(STORE+'welcome');if(h)titlePage.style.backgroundImage=`linear-gradient(rgba(23,75,71,.38),rgba(23,75,71,.46)),url(${h})`;if(w)document.querySelector('.welcome').style.backgroundImage=`url(${w})`}
renderBg();heroImage.onchange=e=>{let f=e.target.files[0];if(f)read([f],d=>{localStorage.setItem(STORE+'hero',d[0]);renderBg()})};welcomeImage.onchange=e=>{let f=e.target.files[0];if(f)read([f],d=>{localStorage.setItem(STORE+'welcome',d[0]);renderBg()})};
function design(){document.documentElement.style.setProperty('--accent',accent.value);document.documentElement.style.setProperty('--bg',bg.value);document.documentElement.style.setProperty('--text',text.value);document.documentElement.style.setProperty('--h',hsize.value+'px');localStorage.setItem(STORE+'design',JSON.stringify([accent.value,bg.value,text.value,hsize.value]))}
try{let d=JSON.parse(localStorage.getItem(STORE+'design'));[accent.value,bg.value,text.value,hsize.value]=d;design()}catch{}
[accent,bg,text,hsize].forEach(x=>x.oninput=design);printBtn.onclick=()=>{markPrint();window.print()};


// V16: einheitliche Hintergrundbild-Verwaltung für Titelbild und Willkommen
(function setupV16ImageManagement(){
  function addAfter(el,node){ if(el && el.parentNode && !document.getElementById(node.id)) el.parentNode.insertBefore(node, el.nextSibling); }
  function makeBtn(id,text,onClick){ const b=document.createElement('button'); b.id=id; b.className='btn secondary edit-only'; b.type='button'; b.textContent=text; b.onclick=onClick; return b; }
  const heroInput=document.getElementById('heroImage') || document.getElementById('heroBgUpload');
  const welcomeInput=document.getElementById('welcomeImage') || document.getElementById('welcomeBgUpload');
  if(heroInput){
    addAfter(heroInput.closest('label'), makeBtn('v16RemoveHero','Titelbild entfernen',()=>{localStorage.removeItem(STORE+'hero'); if(typeof renderBg==='function') renderBg(); else location.reload();}));
  }
  if(welcomeInput){
    addAfter(welcomeInput.closest('label'), makeBtn('v16RemoveWelcome','Willkommen-Bild entfernen',()=>{localStorage.removeItem(STORE+'welcome'); if(typeof renderBg==='function') renderBg(); else location.reload();}));
  }
})();
