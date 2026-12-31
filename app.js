'use strict';
const VER='UK-0.7.1';
const RELAY='https://cockpit-ac.suzumushi03.workers.dev/', TFL='https://api.tfl.gov.uk', EA='https://environment.data.gov.uk';
const $=i=>document.getElementById(i), U=window.UK, B=document.body;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={g(k,d){try{const v=localStorage.getItem('cuk.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},s(k,v){try{localStorage.setItem('cuk.'+k,JSON.stringify(v))}catch(e){}}};
const rad=Math.PI/180;
function dist(a,b,c,d){const x=(d-b)*rad*Math.cos((a+c)/2*rad),y=(c-a)*rad;return Math.hypot(x,y)*3958.8} // マイル
function brg(a,b,c,d){const x=(d-b)*Math.cos((a+c)/2*rad),y=c-a;return(Math.atan2(x,y)/rad+360)%360}
const DIR=['北','北東','東','南東','南','南西','西','北西'], dir=b=>DIR[Math.round(b/45)%8];
const mTxt=mi=>{const m=mi*1609.34;return m<950?Math.round(m/10)*10+' m':(m/1000).toFixed(1)+' km'};
const miTxt=mi=>(mi<10?mi.toFixed(1):Math.round(mi))+' マイル';
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'たった今、':m<60?m+'分前に':m<1440?Math.floor(m/60)+'時間前に':Math.floor(m/1440)+'日前に'};
async function getJ(u,ms=12000){const a=new AbortController(),t=setTimeout(()=>a.abort(),ms);try{const r=await fetch(u,{signal:a.signal,referrerPolicy:'no-referrer'});if(!r.ok)throw new Error(r.status===429?'混雑（429）':'HTTP '+r.status);return await r.json()}catch(e){throw new Error(e.name==='AbortError'?'時間切れ':e.message==='Failed to fetch'||e.message==='Load failed'?'通信できません':e.message)}finally{clearTimeout(t)}}
let tt;function toast(s){const e=$('toast');e.textContent=s;e.style.display='block';clearTimeout(tt);tt=setTimeout(()=>e.style.display='none',3500)}
const arrow=(b,c='arw')=>`<svg class="${c}" viewBox="0 0 24 24" style="transform:rotate(${Math.round(b)}deg)" aria-hidden="true"><path d="m12 2 7 19-7-5-7 5z"/></svg>`;

/* ---- 状態 ---- */
let mode=LS.g('mode','walk'),tab=mode,me=null,gpsId=null,follow=false,heading=null,compassAt=0,voice=false;
let st=null,arr=null,air=null,airErr='',apt=LS.g('apt',0),floods=null,floodErr='',sel=null,lineSel=null,q='';
let fav=LS.g('fav',[]),coords=LS.g('coords',{}),view=LS.g('view',{c:[-0.1246,51.505],z:12});

/* ---- 時計と昼夜（英国の時刻・太陽の高さ） ---- */
function sunUp(la,lo,d=new Date()){const n=d/864e5+2440587.5-2451545,L=(280.46+.9856474*n)*rad,g=(357.528+.9856003*n)*rad,l=L+(1.915*Math.sin(g)+.02*Math.sin(2*g))*rad,e=23.439*rad,ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),de=Math.asin(Math.sin(e)*Math.sin(l)),gm=(18.697374558+24.06570982441908*n)*15*rad,h=gm+lo*rad-ra;return Math.asin(Math.sin(la*rad)*Math.sin(de)+Math.cos(la*rad)*Math.cos(de)*Math.cos(h))/rad>-.83}
const fT=z=>new Intl.DateTimeFormat('ja-JP',{timeZone:z,hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
function clock(){$('ukT').textContent=fT('Europe/London');$('jpT').textContent=fT('Asia/Tokyo');$('ukD').textContent=new Intl.DateTimeFormat('ja-JP',{timeZone:'Europe/London',month:'numeric',day:'numeric',weekday:'short'}).format(new Date());setNight()}

/* ---- 地図 ---- */
let map=null,night=null,floodOn=LS.g('flood',false),hist=[],lastV=null,lock=false,meMk=null;
const STY=n=>'https://tiles.openfreemap.org/styles/'+(n?'dark':'liberty');
const THM=['auto','day','night'],THL={auto:'自動',day:'昼',night:'夜'};let theme=LS.g('theme','auto');if(!THM.includes(theme))theme='auto';
function wantNight(){return theme==='night'||(theme==='auto'&&!sunUp(view.c[1],view.c[0]))}
/* 夜の地図を読みやすく：道・字・建物・水を明るめに */
function brighten(){for(const l of map.getStyle().layers){if(l.source==='ac'||l.source==='tr'||l.source==='line'||l.source==='flood')continue;const sl=l['source-layer'];try{if(l.type==='symbol'&&l.layout&&l.layout['text-field']){map.setPaintProperty(l.id,'text-color','#ebe6d8');map.setPaintProperty(l.id,'text-halo-color','#0b0f0e');map.setPaintProperty(l.id,'text-halo-width',1.4)}else if(l.type==='line'&&sl==='transportation'){map.setPaintProperty(l.id,'line-color','#737c81')}else if(l.type==='line'&&sl==='waterway'){map.setPaintProperty(l.id,'line-color','#3a6283')}else if(l.type==='fill'&&sl==='water'){map.setPaintProperty(l.id,'fill-color','#223a52')}else if(l.type==='fill'&&sl==='building'){map.setPaintProperty(l.id,'fill-color','#2e3436')}else if(l.type==='background'){map.setPaintProperty(l.id,'background-color','#1b1f20')}}catch(e){}}}
function setNight(){const n=wantNight();if(n===night)return;night=n;if(map){map.setStyle(STY(n),{diff:false})}}
const FC=f=>({type:'FeatureCollection',features:f||[]});
let lineGeo=FC(),lineCol='#fff';
function plane(col){const c=document.createElement('canvas');c.width=c.height=56;const x=c.getContext('2d');x.scale(2.333,2.333);const p=new Path2D('M12 1.500 13.600 4v5.500L22 15v2l-8.400-2.500V20l2.400 1.700V23L12 22l-4 1v-1.300l2.400-1.700v-5.500L2 17v-2l8.400-5.500V4z');x.lineWidth=1.600;x.strokeStyle='#14201d';x.fillStyle=col;x.stroke(p);x.fill(p);return x.getImageData(0,0,56,56)}
function layers(){
  if(night)brighten();
  if(!map.hasImage('pl')){map.addImage('pl',plane('#ffffff'),{pixelRatio:2});map.addImage('ph',plane('#f0b840'),{pixelRatio:2})}
  if(!map.getSource('flood'))map.addSource('flood',{type:'raster',tileSize:256,minzoom:8,tiles:['ukflood://'+EA.slice(8)+'/spatialdata/flood-map-for-planning-flood-zones/wms?service=WMS&version=1.3.0&request=GetMap&layers=Flood_Zones_2_3_Rivers_and_Sea&styles=&format=image/png&transparent=true&crs=EPSG:3857&width=256&height=256&bbox={bbox-epsg-3857}'],attribution:'© Environment Agency'});
  if(!map.getLayer('flood'))map.addLayer({id:'flood',type:'raster',source:'flood',layout:{visibility:floodOn?'visible':'none'},paint:{'raster-opacity':.45}},(map.getStyle().layers.find(l=>l.type==='symbol')||{}).id);
  if(!map.getSource('line')){map.addSource('line',{type:'geojson',data:lineGeo,attribution:'Powered by TfL Open Data'});
    map.addLayer({id:'line0',type:'line',source:'line',filter:['==','$type','LineString'],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#fff','line-width':8}});
    map.addLayer({id:'line1',type:'line',source:'line',filter:['==','$type','LineString'],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':lineCol,'line-width':5}});
    map.addLayer({id:'lineS',type:'circle',source:'line',filter:['==','$type','Point'],paint:{'circle-radius':4.5,'circle-color':'#fff','circle-stroke-color':'#14201d','circle-stroke-width':2}})}
  if(!map.getSource('tr')){map.addSource('tr',{type:'geojson',data:trGeo()});map.addLayer({id:'tr',type:'line',source:'tr',paint:{'line-color':night?'#d9e4e0':'#33474f','line-width':1.5,'line-opacity':.6,'line-dasharray':[2,2]}})}
  if(!map.getSource('ac')){map.addSource('ac',{type:'geojson',data:acGeo()});
    map.addLayer({id:'ac',type:'symbol',source:'ac',layout:{'icon-image':['case',['get','h'],'ph','pl'],'icon-rotate':['get','t'],'icon-rotation-alignment':'map','icon-allow-overlap':true,'text-field':['get','n'],'text-font':['Noto Sans Regular'],'text-size':11,'text-offset':[0,1.500],'text-anchor':'top','text-optional':true},paint:{'text-color':'#14201d','text-halo-color':'#fff','text-halo-width':1.500}})}
}
/* 浸水想定の画像は、タイルごとに色や黒い枠線が違う。色のある所をすべて同じ青に塗り直す */
async function floodTile(q,ac){const res=await fetch(q.url.replace('ukflood://','https://'),{signal:ac.signal,referrerPolicy:'no-referrer'});if(!res.ok)throw new Error('HTTP '+res.status);const im=await createImageBitmap(await res.blob()),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){const on=a[i+3]>40;a[i]=20;a[i+1]=110;a[i+2]=235;a[i+3]=on?255:0}x.putImageData(d,0,0);const b=await new Promise(f=>c.toBlob(f,'image/png'));return{data:await b.arrayBuffer()}}
function initMap(){
  if(!window.maplibregl){toast('地図の部品を読み込めませんでした');return}
  maplibregl.addProtocol('ukflood',floodTile);
  try{night=wantNight();map=new maplibregl.Map({container:'map',style:STY(night),center:view.c,zoom:view.z,attributionControl:false,maxPitch:0});map.addControl(new maplibregl.AttributionControl({compact:false}),'bottom-left')}catch(e){map=null;toast('この端末では地図を表示できません');return}
  map.on('style.load',layers);map.on('dragstart',()=>{airRef=null});
  map.on('dragstart',()=>{if(follow){follow=false;gpsBtn();toast('追いかけを止めました。現在地ボタンで戻ります')}});
  map.on('moveend',()=>{const c=map.getCenter();view={c:[+c.lng.toFixed(5),+c.lat.toFixed(5)],z:+map.getZoom().toFixed(2)};LS.s('view',view);
    if(!follow&&!lock){if(lastV&&dist(lastV.c[1],lastV.c[0],view.c[1],view.c[0])>.4){hist.push(lastV);if(hist.length>30)hist.shift();$('bBack').disabled=false}lastV=view}lock=false;setNight();if(tab==='air'||voice)airSoon()});
  map.on('click','ac',e=>{sel=e.features[0].properties.x;setTab('air')});
  map.on('click','lineS',e=>openSt(e.features[0].properties.n));
  lastV=view;
}
function fly(la,lo,z){follow=false;gpsBtn();const v={center:[lo,la],zoom:z||13,bearing:0};if(map){matchMedia('(prefers-reduced-motion:reduce)').matches?map.jumpTo(v):map.flyTo({...v,duration:1200})}view={c:[lo,la],z:z||13};if(B.dataset.sheet==='high')B.dataset.sheet='mid'}
$('bBack').onclick=()=>{const v=hist.pop();if(!v)return;lock=true;lastV=v;follow=false;gpsBtn();map.jumpTo({center:v.c,zoom:v.z});$('bBack').disabled=!hist.length};
$('bFlood').onclick=()=>{floodOn=!floodOn;LS.s('flood',floodOn);$('bFlood').setAttribute('aria-pressed',floodOn);if(map&&map.getLayer('flood'))map.setLayoutProperty('flood','visibility',floodOn?'visible':'none');if(floodOn){toast(inEng(...here())?'青い所が浸水想定（Flood Zones 2と3）。堤防などの守りは考えに入れていません':'浸水想定はイングランドだけです。ここでは出ません');loadFlood()}};

/* ---- 現在地（位置は端末の中だけで使う。外に渡すのは約0.1度＝10km前後に丸めた値） ---- */
function gpsBtn(){$('bGps').setAttribute('aria-pressed',follow);B.classList.toggle('gps',gpsId!=null)}
$('bGps').onclick=async()=>{
  if(gpsId!=null&&follow){navigator.geolocation.clearWatch(gpsId);gpsId=null;me=null;follow=false;heading=null;if(meMk){meMk.remove();meMk=null}if(map)map.easeTo({bearing:0});gpsBtn();hud();render();toast('現在地を切りました（眺めるモード）');return}
  if(!navigator.geolocation){toast('この端末では現在地が使えません');return}
  try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}
  follow=true;if(gpsId==null)gpsId=navigator.geolocation.watchPosition(onPos,e=>{toast(e.code===1?'位置情報が許可されていません':'現在地を取れません');if(e.code===1){navigator.geolocation.clearWatch(gpsId);gpsId=null;follow=false;gpsBtn()}},{enableHighAccuracy:true,maximumAge:2000,timeout:20000});
  gpsBtn();if(me)onMove()};
function onPos(p){const c=p.coords,f=!me;me={la:c.latitude,lo:c.longitude,mph:c.speed==null||c.speed<0?null:c.speed*2.23694};if(c.heading!=null&&!isNaN(c.heading)&&me.mph>3){heading=c.heading;compassAt=Date.now()+4000}onMove(f);if(f){loadFlood();if(tab==='walk')render()}}
function onOri(e){let h=e.webkitCompassHeading;if(h==null&&e.absolute&&e.alpha!=null)h=360-e.alpha;if(h==null||isNaN(h)||Date.now()<compassAt)return;const so=(screen.orientation&&screen.orientation.angle)||0;h=(h+so)%360;if(heading==null||Math.abs((h-heading+540)%360-180)>3){heading=h;hud()}}
const wantB=()=>mode==='train'?0:heading||0;
setInterval(()=>{if(!follow||!map||!me||map.isMoving())return;if(meMk)meMk.setRotation(heading||0);const b=wantB();if(Math.abs((b-map.getBearing()+540)%360-180)>2)map.easeTo({bearing:b,duration:250})},300);
addEventListener('deviceorientationabsolute',onOri);addEventListener('deviceorientation',onOri);
let moving=false;
function onMove(first){hud();if(me){const mv=me.mph>6;if(mv&&!moving&&mode==='car')B.dataset.sheet='low';moving=mv}if(!map||!me)return;if(!meMk){const d=document.createElement('div');d.innerHTML=arrow(0,'me');meMk=new maplibregl.Marker({element:d,rotationAlignment:'map'}).setLngLat([me.lo,me.la]).addTo(map)}meMk.setLngLat([me.lo,me.la]).setRotation(heading||0);
  if(follow)map.easeTo({center:[me.lo,me.la],bearing:wantB(),zoom:first?(mode==='car'?14:16):map.getZoom(),duration:first?0:800})}
function hud(){$('spd').textContent=me&&me.mph!=null?Math.round(me.mph):'--';$('hdg').textContent=heading==null?'---':String(Math.round(heading)%360).padStart(3,'0');$('hdgN').textContent=heading==null?'方位':dir(heading)}
const here=()=>me?[me.la,me.lo]:[view.c[1],view.c[0]];

/* ---- 読み上げ ---- */
function say(s){if(!voice||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(s);u.lang='ja-JP';u.rate=1.05;speechSynthesis.speak(u)}
function thBtn(){const b=$('bTheme');b.querySelector('span').textContent=THL[theme];b.setAttribute('aria-label','地図の明るさ：'+THL[theme]+'。押すと切り替え')}
$('bTheme').onclick=()=>{theme=THM[(THM.indexOf(theme)+1)%3];LS.s('theme',theme);thBtn();setNight();toast('地図：'+THL[theme]+(theme==='auto'?'（その場所が夜なら暗い地図）':''))};thBtn();
function setVoice(v,quiet){voice=v;$('bVoice').setAttribute('aria-pressed',voice);if(voice){if(!quiet)say('読み上げを始めます');loadAir();loadSt()}else{if(window.speechSynthesis)speechSynthesis.cancel();if(radio)radioOff(true)}}
$('bVoice').onclick=()=>setVoice(!voice);
/* 飛行機ラジオ（日本版と同じ）：近くの飛行機を読み上げ続ける。聞こえない音をくり返し流して、画面を消しても眠らないようにし、ロック画面の一時停止で止められる */
let radio=false,rAu=null,rUrl=null;
function rWav(){if(rUrl)return rUrl;const sr=8000,n=sr*2,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let k=0;k<t.length;k++)v.setUint8(o+k,t.charCodeAt(k))};w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);for(let k=0;k<n;k++)v.setInt16(44+k*2,(k&1)?1:-1,true);return rUrl=URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function rPlay(){if(!rAu||!radio)return;const p=rAu.play();if(p&&p.catch)p.catch(()=>{})}
function radioOn(){if(radio)return;radio=true;if(!rAu){const a=new Audio();a.src=rWav();a.loop=true;a.setAttribute('playsinline','');a.addEventListener('pause',()=>{if(radio)setTimeout(rPlay,800)});rAu=a}rPlay();
  try{if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:'飛行機ラジオ',artist:'Cockpit UK',album:'近くの飛行機'});navigator.mediaSession.setActionHandler('pause',()=>radioOff());navigator.mediaSession.setActionHandler('play',()=>radioOn())}}catch(e){}
  if(!voice)setVoice(true,true);say('飛行機ラジオを始めます。近くの飛行機を読み上げます');airSayAt=0;render()}
function radioOff(fromVoice){if(!radio)return;radio=false;if(rAu)try{rAu.pause()}catch(e){}try{if('mediaSession' in navigator)navigator.mediaSession.playbackState='paused'}catch(e){}if(!fromVoice)setVoice(false);toast('飛行機ラジオを止めました');render()}

/* ---- 地下鉄 ---- */
let stT=0,stErr='',stSaid={};
async function loadSt(){try{const j=await getJ(TFL+'/Line/Mode/tube,dlr,overground,elizabeth-line/Status');st={t:Date.now(),l:{}};
    for(const x of j){const s=(x.lineStatuses||[]).slice().sort((a,b)=>a.statusSeverity-b.statusSeverity);st.l[x.id]={d:[...new Set(s.map(v=>v.statusSeverityDescription))],r:[...new Set(s.map(v=>v.reason).filter(Boolean))]}}
    stErr='';LS.s('st',st);sayLines()}catch(e){stErr=e.message;if(!st)st=LS.g('st',null)}if(tab==='train')render()}
const jaS=d=>U.status[d]||d, good=o=>o&&o.d.every(d=>d==='Good Service'||d==='No Issues');
const stTxt=o=>o?o.d.map(jaS).join('・'):'まだ取れていません';
function sayLines(){for(const l of fav){const o=st.l[l];if(!o)continue;const k=o.d.join();if(stSaid[l]!==k&&(!good(o)||stSaid[l])){say(U.lines[l][1]+'、'+stTxt(o)+'です')}stSaid[l]=k}}
const ST=window.UK_STATIONS||[], stBy=new Map(ST.map(s=>[s[0],s[1]]));
const stLines=n=>[...new Set(Object.values(stBy.get(n)||{}).flat())];
const stPos=n=>{for(const i of Object.keys(stBy.get(n)||{}))if(coords[i])return coords[i];return null};
const bars=n=>stLines(n).map(l=>`<i class="bar" style="background:${U.lines[l][2]};height:22px;display:inline-block;align-self:center"></i>`).join('');
const idName=new Map();for(const s of ST)for(const i of Object.keys(s[1]))idName.set(i,s[0]);
let seqMem={};
async function loadSeq(l){if(seqMem[l])return seqMem[l];const j=await getJ(`${TFL}/Line/${l}/Route/Sequence/outbound`,20000);const ls=[];
  for(const s of j.lineStrings||[]){try{for(const a of JSON.parse(s))ls.push(a)}catch(e){}}
  const seq=(j.stopPointSequences||[]).map(b=>(b.stopPoint||[]).map(p=>{const i=p.id||p.stationId;coords[i]=[+(+p.lat).toFixed(4),+(+p.lon).toFixed(4)];return i}));
  LS.s('coords',coords);return seqMem[l]={ls,seq}}
let cooking=false;
async function loadCoords(){if(cooking||LS.g('coordsOk',0))return;cooking=true;let ng=0;for(const l of Object.keys(U.lines)){try{await loadSeq(l)}catch(e){ng++}await new Promise(r=>setTimeout(r,250))}cooking=false;if(!ng)LS.s('coordsOk',1);if(tab==='walk')render()}
async function showLine(l){lineSel=l;arr=null;lineCol=U.lines[l][2];render();try{const s=await loadSeq(l);if(lineSel!==l)return;const ids=[...new Set(s.seq.flat())];
    lineGeo=FC([{type:'Feature',properties:{},geometry:{type:'MultiLineString',coordinates:s.ls}},...ids.map(i=>({type:'Feature',properties:{n:idName.get(i)||''},geometry:{type:'Point',coordinates:[coords[i][1],coords[i][0]]}}))]);
    if(map&&map.getSource('line')){map.getSource('line').setData(lineGeo);map.setPaintProperty('line1','line-color',lineCol);const b=new maplibregl.LngLatBounds();s.ls.flat().forEach(p=>b.extend(p));if(!b.isEmpty()){follow=false;gpsBtn();map.fitBounds(b,{padding:30,duration:800})}}
    render()}catch(e){toast('路線図を取れません：'+e.message)}}
let arT=null;
function openSt(n){if(!stBy.has(n))return;setTab('train',1);lineSel=null;arr={n,a:null,t:0,e:''};q='';render();const p=stPos(n);if(p)fly(p[0],p[1],15);loadArr()}
async function loadArr(){clearTimeout(arT);if(!arr)return;const n=arr.n;const rs=await Promise.allSettled(Object.keys(stBy.get(n)).map(i=>getJ(`${TFL}/StopPoint/${i}/Arrivals`)));if(!arr||arr.n!==n)return;
  const okR=rs.filter(r=>r.status==='fulfilled');if(okR.length){const seen=new Set();arr.a=okR.flatMap(r=>r.value).filter(x=>U.lines[x.lineId]&&!seen.has(x.id)&&seen.add(x.id)).map(x=>({l:x.lineId,to:(x.destinationName||x.towards||'行き先不明').replace(/ (Underground|Rail|DLR) Station$/,''),p:x.platformName||'',s:Date.parse(x.expectedArrival)||Date.now()+x.timeToStation*1e3})).sort((a,b)=>a.s-b.s);arr.t=Date.now();arr.e=okR.length<rs.length?'一部の路線を取れませんでした':''}else arr.e=rs[0].reason.message;
  if(tab==='train')render();arT=setTimeout(()=>{if(tab==='train'&&!document.hidden)loadArr()},20000)}

/* ---- 飛行機 ---- */
const HI=/^(JAL|ANA|BAW|SHT)/;
let airT=null,airBusy=false,airSaid={},airSayAt=0;
/* 眺めるモードで便を選ぶと地図がその便へ動くので、距離は選ぶ前の地図の中心から測る（指で地図を動かすと解除） */
let airRef=null;
const airC=()=>apt?[U.airports[apt-1][2],U.airports[apt-1][3]]:(!me&&airRef)?airRef:here();
function airSoon(){clearTimeout(airT);airT=setTimeout(loadAir,700)}
async function loadAir(){clearTimeout(airT);if(airBusy)return;if(tab!=='air'&&!voice)return;if(document.hidden&&!voice){airT=setTimeout(loadAir,10000);return}airBusy=true;const[la,lo]=airC();
  try{const j=await getJ(`${RELAY}?lat=${la.toFixed(1)}&lon=${lo.toFixed(1)}&nm=40`,15000);if(j.error)throw new Error('提供元が応答なし');
    const L=(j.ac||[]).filter(a=>a.lat!=null&&a.lon!=null&&a.alt_baro!=='ground').map(a=>({x:a.hex,f:(a.flight||'').trim()||a.r||a.hex,tc:a.t||'',ty:U.types[a.t]||a.desc||a.t||'',la:a.lat,lo:a.lon,al:+a.alt_baro||0,gs:a.gs||0,tr:a.track||0,vr:a.baro_rate!=null?a.baro_rate:a.geom_rate||0,age:a.seen_pos||0})).filter(a=>a.age<60);
    air={t:Date.now(),src:j.src||'',a:L};airErr='';trail();for(const a of air.a)a.ph=phase(a);loadRt();sayAir()}catch(e){airErr=e.message}
  airBusy=false;acDraw();if(tab==='air')render();airT=setTimeout(loadAir,10000)}
function trGeo(){return FC(((tab==='air'||voice)&&air?air.a:[]).filter(a=>(trk[a.x]||[]).length>1).map(a=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:trk[a.x].map(q=>[q[1],q[0]])}})))}
function acDraw(){if(!map)return;const a=map.getSource('ac'),t=map.getSource('tr');if(a)a.setData(acGeo());if(t)t.setData(trGeo())}
function acGeo(){return FC(((tab==='air'||voice)&&air?air.a:[]).map(a=>({type:'Feature',properties:{x:a.x,n:[a.f,rtTxt(a),a.ph].filter(Boolean).join('\n'),t:a.tr,h:HI.test(a.f)||a.x===sel},geometry:{type:'Point',coordinates:[a.lo,a.la]}})))}
const al=f=>U.airlines[f.slice(0,3)]||'';
function near(){const c=airC();return air.a.map(a=>({...a,d:dist(c[0],c[1],a.la,a.lo),b:brg(c[0],c[1],a.la,a.lo)})).sort((a,b)=>a.d-b.d)}
/* 飛び方の推定（日本版と同じ考え方。無線は使わず、位置データだけから）。軌跡は最大20分、この端末の中だけ */
const FT=3.28084,KM=1.60934;let trk={};
function trail(){const now=Date.now(),L=new Set();for(const a of air.a){L.add(a.x);const t=trk[a.x]||(trk[a.x]=[]),q=t[t.length-1];if(!q||q[0]!==a.la||q[1]!==a.lo)t.push([a.la,a.lo,now-a.age*1000,a.al/FT,a.tr]);while(t.length&&(now-t[0][2]>12e5||t.length>130))t.shift()}
  for(const k in trk)if(!L.has(k)&&(!trk[k].length||now-trk[k][trk[k].length-1][2]>3e5))delete trk[k]}
