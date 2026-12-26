import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {adminData,publicData,media} from './core.mjs';
import {onRequest as siteMiddleware} from '../functions/_middleware.js';
import seed from './seed.json' with {type:'json'};
const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const images=new Map();
const primary='https://vnits-website-cbt.pages.dev',official='https://giaiphaptinhoc.vn';
const env={
 ACCESS_TEAM_DOMAIN:'https://vnits-test.cloudflareaccess.com',ACCESS_AUD:'test-audience',CMS_ADMIN_EMAILS:'admin@example.com',CMS_ADMIN_ORIGIN:primary+', '+official,
 PROJECTS_DB:{prepare(sql){return {
  bind(...args){return {
   run:async()=>{const total=()=>Number(db.prepare('SELECT total_changes() AS n').get().n);const before=total();db.prepare(sql).run(...args);return {meta:{changes:total()-before}};}
  }},
  first:async()=>db.prepare(sql).get()
 }}},
 PROJECT_IMAGES:{put:async(k,v)=>images.set(k,v),head:async k=>images.get(k),get:async k=>images.has(k)?{body:images.get(k)}:null}
};
const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk=await crypto.subtle.exportKey('jwk',keys.publicKey);jwk.kid='test';
const fetcher=async()=>Response.json({keys:[jwk]});
const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const h=encode({alg:'RS256',kid:'test'}),p=encode({iss:env.ACCESS_TEAM_DOMAIN,aud:[env.ACCESS_AUD],email:'admin@example.com',exp:Date.now()/1000+300});
const sig=Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,new TextEncoder().encode(h+'.'+p))).toString('base64url');
const token=h+'.'+p+'.'+sig;
const req=(method='GET',payload,jwt=token,origin=primary,base=primary)=>new Request(base+'/api/admin/projects',{method,headers:{'Cf-Access-Jwt-Assertion':jwt,'Content-Type':'application/json','Origin':origin},...(payload?{body:JSON.stringify(payload)}:{})});
assert.equal((await adminData(req('GET',null,''),env,fetcher)).status,403);
assert.equal((await adminData(req('GET',null,token.slice(0,-8)+'AAAAAAAA'),env,fetcher)).status,403);
assert.equal((await adminData(req('GET',null,token,official,'https://evil.example.com'),env,fetcher)).status,404);
const loaded=await (await adminData(req(),env,fetcher)).json();
assert.equal(loaded.revision,1);assert.equal(loaded.projects.length,28);assert.deepEqual(loaded.projects,seed);
assert.equal((await adminData(req('GET',null,token,official,official),env,fetcher)).status,404);
assert.equal((await adminData(req('GET',null,'',official,official),env,fetcher)).status,404);
assert.equal((await adminData(req('PUT',{revision:1,projects:[]},token,official,official),env,fetcher)).status,404);
const projects=structuredClone(loaded.projects);projects[0].vi.title+=' Test';
const payload={revision:1,projects};
assert.equal((await adminData(req('PUT',payload,token,official),env,fetcher)).status,403);
assert.equal((await adminData(req('PUT',payload,token,'https://wrong.example.com'),env,fetcher)).status,403);
const saved=await adminData(req('PUT',payload),env,fetcher);
if(saved.status!==200)console.log(await saved.clone().text());assert.equal(saved.status,200);
const updated=await saved.json();assert.equal(updated.revision,2);assert.equal(updated.projects.length,28);
assert.equal((await adminData(req('PUT',payload),env,fetcher)).status,409);
const script=await (await publicData(env)).text();assert.ok(script.includes('Long An Test'));
assert.equal((await (await adminData(req(),env,fetcher)).json()).revision,2);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM cms_project_history').get().n,1);
const u=seed.findIndex(p=>p.image&&seed.filter(x=>x.image===p.image).length===1);assert.ok(u>=0);
const uniqueImage=projects[u].image;projects[u].image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jp1sAAAAASUVORK5CYII=';
const withImage=await adminData(req('PUT',{revision:2,projects}),env,fetcher);
assert.equal(withImage.status,200);
const path=(await withImage.json()).projects[u].image;assert.match(path,/assets\/cms-media\/[a-f0-9]{64}\.png$/);
assert.equal((await media(path.split('/').pop(),env)).status,200);
assert.equal((await media('../bad',env)).status,404);
projects[u].image=uniqueImage;
const restoredImage=await adminData(req('PUT',{revision:3,projects}),env,fetcher);
assert.equal(restoredImage.status,200);
assert.equal((await restoredImage.json()).projects[u].image,uniqueImage);
assert.equal((await adminData(req('PUT',{revision:4,projects:[]}),env,fetcher)).status,200);
assert.equal((await (await adminData(req(),env,fetcher)).json()).projects.length,0);
const next=async()=>new Response('site');
const www=await siteMiddleware({request:new Request('https://www.giaiphaptinhoc.vn/projects?page=2'),next});
assert.equal(www.status,301);assert.equal(www.headers.get('location'),'https://giaiphaptinhoc.vn/projects?page=2');
for(const host of ['https://giaiphaptinhoc.vn/projects?page=2','https://vnits-website-cbt.pages.dev/projects']){
 const passed=await siteMiddleware({request:new Request(host),next});assert.equal(passed.status,200);assert.equal(await passed.text(),'site');
}
for(const host of [official,'https://www.giaiphaptinhoc.vn','https://preview.vnits-website-cbt.pages.dev','https://evil.example.com']){
 for(const path of ['/admin','/admin/','/admin.html','/admin.js','/admin?utm_source=chatgpt.com','/api/admin','/api/admin/projects','/%61dmin','/API/ADMIN/projects','//admin','/api%2fadmin%2fprojects','/a%2f..%2fadmin']){
  const blocked=await siteMiddleware({request:new Request(host+path),next:()=>{throw Error('blocked path reached next')}});
  assert.equal(blocked.status,404,host+path);assert.equal(blocked.headers.get('location'),null);assert.equal(blocked.headers.get('cache-control'),'no-store');
 }
}
for(const path of ['/admin','/admin.html','/api/admin/projects','/admin.js']){
 const allowed=await siteMiddleware({request:new Request(primary+path),next});
 assert.equal(allowed.status,200);assert.equal(allowed.headers.get('x-robots-tag'),'noindex, nofollow');
}
for(const path of ['/','/api/project-data','/assets/cms-media/test.png','/robots.txt','/sitemap.xml']){
 const allowed=await siteMiddleware({request:new Request(official+path),next});assert.equal(allowed.status,200);
}
console.log('PASS: 28 exact projects, JWT, single admin hostname, public and preview admin denial, origin, conflicts, save/reload, history, R2, restore image, www redirect');
