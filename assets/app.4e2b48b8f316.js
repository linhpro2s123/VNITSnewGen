
const ASSET={"1":"assets/vnits-social.webp","2":"assets/vnits-6de479c098398e.webp","3":"assets/vnits-fdca12987ac56c.webp","4":"assets/vnits-9a88dea37e510b.webp","5":"assets/vnits-3ac59a90faa4d5.webp","6":"assets/vnits-855f9b3362ecdb.webp"};
const solutionData=[['Hạ tầng mạng','LAN, WAN, Wi-Fi, VPN, chuyển mạch và định tuyến cho doanh nghiệp.'],['Máy chủ & Data Center','Máy chủ, lưu trữ, giải pháp phòng server và nâng cấp hạ tầng dữ liệu.'],['An ninh mạng','Firewall, kiểm soát truy cập, bảo mật hệ thống và dữ liệu.'],['Camera AI & Giám sát','CCTV, nhận diện thông minh và giám sát tập trung.'],['Tự động hóa','Cổng tự động, nhận diện phương tiện và tích hợp hệ thống công nghiệp.'],['Sao lưu & Khôi phục','Backup, Disaster Recovery và bảo vệ dữ liệu.']];
const projectData=[['NewLandVJ Long An','Hạ tầng IT & Camera',1,'Thi công hạ tầng mạng, máy chủ, camera, Wi-Fi và VoIP cho nhà xưởng.'],['Unitex – STK Group','Network & Security',2,'Cung cấp và lắp đặt thiết bị mạng, Wi-Fi, tường lửa và camera giám sát.'],['Cảng Nam Đình Vũ','AI & Automation',3,'Tích hợp cổng tự động với camera AI nhận diện biển số và container.'],['Petrolimex Tây Ninh','Network & POS',4,'Triển khai hệ thống mạng và giải pháp POS cho chuỗi cửa hàng xăng dầu.'],['Trung tâm dữ liệu Tây Ninh','Data Center',5,'Nâng cấp hạ tầng lưu trữ, bảo mật và thiết bị lưu điện.'],['Bodynits Tiền Giang','Office Infrastructure',6,'Xây dựng hạ tầng mạng, camera, NAS và thiết bị hội nghị cho văn phòng.']];
const vpBase=JSON.parse(document.getElementById('vnits-projects').textContent), vpKey='vnits-projects:'+(vpBase?.rev||'base');
let vpData=vpBase;
if(vpData?.list?.length){Object.assign(ASSET,vpData.images);projectData.splice(0,projectData.length,...vpData.list);window.vpCustom=true}
const projectExtra={"1":{"value":"Dự án hạ tầng CNTT","place":"Long An","client":"NewLandVJ Long An","tech":"CCTV System, Network Infrastructure, WiFi System","items":"Hạ tầng mạng\nMáy chủ\nHệ thống CCTV","detail":""},"2":{"value":"Dự án hạ tầng CNTT","place":"Việt Nam","client":"Unitex - STK Group","tech":"Cisco Switch, Aruba AP, SonicWall Firewall","items":"Thiết bị chuyển mạch Cisco\nAP Aruba\nTường lửa SonicWall","detail":""},"3":{"value":"Dự án lớn","place":"Hải Phòng","client":"Cảng Nam Đình Vũ","tech":"Camera AI, Hệ thống máy chủ, Thiết bị công nghiệp","items":"Hệ thống cổng tự động\nCamera AI nhận diện\nPhân tích hình ảnh","detail":""},"4":{"value":"Dự án quy mô lớn","place":"Tây Ninh","client":"Petrolimex Tây Ninh","tech":"Network Equipment, POS System, Payment System","items":"Hệ thống mạng 150+ cửa hàng\nMáy tính POS\nHệ thống không tiền mặt","detail":""},"5":{"value":"Dự án chính phủ","place":"Tây Ninh","client":"Văn phòng Tỉnh uỷ Tây Ninh","tech":"Data Center Infrastructure","items":"Hạ tầng lưu trữ\nHạ tầng hệ thống\nThiết bị nguồn điện","detail":""},"6":{"value":"Dự án văn phòng","place":"Tiền Giang","client":"Bodynits Tiền Giang","tech":"Aruba Switch, Logitech Conference, Synology NAS","items":"Thiết bị chuyển mạch Aruba\nHệ thống camera giám sát\nThiết bị hội nghị Logitech","detail":""}};
projectData.forEach(d=>d[4]=d[4]||{...(projectExtra[d[2]]||{})});

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)}, range=(x,a,b)=>ease((x-a)/(b-a)), mix=(a,b,t)=>a+(b-a)*t;
const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c]));
$$('img[data-img]').forEach(e=>e.src=ASSET[e.dataset.img]);$$('[data-bg]').forEach(e=>e.style.backgroundImage='url("'+ASSET[e.dataset.bg]+'")');
if(!$('#solution-list').children.length)$('#solution-list').innerHTML=solutionData.map((d,i)=>'<button class="solution-item" data-sol="'+i+'"><div><span class="num">0'+(i+1)+'</span><h3>'+escapeText(d[0])+'</h3><p>'+escapeText(d[1])+'</p></div><span class="plus" aria-hidden="true">↗</span></button>').join('');
if(window.vpCustom||!$('#project-grid').children.length)$('#project-grid').innerHTML=projectData.map((d,i)=>'<button class="project-card" data-project="'+i+'"><img loading="lazy" src="'+ASSET[d[2]]+'" alt="'+escapeText(d[0])+'"><div class="project-info"><small>'+escapeText(d[1])+'</small><h3>'+escapeText(d[0])+'</h3><p>'+escapeText(d[3])+'</p></div></button>').join('');
$$('[data-project] img').forEach((e,i)=>{e.decoding='async';e.loading='lazy';e.src=ASSET[projectData[i][2]]});
function projectInfo(x,full){
 const list=(v,sep)=>String(v||'').split(sep).map(t=>t.trim()).filter(Boolean),tech=list(x.tech,','),items=list(x.items,'\n'),n=full?99:3;
 const tags=tech.slice(0,n).map(t=>'<span class="tag">'+escapeText(t)+'</span>').join('')+(tech.length>n?'<span class="tag">+'+(tech.length-n)+'</span>':'');
 const rows=items.slice(0,n).map(t=>'<span class="li">'+escapeText(t)+'</span>').join('')+(items.length>n?'<span class="more">+'+(items.length-n)+' hạng mục khác</span>':'');
 return (x.client?'<b>Khách hàng</b>'+escapeText(x.client):'')+(tags?'<b>Công nghệ chính</b>'+tags:'')+(rows?'<b>Hạng mục chính</b>'+rows:'')+(full&&x.detail?'<b>Thông tin chi tiết</b><span class="detail">'+escapeText(x.detail)+'</span>':'');
}
const projectMeta=x=>x.value||x.place?'<span class="meta"><strong>'+escapeText(x.value||'')+'</strong><span>'+escapeText(x.place||'')+'</span></span>':'';
function modalExtra(x){
 let box=$('#dialog-extra'),more=$('#dialog-more');
 if(!box){$('#dialog-text').insertAdjacentHTML('afterend','<div id="dialog-extra" class="px"></div><button type="button" id="dialog-more"></button>');box=$('#dialog-extra');more=$('#dialog-more')}
 $('#dialog-cta').style.display=x?'none':'';box.style.display=more.style.display=x?'':'none';
 if(!x)return;
 let open=false;const draw=()=>{box.innerHTML=projectMeta(x)+(open?projectInfo(x,true):'');more.textContent=open?'Thu gọn':'Xem thêm';more.setAttribute('aria-expanded',open)};
 more.onclick=()=>{open=!open;draw()};draw();
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), words=['Kết nối','vạn khả năng.'];
// Keep headline readable in both languages; no overlapping pixel intro.
words.forEach((word,i)=>{$('#word'+(i+1)).textContent=word});
function vneIntro(){
 $('.pixel-row').style.display='none';
 $$('.headline-box .char').forEach(c=>c.classList.add('visible'));
 setTimeout(size,0);
}
const cardLayer=$('.cards');cardLayer.innerHTML=Array.from({length:6},(_,i)=>projectData[i%projectData.length]).map((d,i)=>'<div class="motion-card"><div class="photo" style="background-image:url('+ASSET[d[2]]+')"></div><div class="card-label"><small>'+escapeText(d[1])+'</small><b>'+escapeText(d[0])+'</b></div></div>').join('');
const cards=$$('.motion-card'),story=$('.story'),hero=$('.hero-copy'),panel=$('.panel'),copy=$('.panel .copy'),monitor=$('.monitor'),cover=$('.cover'),footer=$('.story-footer'),nav=$('.nav'),start=performance.now();let cw=190,displayed=[],pSmooth=0,last=start;
let floorY=0,framePending=0,lastPhase=-1;
function queueFrame(){if(!framePending)framePending=requestAnimationFrame(frame)}
addEventListener('scroll',queueFrame,{passive:true});
addEventListener('resize',queueFrame,{passive:true});
reduced.addEventListener?.('change',queueFrame);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)queueFrame()});
// Cỡ tiêu đề tự co theo bề rộng và chiều cao màn hình
function fitHero(){
 const h1=$('.hero-copy h1'),spans=[$('#word1'),$('#word2')],W=innerWidth,H=innerHeight;
 spans.forEach(e=>{if(e.style.fontSize){e.dataset.user=parseFloat(e.style.fontSize);e.style.fontSize=''}});
 const user=+spans[0].dataset.user||110;
 let f=W>820?Math.min(user,H*.12,W*.065):Math.min(Math.max(34,W*.09),65,H*.08);
 h1.style.fontSize=f+'px';h1.style.letterSpacing='-.045em';
 if(W>820){h1.style.whiteSpace='nowrap';const need=h1.scrollWidth,have=h1.parentElement.clientWidth;if(need>have)h1.style.fontSize=(f*have/need*.98)+'px';h1.style.whiteSpace=''}
}
// Mép dưới thấp nhất của chữ và nút (không tính hiệu ứng transform)
function measureFloor(){
 const bottom=(box,el)=>box.offsetTop+el.offsetTop+el.offsetHeight;
 floorY=bottom($('.hero-copy'),$('.hero-cta'));
}
function size(){
fitHero();measureFloor();cw=innerWidth<=820?Math.min(innerWidth*.30,innerHeight*.23):Math.min(innerWidth*.158,innerHeight*.285);cw=Math.max(64,Math.min(cw,(innerHeight-floorY-14)/1.45));
cardLayer.style.setProperty('--cw',cw+'px');displayed=[];queueFrame()}size();addEventListener('resize',size);document.fonts?.ready.then(size);
function pose(i,p,W,H){
 const mobile=W<=820,R=W*(mobile?1.7:1.28),theta=(i-2.5)*2*Math.asin(Math.min(.9,cw*1.055/(2*R))),ybase=H*(mobile?.79:.72);
 const spread=1+range(p,0,.3)*.12;
 return [W*.5+R*Math.sin(theta)*spread,ybase+R*(1-Math.cos(theta)),theta*180/Math.PI,1,1]}