const dif=(a,b)=>Math.abs((a-b+540)%360-180);
function phase(a){const now=Date.now(),t=trk[a.x]||[],alt=a.al/FT,vr=a.vr/FT,A=U.airports.map(p=>({n:p[1],p,d:dist(a.la,a.lo,p[2],p[3])*KM})).sort((x,y)=>x.d-y.d);
  // 待機：8分で合わせて330度以上向きを変え、12km以内にとどまる
  const h=t.filter(q=>now-q[2]<=48e4);if(h.length>=5){let u=0;for(let i=1;i<h.length;i++)u+=dif(h[i][4],h[i-1][4]);const c=[0,1].map(k=>h.reduce((s,q)=>s+q[k],0)/h.length);if(u>=330&&Math.max(...h.map(q=>dist(...c,q[0],q[1])*KM))<12)return'上空で待機中'}
  // 着陸やり直し：5分以内に空港のそばで500m未満まで下り、そこから上がっている（離陸は、先に高い所を通っていないので除く）
  const w=t.filter(q=>now-q[2]<=3e5);if(vr>150)for(const o of A.slice(0,2)){const l=w.filter(q=>q[3]<500&&dist(q[0],q[1],o.p[2],o.p[3])*KM<8);if(!l.length)continue;const m=l.reduce((x,q)=>q[3]<x[3]?q:x);if(m[3]>30&&w.some(q=>q[2]<m[2]&&q[3]>m[3]+300)&&alt>m[3]+120)return o.n+'で着陸やり直し'}
  // 空港が密集しているので、近さだけでなく、向きと「その距離に合う高さ」で空港を選ぶ
  if(vr<-60&&alt<1800){const o=A.find(o=>o.d<32&&dif(a.tr,brg(a.la,a.lo,o.p[2],o.p[3]))<(o.d<4?60:30)&&alt<250+75*o.d);if(o)return o.n+'へ着陸進入'}
  if(vr>120&&alt<3000){const f=t.find(q=>q[3]<700&&now-q[2]<6e5),g=f&&A.find(o=>dist(f[0],f[1],o.p[2],o.p[3])*KM<8);if(g&&!t.some(q=>q[2]<f[2]&&q[3]>f[3]+300))return g.n+'を離陸・上昇';const o=A.find(o=>o.d<25&&dif(a.tr,brg(o.p[2],o.p[3],a.la,a.lo))<45&&alt<250+170*o.d&&alt>45*o.d);if(o)return o.n+'を離陸・上昇'}
  const old=t.find(q=>now-q[2]>=4e4&&now-q[2]<=12e4),turn=old&&dif(a.tr,old[4])>=25,v=vr>150?'上昇中':vr<-150?'降下中':alt>6000&&Math.abs(vr)<100?'巡航':'';
  return turn?(v&&v!=='巡航'?v+'・旋回':'旋回中'):v}
