import { cpSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
if(!existsSync('assets'))throw new Error('Missing website assets');
const out=resolve('dist');rmSync(out,{recursive:true,force:true});mkdirSync(out);
for(const name of ['index.html','admin.html','admin.js','projects-data.js','products','assets','_headers','_redirects','_routes.json','favicon.ico','robots.txt','sitemap.xml','404.html']){
 if(existsSync(name))cpSync(name,resolve(out,name),{recursive:true});
}
