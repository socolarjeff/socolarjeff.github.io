
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const journey=$('journey'),world=$('world'),portrait=$('portrait'),laptop=$('laptop-area'),rail=$('file-rail'),hero=$('hero-copy'),catalogue=$('catalogue-copy'),contact=$('contact-copy'),aside=$('contact-aside'),overlay=$('case-overlay'),caseScroll=$('case-scroll'),screen=$('screen-surface'),photo=portrait.querySelector('img');
let current='squishy', busy=false, opener=null, lastState='hero';
const idCard=$('id-card'),idFront=$('id-flip-front'),idBack=$('id-back'),idFlipBack=$('id-flip-back');
let idFlipped=false;
const swing=$('id-swing');
// On desktop the hanger has its own stage anchor, independent of the card's scroll pose.
const hanger=swing.querySelector('.id-hanger');
const hangerTrack=document.createElement('div');
hangerTrack.className='id-hanger-track';
hangerTrack.hidden=true;
hangerTrack.setAttribute('aria-hidden','true');
const hangerSwing=document.createElement('div');
hangerSwing.className='id-swing';
hangerTrack.append(hangerSwing);
portrait.before(hangerTrack);
let desktopDetached=false;
function syncHanger(small){
  if(small){
    if(hanger.parentNode!==swing)swing.prepend(hanger);
    hangerTrack.hidden=true;
    desktopDetached=false;
  }else{
    if(hanger.parentNode!==hangerSwing)hangerSwing.append(hanger);
    hangerTrack.hidden=false;
  }
}
const swingReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// Two spring axes: angular swing and radial stretch, sharing a fixed ceiling anchor.
let swingAngle=0,swingVelocity=0,extension=0,extensionVelocity=0,swingFrame=0,swingTime=0;
let dragId=null,dragX=0,dragY=0,dragBaseX=0,dragBaseY=0,dragReach=0,dragLastTime=0,dragMoved=false,suppressClick=false;
const deg=Math.PI/180;
function paintSwing(){
  for(const el of [swing,hangerSwing]){
    el.style.setProperty('--id-swing-angle',swingAngle.toFixed(2)+'deg');
    el.style.setProperty('--id-extension',extension.toFixed(2)+'px');
  }
}
function resetIdSwing(){
  if(swingFrame)cancelAnimationFrame(swingFrame);
  swingFrame=0;swingTime=0;swingAngle=0;swingVelocity=0;extension=0;extensionVelocity=0;
  if(dragId!==null){
    const pointer=dragId;dragId=null;suppressClick=true;
    if(idFront.hasPointerCapture?.(pointer))idFront.releasePointerCapture(pointer);
  }
  paintSwing();
}
function swingLimit(){return innerWidth<=690?22:34}
function stretchLimit(){return Math.min(innerWidth<=690?90:150,innerHeight*(innerWidth<=690?.11:.17))}
function compressionLimit(){return innerWidth<=690?46:70}
function canSwing(){return !swingReduced()&&!desktopDetached&&!idFlipped&&!portrait.inert&&lastState==='hero'}
function updateElasticReady(){portrait.classList.toggle('id-elastic-ready',canSwing())}
function animateSwing(now){
  swingFrame=0;
  if(!canSwing()){resetIdSwing();return;}
  if(dragId!==null)return;
  const dt=swingTime?Math.min(1.65,Math.max(.5,(now-swingTime)/16.667)):1;
  swingTime=now;
  // Damped springs overshoot gently after release, then settle to the exact resting pose.
  swingVelocity+=(-.038*swingAngle-.135*swingVelocity)*dt;
  extensionVelocity+=(-.052*extension-.18*extensionVelocity)*dt;
  swingAngle=clamp(swingAngle+swingVelocity*dt,-swingLimit(),swingLimit());
  extension=clamp(extension+extensionVelocity*dt,-compressionLimit(),stretchLimit());
  if(Math.abs(swingAngle)<.045&&Math.abs(swingVelocity)<.025&&Math.abs(extension)<.25&&Math.abs(extensionVelocity)<.12){resetIdSwing();return;}
  paintSwing();swingFrame=requestAnimationFrame(animateSwing);
}
function resumeSwing(){if(!swingFrame&&canSwing()){swingTime=0;swingFrame=requestAnimationFrame(animateSwing)}}
function nudgeSwing(force){if(!canSwing()||dragId!==null)return;swingVelocity+=force;resumeSwing()}
idFront.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')nudgeSwing(.65)});
idFront.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')nudgeSwing(-.30)});
idFront.addEventListener('pointerdown',e=>{
  if(dragId!==null)return;
  suppressClick=false;
  if(!canSwing()||(e.pointerType==='mouse'&&e.button!==0))return;
  if(swingFrame)cancelAnimationFrame(swingFrame);
  swingFrame=0;dragId=e.pointerId;dragX=e.clientX;dragY=e.clientY;dragMoved=false;swingVelocity=0;extensionVelocity=0;
  // Measure the resting tether and use the badge midpoint as the drag target.
  dragReach=Math.max(80,hanger.offsetHeight-extension)+idCard.offsetHeight*.5;
  const reach=dragReach+extension,angle=swingAngle*deg;
  dragBaseX=-Math.sin(angle)*reach;dragBaseY=Math.cos(angle)*reach;dragLastTime=e.timeStamp;
  idFront.setPointerCapture?.(e.pointerId);
});
idFront.addEventListener('pointermove',e=>{
  if(e.pointerId!==dragId)return;
  const dx=e.clientX-dragX,dy=e.clientY-dragY;
  if(Math.hypot(dx,dy)>7)dragMoved=true;
  if(!dragMoved)return;
  // Account for the badge's slight resting tilt, then solve angle and radial extension.
  const tilt=1.35*deg;
  const x=dragBaseX+dx*Math.cos(tilt)+dy*Math.sin(tilt);
  const y=Math.max(dragReach*.35,dragBaseY-dx*Math.sin(tilt)+dy*Math.cos(tilt));
  const nextExtension=clamp(Math.hypot(x,y)-dragReach,-compressionLimit(),stretchLimit());
  const reach=dragReach+nextExtension;
  const anchorX=portrait.offsetLeft+portrait.offsetWidth*.5;
  const leftLimit=Math.asin(clamp((anchorX-36)/reach,0,1))/deg;
  const rightLimit=Math.asin(clamp((innerWidth-anchorX-36)/reach,0,1))/deg;
  const nextAngle=clamp(-Math.atan2(x,y)/deg,-Math.min(swingLimit(),rightLimit),Math.min(swingLimit(),leftLimit));
  const dt=clamp((e.timeStamp-dragLastTime)/16.667,.5,4);
  swingVelocity=clamp((nextAngle-swingAngle)/dt,-4,4);
  extensionVelocity=clamp((nextExtension-extension)/dt,-18,18);
  swingAngle=nextAngle;extension=nextExtension;dragLastTime=e.timeStamp;paintSwing();
});
function releaseId(e,cancelled=false){
  if(e.pointerId!==dragId)return;
  suppressClick=dragMoved||cancelled;
  if(cancelled||e.timeStamp-dragLastTime>85){swingVelocity=0;extensionVelocity=0;}
  dragId=null;
  if(idFront.hasPointerCapture?.(e.pointerId))idFront.releasePointerCapture(e.pointerId);
  resumeSwing();
}
idFront.addEventListener('pointerup',e=>releaseId(e));
idFront.addEventListener('pointercancel',e=>releaseId(e,true));
idFront.addEventListener('lostpointercapture',e=>releaseId(e,true));