let rot=0,rotTarget=0,drag=null,dragged=false,spin=0;
cardLayer.addEventListener('pointerdown',e=>{
 if(e.button||!e.target.closest('.motion-card')||document.body.classList.contains('vne-active'))return;
 e.preventDefault();cancelAnimationFrame(spin);dragged=false;rotTarget=rot;drag={x:e.clientX,r:rot,lx:e.clientX,t:e.timeStamp,v:0}});
addEventListener('pointermove',e=>{if(!drag)return;
 if(Math.abs(e.clientX-drag.x)>6){dragged=true;document.body.classList.add('dragging')}
 if(!dragged)return;
 rot=rotTarget=drag.r-(e.clientX-drag.x)/(cw*1.05);queueFrame();
 drag.v=-(e.clientX-drag.lx)/(cw*1.05)/Math.max(8,e.timeStamp-drag.t);drag.lx=e.clientX;drag.t=e.timeStamp});
function release(e){if(!drag)return;const d=drag;drag=null;document.body.classList.remove('dragging');
 if(!dragged)return;
 let v=e.timeStamp-d.t>90||reduced.matches?0:clamp(d.v,-.012,.012),prev=performance.now();
 const go=now=>{const dt=Math.max(0,Math.min(now-prev,50));prev=now;rotTarget+=v*dt;v*=Math.pow(.997,dt);queueFrame();
  if(Math.abs(v)>.0006)spin=requestAnimationFrame(go);else {rotTarget=Math.round(rotTarget);queueFrame()}};
 spin=requestAnimationFrame(go);setTimeout(()=>dragged=false,0)}
addEventListener('pointerup',release);addEventListener('pointercancel',release);
cards.forEach(c=>{c.title='Nhấp hoặc kéo để xoay vòng';c.addEventListener('click',()=>{
 if(document.body.classList.contains('vne-active')||dragged)return;
 rotTarget+=(Math.round(+c.dataset.slot)-2)||1;queueFrame()})});
function frame(now){
framePending=0;
const dt=Math.min(now-last,70);last=now;
let W=innerWidth,H=innerHeight,p=clamp((scrollY-story.offsetTop)/(H*(W<=820?1.3:1.6)));
if(reduced.matches)p=0;
pSmooth=p;
const q=pSmooth,heroOpacity=1-range(q,.08,.3);
hero.style.opacity=heroOpacity;hero.style.transform='translateY('+(-range(q,0,.35)*45)+'px)';
hero.style.pointerEvents=heroOpacity>.8?'auto':'none';hero.inert=heroOpacity<.5;
rot=reduced.matches?rotTarget:mix(rot,rotTarget,1-Math.pow(.88,dt/16.67));
if(Math.abs(rot-rotTarget)<.001)rot=rotTarget;
cards.forEach((c,i)=>{
 // vị trí trên vòng tròn 0..5; ra khỏi mép này thì mờ đi và hiện lại ở mép kia
 let k=((i-rot)%6+6)%6,fade=1;
 if(k>5){const u=k-5;if(u<.5){k=5+u;fade=1-2*u}else{k=u-1;fade=2*u-1}}
 const [x,y0,a,sc,o]=pose(k,q,W,H),u=reduced.matches?1:range((now-start)/1000,.12+i*.07,.85+i*.07),rad=Math.abs(a)*Math.PI/180;
 const y=Math.max(y0,floorY+12+cw*sc*(.64*Math.cos(rad)+.5*Math.sin(rad)))+H*.28*(q<.02?1-u:0);
 const op=o*fade*(q<.02?u:1)*(1-range(q,.34,.55));
 c.dataset.slot=k;c.style.zIndex=Math.round(k*10)+20;
 c.style.transform='translate3d('+(x-cw/2)+'px,'+(y-cw*.64)+'px,0) rotate('+a+'deg) scale('+sc+')';
 c.style.opacity=op;c.style.pointerEvents=op>.5?'auto':'none'});
$('.stage-tag').style.opacity=heroOpacity;
const sky=range(q,.2,.62),inset=41*(1-sky);
panel.style.opacity=sky>.005?1:0;
panel.style.clipPath='inset('+inset+'% '+inset+'% '+inset+'% '+inset+'% round '+18*(1-sky)+'px)';
$('.panel-photo').style.transform='scale('+(1.07-.07*sky)+')';
const cp=range(q,.5,.72);
copy.style.opacity=1;copy.style.transform='none';monitor.style.opacity=1;panel.inert=cp<.5;
footer.classList.toggle('on-dark',q>.5);
$('.story-footer .progress i').style.width=(q*100)+'%';
const stage=q<.4?0:1;
if(stage!==lastPhase){
  $('#phase-title').textContent='Kết nối';
  $('#phase-desc').textContent='Khám phá hành trình công nghệ';
  lastPhase=stage;
}
nav.classList.toggle('dark',!!window.chapterDark);
if(!document.hidden&&((!reduced.matches&&now-start<1500)||Math.abs(rot-rotTarget)>.001))queueFrame();
}
queueFrame();
const modal=$('.modal'),dialog=modal.querySelector('.dialog'),dialogImg=$('#dialog-img');let savedFocus;
function closeModal(){modal.classList.remove('open');document.body.style.overflow='';savedFocus?.focus()}
function openModal(title,cat,description,img){modalExtra(null);savedFocus=document.activeElement;$('#dialog-title').textContent=title;$('#dialog-cat').textContent=cat;$('#dialog-text').textContent=description;dialogImg.classList.toggle('show',!!img);if(img){dialogImg.src=ASSET[img];dialogImg.alt=title}else{dialogImg.removeAttribute('src');dialogImg.alt=''}modal.classList.add('open');document.body.style.overflow='hidden';$('.close').focus()}
$$('[data-project]').forEach(b=>b.onclick=()=>{let d=projectData[+b.dataset.project];openModal(d[0],d[1],d[3],d[2]);modalExtra(d[4])});$$('[data-sol]').forEach(b=>b.onclick=()=>{let d=solutionData[+b.dataset.sol];openModal(d[0],'Giải pháp VNITS',d[1]+' Liên hệ VNITS để trao đổi phương án triển khai phù hợp.')});$('.close').onclick=closeModal;modal.onclick=e=>{if(e.target===modal)closeModal()};$('#dialog-cta').onclick=closeModal;document.addEventListener('keydown',e=>{if(!modal.classList.contains('open'))return;if(e.key==='Escape')closeModal();if(e.key==='Tab'){let ls=[...dialog.querySelectorAll('button,a')].filter(n=>n.offsetParent),first=ls[0],end=ls[ls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus()}else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus()}}});
const m=$('.menu'),mn=$('.mobile-nav');m.onclick=()=>{let status=mn.classList.toggle('open');m.setAttribute('aria-expanded',status);m.textContent=status?'×':'☰'};mn.querySelectorAll('a').forEach(a=>a.onclick=()=>{mn.classList.remove('open');m.setAttribute('aria-expanded','false');m.textContent='☰'});
;

