export const BRANDS = [
 ['cisco','Cisco','Mạng & thiết bị truyền dẫn','vnits-43990296b12a1f.webp'],
 ['hpe','HPE','Máy chủ & hạ tầng','vnits-32abc642314137.webp'],
 ['aruba','Aruba','Mạng & Wi-Fi','vnits-4ebd01ce53d6d3.webp'],
 ['fortinet','Fortinet','Bảo mật & tường lửa','vnits-a886805238a61d.webp'],
 ['ruckus','RUCKUS','Mạng & Wi-Fi','vnits-18d7c829df9097.webp'],
 ['synology','Synology','NAS & lưu trữ','vnits-743ff28ecc9674.webp'],
 ['dell','Dell','Máy chủ & thiết bị CNTT','vnits-0e09785c31744b.webp'],
 ['sophos','Sophos','Bảo mật & an ninh mạng','vnits-d56ca61ade22ad.webp'],
 ['vertiv','Vertiv','Nguồn & trung tâm dữ liệu','vnits-0b7df3bddd636a.webp'],
 ['logitech','Logitech','Thiết bị ngoại vi','vnits-b5e5e833b0a1c8.webp']
].map(([slug,name,category,logo])=>({slug,name,category,logo}));
export const sourceId='1Mwh40HCaaGuC-ZgmOIO2iLaV3PtCI_UYrUywyh2_aC0';
export const home='https://giaiphaptinhoc.vn/';
export const assets=home+'assets/';
const headers=['ID','Trạng thái','Hãng','Loại','Tên','Công dụng','Cấu hình','Hình ảnh'];
const clean=(x,max=3000)=>typeof x==='string'?x.trim().slice(0,max):'';
export function imageUrl(x){try{const u=new URL(clean(x,2048));if(u.protocol==='https:'&&u.hostname&&!u.username&&!u.password)return u.href}catch{}return ''}
export function selectApproved(values){
 if(!Array.isArray(values)||!Array.isArray(values[0])||headers.some((v,i)=>values[0][i]!==v))throw Error('Invalid product sheet schema');
 const records=new Map(), conflicts=new Set();
 for(const r of values.slice(1)){
  if(!Array.isArray(r))continue;
  const id=clean(r[0],100), status=clean(r[1],50), brand=BRANDS.find(b=>b.name.toLowerCase()===clean(r[2],100).toLowerCase());
  if(!id)continue;
  if(records.has(id)){conflicts.add(id);continue;}
  // Keep every ID in the map (including non-approved rows): duplicate IDs never publish.
  records.set(id,null);
  if(status!=='Duyệt'||!brand)continue;
  const name=clean(r[4],300);if(!name)continue;
  records.set(id,{brand:brand.name,slug:brand.slug,category:clean(r[3],100),name,use:clean(r[5]),spec:clean(r[6],16000),image:imageUrl(r[7])});
 }
 return [...records].filter(([id,p])=>p&&!conflicts.has(id)).map(([,p])=>p).sort((a,b)=>a.brand.localeCompare(b.brand,'vi')||a.name.localeCompare(b.name,'vi',{numeric:true}));
}
export class CatalogError extends Error { constructor(code){super(code);this.code=code;} }
const enc=new TextEncoder();
const b64u=(v)=>{let a=typeof v==='string'?enc.encode(v):new Uint8Array(v);let out='';for(let i=0;i<a.length;i++)out+=String.fromCharCode(a[i]);return btoa(out).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
export async function googleAuth(secret,fetcher=fetch){
 if(!secret)throw new CatalogError('secret_missing');
 let sa;try{sa=JSON.parse(secret)}catch{throw new CatalogError('secret_not_json')}
 if(!sa||sa.type!=='service_account'||typeof sa.client_email!=='string'||typeof sa.private_key!=='string')throw new CatalogError('secret_not_service_account');
 const now=Math.floor(Date.now()/1000);
 const jwt=b64u(JSON.stringify({alg:'RS256',typ:'JWT',...(sa.private_key_id?{kid:sa.private_key_id}:{})}))+'.'+b64u(JSON.stringify({iss:sa.client_email,scope:'https://www.googleapis.com/auth/spreadsheets.readonly',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600}));
 const pem=sa.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,'');
 let signature;try{const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(pem),c=>c.charCodeAt(0)),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,enc.encode(jwt));}catch{throw new CatalogError('secret_key_invalid')}
 const r=await fetcher('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:jwt+'.'+b64u(signature)})});
 if(!r.ok)throw new CatalogError('oauth_http_'+r.status); const d=await r.json(); if(!d.access_token)throw Error('Google OAuth response invalid');return {token:d.access_token,validUntil:Date.now()+Math.max(30,(Number(d.expires_in)||3600)-120)*1000};
}
let tokenCache,tokenPromise;
async function accessToken(secret){
 if(tokenCache&&tokenCache.validUntil>Date.now())return tokenCache.token;
 if(!tokenPromise)tokenPromise=googleAuth(secret).then(d=>(tokenCache=d).token).finally(()=>{tokenPromise=null});return tokenPromise;
}
let memo,pending;
export async function readApproved(env){
 if(!env.SHEETS_SERVICE_ACCOUNT)throw new CatalogError('secret_missing');
 if(memo&&memo.until>Date.now())return memo.data;
 if(!pending)pending=(async()=>{
  const token=await accessToken(env.SHEETS_SERVICE_ACCOUNT);
  const r=await fetch('https://sheets.googleapis.com/v4/spreadsheets/'+sourceId+'/values/'+encodeURIComponent('SanPham!A:H')+'?valueRenderOption=UNFORMATTED_VALUE',{headers:{Authorization:'Bearer '+token}});
  if(!r.ok){if(r.status===401)tokenCache=null;throw new CatalogError('sheets_http_'+r.status);}
  let data;try{data=selectApproved((await r.json()).values)}catch{throw new CatalogError('sheet_schema_invalid')}
  memo={data,until:Date.now()+15000};return data;
 })().finally(()=>{pending=null});
 return pending;
}
export const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