/* 便の航路（adsbdb。便名だけを送る）。6時間覚える */
let rt={},rtBusy=false;const isF=f=>/^[A-Z]{3}\d/.test(f);
async function loadRt(){if(rtBusy||!air)return;rtBusy=true;const now=Date.now();try{const N=near().filter(a=>isF(a.f)&&!(rt[a.f]&&now-rt[a.f].t<216e5)).slice(0,8);let ch=0;
    await Promise.all(N.map(async a=>{const o=rt[a.f]={t:now,s:'',ok:0};try{const q=await fetch('https://api.adsbdb.com/v0/callsign/'+encodeURIComponent(a.f),{referrerPolicy:'no-referrer'});if(q.ok){const j=await q.json(),f=j.response&&j.response.flightroute,n=x=>x&&(U.iata[x.iata_code]||x.municipality||x.iata_code);if(f&&n(f.origin)&&n(f.destination)){o.s=[n(f.origin),n(f.destination)];ch++}}else if(q.status===429)o.t=now-216e5+6e4}catch(e){o.t=now-216e5+6e4}o.ok=1}));
    if(ch){acDraw();if(tab==='air')render()}}finally{rtBusy=false}}
function rtTxt(a){const o=rt[a.f];if(o&&o.s)return o.s.join(' → ');const p=a.ph||'';let m=p.match(/^(.+)を離陸/);if(m)return m[1]+' → ？';m=p.match(/^(.+)へ着陸/);return m?'？ → '+m[1]:''}
/* 読み上げの段階（日本版と同じ3つ） */
const ACV={detail:{n:'詳細',t:'離陸・着陸・旋回・上昇・降下を、変わるたびに',say:/./,intro:1,again:3e5,same:18e4},normal:{n:'普通',t:'近づいた便の紹介と、離陸・着陸進入・待機・やり直し',say:/着陸|離陸|待機/,intro:1,again:0,same:6e5},min:{n:'最小',t:'待機と着陸やり直しだけ',say:/待機|やり直し/,intro:0,again:0,same:6e5}};
let acv=LS.g('acv','detail'),phSaid={};if(!ACV[acv])acv='detail';
const tyJ=t=>U.types[t]||t;
function acName(a){const m=/^([A-Z]{3})0*(\d+[A-Z]*)$/.exec(a.f),n=m?m[1]:'';if(!m)return'便名 '+a.f.split('').join(' ');return(al(a.f)||n.split('').join(' '))+' '+(/^\d+$/.test(m[2])?m[2]+'便':m[2].split('').join(' '))}
function acWhere(a){const d=a.d<1?'1マイル以内':'約'+Math.round(a.d)+'マイル';if(me&&!apt&&heading!=null){const c=Math.round(((a.b-heading+360)%360)/30)%12;return(c||12)+'時の方向、'+d}return dir(a.b)+'の方向、'+d}
function sayAir(){if(!voice||(window.speechSynthesis&&speechSynthesis.speaking))return;const V=ACV[acv],now=Date.now(),R=8,nw=[],ch=[];
  for(const a of near()){if(a.d>R*1.2){delete airSaid[a.x];delete phSaid[a.x];continue}if(a.d>R)continue;const ph=a.ph&&V.say.test(a.ph)?a.ph:'',o=phSaid[a.x],isN=ph&&!(o&&o.p===ph&&now-o.t<V.same);
    if(V.intro&&(!airSaid[a.x]||(V.again&&now-airSaid[a.x]>V.again))){if(isF(a.f)&&!(rt[a.f]&&rt[a.f].ok)&&!airSaid['w'+a.x]){airSaid['w'+a.x]=1;continue}nw.push([a,ph])}else if(isN)ch.push([a,ph])}
  const L=[...ch.slice(0,2),...nw.slice(0,2)];if(!L.length)return;
  say(L.map(([a,ph])=>{airSaid[a.x]=airSaid[a.x]&&!nw.some(x=>x[0]===a)?airSaid[a.x]:now;if(ph)phSaid[a.x]={p:ph,t:now};const q=rt[a.f];return[acName(a),q&&q.s?q.s[0]+'発、'+q.s[1]+'行き':'',tyJ(a.tc||''),acWhere(a),ph].filter(Boolean).join('、')}).join('。')+'。')}