(() => {
'use strict';
const E=id=>document.getElementById('vne-'+id), D=(s,r=document)=>r.querySelector(s), A=(s,r=document)=>Array.from(r.querySelectorAll(s));
const clone=x=>JSON.parse(JSON.stringify(x)), equals=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const config=JSON.parse(D('#vne-config').textContent), storageKey='vne-motion-edit:'+config.id;
const originalAsset={...ASSET}, originalTheme={};
const root=document.documentElement;
for(const name of ['blue','bg','ink','orange']) originalTheme[name]=getComputedStyle(root).getPropertyValue('--'+name).trim();
const nodes=new Map(), sections=[['nav','Thanh điều hướng'],['hero','Trang chủ · Kết nối'],['process','Trang chủ · Tích hợp'],['panel','Trang chủ · Vận hành'],['manifesto','Dải chữ chạy'],['company-profile','Giới thiệu · Tổng quan VNITS'],['company-history','Giới thiệu · Hành trình phát triển'],['company-culture','Giới thiệu · Tầm nhìn & sứ mệnh'],['company-values','Giới thiệu · Giá trị cốt lõi'],['services','Giới thiệu · Dịch vụ'],['solutions','Giải pháp'],['projects','Dự án'],['partners','Đối tác công nghệ'],['resources','FAQ'],['contact','Liên hệ'],['footer','Chân trang']];
const sectionOf=e=>e.closest('.nav,.mobile-nav')?'nav':e.closest('.hero-copy,.stage-tag')?'hero':e.closest('.process,.process-step')?'process':e.closest('.panel')?'panel':e.closest('footer')?'footer':e.closest('section')?.id||'hero';
let serial=0, current=null, active=false, history=[], future=[], timer, saved, lastState={};
const empty=()=>({elements:{},assets:{},theme:{}});
function normalize(raw){return {elements:raw?.elements||{},assets:raw?.assets||{},theme:raw?.theme||{}}}
let state=normalize(config.state);
saved=clone(state);
function add(e, opts={}){
 if(!e||e.dataset.vneKey||e.closest('.modal,#vne-panel,#vne-launch'))return;
 const key=opts.key||'element-'+(++serial), type=opts.type||(e.tagName==='IMG'?'image':e.tagName==='A'?'link':'text');
 const text=opts.text??(e.innerText||e.textContent||'').trim();
 if(type!=='image'&&!text)return;
 const a=opts.asset||e.dataset.img||e.dataset.bg||null;
 const img=opts.img||(type==='image'?(e.getAttribute('src')|| (a?ASSET[a]:'')):null);
 e.dataset.vneKey=key;
 const rec={key,e,type,section:sectionOf(e),name:opts.name||((type==='image'?'Hình ảnh: ':'')+(e.getAttribute('alt')||text).slice(0,64)),text,html:e.innerHTML,href:e.getAttribute('href'),image:img,asset:a,styles:{},sync:opts.sync};
 for(const p of ['fontSize','fontWeight','color','backgroundColor','whiteSpace'])rec.styles[p]=e.style[p];
 nodes.set(key,rec);return rec;
}
add(D('.brand img'),{name:'Logo VNITS'});
add(D('#word1'),{key:'hero-word-1',text:words[0],name:'Tiêu đề chính – dòng 1',sync:v=>{words[0]=v;D('.hero-copy h1').setAttribute('aria-label',words.join(' '))}});
add(D('#word2'),{key:'hero-word-2',text:words[1],name:'Tiêu đề chính – dòng 2',sync:v=>{words[1]=v;D('.hero-copy h1').setAttribute('aria-label',words.join(' '))}});
add(D('.panel-photo'),{key:'panel-photo',type:'image',asset:'5',name:'Ảnh nền giai đoạn vận hành'});
A('[data-sol]').forEach((b,i)=>{add(D('h3',b),{key:'sol-'+i+'-title',text:solutionData[i][0],sync:v=>solutionData[i][0]=v});add(D('p',b),{key:'sol-'+i+'-desc',text:solutionData[i][1],sync:v=>solutionData[i][1]=v})});
A(window.vpCustom?'[data-none]':'[data-project]').forEach((b,i)=>{
 const d=projectData[i], card=A('.motion-card')[i];
 add(D('img',b),{key:'project-'+i+'-image',type:'image',asset:String(d[2]),name:'Ảnh dự án: '+d[0]});
 [[D('h3',b),'title',0,D('.card-label b',card)],[D('small',b),'category',1,D('.card-label small',card)],[D('p',b),'description',3,null]].forEach(([e,k,j,other])=>add(e,{key:'project-'+i+'-'+k,text:d[j],sync:v=>{d[j]=v;if(other)other.textContent=v;const duplicate=A('.process-cards .motion-card')[i];if(duplicate&&j!==3){const label=D(j===0?'.card-label b':'.card-label small',duplicate);if(label)label.textContent=v}if(j===0)D('img',b).alt=v}}));
});
for(const e of A('.nav small,.nav a:not(.brand),.mobile-nav a, main h2,main h3,main p,main .overline,main .eyebrow,main a, main .stage-tag,main .process-step b,main .process-step span,main .feature-values b,main .feature-values small,main .about-values span,main .manifesto-track span:not(.cube),main .partner,main summary,main img,footer [data-footer]')){
 if(e.closest('[data-vne-key]')||e.closest('.cards,.modal')||e.closest('#word1,#word2'))continue;
 if(e.tagName==='P'&&e.querySelector('a'))continue;
 if(e.hasAttribute('data-footer'))add(e,{key:'footer-'+e.dataset.footer,name:(e.getAttribute('alt')||e.textContent).trim().slice(0,64)});else add(e)
}
// The stable editor keys above were built in the original DOM order. Remove the
// obsolete content only after assigning keys, so previous saved edits keep their targets.
const obsolete=A('#about,.process,.process-step,#manifesto');
for(const [key,rec] of nodes)if(obsolete.some(e=>e===rec.e||e.contains(rec.e)))nodes.delete(key);
obsolete.forEach(e=>e.remove());
const panelStage=document.createElement('section');panelStage.id='company-profile';panelStage.className='company-section-profile';
const panel=document.createElement('div');panel.className='company-panel';panel.style.display='flex';panel.style.justifyContent='center';
panel.innerHTML='<div class="panel-photo" data-bg="5"></div>';D('.panel-photo',panel).style.backgroundImage='url("'+ASSET[5]+'")';
const company=document.createElement('div');company.className='company-inner';
company.innerHTML='<div class="company-title"><div class="overline" data-company="eyebrow">Giới thiệu công ty</div><h2 data-company="name">VNITS Technology Solutions</h2><p class="company-legal" data-company="legal">CÔNG TY CỔ PHẦN GIẢI PHÁP CÔNG NGHỆ THÔNG TIN VNITS</p><p class="company-description" data-company="description">Được thành lập năm 2014, VNITS tư vấn, thiết kế và triển khai các giải pháp công nghệ thông tin phù hợp với nhu cầu thực tế của doanh nghiệp, đồng hành cùng khách hàng trong suốt quá trình vận hành.</p></div><div class="company-stats"><div class="company-stat"><strong data-company="years">10+</strong><span data-company="years-label">Năm kinh nghiệm</span></div><div class="company-stat"><strong data-company="team">20+</strong><span data-company="team-label">Chuyên gia tận tâm</span></div><div class="company-stat"><strong data-company="projects">100+</strong><span data-company="projects-label">Dự án thành công</span></div><div class="company-stat"><strong data-company="support">24/7</strong><span data-company="support-label">Hỗ trợ khách hàng</span></div></div><a class="btn light company-cta" href="#company-history" data-company="cta">Tìm hiểu thêm về VNITS</a>';
panel.append(company);panelStage.append(panel);
A('[data-company]',company).forEach(e=>add(e,{key:'company-'+e.dataset.company,text:e.textContent.trim()}));

// A single company overview contains the profile and its related, independently
// navigable content. Existing service editor keys and photo remain intact.
const companyOverview=document.createElement('section');companyOverview.id='about';companyOverview.className='company-overview';companyOverview.setAttribute('aria-label','Giới thiệu công ty VNITS');
D('#solutions').before(companyOverview);companyOverview.append(panelStage);
const historyStage=document.createElement('section');historyStage.id='company-history';historyStage.className='company-section history-section section';historyStage.setAttribute('aria-label','Hành trình phát triển');
historyStage.innerHTML="<div class=\"wrap\"><header class=\"company-subhead\"><h2 data-about=\"history-heading\">Hành trình phát triển</h2><p data-about=\"history-lead\">Những dấu mốc nổi bật kể từ khi VNITS thành lập năm 2014.</p></header><ol class=\"milestones\" aria-label=\"Các cột mốc phát triển của VNITS\"><li class=\"milestone\"><span class=\"milestone-year\" data-about=\"history-2014-year\">2014</span><div class=\"milestone-body\"><h3 data-about=\"history-2014-title\">Khởi đầu</h3><p data-about=\"history-2014-desc\">Thành lập VNITS và có khách hàng đầu tiên trong lĩnh vực phát triển phần mềm.</p></div></li><li class=\"milestone\"><span class=\"milestone-year\" data-about=\"history-2015-year\">2015</span><div class=\"milestone-body\"><h3 data-about=\"history-2015-title\">Mở rộng khách hàng</h3><p data-about=\"history-2015-desc\">Ký hợp đồng đầu tiên với doanh nghiệp quốc doanh.</p></div></li><li class=\"milestone\"><span class=\"milestone-year\" data-about=\"history-2017-year\">2017</span><div class=\"milestone-body\"><h3 data-about=\"history-2017-title\">Phát triển dịch vụ</h3><p data-about=\"history-2017-desc\">Bắt đầu cung cấp dịch vụ bảo trì hệ thống.</p></div></li><li class=\"milestone\"><span class=\"milestone-year\" data-about=\"history-2018-year\">2018</span><div class=\"milestone-body\"><h3 data-about=\"history-2018-title\">Hợp tác công nghệ</h3><p data-about=\"history-2018-desc\">Trở thành đối tác chính thức của Ruckus, Fortinet và HPE.</p></div></li><li class=\"milestone\"><span class=\"milestone-year\" data-about=\"history-2021-year\">2021</span><div class=\"milestone-body\"><h3 data-about=\"history-2021-title\">Đấu thầu qua mạng</h3><p data-about=\"history-2021-desc\">Trúng thầu dự án đầu tiên qua kênh đấu thầu trực tuyến.</p></div></li><li class=\"milestone\"><span class=\"milestone-year\" data-about=\"history-2023-year\">2023</span><div class=\"milestone-body\"><h3 data-about=\"history-2023-title\">Hạ tầng kho vận</h3><p data-about=\"history-2023-desc\">Trúng thầu dự án hệ thống CNTT cho một trong những nhà kho hàng đầu Việt Nam.</p></div></li><li class=\"milestone\"><span class=\"milestone-year\" data-about=\"history-2024-year\">2024</span><div class=\"milestone-body\"><h3 data-about=\"history-2024-title\">Tự động hóa cảng</h3><p data-about=\"history-2024-desc\">Triển khai hệ thống cổng tự động cho nhiều cảng lớn tại Việt Nam.</p></div></li></ol></div>";
const cultureStage=document.createElement('section');cultureStage.id='company-culture';cultureStage.className='company-section culture-section section';cultureStage.setAttribute('aria-label','Tầm nhìn, sứ mệnh và giá trị cốt lõi');
cultureStage.innerHTML="<div class=\"wrap\"><header class=\"company-subhead\"><h2 data-about=\"culture-heading\">Tầm nhìn &amp; Sứ mệnh</h2></header><div class=\"purpose-grid\">\n<article class=\"purpose-card vision\"><h3 data-about=\"vision-title\">Tầm nhìn</h3><p class=\"purpose-statement\" data-about=\"vision-statement\">Trở thành công ty hàng đầu trong lĩnh vực giải pháp công nghệ thông tin tại Việt Nam và khu vực.</p><ul><li data-about=\"vision-1\">Tiên phong đổi mới sáng tạo</li><li data-about=\"vision-2\">Đối tác tin cậy của doanh nghiệp chuyển đổi số</li><li data-about=\"vision-3\">Môi trường để các bạn trẻ đam mê công nghệ học hỏi và sáng tạo</li></ul></article>\n<article class=\"purpose-card mission\"><h3 data-about=\"mission-title\">Sứ mệnh</h3><p class=\"purpose-statement\" data-about=\"mission-statement\">Mang lại giải pháp công nghệ thông minh, tối ưu hóa quy trình và nâng cao năng lực vận hành cho doanh nghiệp.</p><ul><li data-about=\"mission-1\">Đặt khách hàng làm trung tâm</li><li data-about=\"mission-2\">Ứng dụng công nghệ tiên tiến</li><li data-about=\"mission-3\">Hướng tới giá trị thực tế và bền vững</li></ul></article></div><h2 class=\"values-heading\" data-about=\"values-heading\">Giá trị cốt lõi</h2><div class=\"values-grid\"><article class=\"value-card\"><h3 data-about=\"value-0-title\">Minh bạch</h3><p data-about=\"value-0-desc\">Chính trực trong hành động và định hướng kinh doanh.</p></article><article class=\"value-card\"><h3 data-about=\"value-1-title\">Uy tín</h3><p data-about=\"value-1-desc\">Tạo dựng niềm tin và quan hệ hợp tác lâu dài.</p></article><article class=\"value-card\"><h3 data-about=\"value-2-title\">Công nghệ</h3><p data-about=\"value-2-desc\">Liên tục cập nhật công nghệ mới để đáp ứng nhu cầu khách hàng.</p></article><article class=\"value-card\"><h3 data-about=\"value-3-title\">Linh hoạt</h3><p data-about=\"value-3-desc\">Tùy chỉnh giải pháp, dịch vụ và phương án cho từng nhu cầu thực tế.</p></article></div></div>";
const valuesStage=document.createElement('section');valuesStage.id='company-values';valuesStage.className='company-section values-section section';valuesStage.setAttribute('aria-label','Giá trị cốt lõi');
const valuesWrap=document.createElement('div');valuesWrap.className='wrap';
const valuesTitle=D('.values-heading',cultureStage);const valuesHead=document.createElement('header');valuesHead.className='company-subhead';valuesHead.append(valuesTitle);
valuesWrap.append(valuesHead,D('.values-grid',cultureStage));valuesStage.append(valuesWrap);
cultureStage.setAttribute('aria-label','Tầm nhìn và sứ mệnh');
companyOverview.append(historyStage,cultureStage,valuesStage);
const servicesStage=D('#services'), oldServiceCard=D('.feature-card',servicesStage), servicePhoto=D('.feature-bg',servicesStage), serviceTitle=D('h2',oldServiceCard),
 serviceLead=D('p:not(.eyebrow)',oldServiceCard), serviceIntro=D('.eyebrow',oldServiceCard), serviceCTA=D('a',oldServiceCard), priorServiceCards=A('.feature-values > div',oldServiceCard);
const refreshDefault=(e,copy)=>{e.textContent=copy;const r=nodes.get(e.dataset.vneKey);if(r){r.text=copy;r.html=e.innerHTML;r.name=copy.slice(0,64)}};
refreshDefault(serviceTitle,'Dịch vụ của chúng tôi');
refreshDefault(serviceLead,'Giải pháp CNTT toàn diện từ tư vấn, thiết kế đến triển khai, vận hành và bảo trì hệ thống.');
if(serviceIntro){nodes.delete(serviceIntro.dataset.vneKey);serviceIntro.remove()}
servicesStage.className='company-section company-services section';servicesStage.setAttribute('aria-label','Dịch vụ chuyên nghiệp của VNITS');
servicePhoto.className='company-service-photo';servicePhoto.alt='Hạ tầng tại dự án Cảng Nam Đình Vũ';
const svcWrap=document.createElement('div');svcWrap.className='wrap';const svcHead=document.createElement('header');svcHead.className='company-subhead services-subhead';
const svcCopy=document.createElement('div');svcCopy.append(serviceTitle,serviceLead);svcHead.append(svcCopy,servicePhoto);
const svcGrid=document.createElement('div');svcGrid.className='company-services-grid';
const serviceDetails=[{"title": "Tư vấn, thiết kế giải pháp hạ tầng IT", "desc": "Khảo sát và thiết kế hạ tầng CNTT, hệ thống an ninh phù hợp với nhu cầu doanh nghiệp.", "items": ["Thiết kế hệ thống", "Tư vấn công nghệ", "Đánh giá hạ tầng", "Lập kế hoạch triển khai"]}, {"title": "Triển khai hệ thống", "desc": "Thi công và tích hợp phòng máy chủ, mạng, camera và thiết bị hạ tầng.", "items": ["Phòng server", "Hệ thống mạng", "Camera giám sát", "Thiết bị chuyển mạch"]}, {"title": "Bảo trì & nâng cấp", "desc": "Duy trì hoạt động ổn định, nâng cấp thiết bị, hỗ trợ di dời và bảo vệ dữ liệu.", "items": ["Nâng cấp hệ thống", "Di dời dữ liệu", "Backup & Recovery", "Bảo trì định kỳ"]}, {"title": "Hỗ trợ kỹ thuật 24/7", "desc": "Hỗ trợ kỹ thuật liên tục, cho mượn hoặc thuê thiết bị thay thế và khôi phục sau thảm họa.", "items": ["Hỗ trợ 24/7", "Thiết bị thay thế", "Disaster Recovery", "Hotline kỹ thuật"]}];
serviceDetails.forEach((item,i)=>{
 const card=document.createElement('article');card.className='company-service-card';const old=priorServiceCards[i];
 const title=D('b',old),desc=D('small',old);refreshDefault(title,item.title);refreshDefault(desc,item.desc);
 const titleWrap=document.createElement('h3');titleWrap.append(title);card.append(titleWrap,desc);
 const list=document.createElement('ul');list.className='service-checklist';item.items.forEach((label,j)=>{const li=document.createElement('li');li.textContent=label;li.setAttribute('data-about','service-'+i+'-item-'+j);list.append(li)});card.append(list);svcGrid.append(card);
});
const svcActions=document.createElement('div');svcActions.className='company-service-actions';svcActions.append(serviceCTA);svcWrap.append(svcHead,svcGrid,svcActions);servicesStage.replaceChildren(svcWrap);companyOverview.append(servicesStage);
A('[data-about]',companyOverview).forEach(e=>add(e,{key:'company-about-'+e.dataset.about,text:e.textContent.trim()}));


// Technology logo lanes retain distinct editable brand assets.
const catalogLogos={"sophos":"assets/vnits-d56ca61ade22ad.webp","vertiv":"assets/vnits-0b7df3bddd636a.webp","ruckus":"assets/vnits-18d7c829df9097.webp","hpe":"assets/vnits-32abc642314137.webp","logitech":"assets/vnits-b5e5e833b0a1c8.webp","synology":"assets/vnits-743ff28ecc9674.webp","dell":"assets/vnits-0e09785c31744b.webp","cisco":"assets/vnits-43990296b12a1f.webp","aruba":"assets/vnits-4ebd01ce53d6d3.webp","fortinet":"assets/vnits-a886805238a61d.webp"};
const transparentPixel='assets/vnits-52dc24c0429ea6.webp';
const catalogLanes=[];
const partnerCategories=['Bảo mật & tường lửa','Mạng & Wi-Fi','Máy chủ & hạ tầng','Mạng & thiết bị truyền dẫn','Mạng & Wi-Fi','NAS & lưu trữ','Máy chủ & thiết bị CNTT','Bảo mật & an ninh mạng','Nguồn & trung tâm dữ liệu','Thiết bị ngoại vi'];
function cloneCatalog(node){
 const c=node.cloneNode(true);c.classList.add('catalog-clone');c.setAttribute('aria-hidden','true');c.inert=true;
 A('[data-vne-key]',c).forEach(e=>delete e.dataset.vneKey);return c
}
function refreshCatalogCopies(){
 for(const lane of catalogLanes){
  const {track,cycle,original,windowEl}=lane;
  A('.catalog-card',original).forEach(card=>{
   const img=D('img',card),fallback=D('.catalog-fallback',card),name=D('.catalog-name',card);
   if(fallback&&name)fallback.textContent=name.textContent;
   card.classList.toggle('catalog-no-logo',img.getAttribute('src')===transparentPixel||img.dataset.failed==='1');
   card.classList.toggle('catalog-custom-logo',!!card.dataset.defaultPhoto&&img.getAttribute('src')!==card.dataset.defaultPhoto);
  });
  A('.catalog-clone',cycle).forEach(c=>c.remove());
  A('.catalog-cycle-copy',track).forEach(c=>c.remove());
  const width=Math.max(1,original.getBoundingClientRect().width);
  const needed=Math.min(12,Math.max(1,Math.ceil((windowEl.clientWidth+32)/width)));
  for(let i=1;i<needed;i++)cycle.append(cloneCatalog(original));
  const copy=cloneCatalog(cycle);copy.classList.add('catalog-cycle-copy');track.append(copy);
  track.style.setProperty('--catalog-time',Math.max(25,Math.round((width*needed)/46))+'s');
 }
}
function newLane(host,cards,reverse=false){
 const windowEl=document.createElement('div');windowEl.className='catalog-window';
 const track=document.createElement('div');track.className='catalog-track'+(reverse?' reverse':'');
 const cycle=document.createElement('div');cycle.className='catalog-cycle';
 const original=document.createElement('div');original.className='catalog-group';
 for(const c of cards)original.append(c);
 cycle.append(original);track.append(cycle);windowEl.append(track);host.append(windowEl);
 catalogLanes.push({track,cycle,original,windowEl});
}
function catalogCard(entry){
 const card=document.createElement('article');card.className='catalog-card '+(entry.kind==='customer'?'catalog-photo':'catalog-brand');
 const visual=document.createElement('div');visual.className='catalog-visual';
 const img=document.createElement('img');img.alt=entry.name;img.decoding='async';img.loading='lazy';img.src=entry.logo||transparentPixel;
 if(entry.kind==='customer'&&entry.logo)card.dataset.defaultPhoto=entry.logo;
 img.addEventListener('error',()=>{img.dataset.failed='1';card.classList.add('catalog-no-logo')});
 img.addEventListener('load',()=>{delete img.dataset.failed;card.classList.toggle('catalog-no-logo',img.getAttribute('src')===transparentPixel)});
 const fallback=document.createElement('span');fallback.className='catalog-fallback';fallback.textContent=entry.name;
 visual.append(img,fallback);
 const details=document.createElement('div');details.className='catalog-card-detail';
 const name=entry.existingName||document.createElement('strong');name.classList.add('catalog-name');name.textContent=entry.name;
 const type=document.createElement('span');type.className='catalog-category';type.textContent=entry.category;
 details.append(name,type);card.append(visual,details);
 return {card,img,name,type,entry};
}
function addCatalogNode(item){
 const {entry,img,name,type}=item, prefix=entry.kind+'-'+entry.id;
 add(img,{key:prefix+'-logo',name:'Logo / ảnh: '+entry.name,type:'image',img:img.getAttribute('src')});
 if(!entry.existingName)add(name,{key:prefix+'-name',name:'Tên: '+entry.name,text:entry.name});
 add(type,{key:prefix+'-category',name:'Lĩnh vực: '+entry.name,text:entry.category});
}
function attachPause(section){
 const button=D('.catalog-toggle',section);button.onclick=()=>{
  const paused=section.classList.toggle('catalog-paused');button.textContent=paused?'Chạy tiếp':'Tạm dừng';button.setAttribute('aria-pressed',String(paused))
 };
}
// Preserve editable existing technology names; only replace their presentation.
const partnerSection=D('#partners'),oldGrid=D('.partner-grid',partnerSection),partners=A('.partner',oldGrid);
const partnerHeader=D('.section-head',partnerSection);
const existingTitle=D('h2',partnerHeader),existingEyebrow=D('.eyebrow',partnerHeader),existingLead=D('.section-head > p',partnerSection);
existingTitle.textContent='Đối tác công nghệ & phân phối.';existingEyebrow.textContent='Hệ sinh thái công nghệ';existingLead.textContent='';
for(const e of [existingTitle,existingEyebrow,existingLead]){const r=nodes.get(e.dataset.vneKey);if(r){r.text=e.innerText;r.html=e.innerHTML;r.name=r.text.slice(0,64)}}
partnerSection.classList.add('catalog-section','technology-catalog');
partnerHeader.classList.add('catalog-partner-head');
const toolbar=document.createElement('div');toolbar.className='catalog-toolbar';toolbar.innerHTML='<button class="catalog-toggle" type="button" aria-pressed="false">Tạm dừng</button>';
partnerHeader.after(toolbar);
const brandRows=document.createElement('div');brandRows.className='catalog-rows';oldGrid.replaceWith(brandRows);
const partnerItems=partners.map((name,i)=>{const label=name.textContent.trim(),slug=label.toLowerCase();return catalogCard({kind:'technology',id:slug,name:label,category:partnerCategories[i],logo:catalogLogos[slug]||transparentPixel,existingName:name})});
newLane(brandRows,partnerItems.slice(0,5).map(x=>x.card));
newLane(brandRows,partnerItems.slice(5).map(x=>x.card),true);
partnerItems.forEach(addCatalogNode);attachPause(partnerSection);
const disclaimer=D('.note',partnerSection);if(disclaimer){disclaimer.textContent='Các logo nhận diện thương hiệu công nghệ. Quan hệ đối tác phân phối chính thức cần được VNITS xác nhận.';const r=nodes.get(disclaimer.dataset.vneKey);if(r){r.text=disclaimer.innerText;r.html=disclaimer.innerHTML}}
D('#story').after(partnerSection);
refreshCatalogCopies();
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('catalog-offscreen',!e.isIntersecting)),{rootMargin:'120px'});
 io.observe(partnerSection);
}
let resizeCatalogTimer;
window.addEventListener('resize',()=>{clearTimeout(resizeCatalogTimer);resizeCatalogTimer=setTimeout(refreshCatalogCopies,120)});