function setIdFlipped(next,focus=true){
  idFlipped=Boolean(next);
  if(idFlipped)resetIdSwing();
  idCard.classList.toggle('is-flipped',idFlipped);
  portrait.classList.toggle('id-expanded',idFlipped);
  portrait.classList.toggle('id-compact',idFlipped&&(innerWidth<=690||lastState!=='hero'));
  idBack.inert=!idFlipped;
  idFront.inert=idFlipped;
  idBack.setAttribute('aria-hidden',String(!idFlipped));
  idFront.setAttribute('aria-hidden',String(idFlipped));
  idFront.setAttribute('aria-expanded',String(idFlipped));
  idFront.tabIndex=idFlipped?-1:0;
  updateElasticReady();
  if(focus)(idFlipped?idFlipBack:idFront).focus({preventScroll:true});
}
idFront.addEventListener('click',e=>{if(suppressClick&&e?.detail!==0){suppressClick=false;return;}suppressClick=false;setIdFlipped(true)});
idFlipBack.addEventListener('click',()=>setIdFlipped(false));
idBack.addEventListener('click',e=>{if(!e.target.closest('a,button'))setIdFlipped(false)});
idFront.setAttribute('aria-controls','id-back');
setIdFlipped(false,false);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&idFlipped&&!overlay.classList.contains('open')){
    e.preventDefault();setIdFlipped(false);
  }
});

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const setProject=id=>{
 if(!data[id]||busy)return;current=id;const d=data[id];
 document.querySelectorAll('.rail-item').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)));
 $('active-title').textContent=d.name;$('active-title').dataset.project=id;$('active-description').textContent=d.short;$('active-role').textContent=d.role;
 $('screen-cover').dataset.id=id;$('cover-title').src=projectLogos[id];$('cover-title').alt=d.name;$('screen-label').textContent=d.label;
};
document.querySelectorAll('.rail-item').forEach(b=>b.addEventListener('click',()=>{setProject(b.dataset.id);compute();requestRender()}));
const node=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
const assetDialog=$('asset-dialog'),assetImage=$('asset-full-image'),assetViewScroll=$('asset-view-scroll');
let assetOpener=null;
function openAsset(key,button){
 const a=workAssets[key];if(!a)return;
 assetOpener=button;assetImage.src=a.src;assetImage.alt=a.title;
 $('asset-dialog-title').textContent=a.title;$('asset-dialog-caption').textContent=a.caption||'';
 assetDialog.classList.remove('actual');$('asset-size').textContent='Full size';
 assetDialog.showModal();assetViewScroll.scrollTop=0;assetViewScroll.scrollLeft=0;$('asset-close').focus({preventScroll:true});
}
$('asset-close').addEventListener('click',()=>assetDialog.close());
$('asset-size').addEventListener('click',()=>{
 const actual=!assetDialog.classList.contains('actual');assetDialog.classList.toggle('actual',actual);
 $('asset-size').textContent=actual?'Fit image':'Full size';assetViewScroll.scrollTop=0;assetViewScroll.scrollLeft=0;
});
assetDialog.addEventListener('close',()=>{assetImage.removeAttribute('src');if(assetOpener&&assetOpener.isConnected)assetOpener.focus({preventScroll:true});assetOpener=null;});
const fillCase=()=>{
 const d=data[current],c=workCases[current];
 $('case-index').textContent='File '+d.num+' / '+d.focus;
 $('case-title').textContent=c.title;$('case-title').dataset.project=current;
 $('case-tagline').textContent=c.tagline;$('case-summary').textContent=c.intro;
 $('case-project').textContent=c.org;$('case-involvement').textContent=c.role;$('case-period').textContent=c.period;
 const mark=$('case-brand-mark');mark.src=caseMarks[current]||projectLogos[current];mark.alt=c.title+' brand mark';mark.dataset.project=current;
 const statBox=$('case-stats');statBox.replaceChildren();statBox.hidden=!c.stats;
 if(c.stats){
  const row=node('div','case-stat-row');
  c.stats.forEach(stat=>{const item=node('div','case-stat');item.append(node('strong','',stat.value),node('span','',stat.label));row.append(item)});
  statBox.append(row,node('p','case-stat-note',c.statsNote));
 }
 const sectionBox=$('case-sections');sectionBox.replaceChildren();
 c.groups.forEach(g=>{
  const section=node('section','case-section'),header=node('header','case-section-head');
  header.append(node('h3','',g.title),node('p','',g.copy));section.append(header);
  if(g.figures.length){
   const gallery=node('div','case-gallery gallery-'+g.layout);
   g.figures.forEach(({key,wide})=>{
    const a=workAssets[key],figure=node('figure','case-figure'+(wide?' wide':''));
    const btn=node('button','asset-view');btn.type='button';btn.setAttribute('aria-label','Enlarge '+a.title);
    const im=node('img');im.src=a.src;im.alt=a.title;im.width=a.w;im.height=a.h;im.loading='lazy';im.decoding='async';
    btn.append(im);btn.addEventListener('click',()=>openAsset(key,btn));
    const cap=node('figcaption','asset-caption');cap.append(node('strong','',a.title));if(a.caption)cap.append(node('span','',a.caption));
    figure.append(btn,cap);gallery.append(figure);
   });
   section.append(gallery);
  }
  if(g.note)section.append(node('p','case-asset-note',g.note));
  sectionBox.append(section);
 });
 $('case-closing').textContent=c.closing;
};

