import { ADMIN_ORIGIN } from './admin-host.mjs';
import seed from './seed.json' with {type:'json'};
const fields=['title','category','location','description','photoNote'];
const lists=['technologies','scope'];
export const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const error=(message,status=400)=>json({error:message},status);
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const parse=s=>JSON.parse(new TextDecoder().decode(decode(s)));
export async function authenticate(request,env,fetcher=fetch){
 const issuer=env.ACCESS_TEAM_DOMAIN?.replace(/\/$/,'');
 const aud=env.ACCESS_AUD, emails=(env.CMS_ADMIN_EMAILS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
 if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer||'')||!aud||!emails.length)return false;
 try{
  const parts=(request.headers.get('Cf-Access-Jwt-Assertion')||'').split('.');
  if(parts.length!==3)return false;
  const [h,p,s]=parts,head=parse(h),claim=parse(p),now=Date.now()/1000;
  if(head.alg!=='RS256'||typeof head.kid!=='string'||claim.iss!==issuer||!Array.isArray(claim.aud)||!claim.aud.includes(aud)||!Number.isFinite(claim.exp)||claim.exp<=now||(claim.nbf!==undefined&&(!Number.isFinite(claim.nbf)||claim.nbf>now))||!emails.includes(String(claim.email||'').toLowerCase()))return false;
  const res=await fetcher(issuer+'/cdn-cgi/access/certs');if(!res.ok)return false;
  const keys=(await res.json()).keys;const jwk=keys.find(k=>k.kid===head.kid&&k.kty==='RSA');if(!jwk)return false;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(s),new TextEncoder().encode(h+'.'+p));
 }catch{return false}
}
const checkText=(x,max)=>typeof x==='string'&&x.length<=max;
const pathOk=x=>/^(?:\.\/)?assets\/[A-Za-z0-9_./-]+\.(?:webp|png|jpe?g|gif)$/i.test(x)&&!x.includes('..');
const mediaPattern=/^(?:\.\/)?assets\/cms-media\/([a-f0-9]{64}\.(?:webp|png|jpg))$/;
function validate(projects){
 if(!Array.isArray(projects)||projects.length>300)throw Error('Danh sách dự án không hợp lệ.');
 const ids=new Set();
 for(const x of projects){
  if(!x||typeof x.id!=='string'||!/^\d{1,12}$/.test(x.id)||ids.has(x.id))throw Error('ID dự án không hợp lệ.');ids.add(x.id);
  if(!checkText(x.source,2000)||x.source&&!/^https:\/\/[^\s<>"']+$/.test(x.source)||!checkText(x.sourceName,300)||typeof x.draft!=='boolean'||!checkText(x.image,400000)||x.image&&!pathOk(x.image)&&!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(x.image))throw Error('Dữ liệu ảnh không hợp lệ: '+x.id);
  for(const lang of ['vi','en']){
   const v=x[lang];if(!v||!fields.every(k=>checkText(v[k],k==='description'?12000:2000))||!lists.every(k=>Array.isArray(v[k])&&v[k].length<=80&&v[k].every(a=>checkText(a,1000))))throw Error('Nội dung dự án không hợp lệ: '+x.id);
  }
  if(!x.vi.title.trim()||!x.vi.category.trim())throw Error('Cần tên và danh mục.');
 }
 return projects.map(x=>({id:x.id,image:x.image,source:x.source,sourceName:x.sourceName,draft:x.draft,...Object.fromEntries(['vi','en'].map(l=>[l,Object.fromEntries([...fields,...lists].map(k=>[k,x[l][k]]))]))}));
}
async function readBody(request){
 if(Number(request.headers.get('content-length'))>20e6)throw Error('Dữ liệu vượt 20 MB.');
 const reader=request.body?.getReader();if(!reader)throw Error('Thiếu dữ liệu.');
 const decoder=new TextDecoder();let bytes=0,text='';
 while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>20e6){await reader.cancel();throw Error('Dữ liệu vượt 20 MB.')}text+=decoder.decode(value,{stream:true})}
 return JSON.parse(text+decoder.decode());
}
async function uploadImage(image,env){
 if(!image.startsWith('data:')){const m=image.match(mediaPattern);if(m&&!(await env.PROJECT_IMAGES.head(m[1])))throw Error('Ảnh đã lưu không tồn tại.');return image}
 const [,kind,b64]=image.match(/^data:image\/(webp|jpeg|png);base64,(.+)$/);
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const ascii=(a,b)=>String.fromCharCode(...bytes.slice(a,b));
 if(bytes.length>300000||bytes.length<12||!(kind==='webp'?ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP':kind==='png'?bytes.slice(0,8).join(',')==='137,80,78,71,13,10,26,10':bytes[0]===255&&bytes[1]===216&&bytes[2]===255))throw Error('Định dạng ảnh không hợp lệ.');
 const hex=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 const name=hex+'.'+(kind==='jpeg'?'jpg':kind);
 await env.PROJECT_IMAGES.put(name,bytes,{httpMetadata:{contentType:'image/'+kind}});
 return './assets/cms-media/'+name;
}
const row=env=>env.PROJECTS_DB.prepare('SELECT revision,payload FROM cms_projects WHERE id=1').first();
const result=r=>({revision:r.revision,projects:JSON.parse(r.payload)});
export async function publicData(env){
 let projects=seed;
 try{if(!env.PROJECTS_DB)throw Error('Missing binding');const r=await row(env);if(r)projects=JSON.parse(r.payload)}
 catch(e){if(!String(e.message).includes('no such table'))return new Response('/* CMS temporarily unavailable; static snapshot retained */',{status:503,headers:{'Content-Type':'application/javascript','Cache-Control':'no-store'}})}
 const script='window.VNITS_PROJECTS = '+JSON.stringify(projects).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')+';\n';
 return new Response(script,{headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
export async function adminData(request,env,fetcher=fetch){
 const origin=new URL(request.url).origin;
 if(origin!==ADMIN_ORIGIN)return error('Không tìm thấy.',404);
 if(!await authenticate(request,env,fetcher))return error('Không có quyền truy cập CMS. Hãy đăng nhập Cloudflare Access.',403);
 const adminOrigins=String(env.CMS_ADMIN_ORIGIN||'').split(',').map(x=>x.trim().replace(/\/$/,'')).filter(Boolean);
 if(!adminOrigins.length||!adminOrigins.includes(origin))return error('Tên miền quản trị chưa được cấu hình.',403);
 if(!env.PROJECTS_DB||!env.PROJECT_IMAGES)return error('CMS chưa kết nối D1/R2.',503);
 if(!['GET','PUT'].includes(request.method))return error('Không hỗ trợ phương thức.',405);
 try{
  if(request.method==='GET'){
   await env.PROJECTS_DB.prepare('INSERT OR IGNORE INTO cms_projects(id,revision,payload,updated_at) VALUES(1,1,?,?)').bind(JSON.stringify(seed),new Date().toISOString()).run();
   return json(result(await row(env)));
  }
  if(request.headers.get('origin')!==origin||!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return error('Yêu cầu không hợp lệ.',403);
  let body,projects;
  try{body=await readBody(request);if(!Number.isSafeInteger(body.revision)||body.revision<1)throw Error('Phiên bản không hợp lệ.');projects=validate(body.projects)}catch(e){return error(e.message)}
  const old=await row(env);if(!old||old.revision!==body.revision)return error('Dữ liệu đã thay đổi. Hãy xuất bản sao rồi tải lại.',409);
  const existing=new Set([...JSON.parse(old.payload).map(p=>p.image),...seed.map(p=>p.image)]);
  try{for(const p of projects){
   if(p.image&&pathOk(p.image)&&!mediaPattern.test(p.image)&&!existing.has(p.image))throw Error('Chỉ sử dụng ảnh đã có hoặc tải ảnh mới.');
   p.image=await uploadImage(p.image,env);
  }}catch(e){return error(e.message)}
  const payload=JSON.stringify(projects);if(new TextEncoder().encode(payload).length>900000)return error('Dữ liệu vượt dung lượng cho phép.');
  const saved=await env.PROJECTS_DB.prepare('UPDATE cms_projects SET revision=revision+1,payload=?,updated_at=? WHERE id=1 AND revision=?').bind(payload,new Date().toISOString(),body.revision).run();
  // D1 meta.changes also counts rows inserted by the BEFORE UPDATE history trigger, so it can be >1 for one save.
  if(!(saved.meta.changes>=1))return error('Dữ liệu đã thay đổi. Hãy xuất bản sao rồi tải lại.',409);
  return json({revision:body.revision+1,projects});
 }catch(e){console.error('CMS storage error',e.message);return error('Không thể kết nối hoặc lưu dữ liệu CMS.',503)}
}
export async function media(name,env){
 if(!/^[a-f0-9]{64}\.(webp|png|jpg)$/.test(name)||!env.PROJECT_IMAGES)return new Response(null,{status:404});
 const item=await env.PROJECT_IMAGES.get(name);if(!item)return new Response(null,{status:404});
 const type=name.endsWith('.jpg')?'jpeg':name.split('.').pop();
 return new Response(item.body,{headers:{'Content-Type':'image/'+type,'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'}});
}