function validHref(s){return typeof s==='string'&&!/[\u0000-\u0020\u007f]/.test(s)&&(/^(#|https:\/\/|mailto:|tel:|\/[^/])/.test(s)||s==='')}
function refreshAssets(){
 for(const [id,src] of Object.entries(originalAsset))ASSET[id]=state.assets[id]||src;
 for(const e of A('img[data-img]'))e.src=ASSET[e.dataset.img];
 for(const e of A('[data-bg]'))e.style.backgroundImage='url("'+ASSET[e.dataset.bg]+'")';
 A('[data-project]').forEach((b,i)=>D('img',b).src=ASSET[projectData[i][2]]);
 A('.motion-card .photo').forEach((e,i)=>e.style.backgroundImage='url("'+ASSET[projectData[i%projectData.length][2]]+'")');
}
function apply(){
 for(const [k,v] of Object.entries(originalTheme)){if(state.theme[k])root.style.setProperty('--'+k,state.theme[k]);else root.style.removeProperty('--'+k)}
 if(!equals(lastState.assets,state.assets))refreshAssets();
 for(const rec of nodes.values()){
  const p=state.elements[rec.key]||{}, before=lastState.elements?.[rec.key]||{},e=rec.e;
  if(rec.type==='image'){if(!rec.asset&&(p.src!==before.src||!lastState.elements))e.src=p.src||rec.image;continue}
  if(p.text!==before.text){
   if(p.text!==undefined){e.textContent=p.text;e.style.whiteSpace='pre-line';rec.sync?.(p.text)}else{e.innerHTML=rec.html;e.style.whiteSpace=rec.styles.whiteSpace;rec.sync?.(rec.text);if(rec.key.startsWith('hero-word-'))A('.char',e).forEach(c=>c.classList.add('visible'))}
  }
  if(rec.type==='link'&&p.href!==before.href){const href=p.href??rec.href;if(href===null)e.removeAttribute('href');else if(validHref(href))e.setAttribute('href',href)}
  for(const prop of ['fontSize','fontWeight','color','backgroundColor'])if(p[prop]!==before[prop])e.style[prop]=p[prop]||rec.styles[prop];
 }
 refreshCatalogCopies();lastState=clone(state);
}
apply();vneIntro();D('.hero-copy h1').setAttribute('aria-label',words.join(' '));
})();
;

(()=>{
const $=(s,r=document)=>r.querySelector(s), el=(tag,cls,...kids)=>{const e=document.createElement(tag);e.className=cls;e.append(...kids.filter(Boolean));return e};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Tiêu đề 2 màu như màn "Vững chắc từ bên trong" (giữ nguyên chữ người dùng đã sửa)
function tone(h,first){const w=h.textContent.trim().split(/\s+/);if(w.length<=first)return;const span=el('span','',w.slice(first).join(' ')+'.');h.replaceChildren(w.slice(0,first).join(' '),document.createElement('br'),span)}
const list=[
 ['#company-profile','Tổng quan',1,null,'Tổng quan',1],
 ['#company-history','Hành trình phát triển',3,'Hành trình phát triển','Các cột mốc',2],
 ['#company-values','Giá trị cốt lõi',6,'Văn hóa VNITS','Bốn giá trị',2],
 ['#services','Dịch vụ',null,'Dịch vụ chuyên nghiệp','Phạm vi dịch vụ',2],
 ['#company-culture','Tầm nhìn & Sứ mệnh',2,'Định hướng','Tầm nhìn · Sứ mệnh',3]
];
const chapters=list.map(([id,name,bgKey,eyebrow,label,first],n)=>{
 const sec=$(id);let copy,body,bg,h2;
 if(n===0){
  copy=el('div','chapter-copy company-title',...$('.company-title',sec).childNodes,$('.company-cta',sec));
  body=[$('.company-stats',sec)];h2=$('h2',copy);
 }else{
  h2=$('h2',sec);
  const over=el('div','overline',eyebrow);
  const lead=$('.company-subhead p',sec);
  const action=sec.id==='services'?$('.company-service-actions a',sec):el('a','btn',{'#company-history':'Xem giá trị cốt lõi ↗','#company-values':'Xem dịch vụ ↗','#company-culture':'Liên hệ tư vấn ↗'}[id]);
  if(sec.id!=='services')action.href=list[n+1]?list[n+1][0]:'#contact';
  copy=el('div','chapter-copy',over,h2,lead,action);
  body=[...sec.querySelectorAll('.milestones,.purpose-grid,.values-grid,.company-services-grid')];
 }
 if(sec.id==='services'){bg=$('.company-service-photo',sec);bg.classList.add('chapter-bg')}
 else{bg=el('div','chapter-bg');bg.dataset.bg=bgKey;bg.style.backgroundImage='url("'+ASSET[bgKey]+'")'}
 tone(h2,first);
 const foot=el('div','chapter-foot');
 foot.innerHTML='<div><b>0'+(n+1)+' / 05 — '+name+'</b>Giới thiệu VNITS</div><i style="--done:'+(n+1)*20+'%"></i><a href="#solutions">Bỏ qua giới thiệu</a>';
 const stage=el('div','chapter-stage',bg,el('div','chapter-in',copy,el('div','chapter-card',el('div','chapter-label',label),...body)),foot);
 sec.className='chapter';sec.replaceChildren(stage);
 return sec;
});
const wrap=$('#about');wrap.className='chapters';
const nav=$('.nav'),story=$('#story'),stage=$('#story > .stage');
chapters.forEach((c,i)=>{$('.chapter-foot b',c).textContent='0'+(i+1)+' / 05 — '+list[i][1];$('.chapter-foot i',c).style.setProperty('--done',(i+1)/5*100+'%');$('.chapter-foot a',c).href='#partners'});
let pinned=false,segs=[],paintPending=0;
function queuePaint(){if(!paintPending)paintPending=requestAnimationFrame(paint)}
addEventListener("scroll",queuePaint,{passive:true});
addEventListener("resize",queuePaint,{passive:true});
const clamp01=v=>Math.min(1,Math.max(0,v)),smooth=t=>t*t*(3-2*t);
// Đo mỗi mục: cao hơn màn hình bao nhiêu thì cuộn thêm bấy nhiêu để đọc hết
function measure(){
 if(!pinned)return;
 const H=stage.clientHeight;let at=0;
 segs=chapters.map(c=>{
  const st=$('.chapter-stage',c),inner=$('.chapter-in',c),cs=getComputedStyle(st);
  const over=Math.max(0,inner.offsetHeight-(st.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)));
  const g={start:at,enter:H*.75,hold:H*.45,over};at+=g.enter+g.hold+over;return g});
 story.style.height=(at+H)+'px';queuePaint();
}
function setPinned(on){
 if(on===pinned)return;pinned=on;
 chapters.forEach(c=>{c.classList.toggle('pinned',on);(on?stage:wrap).append(c);
  if(!on){c.inert=false;c.style.cssText='';$('.chapter-in',c).style.transform=''}});
 wrap.style.display=on?'none':'';
 if(!on)story.style.height='';
 measure();queuePaint();
}
const update=()=>setPinned(!reduced.matches&&!document.body.classList.contains('vne-active'));
new MutationObserver(update).observe(document.body,{attributes:true,attributeFilter:['class']});
reduced.addEventListener?.('change',update);
addEventListener('resize',()=>requestAnimationFrame(measure));
document.fonts?.ready.then(measure);
function paint(){
 paintPending=0;
 const wasDark=window.chapterDark;
 if(pinned){
  const y=scrollY-story.offsetTop;
  chapters.forEach((c,i)=>{
   const g=segs[i];if(!g)return;
   const t=clamp01((y-g.start)/g.enter),e=t,next=segs[i+1];
   const covered=next&&y>=next.start+next.enter;
   c.style.visibility=t>0&&!covered?'visible':'hidden';
   c.inert=!(t>.6&&(!next||y<next.start+next.enter*.4));
   c.classList.toggle('on',t>.45);
   c.style.setProperty('--clip',(24*(1-e)).toFixed(2)+'%');
   c.style.setProperty('--round',(18*(1-e)).toFixed(1)+'px');
   c.style.setProperty('--zoom',(1.07-.07*e).toFixed(4));
   c.style.setProperty('--show',clamp01((t-.45)/.5).toFixed(3));
   $('.chapter-in',c).style.transform=g.over?'translateY('+(-clamp01((y-g.start-g.enter-g.hold*.3)/(g.over+g.hold*.4))*g.over)+'px)':'';
  });
  window.chapterDark=!!segs[0]&&y>segs[0].enter*.6&&scrollY<story.offsetTop+story.offsetHeight-90;
 }else{
  let dark=false;
  chapters.forEach(c=>{const r=c.getBoundingClientRect();if(r.top<50&&r.bottom>80)dark=true});
  window.chapterDark=dark;
 }
 if(wasDark!==window.chapterDark)queueFrame();
}
// Liên kết menu trỏ tới đúng mục đang được ghim
const target={'#about':0,'#company-profile':0,'#company-history':1,'#company-values':2,'#services':3,'#company-culture':4};
function go(hash,behavior){
 const i=target[hash];if(i===undefined||!pinned||!segs[i])return false;
 scrollTo({top:story.offsetTop+segs[i].start+segs[i].enter+2,behavior});return true;
}
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a[href^="#"]');if(!a)return;
 if(go(a.getAttribute('href'),'smooth'))ev.preventDefault();
});
// Mỗi nấc cuộn chuột = một mục hiển thị đầy đủ
let raf=0,goal=null,lastWheel=0,lastDir=0;
function stops(){
 const top=story.offsetTop,list=[{y:0}];
 segs.forEach(g=>{const e=top+g.start+g.enter;list.push({y:e,a:top+g.start});if(g.over>4)list.push({y:e+g.hold*.7+g.over})});
 list.push({y:top+story.offsetHeight});
 const H=innerHeight,nh=nav.offsetHeight,max=document.documentElement.scrollHeight-H;
 [...document.querySelectorAll('main>section:not(#story):not(.chapters),#footer')].forEach(el=>{
  if(!el.offsetHeight)return;const y=el.getBoundingClientRect().top+scrollY,over=el.offsetHeight-H;list.push({y});
  if(el.id==='projects'&&innerWidth>820){let last=null;el.querySelectorAll('.project-card').forEach((c,i)=>{const r=c.getBoundingClientRect(),top=r.top+scrollY;
   if(last!==null&&top-last>20)list.push({y:top-nh-Math.max(8,(H-nh-r.height)/2)});last=top});return}
  for(let o=H-nh;over>8&&o<over+H-nh;o+=H-nh)list.push({y:y+Math.min(o,over)})});
 return list.map(p=>({...p,y:Math.min(p.y,max)})).sort((a,b)=>a.y-b.y).filter((p,i,l)=>!i||p.y-l[i-1].y>8);
}
const jump=y=>scrollTo({top:y,behavior:'instant'});
function tween(from,to,done){
 cancelAnimationFrame(raf);const t0=performance.now();jump(from);
 const tick=now=>{const k=clamp01((now-t0)/650);jump(from+(to-from)*(.5-Math.cos(Math.PI*k)/2));
  if(k<1)raf=requestAnimationFrame(tick);else{if(done!==undefined)jump(done);goal=null;raf=0}};
 raf=requestAnimationFrame(tick);
}
addEventListener('wheel',ev=>{
 if(!pinned||ev.ctrlKey||!ev.deltaY||document.querySelector('.modal.open'))return;
 const S=stops(),end=S[S.length-1].y,d=Math.sign(ev.deltaY),y=scrollY;
 if(ev.target.closest?.('.vp,textarea,#vne-panel')||(goal===null&&y>=end-2&&d>0))return;
 ev.preventDefault();
 const fresh=ev.timeStamp-lastWheel>120||d!==lastDir;lastWheel=ev.timeStamp;lastDir=d;
 if(!fresh)return;
 const at=goal===null?y:S[goal].y;
 let n=-1;
 if(d>0)n=S.findIndex(s=>s.y>at+4);else S.forEach((s,i)=>{if(s.y<at-4)n=i});
 if(n<0)return;
 const prev=S[n+1];goal=n;
 if(d>0)tween(S[n].a!==undefined?Math.max(y,S[n].a):y,S[n].y);
 else if(prev&&prev.a!==undefined)tween(Math.min(y,prev.y),prev.a,S[n].y);
 else tween(y,S[n].y);
},{passive:false});
addEventListener('pointerdown',()=>{cancelAnimationFrame(raf);goal=null});
const ITEMS='.company-stat,.milestone,.purpose-card,.value-card,.company-service-card';
chapters.forEach(c=>c.querySelectorAll(ITEMS).forEach((n,i)=>{n.style.setProperty('--i',i);
 n.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType==='touch')return;const r=n.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  n.style.setProperty('--mx',x*100+'%');n.style.setProperty('--my',y*100+'%');n.style.setProperty('--ry',(x-.5)*5+'deg');n.style.setProperty('--rx',(.5-y)*7+'deg')});
 n.addEventListener('pointerleave',()=>{n.style.setProperty('--rx','0deg');n.style.setProperty('--ry','0deg')})}));