let maxScroll=1, startY=0, requestPending=false;
let mobileProgress=null,mobileFrameTime=0,mobileGeometry=null,catalogueGeometry=null;
let catalogueMeasure=null;
function longestCatalogueBottom(stageHeight){
  // Measure each actual title/description/role layout at this viewport.
  // Keep the selected text intact before the browser paints; the resulting
  // reserved region is shared by every mobile project (including the longest).
  const key=[innerWidth,stageHeight,catalogue.offsetWidth,catalogue.offsetTop,
    matchMedia('(max-height:680px)').matches].join(':');
  if(catalogueMeasure?.key===key)return catalogueMeasure.bottom;
  const title=$('active-title'),desc=$('active-description'),role=$('active-role');
  const original=[title.textContent,title.dataset.project,desc.textContent,role.textContent];
  let bottom=catalogue.offsetTop+catalogue.offsetHeight;
  try{
    for(const [id,d] of Object.entries(data)){
      title.textContent=d.name;title.dataset.project=id;
      desc.textContent=d.short;role.textContent=d.role;
      bottom=Math.max(bottom,catalogue.offsetTop+catalogue.offsetHeight);
    }
  }finally{
    title.textContent=original[0];
    if(original[1]===undefined)delete title.dataset.project;else title.dataset.project=original[1];
    desc.textContent=original[2];role.textContent=original[3];
  }
  catalogueMeasure={key,bottom};
  return bottom;
}
function mobileLaptopPose(t,g,c){
  const {lh:height,laptopTop,stageHeight,contactBottom}=g;
  const origin=height*.6;
  const workBottom=c.railTop-12;
  const workCopyBottom=Math.max(c.headerHeight+10,c.copyBottom+12);
  const workScale=clamp((workBottom-workCopyBottom)/height,.18,1);
  // Enter once and stay in the same fitted pose for every project selection.
  const entry=smooth(.20,.42,t);
  const entryScale=workScale*(.86+.14*entry);
  const entryTop=workBottom-height*entryScale;
  // Work -> Connection: interpolate directly between the two final poses.
  // No second fitting pass while the rail fades; this prevents a hop or resize reversal.
  const exit=smooth(.75,.97,t);
  const closeTop=Math.max(contactBottom+16,stageHeight*.49);
  const closeScale=clamp((stageHeight-58-closeTop)/height,.18,.93);
  const scale=entryScale+(closeScale-entryScale)*exit;
  const top=entryTop+(closeTop-entryTop)*exit;
  return {scale,y:top-laptopTop-origin*(1-scale),top,bottom:top+height*scale};
}
function compute(){
  startY=journey.getBoundingClientRect().top+window.scrollY;
  const small=innerWidth<=690;
  // 100svh is stable while a phone browser's toolbar expands/collapses.
  // Measure that stage, not innerHeight, so progress and the final laptop position stay put.
  const stageHeight=small?(world.offsetHeight||innerHeight):innerHeight;
  maxScroll=Math.max(1,journey.offsetHeight-stageHeight);
  mobileGeometry=small?{stageHeight,lh:Math.max(1,laptop.offsetHeight),laptopTop:laptop.offsetTop,contactBottom:contact.offsetTop+contact.offsetHeight}:null;
  // Measure the actual project rail (including its label and wrapped titles).
  // Offset geometry does not include the existing animated transforms.
  catalogueGeometry={
    height:Math.max(1,laptop.offsetHeight),top:laptop.offsetTop,
    railTop:rail.offsetTop,copyBottom:small?longestCatalogueBottom(stageHeight):catalogue.offsetTop+catalogue.offsetHeight,
    headerHeight:document.querySelector('.topbar')?.offsetHeight||(small?60:78)
  };
}
function motionProgress(target,small,now){
  if(!small||reduced()){mobileProgress=null;mobileFrameTime=0;return target;}
  if(mobileProgress===null||!Number.isFinite(now)){mobileProgress=target;mobileFrameTime=0;return target;}
  const dt=mobileFrameTime?Math.min(48,Math.max(1,now-mobileFrameTime)):16.667;
  mobileFrameTime=now;
  // Time-based damping smooths irregular native scroll events without a separate CSS animation.
  mobileProgress+=(target-mobileProgress)*(1-Math.exp(-dt/65));
  if(Math.abs(target-mobileProgress)<.00035)mobileProgress=target;
  return mobileProgress;
}
function pos(){return clamp((window.scrollY-startY)/maxScroll)};
// Compress the static Work plateau more than the surrounding cinematic transitions.
const sceneT=[0,.42,.70,1],sceneP=[0,.48,.66,1];
function mapScene(value,from,to){
  const x=clamp(value);
  for(let i=1;i<from.length;i++){
    if(x<=from[i])return to[i-1]+(to[i]-to[i-1])*(x-from[i-1])/(from[i]-from[i-1]);
  }
  return 1;
}
function sceneProgress(p){return mapScene(p,sceneP,sceneT)}
function scenePosition(t){return mapScene(t,sceneT,sceneP)}
function go(t){compute();window.scrollTo({top:startY+maxScroll*scenePosition(t),behavior:reduced()?'instant':'smooth'});}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(parseFloat(b.dataset.go))));
$('brand-home').addEventListener('click',e=>{e.preventDefault();go(0)});
function render(now){requestPending=false;const target=pos(),small=innerWidth<=690,p=motionProgress(target,small,now),t=sceneProgress(p);
 const hOut=smooth(.06,.30,t),catIn=smooth(.19,.42,t),catOut=smooth(.70,.88,t), conIn=smooth(.72,.95,t);
 const hAlpha=1-hOut,cAlpha=catIn*(1-catOut),endAlpha=conIn;
 hero.style.opacity=hAlpha;hero.style.transform=`translateY(${small?0:-42}%) translateY(${-hOut*46}px)`;hero.style.pointerEvents=hAlpha>.55?'auto':'none';hero.inert=hAlpha<=.55;hero.setAttribute('aria-hidden',String(hAlpha<=.55));
 catalogue.style.opacity=cAlpha;catalogue.style.transform=small?`translate3d(0,${(1-catIn)*30-catOut*18}px,0)`:`translateY(${-24*cAlpha}px)`;catalogue.style.pointerEvents=cAlpha>.65?'auto':'none';catalogue.setAttribute('aria-hidden',cAlpha>.5?'false':'true');
 contact.style.opacity=endAlpha;contact.style.transform=small?`translate3d(0,${(1-endAlpha)*24}px,0)`:'translateY(-50%)';contact.style.pointerEvents=endAlpha>.65?'auto':'none';contact.setAttribute('aria-hidden',endAlpha>.5?'false':'true');
 aside.style.opacity=0;
 const catMode=smooth(.15,.43,t),closingMode=smooth(.7,.97,t);
 let idVisible;
 syncHanger(small);
 if(small){
   // Pull the whole hanging assembly straight up, behind the header, without
   // fading, scaling, or sliding it sideways. Scroll reversal lowers it again.
   const retract=smooth(.045,.265,t);
   const stageHeight=mobileGeometry?mobileGeometry.stageHeight:(world.offsetHeight||innerHeight);
   const lift=-(stageHeight+24)*retract;
   portrait.style.transform=`translate3d(0,${lift}px,0)`;
   portrait.style.opacity=1;
   portrait.style.visibility=retract>=1?'hidden':'visible';
   portrait.style.setProperty('--hanger-fade','1');
   idVisible=retract<.08;
   if(retract>=.08&&(swingFrame||swingAngle||extension||dragId!==null))resetIdSwing();
 }else{
   // Retract the strap vertically before the card travels into its archive pose.
   // The same scroll progress reverses the motion when returning to the hero.
   const retract=smooth(.045,.18,t);
   desktopDetached=retract>0;
   if(desktopDetached&&(swingFrame||swingAngle||extension||dragId!==null))resetIdSwing();
   hangerTrack.style.translate=`0 ${-(hangerTrack.offsetTop+24)*retract}px`;
   hangerTrack.style.visibility=retract>=1?'hidden':'visible';
   const prW=portrait.getBoundingClientRect().width||300;
   const pTranslateX=Math.min(210,Math.max(0,Math.min(176,innerWidth*.10)+(portrait.offsetWidth||prW)*.29-24))*catMode+30*closingMode;
   const pTranslateY=260*catMode+60*closingMode;
   const pScale=1-.58*catMode+.02*closingMode;
   portrait.style.transform=`translate(${pTranslateX}px,${pTranslateY}px) scale(${pScale}) rotate(${catMode*-8}deg)`;
   portrait.style.opacity=1-closingMode;
   portrait.style.visibility='';
   idVisible=(1-closingMode)>.25;
 }
 if(idFlipped&&!idVisible)setIdFlipped(false,false);
 portrait.inert=!idVisible;
 portrait.style.pointerEvents=idVisible?'auto':'none';
 idFront.tabIndex=idVisible&&!idFlipped?0:-1;
 if(idFlipped)portrait.classList.toggle('id-compact',small||t>=.30);

 const lAlpha=smooth(.17,.37,t),lSlide=1-smooth(.24,.48,t);
 laptop.style.opacity=lAlpha;
 let laptopScale,laptopY;
 if(small&&mobileGeometry&&catalogueGeometry){
   const pose=mobileLaptopPose(t,mobileGeometry,catalogueGeometry);
   laptopScale=pose.scale;laptopY=pose.y;
 }else{
   // Preserve the existing desktop composition and its independent fit.
   const lh=Math.max(1,laptop.offsetHeight);
   const closeScale=.88;
   const closeY=innerHeight*.51-laptop.offsetTop-lh*(.6-.1*closeScale);
   const rawScale=(.87+.13*catMode)*(1+(closeScale-1)*closingMode);
   const rawY=55*lSlide+closeY*closingMode;
   laptopScale=rawScale;laptopY=rawY;
   if(catalogueGeometry&&cAlpha>0){
     const {height,top,railTop,headerHeight}=catalogueGeometry;
     const origin=height*.6;
     const bottom=railTop-20;
     const minTop=headerHeight+24;
     const scale=Math.min(rawScale,Math.max(.18,(bottom-minTop)/height));
     const preferredTop=top+origin*(1-scale)+rawY;
     const fittedTop=Math.min(bottom-height*scale,Math.max(minTop,preferredTop));
     const fittedY=fittedTop-top-origin*(1-scale);
     const fit=smooth(0,.30,cAlpha);
     laptopScale=rawScale+(scale-rawScale)*fit;
     laptopY=rawY+(fittedY-rawY)*fit;
   }
 }
 laptop.style.transform=small?`translate3d(0,${laptopY}px,0) scale(${laptopScale})`:
     `translateY(${laptopY}px) scale(${laptopScale}) rotateX(${lSlide*4}deg)`;
 $('screen-rest').style.opacity=smooth(.79,.95,t);
 screen.style.cursor=closingMode>.65?'default':'zoom-in';

 const interactive=cAlpha>.58;
 laptop.classList.toggle('interactive',interactive);
 screen.tabIndex=interactive?0:-1;
 rail.style.opacity=cAlpha;rail.classList.toggle('interactive',interactive);rail.inert=!interactive;rail.setAttribute('aria-hidden',String(!interactive));
 rail.querySelectorAll('button').forEach(b=>{b.tabIndex=interactive?0:-1});
 $('open-file').tabIndex=interactive?0:-1;
 contact.querySelector('a').tabIndex=endAlpha>.7?0:-1;
 const state=t<.30?'hero':t<.77?'catalogue':'contact';
 $('scene-count').textContent=state==='hero'?'01 / 03':state==='catalogue'?'02 / 03':'03 / 03';
 $('scene-name').textContent=state==='hero'?'THE PERSON':state==='catalogue'?'THE WORK':'THE CONNECTION';
 $('progress-fill').style.width=(t*100)+'%';
 $('scroll-hint').textContent=t>.94?'END OF THE ARCHIVE':t>.7?'THE NEXT CONNECTION':t>.24?'EXPLORE A CASE FILE':'SCROLL TO EXPLORE';
 document.querySelectorAll('nav [data-go]').forEach(b=>b.setAttribute('aria-current',String((state==='hero'&&b.dataset.go==='0')||(state==='catalogue'&&b.dataset.go==='.52')||(state==='contact'&&b.dataset.go==='1'))));
 lastState=state;
 updateElasticReady();
 if(small&&!reduced()&&p!==target)requestRender();
}
function requestRender(){if(!requestPending){requestPending=true;requestAnimationFrame(render)}}
window.addEventListener('scroll',requestRender,{passive:true});window.addEventListener('resize',()=>{compute();requestRender()});
function sourceTransform(){
  const r=screen.getBoundingClientRect(),small=innerWidth<=690;
  const w=small?(overlay.offsetWidth||innerWidth):innerWidth,h=small?(overlay.offsetHeight||innerHeight):innerHeight;
  return `translate(${r.left}px,${r.top}px) scale(${r.width/w},${r.height/h})`;
}
function setCaseMotion(active){
  if(active){
    $('case-motion-cover').dataset.id=current;
    $('case-motion-logo').src=projectLogos[current];
  }
  overlay.classList.toggle('mobile-motion',active);
  caseScroll.inert=active;
}
function enter(){
  if(busy||overlay.classList.contains('open')||lastState!=='catalogue')return;
  if(idFlipped)setIdFlipped(false,false);
  busy=true;opener=document.activeElement;fillCase();caseScroll.scrollTop=0;
  const mobileMotion=innerWidth<=690&&!reduced();
  if(mobileMotion)setCaseMotion(true);
  overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');document.body.classList.add('lock');
  overlay.style.transition='none';overlay.style.transform=sourceTransform();overlay.style.borderRadius='4px';overlay.getBoundingClientRect();
  const duration=mobileMotion?560:850;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    overlay.style.transition=reduced()?'none':`transform ${duration}ms cubic-bezier(.45,0,.18,1),border-radius ${duration}ms ease`;
    overlay.style.transform='translate(0,0) scale(1)';overlay.style.borderRadius='0';
    setTimeout(()=>{if(mobileMotion)setCaseMotion(false);busy=false;$('close-case').focus({preventScroll:true})},reduced()?20:duration+20);
  }));
}
function exit(){
  if(busy||!overlay.classList.contains('open'))return;
  busy=true;
  const mobileMotion=innerWidth<=690&&!reduced();
  function finish(){
    overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');overlay.style.transition='none';overlay.style.transform='none';
    if(mobileMotion){caseScroll.scrollTop=0;setCaseMotion(false);}
    document.body.classList.remove('lock');busy=false;(opener&&opener.isConnected?opener:$('open-file')).focus({preventScroll:true});
  }
  if(mobileMotion){
    // Crossfade from the currently viewed section rather than snapping back to its top.
    setCaseMotion(true);
    setTimeout(()=>{
      overlay.style.transition='transform 480ms cubic-bezier(.35,0,.2,1),border-radius 480ms ease';
      overlay.style.transform=sourceTransform();overlay.style.borderRadius='4px';
      setTimeout(finish,500);
    },130);
  }else{
    caseScroll.scrollTop=0;
    overlay.style.transition=reduced()?'none':'transform 720ms cubic-bezier(.35,0,.2,1),border-radius 720ms ease';
    overlay.style.transform=sourceTransform();overlay.style.borderRadius='4px';
    setTimeout(finish,reduced()?20:740);
  }
}
$('open-file').addEventListener('click',enter);
screen.addEventListener('click',enter);screen.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enter()}});
$('close-case').addEventListener('click',exit);$('case-end-close').addEventListener('click',exit);
document.addEventListener('keydown',e=>{if(assetDialog.open||!overlay.classList.contains('open'))return;if(e.key==='Escape'){e.preventDefault();exit()}if(e.key==='Tab'&&!busy){const all=[...overlay.querySelectorAll('button,a[href]')].filter(el=>!el.disabled&&!el.hidden);if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all[all.length-1].focus()}else if(!e.shiftKey&&document.activeElement===all[all.length-1]){e.preventDefault();all[0].focus()}}});

