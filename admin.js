'use strict';
const $=id=>document.getElementById(id), clone=x=>JSON.parse(JSON.stringify(x));
const original=clone(window.VNITS_PROJECTS||[]), key='vnits-project-admin-v2';
const signature=JSON.stringify(original).length+':'+original.map(x=>x.id+':'+x.vi.title).join('|');
let data=clone(original), selected=null, dirty=false;
try{const save=JSON.parse(localStorage.getItem(key)||'null');if(save?.signature===signature&&Array.isArray(save.data)){data=save.data;dirty=true}}catch{}
const fields=[['title','Tên dự án',false],['category','Danh mục',false],['location','Địa điểm',false],['description','Mô tả ngắn',true],['technologies','Công nghệ chính (mỗi dòng một tag)',true],['scope','Hạng mục chính (mỗi dòng một mục)',true]];
function status(t){$('status').textContent=t}
const validImg=v=>typeof v==='string'&&(/^(?:\.\/)?assets\/[a-zA-Z0-9_./-]+\.(?:webp|png|jpe?g|gif)$/i.test(v)&&!v.includes('..')||/^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v));
const fallback='./assets/portfolio-no-photo.webp';
function entry(){return data.find(x=>x.id===selected)}
function node(tag,txt){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;return n}
function renderList(){const q=$('search').value.toLocaleLowerCase('vi');$('count').textContent=data.length+' dự án';$('list').replaceChildren();data.forEach((x,i)=>{if(![x.vi.title,x.en.title,x.vi.location,x.vi.category].join(' ').toLocaleLowerCase('vi').includes(q))return;const b=node('button');b.type='button';b.className='entry'+(x.id===selected?' active':'');const im=node('img');im.src=validImg(x.image)?x.image:fallback;im.alt='';const detail=node('span',x.vi.title||'(Chưa đặt tên)');detail.append(node('small',(i+1)+' · '+(i<12?'Nổi bật':'Xem thêm')+' · '+x.vi.category));b.append(im,detail);b.onclick=()=>{selected=x.id;render()};$('list').append(b)})}
function update(){dirty=true;renderList();$('heading').textContent=entry()?.vi.title||'Dự án mới';}
function render(){renderList();const x=entry();$('editor').hidden=!x;$('empty').hidden=!!x;['up','down','remove'].forEach(id=>$(id).disabled=!x);if(!x){$('heading').textContent='Chọn dự án';return}$('heading').textContent=x.vi.title||'Dự án mới';const idx=data.indexOf(x);$('up').disabled=idx===0;$('down').disabled=idx===data.length-1;$('preview').src=validImg(x.image)?x.image:fallback;$('photo').value='';$('langs').replaceChildren();for(const [k,label,area] of fields){const lab=node('label',label);if(k==='title'||k==='description')lab.className='wide';const el=node(area?'textarea':'input');el.id='vi-'+k;el.value=Array.isArray(x.vi[k])?x.vi[k].join('\n'):x.vi[k]||'';el.oninput=()=>{x.vi[k]=['technologies','scope'].includes(k)?el.value.split('\n').map(v=>v.trim()).filter(Boolean):el.value;update()};lab.append(el);$('langs').append(lab)}}