// Heathrow：滑走路は東西に2本。低く降りてくる機体の向きから推定する
function lhr(){const o=U.airports[0],L=air.a.map(a=>({...a,d:dist(o[2],o[3],a.la,a.lo)})).filter(a=>a.d<20&&a.al<7000&&a.vr<-100&&Math.abs(a.la-o[2])<.05);
  const w=L.filter(a=>a.lo>o[3]&&a.tr>255&&a.tr<285),e=L.filter(a=>a.lo<o[3]&&a.tr>75&&a.tr<105);if(!w.length&&!e.length)return null;const west=w.length>=e.length;return{west,q:(west?w:e).sort((a,b)=>a.d-b.d)}}

/* ---- 洪水警報（環境庁・イングランドのみ） ---- */
const inEng=(la,lo)=>la>49.8&&la<55.85&&lo>-6.5&&lo<1.8&&!(lo<-3.1&&la>51.3&&la<53.45)&&!(la>55.1&&lo<-2.2)&&!(la<51&&lo>1.45);
const SEV={1:'重大な洪水警報',2:'洪水警報',3:'洪水注意報'};let flT=0,flSaid={};
async function loadFlood(){if(!inEng(...here())||Date.now()-flT<60000)return;flT=Date.now();const[la,lo]=here();try{const j=await getJ(`${EA}/flood-monitoring/id/floods?min-severity=3&lat=${la.toFixed(1)}&long=${lo.toFixed(1)}&dist=30`,20000);
    floods={t:Date.now(),c:[la,lo],a:(j.items||[]).filter(x=>x.severityLevel<=3).map(x=>({s:x.severityLevel,n:x.description||(x.floodArea&&x.floodArea.label)||'',r:x.riverOrSea||(x.floodArea&&x.floodArea.riverOrSea)||'',i:x.floodAreaID||x['@id']})).sort((a,b)=>a.s-b.s)};floodErr='';
    if(me)for(const f of floods.a)if(f.s<3&&!flSaid[f.i]){flSaid[f.i]=1;say('30キロ以内に'+SEV[f.s]+'が出ています。')}}catch(e){floodErr=e.message}if(tab==='car'||tab==='walk'||tab==='place')render()}