const personPanel=$('person-overlay'),personScroll=$('person-scroll'),personOpen=$('open-person'),personClose=$('close-person');
const main=document.querySelector('main'),topbar=document.querySelector('.topbar');
let personOpener=null;
function openPerson(){
  if(!personPanel.hidden||overlay.classList.contains('open')||busy)return;
  if(idFlipped)setIdFlipped(false,false);
  personOpener=document.activeElement; personPanel.hidden=false; personScroll.scrollTop=0;
  main.inert=true; topbar.inert=true; document.body.classList.add('lock');
  personClose.focus({preventScroll:true});
}
function closePerson(toWork=false){
  if(personPanel.hidden)return;
  personPanel.hidden=true;main.inert=false;topbar.inert=false;document.body.classList.remove('lock');
  if(toWork){go(.52);document.querySelector('nav [data-go=".52"]').focus({preventScroll:true});}
  else (personOpener||personOpen).focus({preventScroll:true});
}
personOpen.addEventListener('click',openPerson);
personClose.addEventListener('click',()=>closePerson());
$('person-to-work').addEventListener('click',()=>closePerson(true));
document.addEventListener('keydown',e=>{
  if(personPanel.hidden)return;
  if(e.key==='Escape'){e.preventDefault();closePerson();return;}
  if(e.key==='Tab'){
    const items=[...personPanel.querySelectorAll('button,a[href]')];
    if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus();}
    else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus();}
  }
});

if(location.hash==='#work'||location.hash==='#catalogue')setTimeout(()=>go(.52),80);
else if(location.hash==='#contact')setTimeout(()=>go(1),80);
setProject('squishy');compute();render();
if(canSwing())nudgeSwing(.9);
})();