function blank(){return {title:'',category:'',location:'',description:'',technologies:[],scope:[],photoNote:''}}
$('add').onclick=()=>{let id=String(Math.max(100,...data.map(x=>+x.id))+1);data.push({id,image:'',source:'',sourceName:'',draft:false,vi:blank(),en:blank()});selected=id;dirty=true;$('search').value='';render();$('vi-title').focus()};
$('remove').onclick=()=>{const x=entry();if(!x||!confirm('Xóa dự án '+x.vi.title+' khỏi bản nháp?'))return;const i=data.indexOf(x);data.splice(i,1);selected=data[Math.min(i,data.length-1)]?.id||null;dirty=true;render()};
function move(n){const i=data.indexOf(entry()),j=i+n;if(i<0||j<0||j>=data.length)return;[data[i],data[j]]=[data[j],data[i]];dirty=true;render()}
$('up').onclick=()=>move(-1);$('down').onclick=()=>move(1);$('search').oninput=renderList;
$('clean').onclick=()=>{const x=entry();if(x){x.image='';x.source='';x.sourceName='';x.vi.photoNote='';x.en.photoNote='';dirty=true;render()}};
$('photo').onchange=async()=>{const x=entry(),f=$('photo').files[0];if(!x||!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>25e6){status('Chọn JPG, PNG hoặc WebP dưới 25 MB.');return}try{const bitmap=await createImageBitmap(f);const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));const c=node('canvas');c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();let q=.82,src=c.toDataURL('image/webp',q);while(src.length>250000&&q>.35){q-=.1;src=c.toDataURL('image/webp',q)}if(src.length>400000){status('Ảnh vẫn quá lớn. Hãy chọn ảnh nhỏ hơn.');return}if(!data.includes(x))return;x.image=src;x.source='';x.sourceName='';x.vi.photoNote='';x.en.photoNote='';dirty=true;render();status('Đã thêm ảnh vào bản nháp.')}catch{status('Không đọc được ảnh.')}}; 
// Reuse accurate existing translations by field and project. Never retain a stale
// translation for edited Vietnamese text. A browser-local translator is optional.
const dictionary=new Map();
for(const x of original)for(const [k] of fields){
 const a=x.vi[k],b=x.en[k];
 if(Array.isArray(a)){a.forEach((v,i)=>{if(v&&b?.[i])dictionary.set(k+'\u0000'+v,b[i])})}
 else if(a&&b)dictionary.set(k+'\u0000'+a,b);
}
let preparing=false;
async function serialize(){
 if(preparing)throw Error('Đang chuẩn bị dữ liệu, vui lòng chờ.');
 preparing=true;for(const id of ['download','copy'])$(id).disabled=true;
 try{
 const snapshot=clone(data),seen=new Set(),untranslated=[];
 for(const x of snapshot){
  if(seen.has(x.id)||!/^\d+$/.test(x.id))throw Error('ID bị trùng hoặc không hợp lệ.');seen.add(x.id);
  if(!x.vi.title.trim()||!x.vi.category.trim())throw Error('Cần tên và danh mục cho dự án '+(x.vi.title||x.id));
  if(x.image&&!validImg(x.image))throw Error('Ảnh không hợp lệ: '+x.vi.title);
  if(x.source&&!/^https:\/\/[^\s<>"']+$/.test(x.source))throw Error('Nguồn ảnh cũ không hợp lệ: '+x.vi.title);
  const prev=original.find(p=>p.id===x.id);x.en=x.en||blank();
  function resolve(k,v,set,oldValue){
   if(!v){set('');return}
   const known=oldValue!==undefined?oldValue:dictionary.get(k+'\u0000'+v);
   if(known){set(known);return}
   set(v);untranslated.push({v,set});
  }
  for(const [k] of fields){const a=x.vi[k];
   if(Array.isArray(a)){x.en[k]=a.map(()=> '');a.forEach((v,i)=>{const j=prev?.vi[k]?.indexOf(v)??-1;resolve(k,v,t=>x.en[k][i]=t,j>=0?prev.en[k]?.[j]:undefined)})}
   else resolve(k,a,t=>x.en[k]=t,prev?.vi[k]===a?prev.en[k]:undefined);
  }
 }
 let pending=untranslated.length,translator;
 if(pending&&'Translator' in window){
  try{
   const options={sourceLanguage:'vi',targetLanguage:'en'},available=await Translator.availability(options);
   if(available!=='unavailable'){
    status('Đang chuẩn bị bản dịch tự động...');
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),35000);
    try{translator=await Translator.create({...options,signal:controller.signal,monitor(m){m.addEventListener('downloadprogress',e=>status('Đang tải bộ dịch: '+Math.round(e.loaded*100)+'%'))}});
    const cache=new Map();
    for(const row of untranslated){let result=cache.get(row.v);if(!result){result=await translator.translate(row.v,{signal:controller.signal});if(result?.trim())cache.set(row.v,result)}if(result?.trim()){row.set(result);pending--}}
    }finally{clearTimeout(timer)}
   }
  }catch{}finally{translator?.destroy()}
 }
 const t='window.VNITS_PROJECTS = '+JSON.stringify(snapshot,null,2).replace(/</g,'\\u003c')+';\n';
 if(new Blob([t]).size>20e6)throw Error('File vượt 20 MB, hãy giảm kích thước ảnh.');
 return {t,pending};
 }finally{preparing=false;for(const id of ['download','copy'])$(id).disabled=false}
}
const translationNotice=n=>n?' '+n+' trường mới chưa dịch được trên trình duyệt này; bản EN sẽ hiển thị tiếng Việt cho các trường đó.':' Nội dung tiếng Anh đã được giữ lại hoặc tự dịch.';
$('save').onclick=()=>{try{localStorage.setItem(key,JSON.stringify({signature,data}));dirty=false;status('Đã lưu bản nháp trên trình duyệt. Chưa công bố.')}catch{status('Bộ nhớ trình duyệt đã đầy. Hãy xuất file dữ liệu để giữ bản nháp.')}};
$('reset').onclick=()=>{if(!confirm('Bỏ bản nháp và khôi phục dữ liệu đang công khai?'))return;data=clone(original);selected=data[0]?.id||null;localStorage.removeItem(key);dirty=false;render();status('Đã tải lại dữ liệu công khai.')};
$('download').onclick=async()=>{try{const {t,pending}=await serialize(),a=node('a'),url=URL.createObjectURL(new Blob([t],{type:'text/javascript'}));a.href=url;a.download='projects-data.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);status('Đã xuất file. Upload đè projects-data.js trên GitHub và commit để công bố.'+translationNotice(pending))}catch(e){status(e.message)}};
$('copy').onclick=async()=>{try{const {t,pending}=await serialize();await navigator.clipboard.writeText(t);status('Đã sao chép. Mở GitHub, thay toàn bộ nội dung file rồi Commit changes.'+translationNotice(pending))}catch(e){status('Không sao chép được: '+e.message+' — hãy dùng Xuất file dữ liệu.')}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
selected=data[0]?.id||null;render();if(dirty)status('Đã khôi phục bản nháp lưu trên máy.');