function floodH(){if(!inEng(...here()))return'<p class="s">ここはイングランドの外なので、洪水情報は出せません。</p>';if(floods&&dist(...here(),...floods.c)>12){flT=0;loadFlood();return'<p class="s">洪水警報を確認中…</p>'}if(!floods)return`<p class="s">${floodErr?'洪水警報を取れません（'+esc(floodErr)+'）':'洪水警報を確認中…'}</p>`;const a=floods.a;return(a.length?`<p class="bad"><b>30 km以内に${a.length}件の洪水情報</b></p>`+a.slice(0,5).map(f=>`<div class="row"><div class="m">${SEV[f.s]}<small>${esc(f.n)}${f.r?'（'+esc(f.r)+'）':''}</small></div></div>`).join(''):'<p class="ok">30 km以内に洪水情報なし</p>')+`<p class="s">${ago(floods.t)}確認。イングランドのみ。緊急時は999と公式情報を優先。</p>`}

/* ---- 天気 ---- */
const WX=c=>c<1?'快晴':c<3?'晴れ':c===3?'くもり':c<50?'霧':c<58?'霧雨':c<68?'雨':c<78?'雪':c<83?'にわか雨':c<87?'にわか雪':'雷雨';
async function loadWx(){try{const c=view.c,j=await getJ(`https://api.open-meteo.com/v1/forecast?latitude=${c[1].toFixed(1)}&longitude=${c[0].toFixed(1)}&current=temperature_2m,weather_code`);$('wx').textContent=WX(j.current.weather_code)+' '+Math.round(j.current.temperature_2m)+'℃'}catch(e){$('wx').textContent=''}}

