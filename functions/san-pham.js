const key='vnits/catalog-v1.json';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const valid=r=>Array.isArray(r)&&r.length===5&&r.every(x=>typeof x==='string'&&x.trim()&&x.length<=3000)&&/^https:\/\/[^\s]+$/i.test(r[4]);
export async function onRequest({request,env}){
 if(!env.PRODUCTS)return new Response('Chưa cấu hình',{status:503});
 if(request.method==='PUT'){
  if(!env.PRODUCT_TOKEN||env.PRODUCT_TOKEN.length<32||request.headers.get('Authorization')!=='Bearer '+env.PRODUCT_TOKEN)return new Response(null,{status:403});
  const body=await request.text();
  if(body.length>3000000)return new Response(null,{status:413});
  let rows;
  try{rows=JSON.parse(body)}catch{return new Response(null,{status:400})}
  if(!Array.isArray(rows)||rows.length>999||!rows.every(valid))return new Response(null,{status:422});
  await env.PRODUCTS.put(key,body);
  return Response.json({published:rows.length});
 }
 if(!['HEAD','GET'].includes(request.method))return new Response(null,{status:405});
 const file=await env.PRODUCTS.get(key);
 const rows=file?await file.json():[];
 const cards=rows.map(row=>{
  const [name,brand,use,spec,img]=row.map(esc);
  return '<article><img loading="lazy" referrerpolicy="no-referrer" src="'+img+'" alt="'+name+'"><b>'+brand+'</b><h2>'+name+'</h2><p>'+use+'</p><small>'+spec+'</small></article>';
 }).join('');
 return new Response(`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sản phẩm | VNITS</title>
 <style>*{box-sizing:border-box}body{background:#f4f7f9;color:#142c3d;margin:auto;width:min(1180px,92%);font:16px/1.55 system-ui}header{padding:26px 0;border-bottom:1px solid #cfdae1}a,b{color:#006b80;text-decoration:none;font-weight:700}h1{font-size:clamp(36px,6vw,64px);letter-spacing:-.04em;margin:32px 0 18px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:18px;margin-bottom:50px}article{padding:24px;background:white;border:1px solid #dae4eb;border-radius:18px;overflow-wrap:anywhere}img{width:100%;height:190px;object-fit:contain;display:block;margin-bottom:20px}h2{margin:4px 0;line-height:1.25}small{display:block;border-top:1px solid #dae4eb;padding-top:15px;color:#475d6e}</style>
 <header><a href="/">← VNITS &nbsp; / &nbsp; Trang chủ</a></header><h1>Sản phẩm</h1><main>${cards||'Danh mục đang được cập nhật.'}</main></html>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; img-src https:; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"}});
}