update();queuePaint();
if(location.hash)setTimeout(()=>go(location.hash,'instant'),100);
})();
;

document.getElementById('lead-form').addEventListener('submit',e=>{e.preventDefault();
const body=[...new FormData(e.target)].map(([k,v])=>k+': '+v).join('\n');
location.href='mailto:info@giaiphaptinhoc.vn?subject='+encodeURIComponent('Yêu cầu tư vấn từ website')+'&body='+encodeURIComponent(body);
document.getElementById('lead-note').textContent='Vui lòng kiểm tra ứng dụng email và bấm Gửi để hoàn tất. Nếu ứng dụng không mở, liên hệ info@giaiphaptinhoc.vn.';});
;

(()=>{
const q=s=>document.querySelector(s);
// Đo và thu gọn từng mục cho vừa một màn hình
function fit(){
 const nh=q('.nav').offsetHeight,off=innerWidth<=820||document.body.classList.contains('vne-active');
 document.documentElement.style.setProperty('--navh',nh+'px');
 document.querySelectorAll('main>.section:not(#projects)').forEach(sec=>{
  const kids=[...sec.children];kids.forEach(k=>k.style.zoom='');if(off||!kids.length)return;
  const need=kids.at(-1).getBoundingClientRect().bottom-kids[0].getBoundingClientRect().top,z=(innerHeight-nh-36)/need;
  if(z<1)kids.forEach(k=>k.style.zoom=Math.max(.62,z))});
}
let t;const later=()=>{clearTimeout(t);t=setTimeout(fit,120)};
addEventListener('resize',later);addEventListener('load',later);document.fonts?.ready.then(later);later();
new MutationObserver(later).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
;

(()=>{
const ph=(el,k,cls='ph')=>{const i=document.createElement('i');i.className=cls;i.setAttribute('aria-hidden','true');
 const t=cls==='ph'?i:i.appendChild(document.createElement('i'));if(t!==i)t.className='ph';t.style.backgroundImage='url("'+ASSET[k]+'")';el.prepend(i)};
const all=q=>[...document.querySelectorAll(q)];
const first=document.querySelector('.company-stat');if(first)ph(first,1);
all('.value-card').forEach((e,i)=>ph(e,[5,6,3,2][i%4]));
all('.purpose-card').forEach((e,i)=>ph(e,[1,3][i%2],'ph-band'));
const ol=document.querySelector('.milestones');if(ol){const li=document.createElement('li');li.className='photo-tile';ph(li,3);ol.append(li)}
const cards=all('.company-service-card'),open=c=>cards.forEach(x=>{x.classList.toggle('open',x===c);x.setAttribute('aria-expanded',x===c)});
cards.forEach((c,i)=>{ph(c,[5,1,2,6][i%4]);c.tabIndex=0;c.onclick=()=>open(c);c.onfocus=()=>open(c);c.onpointerenter=e=>{if(e.pointerType==='mouse')open(c)}});
if(cards[0])open(cards[0]);
})();
;

(()=>{
const P={flag:'M5 21V4h12l-2 4 2 4H5',users:'M9 11a4 4 0 100-8 4 4 0 000 8M2 21c0-8 14-8 14 0M17 4a4 4 0 010 7M18 15c3 0 4 3 4 6',tool:'M14 6a4 4 0 005 5l-9 9-4-4 9-9M14 6l3-3',link:'M9 15l6-6M8 11l-4 4a3.5 3.5 0 005 5l4-4M16 13l4-4a3.5 3.5 0 00-5-5l-4 4',globe:'M12 3a9 9 0 100 18 9 9 0 000-18M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18',box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',gate:'M4 21V5h4v16M8 9h13M11 9v4M16 9v4',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 100 6 3 3 0 000-6',shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6',chip:'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',flex:'M4 8h13l-3-4M20 16H7l3 4',target:'M12 3a9 9 0 100 18 9 9 0 000-18M12 8a4 4 0 100 8 4 4 0 000-8M12 12h.01',rocket:'M14 4c4-2 6-1 6-1s1 2-1 6l-6 7-5-5zM8 11l-4 1 4-5h4M13 16l-1 4 5-4v-4M5 16l-2 5 5-2',pen:'M4 20l4-1L20 7l-3-3L5 16z',server:'M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01',phone:'M5 4h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-9 2-18-7-16-16',award:'M12 3a6 6 0 100 12 6 6 0 000-12M8 14l-2 7 6-3 6 3-2-7'};
const C=['#f4a261','#73bfee','#8cd17d','#ff7b72'];
function deco(sel,icons){document.querySelectorAll(sel).forEach((e,i)=>{e.style.setProperty('--c',C[i%4]);e.style.setProperty('--col',i+1);e.style.setProperty('--row',i%2+1);
 e.insertAdjacentHTML('afterbegin','<svg class="ig" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[icons[i%icons.length]]+'"/></svg>')})}

const EN={"Vui lòng kiểm tra ứng dụng email và bấm Gửi để hoàn tất. Nếu ứng dụng không mở, liên hệ info@giaiphaptinhoc.vn.":"Please check your email application and click Send. If it does not open, contact info@giaiphaptinhoc.vn.","Khám phá các dự án hạ tầng CNTT, mạng, bảo mật và tự động hóa đã được giới thiệu trong hồ sơ VNITS.":"Explore the IT infrastructure, network, security and automation projects featured in the VNITS profile.","Trang chủ": "Home", "Hạ tầng & tích hợp hệ thống": "Infrastructure & system integration", "Vững chắc": "Solid", "từ": "from", "bên trong.": "within.", "Hạ tầng mạng, máy chủ, bảo mật và lưu trữ được thiết kế để đáp ứng yêu cầu vận hành của doanh nghiệp.": "Networks, servers, security and storage designed for your business operations.", "Xem năng lực công nghệ": "See technology capabilities", "Xem năng lực công nghệ ↗": "See technology capabilities ↗", "Mô hình hạ tầng": "Infrastructure model", "Minh họa cấu trúc hệ thống": "Illustrative system structure", "Giải pháp CNTT toàn diện từ tư vấn, thiết kế đến triển khai, vận hành và bảo trì hệ thống.": "End-to-end IT solutions: consulting, design, deployment, operation and maintenance.", "Hệ sinh thái công nghệ": "Technology ecosystem", "Đối tác công nghệ & phân phối.": "Technology & distribution partners.", "Danh mục thương hiệu thiết bị và giải pháp đang được giới thiệu trong hồ sơ VNITS.": "Equipment and solution brands featured in the VNITS profile.", "Tạm dừng": "Pause", "Chạy tiếp": "Resume", "Bảo mật & tường lửa": "Security & firewalls", "Mạng & Wi-Fi": "Network & Wi-Fi", "Máy chủ & hạ tầng": "Servers & infrastructure", "Mạng & thiết bị truyền dẫn": "Network & transmission", "NAS & lưu trữ": "NAS & storage", "Máy chủ & thiết bị CNTT": "Servers & IT equipment", "Bảo mật & an ninh mạng": "Security & cybersecurity", "Nguồn & trung tâm dữ liệu": "Power & data center", "Thiết bị ngoại vi": "Peripherals", "Các logo nhận diện thương hiệu công nghệ. Quan hệ đối tác phân phối chính thức cần được VNITS xác nhận.": "Logos identify technology brands. Official distribution partnerships are to be confirmed by VNITS.", "Giới thiệu": "About", "Giải pháp": "Solutions", "Dịch vụ": "Our", "Dự án": "Projects", "Đối tác": "Partners", "Kiến thức": "Insights", "Hỗ trợ": "Support", "Liên hệ tư vấn": "Get a consultation", "Hỗ trợ kỹ thuật": "Technical support", "VNITS · Kết nối doanh nghiệp": "VNITS · Connecting business", "Giải pháp công nghệ cho doanh nghiệp": "Technology solutions for business", "Từ hạ tầng CNTT đến hệ thống thông minh, VNITS thiết kế và triển khai công nghệ phù hợp với nhu cầu vận hành thực tế của doanh nghiệp.": "From IT infrastructure to smart systems, VNITS designs and deploys technology that fits how your business really operates.", "Khám phá giải pháp": "Explore solutions", "Dự án thực tế": "Real projects", "Cuộn để trải nghiệm ↓": "Scroll to explore ↓", "Bỏ qua giới thiệu": "Skip intro", "Kết nối": "Connect", "hạ tầng.": "infrastructure.", "Bảo vệ": "Protect", "dữ liệu.": "data.", "Vận hành": "Operate", "thông minh.": "smartly.", "Đồng hành": "Grow", "phát triển.": "journey.", "Công nghệ không chỉ là thiết bị. Đó là nền tảng cho hoạt động vận hành và phát triển của doanh nghiệp.": "Technology is more than equipment. It is the foundation for running and growing a business.", "Khám phá giải pháp ↓": "Explore solutions ↓", "Công nghệ cho mọi": "Technology for every", "nhu cầu vận hành.": "operational need.", "Tư vấn giải pháp": "Solution consulting", "Từ khảo sát.": "From survey.", "Đến vận hành.": "To operation.", "VNITS cung cấp dịch vụ tư vấn, thiết kế, thi công, tích hợp, bảo trì và nâng cấp trong suốt vòng đời hệ thống CNTT.": "VNITS provides consulting, design, installation, integration, maintenance and upgrades across the IT system life cycle.", "Tư vấn & Thiết kế": "Consulting & Design", "Khảo sát, đánh giá và xây dựng phương án.": "Survey, assess and plan.", "Triển khai & Tích hợp": "Deployment & Integration", "Thi công và cấu hình hệ thống.": "Install and configure systems.", "Bảo trì & Nâng cấp": "Maintenance & Upgrade", "Duy trì, di dời và cải tiến hạ tầng.": "Maintain, relocate and improve infrastructure.", "Đồng hành trong quá trình vận hành.": "With you throughout operation.", "Trao đổi cùng VNITS": "Talk to VNITS", "Về VNITS · Since 2014": "About VNITS · Since 2014", "Minh bạch": "Transparency", "Uy tín": "Trust", "Công nghệ": "Technology", "Linh hoạt": "Flexibility", "Năng lực được chứng minh": "Capability proven", "qua công việc thực tế.": "through real work.", "Khám phá những dự án được giới thiệu trong hồ sơ VNITS, từ hạ tầng nhà xưởng, văn phòng đến cảng và trung tâm dữ liệu.": "Explore projects from the VNITS profile, from factory and office infrastructure to ports and data centers.", "Đa dạng nền tảng.": "Diverse platforms.", "Linh hoạt tích hợp.": "Flexible integration.", "Hệ sinh thái công nghệ được lựa chọn theo yêu cầu và đặc thù của từng dự án.": "A technology ecosystem chosen to fit the needs of each project.", "Các thương hiệu được đề cập trong nội dung và dự án hiện có; trạng thái đối tác chính thức cần được VNITS xác nhận.": "Brands mentioned in current content and projects; official partner status is to be confirmed by VNITS.", "Kiến thức & hỗ trợ": "Insights & support", "Câu hỏi thường gặp.": "Frequently asked questions.", "Thông tin cơ bản về giải pháp và cách kết nối với VNITS.": "Basics about our solutions and how to reach VNITS.", "VNITS cung cấp những giải pháp nào?": "What solutions does VNITS offer?", "Hạ tầng mạng, máy chủ và lưu trữ, an ninh mạng, camera AI, tự động hóa và sao lưu – khôi phục dữ liệu.": "Networks, servers and storage, cybersecurity, AI cameras, automation, backup and data recovery.", "VNITS có tư vấn hệ thống đang hoạt động không?": "Can VNITS advise on a system already in operation?", "Có thể trao đổi nhu cầu khảo sát, nâng cấp hoặc di dời hạ tầng với đội ngũ VNITS.": "Yes, you can discuss surveys, upgrades or relocation with the VNITS team.", "Tôi cần hỗ trợ kỹ thuật thì liên hệ ở đâu?": "Where do I get technical support?", "Truy cập": "Visit the", "cổng hỗ trợ VNITS": "VNITS support portal", "để gửi yêu cầu hoặc trao đổi với đội ngũ phụ trách.": "to send a request or talk to the team in charge.", "Làm sao để đăng ký khảo sát và tư vấn?": "How do I book a survey and consultation?", "Gửi thông tin nhu cầu qua email liên hệ của VNITS để đội ngũ kỹ thuật có thể trao đổi phương án phù hợp.": "Email your requirements to VNITS so our engineers can discuss a suitable approach.", "Liên hệ với chúng tôi": "Contact us", "Bắt đầu dự án của bạn": "Start your project", "Liên hệ với chúng tôi để được tư vấn miễn phí về giải pháp công nghệ phù hợp cho doanh nghiệp của bạn": "Contact us for a free consultation on the right technology solution for your business", "Họ và tên *": "Full name *", "Nhập họ và tên của bạn": "Enter your full name", "Công ty": "Company", "Tên công ty của bạn": "Your company name", "Số điện thoại": "Phone number", "Dịch vụ quan tâm *": "Service of interest *", "Chọn dịch vụ": "Select a service", "Tư vấn, thiết kế giải pháp hạ tầng IT": "IT infrastructure consulting and design", "Triển khai hệ thống": "System deployment", "Dịch vụ bảo trì & nâng cấp": "Maintenance & upgrade services", "Hỗ trợ kỹ thuật 24/7": "24/7 technical support", "Tư vấn công nghệ": "Technology consulting", "Khác": "Other", "Mô tả dự án *": "Project description *", "Vui lòng mô tả chi tiết về dự án và yêu cầu của bạn...": "Please describe your project and requirements...", "Gửi yêu cầu tư vấn miễn phí": "Send free consultation request", "Biểu mẫu mở ứng dụng email của bạn; thông tin chỉ được gửi khi bạn xác nhận gửi email. Vui lòng không nhập mật khẩu hoặc dữ liệu nhạy cảm.": "This form opens your email application. Your information is sent only after you confirm. Please do not include passwords or other sensitive data.", "Cổng hỗ trợ GLPI": "GLPI support portal", "CÔNG TY CỔ PHẦN GIẢI PHÁP CÔNG NGHỆ THÔNG TIN VNITS": "VNITS Information Technology Solutions Joint Stock Company", "VNITS cung cấp giải pháp hạ tầng CNTT, tích hợp hệ thống và dịch vụ công nghệ chuyên nghiệp cho doanh nghiệp từ năm 2014.": "VNITS has provided IT infrastructure, system integration and professional technology services to businesses since 2014.", "Năm kinh nghiệm": "Years of experience", "Dự án hoàn thành": "Completed projects", "Mã số thuế: 0312710051": "Tax code: 0312710051", "Thành lập: 26/03/2014": "Founded: 26/03/2014", "Dịch vụ chính": "Core services", "Tư vấn, thiết kế hạ tầng IT": "IT infrastructure consulting & design", "Bảo trì & nâng cấp": "Maintenance & upgrade", "Liên kết": "Links", "Dự án tiêu biểu": "Featured projects", "Đối tác công nghệ": "Technology partners", "Liên hệ": "Contact", "Yêu cầu hồ sơ năng lực công ty": "Request company profile", "Thông tin liên hệ": "Contact information", "Địa chỉ": "Address", "463/19 Kha Vạn Cân, Phường Thủ Đức, TP. Hồ Chí Minh": "463/19 Kha Van Can, Thu Duc Ward, Ho Chi Minh City", "Giờ làm việc": "Working hours", "Thứ 2 – Thứ 6: 08:00 – 17:30": "Mon – Fri: 08:00 – 17:30", "Thứ 7: 08:00 – 12:00": "Saturday: 08:00 – 12:00", "Website & hỗ trợ": "Website & support", "© 2026 VNITS Technology Solutions. Bảo lưu mọi quyền.": "© 2026 VNITS Technology Solutions. All rights reserved.", "Về đầu trang": "Back to top", "Câu hỏi thường gặp": "Frequently asked questions", "Hạ tầng mạng": "Network infrastructure", "LAN, WAN, Wi-Fi, VPN, chuyển mạch và định tuyến cho doanh nghiệp.": "LAN, WAN, Wi-Fi, VPN, switching and routing for business.", "Máy chủ & Data Center": "Servers & Data Center", "Máy chủ, lưu trữ, giải pháp phòng server và nâng cấp hạ tầng dữ liệu.": "Servers, storage, server rooms and data infrastructure upgrades.", "An ninh mạng": "Cybersecurity", "Firewall, kiểm soát truy cập, bảo mật hệ thống và dữ liệu.": "Firewalls, access control, system and data protection.", "Camera AI & Giám sát": "AI Cameras & Surveillance", "CCTV, nhận diện thông minh và giám sát tập trung.": "CCTV, smart recognition and centralized monitoring.", "Tự động hóa": "Automation", "Cổng tự động, nhận diện phương tiện và tích hợp hệ thống công nghiệp.": "Automated gates, vehicle recognition and industrial system integration.", "Sao lưu & Khôi phục": "Backup & Recovery", "Backup, Disaster Recovery và bảo vệ dữ liệu.": "Backup, disaster recovery and data protection.", "Hạ tầng IT & Camera": "IT Infrastructure & Camera", "Thi công hạ tầng mạng, máy chủ, camera, Wi-Fi và VoIP cho nhà xưởng.": "Network, server, camera, Wi-Fi and VoIP installation for a factory.", "Cung cấp và lắp đặt thiết bị mạng, Wi-Fi, tường lửa và camera giám sát.": "Supply and installation of network, Wi-Fi, firewall and surveillance equipment.", "Cảng Nam Đình Vũ": "Nam Dinh Vu Port", "Tích hợp cổng tự động với camera AI nhận diện biển số và container.": "Automated gates integrated with AI cameras reading plates and containers.", "Triển khai hệ thống mạng và giải pháp POS cho chuỗi cửa hàng xăng dầu.": "Network and POS deployment for a chain of fuel stations.", "Trung tâm dữ liệu Tây Ninh": "Tay Ninh Data Center", "Nâng cấp hạ tầng lưu trữ, bảo mật và thiết bị lưu điện.": "Storage, security and UPS infrastructure upgrade.", "Xây dựng hạ tầng mạng, camera, NAS và thiết bị hội nghị cho văn phòng.": "Network, camera, NAS and conference equipment for an office.", "Giới thiệu công ty": "Company overview", "Được thành lập năm 2014, VNITS tư vấn, thiết kế và triển khai các giải pháp công nghệ thông tin phù hợp với nhu cầu thực tế của doanh nghiệp, đồng hành cùng khách hàng trong suốt quá trình vận hành.": "Founded in 2014, VNITS consults, designs and deploys IT solutions that match real business needs, staying with customers throughout operation.", "Chuyên gia tận tâm": "Dedicated experts", "Dự án thành công": "Successful projects", "Hỗ trợ khách hàng": "Customer support", "Tìm hiểu thêm về VNITS": "More about VNITS", "Công nghệ thông tin": "Information technology", "Tư vấn, thiết kế và triển khai hạ tầng CNTT, hệ thống camera AI, cổng tự động và dịch vụ bảo trì 24/7 cho doanh nghiệp Việt Nam.": "Consulting, design and deployment of IT infrastructure, AI camera systems, automated gates and 24/7 maintenance for Vietnamese businesses.", "Tìm hiểu Công ty": "About the company", "Năng lực cùng công việc thực tế.": "Capability through real work.", "Hồ sơ năng lực công ty": "Company profile", "Hành trình phát triển": "Our journey", "Những dấu mốc nổi bật kể từ khi VNITS thành lập năm 2014.": "Key milestones since VNITS was founded in 2014.", "Khởi đầu": "The start", "Thành lập VNITS và có khách hàng đầu tiên trong lĩnh vực phát triển phần mềm.": "VNITS founded and won its first software development client.", "Mở rộng khách hàng": "More customers", "Ký hợp đồng đầu tiên với doanh nghiệp quốc doanh.": "Signed the first contract with a state-owned enterprise.", "Phát triển dịch vụ": "New services", "Bắt đầu cung cấp dịch vụ bảo trì hệ thống.": "Began offering system maintenance.", "Hợp tác công nghệ": "Tech partnerships", "Trở thành đối tác chính thức của Ruckus, Fortinet và HPE.": "Became an official partner of Ruckus, Fortinet and HPE.", "Đấu thầu qua mạng": "Online bidding", "Trúng thầu dự án đầu tiên qua kênh đấu thầu trực tuyến.": "Won the first project through online bidding.", "Hạ tầng kho vận": "Logistics infrastructure", "Trúng thầu dự án hệ thống CNTT cho một trong những nhà kho hàng đầu Việt Nam.": "Won an IT system project for one of Vietnam's leading warehouses.", "Tự động hóa cảng": "Port automation", "Triển khai hệ thống cổng tự động cho nhiều cảng lớn tại Việt Nam.": "Deployed automated gates at several major Vietnamese ports.", "Tầm nhìn & Sứ mệnh": "Vision & Mission", "Tầm nhìn": "Vision", "Trở thành công ty hàng đầu trong lĩnh vực giải pháp công nghệ thông tin tại Việt Nam và khu vực.": "To be a leading IT solutions company in Vietnam and the region.", "Tiên phong đổi mới sáng tạo": "Pioneering innovation", "Đối tác tin cậy của doanh nghiệp chuyển đổi số": "Trusted digital transformation partner", "Môi trường để các bạn trẻ đam mê công nghệ học hỏi và sáng tạo": "A place for young tech talent to learn and create", "Sứ mệnh": "Mission", "Mang lại giải pháp công nghệ thông minh, tối ưu hóa quy trình và nâng cao năng lực vận hành cho doanh nghiệp.": "Deliver smart technology that streamlines processes and strengthens business operations.", "Đặt khách hàng làm trung tâm": "Customers at the center", "Ứng dụng công nghệ tiên tiến": "Applying advanced technology", "Hướng tới giá trị thực tế và bền vững": "Practical, sustainable value", "Giá trị cốt lõi": "Core values", "Chính trực trong hành động và định hướng kinh doanh.": "Integrity in action and business direction.", "Tạo dựng niềm tin và quan hệ hợp tác lâu dài.": "Building trust and long-term partnerships.", "Liên tục cập nhật công nghệ mới để đáp ứng nhu cầu khách hàng.": "Keeping up with new technology to meet customer needs.", "Tùy chỉnh giải pháp, dịch vụ và phương án cho từng nhu cầu thực tế.": "Solutions and services tailored to each real need.", "Hành trình": "Our", "Tầm nhìn &": "Vision &", "Sứ mệnh.": "Mission.", "Giá trị": "Core", "cốt lõi.": "values.", "của chúng tôi.": "services.", "Định hướng": "Direction", "Văn hóa VNITS": "VNITS culture", "Dịch vụ chuyên nghiệp": "Professional services", "Tầm nhìn · Sứ mệnh": "Vision · Mission", "Bốn giá trị": "Four values", "Các cột mốc": "Milestones", "Phạm vi dịch vụ": "Service scope", "Tổng quan": "Overview", "Xem giá trị cốt lõi ↗": "See core values ↗", "Xem dịch vụ ↗": "See services ↗", "Liên hệ tư vấn ↗": "Get a consultation ↗", "Giới thiệu VNITS": "About VNITS", "02 / 05 — Hành trình phát triển": "02 / 05 — Our journey", "01 / 05 — Tổng quan": "01 / 05 — Overview", "03 / 05 — Giá trị cốt lõi": "03 / 05 — Core values", "04 / 05 — Dịch vụ": "04 / 05 — Services", "05 / 05 — Tầm nhìn & Sứ mệnh": "05 / 05 — Vision & Mission", "Khám phá hành trình công nghệ": "Explore the technology journey", "vạn khả năng.": "endless possibilities.", "Khảo sát và thiết kế hạ tầng CNTT, hệ thống an ninh phù hợp với nhu cầu doanh nghiệp.": "Survey and design of IT infrastructure and security systems to fit business needs.", "Thiết kế hệ thống": "System design", "Đánh giá hạ tầng": "Infrastructure assessment", "Lập kế hoạch triển khai": "Deployment planning", "Thi công và tích hợp phòng máy chủ, mạng, camera và thiết bị hạ tầng.": "Build and integrate server rooms, networks, cameras and equipment.", "Phòng server": "Server room", "Hệ thống mạng": "Network system", "Camera giám sát": "Surveillance cameras", "Thiết bị chuyển mạch": "Switching equipment", "Duy trì hoạt động ổn định, nâng cấp thiết bị, hỗ trợ di dời và bảo vệ dữ liệu.": "Keep systems stable, upgrade equipment, relocate and protect data.", "Nâng cấp hệ thống": "System upgrades", "Di dời dữ liệu": "Data migration", "Bảo trì định kỳ": "Scheduled maintenance", "Hỗ trợ kỹ thuật liên tục, cho mượn hoặc thuê thiết bị thay thế và khôi phục sau thảm họa.": "Continuous support, loan or rental spares and disaster recovery.", "Hỗ trợ 24/7": "24/7 support", "Thiết bị thay thế": "Spare equipment", "Hotline kỹ thuật": "Technical hotline", "Khách hàng": "Client", "Công nghệ chính": "Key technologies", "Hạng mục chính": "Main scope", "Thông tin chi tiết": "Details", "Xem thêm": "Read more", "Thu gọn": "Show less"},seen=new WeakMap,norm=t=>t.replace(/\s+/g,' ').trim();
let lang='vi';try{lang=localStorage.getItem('vnits-lang')==='en'?'en':'vi'}catch{}
const btn=document.createElement('button');btn.id='lang';btn.type='button';
const nav=document.querySelector('.nav'),help=[...nav.querySelectorAll('a')].find(a=>a.textContent.trim()==='Hỗ trợ');
help?help.before(btn):nav.append(btn);
const cur=()=>document.body.classList.contains('vne-active')?'vi':lang;
function swap(node,key,value,set){
 let m=seen.get(node);if(!m)seen.set(node,m={});let r=m[key];
 if(!r||value!==r.out)r=m[key]={vi:value,out:value};
 const t=norm(r.vi);if(!t)return;const e=t==='Dịch vụ'&&node.parentElement?.closest('.nav,.mobile-nav,footer')?'Services':(Object.prototype.hasOwnProperty.call(EN,t)?EN[t]:undefined),next=cur()==='en'&&e?r.vi.replace(r.vi.trim(),()=>e):r.vi;
 r.out=next;if(next!==value)set(next);
}
let translatePending=0;
const obs=new MutationObserver(()=>{if(!translatePending)translatePending=requestAnimationFrame(()=>{translatePending=0;run()})});
function run(){
 obs.disconnect();
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('script,style,.vp,#vne-panel,.headline-box')?2:1});
 for(let n;n=w.nextNode();)swap(n,'t',n.data,v=>n.data=v);
 document.querySelectorAll('[placeholder]').forEach(e=>swap(e,'p',e.placeholder,v=>e.placeholder=v));
 // tiêu đề trang chủ được tách từng chữ nên đổi cả cụm
 document.querySelectorAll('#word1,#word2').forEach(e=>{e.dataset.vi??=e.innerHTML;const want=cur();if((e.dataset.lang||'vi')===want)return;
  if(want==='en'){e.dataset.vi=e.innerHTML;e.textContent=e.id==='word1'?'IT':'Solutions'}else e.innerHTML=e.dataset.vi;e.dataset.lang=want});
 document.documentElement.lang=cur();btn.textContent=lang==='vi'?'EN':'VI';btn.title=lang==='vi'?'View in English':'Xem tiếng Việt';btn.setAttribute('aria-label',btn.title);
 obs.observe(document.body,{subtree:true,childList:true,characterData:true});
}
btn.onclick=()=>{lang=lang==='vi'?'en':'vi';try{localStorage.setItem('vnits-lang',lang)}catch{}run();dispatchEvent(new Event('resize'))};
run();
})();
;

(()=>{const h=document.querySelector('h2[data-company="name"]'),t=h&&h.querySelector('span');if(!t)return;
const fit=()=>{h.style.removeProperty('font-size');const w=h.clientWidth,n=t.offsetWidth;if(w&&n>w)h.style.setProperty('font-size',(parseFloat(getComputedStyle(h).fontSize)*w/n*.98)+'px','important');dispatchEvent(new Event('vnits-fit'))};
new ResizeObserver(()=>requestAnimationFrame(fit)).observe(h.parentElement);document.fonts?.ready.then(fit);fit();})();
;

(()=>{
const head=document.querySelector('.footer h3[data-footer="company"]'),logo=document.querySelector('.footer .footer-logo'),top=document.querySelector('.footer .footer-top');
if(head&&logo&&top){const box=document.createElement('div');box.className='footer-head';top.before(box);box.append(logo,head)}
const list=[['#solutions h2',22],['#resources h2',26],['#contact .lead>h2',24],['.footer h3[data-footer="company"]',14]];
const fit=()=>list.forEach(([q,min])=>{const h=document.querySelector(q);if(!h)return;
 h.style.removeProperty('font-size');h.style.setProperty('white-space','nowrap');h.querySelectorAll('br').forEach(b=>b.style.display='none');
 for(let i=0;i<4&&h.scrollWidth>h.clientWidth+1;i++){const f=parseFloat(getComputedStyle(h).fontSize)*h.clientWidth/h.scrollWidth*.98;
  if(f<min){h.style.removeProperty('font-size');h.style.setProperty('white-space','normal');break}
  h.style.setProperty('font-size',f+'px','important')}});
let t;const later=()=>{clearTimeout(t);t=setTimeout(fit,160)};
addEventListener('resize',later);document.fonts?.ready.then(later);document.querySelector('#lang')?.addEventListener('click',later);later();
})();