/* ---- パネル ---- */
const gm=(la,lo,m)=>`https://www.google.com/maps/dir/?api=1&destination=${la},${lo}&travelmode=${m}`;
const P={
  car(){const p=[...U.cotswolds.map(c=>[c[0],c[1],c[2],c[3]]),...U.airports];return`<h2>クルマ</h2>${me?'':'<p class="s">現在地ボタンを押すと、速度と方位が出ます。操作は止まってから。</p>'}${floodH()}<h3>行き先を選ぶ（標準の地図アプリで案内）</h3>`+p.map(x=>`<a class="row" style="color:inherit;text-decoration:none" target="_blank" rel="noopener noreferrer" href="${gm(x[2],x[3],'driving')}"><div class="m">${esc(x[1])}<small>${esc(x[0])}</small></div><div class="n">${me?miTxt(dist(me.la,me.lo,x[2],x[3]))+'<small>直線</small>':''}</div></a>`).join('')+'<p class="s">ロンドン中心部には渋滞課金、市内全域には排ガス規制の課金があります。<a target="_blank" rel="noopener" href="https://tfl.gov.uk/modes/driving/">公式で確認</a></p>'},
  walk(){const[la,lo]=here(),s=ST.map(x=>[x[0],stPos(x[0])]).filter(x=>x[1]).map(x=>({n:x[0],d:dist(la,lo,...x[1]),b:brg(la,lo,...x[1])})).sort((a,b)=>a.d-b.d).slice(0,6),v=U.london.map(x=>({x,d:dist(la,lo,x[2],x[3]),b:brg(la,lo,x[2],x[3])})).sort((a,b)=>a.d-b.d).slice(0,6);
    return`<h2>${me?'現在地':'地図の中心'}の近く</h2><h3>駅</h3>${s.length?s.map(x=>`<button class="row" data-st="${esc(x.n)}">${arrow(x.b-(follow&&heading||0))}<div class="m">${esc(x.n)}<small>${dir(x.b)}</small></div>${bars(x.n)}<div class="n">${mTxt(x.d)}</div></button>`).join(''):`<p class="s">${cooking?'駅の位置を取り込んでいます（初回だけ）…':'駅の位置をまだ取れていません。'}</p>${cooking?'':'<button class="btn" data-a="coords">取り込む</button>'}`}<h3>見どころ</h3>${v.map(o=>`<button class="row" data-go="${o.x[2]},${o.x[3]},15">${arrow(o.b-(follow&&heading||0))}<div class="m">${esc(o.x[1])}<small>${esc(o.x[0])}</small></div><div class="n">${mTxt(o.d)}</div></button>`).join('')}<h3>洪水</h3>${floodH()}`},
  train(){
    if(arr){const now=Date.now();return`<button class="btn" data-a="tback">路線の一覧へ</button><h2 style="margin-top:10px">${esc(arr.n)}</h2>${arr.e?`<p class="bad">${esc(arr.e)}</p>`:''}${arr.a?arr.a.filter(x=>x.s>now-20000).slice(0,24).map(x=>`<div class="row"><i class="bar" style="background:${U.lines[x.l][2]}"></i><div class="m">${esc(x.to)}<small>${U.lines[x.l][1]}　${esc(x.p)}</small></div><div class="n">${x.s-now<45000?'<span class="hi">まもなく</span>':Math.round((x.s-now)/60000)+' 分'}</div></div>`).join('')||'<p class="s">いま発車の予定が出ていません。</p>':arr.e?'<button class="btn" data-a="arr">もう一度</button>':'<p class="s">発車案内を取っています…</p>'}${arr.t?`<p class="s">${ago(arr.t)}取得。20秒ごとに更新。Powered by TfL Open Data</p>`:''}`}
    if(lineSel){const l=lineSel,o=st&&st.l[l],s=seqMem[l],ns=s?[...new Set(s.seq.flat().map(i=>idName.get(i)).filter(Boolean))]:ST.filter(x=>stLines(x[0]).includes(l)).map(x=>x[0]);return`<button class="btn" data-a="tback">路線の一覧へ</button><h2 style="margin-top:10px">${U.lines[l][1]}</h2><p class="${good(o)?'ok':'bad'}">${esc(stTxt(o))}</p>${o?o.r.map(r=>`<p class="s" lang="en">${esc(r)}</p>`).join(''):''}<h3>駅（${ns.length}）${s?'':'　順番は未取得'}</h3>${ns.map(n=>`<button class="row" data-st="${esc(n)}"><div class="m">${esc(n)}</div>${bars(n)}</button>`).join('')}`}
    const ks=Object.keys(U.lines).sort((a,b)=>{const w=l=>(fav.includes(l)?0:2)+(st&&st.l[l]&&!good(st.l[l])?0:1);return w(a)-w(b)}),bad=st?ks.filter(l=>st.l[l]&&!good(st.l[l])).length:0;
    const hit=q?ST.filter(s=>s[0].toLowerCase().replace(/['.’]/g,'').includes(q.toLowerCase().replace(/['.’]/g,''))).slice(0,20):[];
    return`<input id="q" type="search" placeholder="駅名で探す（英語）" value="${esc(q)}" autocomplete="off" aria-label="駅名で探す">${q?hit.map(s=>`<button class="row" data-st="${esc(s[0])}"><div class="m">${esc(s[0])}</div>${bars(s[0])}</button>`).join('')||'<p class="s">見つかりません。</p>':`<h2 style="margin-top:10px">${st?bad?`<span class="bad">${bad}路線で乱れ</span>`:'<span class="ok">全路線 平常運転</span>':stErr?'運行状況を取れません':'運行状況を確認中…'}</h2>${stErr?`<p class="bad">${esc(stErr)}${st?'。前回の内容を出しています':''}</p>`:''}${ks.map(l=>{const o=st&&st.l[l];return`<div class="row" style="padding:0"><button class="row" style="border:0" data-line="${l}"><i class="bar" style="background:${U.lines[l][2]}"></i><div class="m">${U.lines[l][1]}<small>${U.lines[l][0]}</small></div><div class="n ${o?good(o)?'ok':'bad':'s'}" style="white-space:normal;max-width:45%">${o?esc(stTxt(o)):'―'}</div></button><button class="star" data-fav="${l}" aria-pressed="${fav.includes(l)}" aria-label="${U.lines[l][1]}をよく使う路線にする">${fav.includes(l)?'★':'☆'}</button></div>`}).join('')}<p class="s">${st?ago(st.t)+'取得。':''}★の路線は上に出し、乱れたら読み上げます。</p><p class="s">Powered by TfL Open Data. Contains OS data © Crown copyright and database rights 2016 and Geomni UK Map data © and database rights.</p>`}`},
  wx:()=>wxHtml(),
  air(){const ch=[me?'現在地':'地図の中心',...U.airports.map(a=>a[1])];let h=`<button class="btn" data-a="radio" aria-pressed="${radio}" style="width:100%;margin-bottom:8px${radio?';background:var(--amb);color:#1b1608':''}">${radio?'📻 飛行機ラジオ ON（押すと止める）':'📻 飛行機ラジオ（画面を消しても読み上げ）'}</button><div class="chips">${ch.map((c,i)=>`<button data-apt="${i}" aria-pressed="${apt===i}">${c}</button>`).join('')}</div><button class="btn" data-a="acv" style="width:100%;margin-bottom:4px">読み上げ：<b>${ACV[acv].n}</b><small style="display:block;color:var(--sub)">${ACV[acv].t}</small></button>`;
    if(airErr)h+=`<p class="bad">飛行機を取れません（${esc(airErr)}）。10秒後にもう一度試します。</p>`;if(!air)return h+(airErr?'':'<p class="s">飛行機を探しています…</p>');
    const L=near(),s=L.find(a=>a.x===sel);if(s)h+=`<h2 class="hi">${esc(s.f)} ${esc(al(s.f))}</h2><p>${esc(s.ty)||'機種不明'}<br>高度 ${s.al.toLocaleString()} ft　速度 ${Math.round(s.gs*1.15078)} mph<br>${rtTxt(s)?esc(rtTxt(s))+'<br>':''}<b>${esc(s.ph||'水平飛行')}</b>　${dir(s.b)}へ ${miTxt(s.d)}</p>`;
    if(apt===1){const r=lhr();h+=r?`<h2>${r.west?'西向き運用':'東向き運用'}（推定）</h2><p class="s">${r.west?'ロンドン市街の上を通って降りてきます。':'西のウィンザー側から降りてきます。'}風に向かって離着陸するため、向きは日によって変わります。</p>${r.q.length?'<h3>着陸の列</h3>'+r.q.slice(0,8).map((a,i)=>acR(a,i+1)).join(''):''}`:'<p class="s">降りてくる機体が見つからず、滑走路の向きを推定できません。</p>'}
    h+=`<h3>近い順（${L.length}機）</h3>`+(L.slice(0,25).map(a=>acR(a)).join('')||'<p class="s">この範囲に飛んでいる機体はありません。</p>');return h+`<p class="s">${ago(air.t)}取得（${esc(air.src)}）。約46マイル以内。飛び方は位置からの推定で、旋回は開いて1分ほど、待機は数分たつと分かります。遅れや抜けがあります。航路は adsbdb。JAL・ANA・BAは黄色。</p>`},
  place(){return`<h2>コッツウォルズ</h2><p class="s">羊毛で栄えた石造りの村々。ロンドンの西、列車で1時間半ほど。</p>${U.cotswolds.map(c=>`<button class="row" data-go="${c[2]},${c[3]},14"><div class="m">${esc(c[1])}<small>${esc(c[0])}</small>${esc(c[4])}<small>${esc(c[5])}</small></div></button>`).join('')}<div class="chips"><a class="btn" target="_blank" rel="noopener" href="${U.bus}">バスの公式案内</a><a class="btn" target="_blank" rel="noopener" href="${U.rail}">列車の時刻</a></div><p class="s"><b>帰りのバスは、着いたらまず確認。</b>日曜や夜は本数が減ります。</p><h2 style="margin-top:20px">ロンドン</h2>${U.london.map(c=>`<button class="row" data-go="${c[2]},${c[3]},15"><div class="m">${esc(c[1])}<small>${esc(c[0])}</small></div></button>`).join('')}<h3>この地図の近くの洪水情報</h3>${floodH()}<p class="s">${VER}　位置の履歴は残しません。地図 © OpenStreetMap / OpenFreeMap、天気 Open-Meteo</p>`}
};
const acR=(a,i)=>`<button class="row" data-ac="${esc(a.x)}">${i?`<b class="n" style="width:22px">${i}</b>`:arrow(a.b)}<div class="m ${HI.test(a.f)?'hi':''}">${esc(a.f)}<small>${esc([al(a.f),a.ty].filter(Boolean).join('　'))}</small>${rtTxt(a)?`<small>${esc(rtTxt(a))}</small>`:''}${a.ph?`<span class="ph">${esc(a.ph)}</span>`:''}</div><div class="n">${a.al.toLocaleString()} ft<small>${miTxt(a.d)}</small></div></button>`;
function render(){const p=$('panel'),y=p.scrollTop,f=document.activeElement&&document.activeElement.id==='q',c=f?$('q').selectionStart:0;if(f&&composing)return;p.innerHTML=P[tab]();p.scrollTop=y;if(tab==='wx')wxAfter();if(f&&$('q')){$('q').focus();$('q').setSelectionRange(c,c)}}
function setTab(t,quiet){const pt=tab;tab=t;B.dataset.tab=t;if(t==='car'||t==='walk'||t==='train'){mode=t;LS.s('mode',t);B.dataset.mode=t}document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.t===t));if(B.dataset.sheet==='low')B.dataset.sheet='mid';if(!quiet){render();$('panel').scrollTop=0}
  acDraw();if(t==='air'){if(map&&!sel&&!follow&&!apt&&map.getZoom()>10)map.easeTo({zoom:9,duration:700});loadAir()}if(t==='train'&&(!st||Date.now()-st.t>60000))loadSt();if(t==='walk')loadCoords();if(t==='wx'){B.dataset.sheet='high';loadTrend()}else if(B.dataset.sheet==='high'&&pt==='wx')B.dataset.sheet='mid';if(t!=='wx'&&t!=='air'&&t!=='train')loadFlood()}
let composing=false;$('panel').addEventListener('compositionstart',()=>composing=true);$('panel').addEventListener('compositionend',e=>{composing=false;q=e.target.value;render()});
$('panel').addEventListener('input',e=>{if(e.target.id==='q'&&!composing){q=e.target.value;render()}});
$('wx').onclick=()=>setTab('wx');
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.t)};
$('panel').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.wxp){wxPl=+d.wxp;LS.s('wxPl',wxPl);wxPos=null;loadTrend();render()}else if(d.a==='wx')loadTrend(true);else if(d.st)openSt(d.st);else if(d.line){showLine(d.line);$('panel').scrollTop=0}else if(d.fav){fav=fav.includes(d.fav)?fav.filter(x=>x!==d.fav):[...fav,d.fav];LS.s('fav',fav);render()}
  else if(d.go){const[a,o,z]=d.go.split(',').map(Number);fly(a,o,z);flT=0;setTimeout(loadFlood,1500)}else if(d.apt){apt=+d.apt;airRef=null;LS.s('apt',apt);sel=null;air=null;render();if(apt)fly(U.airports[apt-1][2],U.airports[apt-1][3],10);airSoon()}
  else if(d.ac){if(!apt&&!me&&!airRef)airRef=here();sel=d.ac;const a=air&&air.a.find(x=>x.x===sel);if(a)fly(a.la,a.lo,11);acDraw();render();$('panel').scrollTop=0}
  else if(d.a==='radio'){radio?radioOff():radioOn()}else if(d.a==='acv'){const k=Object.keys(ACV);acv=k[(k.indexOf(acv)+1)%k.length];LS.s('acv',acv);phSaid={};render();toast('飛行機の読み上げ：'+ACV[acv].n)}else if(d.a==='tback'){arr=null;lineSel=null;clearTimeout(arT);render()}else if(d.a==='arr')loadArr();else if(d.a==='coords'){loadCoords();render()}};
$('grip').onclick=()=>{B.dataset.sheet={low:'mid',mid:'high',high:'low'}[B.dataset.sheet]};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){clock();if(tab==='wx')loadTrend();if(tab==='air'||voice)loadAir();if(tab==='train'){loadSt();if(arr)loadArr()}}});
$('bFlood').setAttribute('aria-pressed',floodOn);st=LS.g('st',null);
function start(){
initMap();clock();setInterval(clock,5000);setTab(mode);loadWx();setInterval(loadWx,900000);setInterval(()=>{if(!document.hidden&&(tab==='train'||(voice&&fav.length)))loadSt()},60000);setInterval(()=>{if(me||tab==='car')loadFlood()},900000);setInterval(()=>{if(tab==='walk'&&me)render()},5000);setInterval(()=>{if(tab==='wx'&&!document.hidden)loadTrend()},60000);
}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
