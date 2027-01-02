const ORIGIN = 'https://giaiphaptinhoc.vn';
const BASE = '/sanpham';
const UPSTREAM = 'https://vnits-sanpham.pages.dev/api/products';
const LEGAL = 'CÔNG TY CỔ PHẦN GIẢI PHÁP CÔNG NGHỆ THÔNG TIN';
const brands = [
 ['cisco','Cisco','vnits-43990296b12a1f.webp'],['hpe','HPE','vnits-32abc642314137.webp'],
 ['aruba','Aruba','vnits-4ebd01ce53d6d3.webp'],['fortinet','Fortinet','vnits-a886805238a61d.webp'],
 ['ruckus','RUCKUS','vnits-18d7c829df9097.webp'],['synology','Synology','vnits-743ff28ecc9674.webp'],
 ['dell','Dell','vnits-0e09785c31744b.webp'],['sophos','Sophos','vnits-d56ca61ade22ad.webp'],
 ['vertiv','Vertiv','vnits-0b7df3bddd636a.webp'],['logitech','Logitech','vnits-b5e5e833b0a1c8.webp']
].map(([slug,name,logo])=>({slug,name,logo}));
const categories=[['firewall','Firewall'],['may-chu','Máy chủ'],['nas','NAS'],['ngoai-vi','Ngoại vi'],['switch','Switch'],['thiet-bi-hoi-nghi','Thiết bị hội nghị'],['ups','UPS'],['wi-fi','Wi-Fi']].map(([slug,name])=>({slug,name}));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=(x,n=3000)=>typeof x==='string'?x.trim().slice(0,n):'';
const slugify=x=>x.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const brandPath=b=>BASE+'/hang/'+b;
const categoryPath=c=>BASE+'/loai/'+c;
const pathFor=(b,c)=>b?(c?brandPath(b)+'/loai/'+c:brandPath(b)):(c?categoryPath(c):BASE);
const productPath=p=>BASE+'/chi-tiet/'+p.slug+'/'+p.productSlug;
function safeImage(x){try{const u=new URL(clean(x,2048));if(u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(u.hostname)&&/\.[a-z]{2,63}$/i.test(u.hostname)&&!/(?:\.(?:localhost|local|internal|lan|home|test|invalid|example|onion|arpa))$/i.test(u.hostname))return u.href;}catch{}return ''}
async function products(fetcher){
 const r=await fetcher(UPSTREAM,{method:'GET',headers:{Accept:'application/json'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('catalog_unavailable');
 const t=await r.text(); if(t.length>10*1024*1024)throw Error('catalog_too_large');
 const d=JSON.parse(t);if(d.ok!==true||!Array.isArray(d.products)||d.products.length>10000)throw Error('invalid_catalog');
 const out=[];const seen=new Set();
 for(const p of d.products){
  if(!p||typeof p!=='object')throw Error('invalid_product');
  const b=brands.find(b=>b.slug===p.slug&&b.name===p.brand);const name=clean(p.name,300);
  if(!b||!name)throw Error('invalid_product');
  const category=clean(p.category,100); const productSlug=slugify(name);
  if(!productSlug)throw Error('invalid_slug');
  const key=b.slug+'/'+productSlug;
  // Fail closed for ambiguous product URLs. Catalog entries remain separately visible.
  const q={slug:b.slug,brand:b.name,name,category,use:clean(p.use),spec:typeof p.spec==='string'?p.spec.trim():'',image:safeImage(p.image),productSlug};
  out.push(q); seen.add(key);
 }
 const counts=new Map();for(const p of out){const k=p.slug+'/'+p.productSlug;counts.set(k,(counts.get(k)||0)+1)}
 for(const p of out) if(counts.get(p.slug+'/'+p.productSlug)>1)p.productSlug='';
 return out;
}
async function version(items){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(items)));return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const nav=[['Giới thiệu','/#about'],['Dịch vụ','/#services'],['Đối tác','/#partners'],['Giải pháp','/#solutions'],['Dự án','/#projects'],['Kiến thức','/#resources'],['Sản phẩm',BASE]];
const navHtml=()=>nav.map(([name,path])=>'<a href="'+path+'"'+(path===BASE?' aria-current="page"':'')+'>'+name+'</a>').join('');
function header(){return '<header class="topbar" id="page-top"><div class="topbar-in"><a class="identity" href="/" aria-label="VNITS – Trang chủ"><img alt="VNITS" src="/assets/vnits-logo.webp" width="170" height="64"></a><nav class="desktop-nav" aria-label="Điều hướng chính">'+navHtml()+'</nav><div class="top-actions"><a class="button support" href="https://hotro.giaiphaptinhoc.vn/">Hỗ trợ</a><a class="button primary" href="/#contact">Liên hệ tư vấn ↗</a><details class="mobile-menu"><summary aria-label="Mở menu">☰</summary><nav>'+navHtml()+'<a href="/#contact">Liên hệ tư vấn</a></nav></details></div></div></header>'}
function footer(){return `<footer class="footer" id="footer"><div class="wrap"><div class="footer-head"><a href="/" aria-label="VNITS – Trang chủ"><img class="footer-logo" src="/assets/vnits-logo.webp" alt="VNITS Technology Solutions" width="600" height="223" loading="lazy" decoding="async"></a><h3>${LEGAL}</h3></div><div class="footer-top">
<div class="footer-company">


<p class="footer-description">VNITS cung cấp giải pháp hạ tầng CNTT, tích hợp hệ thống và dịch vụ công nghệ chuyên nghiệp cho doanh nghiệp từ năm 2014.</p>
<div class="footer-stats"><div><strong>10+</strong><span>Năm kinh nghiệm</span></div><div><strong>100+</strong><span>Dự án hoàn thành</span></div></div>
<ul class="footer-registration"><li>Mã số thuế: 0312710051</li><li>Thành lập: 26/03/2014</li></ul>
</div>
<div class="footer-navigation">
<h4>Dịch vụ chính</h4>
<ul><li><a href="/#services">Tư vấn, thiết kế hạ tầng IT</a></li><li><a href="/#services">Triển khai hệ thống</a></li><li><a href="/#services">Bảo trì &amp; nâng cấp</a></li><li><a href="https://hotro.giaiphaptinhoc.vn/" target="_blank" rel="noopener noreferrer">Hỗ trợ kỹ thuật 24/7</a></li></ul>
<h4>Liên kết</h4>
<ul><li><a href="/#about">Giới thiệu</a></li><li><a href="/#solutions">Giải pháp</a></li><li><a href="/#projects">Dự án tiêu biểu</a></li><li><a href="/#partners">Đối tác công nghệ</a></li><li><a href="/#contact">Liên hệ</a></li></ul>
<a class="footer-profile" href="mailto:info@giaiphaptinhoc.vn?subject=Y%C3%AAu%20c%E1%BA%A7u%20Profile%20C%C3%B4ng%20ty%20VNITS">Hồ sơ năng lực công ty</a>
</div>
<div class="footer-contacts">
<h4>Thông tin liên hệ</h4>
<dl class="footer-detail">
<div><dt>Địa chỉ</dt><dd>463/19 Kha Vạn Cân, Phường Thủ Đức, TP. Hồ Chí Minh</dd></div>
<div><dt>Hotline</dt><dd><a href="tel:+84938743447">0938 743 447</a></dd></div>
<div><dt>Email</dt><dd><a href="mailto:info@giaiphaptinhoc.vn">info@giaiphaptinhoc.vn</a></dd></div>
<div><dt>Giờ làm việc</dt><dd><span>Thứ 2 – Thứ 7: 08:00 – 17:00</span></dd></div>
<div><dt>Hỗ trợ trực tuyến</dt><dd><a href="https://hotro.giaiphaptinhoc.vn/" target="_blank" rel="noopener noreferrer">hotro.giaiphaptinhoc.vn</a></dd></div>
</dl></div></div>
<div class="footer-bottom"><span>© 2026 VNITS Technology Solutions. Bảo lưu mọi quyền.</span><a href="#page-top">Về đầu trang</a></div></div></footer>`}
function layout(title,description,path,body,ver,opts={}){
 const full=title+' | VNITS',url=ORIGIN+path;
 // No inline scripts or untrusted HTML. Metadata is escaped independently.
 return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(full)+'</title><meta name="description" content="'+esc(description)+'"><meta name="robots" content="'+(opts.noindex?'noindex,follow':'index,follow,max-image-preview:large')+'"><link rel="canonical" href="'+esc(url)+'"><meta property="og:type" content="website"><meta property="og:title" content="'+esc(full)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+esc(url)+'"><meta property="og:image" content="'+esc(opts.image||ORIGIN+'/assets/vnits-social.webp')+'"><link rel="icon" href="/assets/apple-touch-icon.webp"><link rel="stylesheet" href="/assets/vnits-catalog-20270102-v5.css"><script defer src="/assets/vnits-catalog-20270102-v3.js"></script></head><body data-version="'+esc(ver)+'">'+header()+body+footer()+'</body></html>';
}
const count=(all,b,c)=>all.filter(p=>(!b||p.slug===b)&&(!c||p.category===categories.find(x=>x.slug===c)?.name)).length;
function sidebar(all,b,c){
 const link=(path,label,n,active,logo='')=>'<a class="filter-link'+(active?' selected':'')+'" href="'+esc(path)+'"'+(active?' aria-current="true"':'')+'>'+ (logo?'<img alt="" src="/assets/'+logo+'" width="38" height="24">':'')+'<span>'+esc(label)+'</span><span class="filter-count">'+n+'</span></a>';
 return '<aside class="sidebar" aria-label="Danh mục sản phẩm"><div class="sidebar-title"><h2>Danh mục sản phẩm</h2><button type="button" class="filter-toggle" aria-expanded="true" aria-controls="catalog-filters">Thu gọn bộ lọc</button></div><div id="catalog-filters" class="filter-content"><div class="filter-group"><h3>Theo hãng</h3>'+link(BASE,'Tất cả hãng',all.length,!b&&!c)+brands.map(x=>link(pathFor(x.slug,c),x.name,count(all,x.slug,c),b===x.slug,x.logo)).join('')+'</div><div class="filter-group"><h3>Theo tính năng</h3>'+link(pathFor(b,''),'Tất cả loại',count(all,b,''),!c)+categories.map(x=>link(pathFor(b,x.slug),x.name,count(all,b,x.slug),c===x.slug)).join('')+'</div>'+((b||c)?'<a class="reset" href="'+BASE+'">Xóa bộ lọc</a>':'')+'</div></aside>';
}
function photo(p){return '<div class="product-photo">'+(p.image?'<img alt="'+esc(p.name)+'" src="'+esc(p.image)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer">':'')+'<span class="placeholder"'+(p.image?' hidden':'')+'>Hình ảnh đang cập nhật</span></div>'}
function card(p){const url=p.productSlug?productPath(p):'';return '<article class="product" data-search="'+esc([p.name,p.brand,p.category,p.use,p.spec].join(' ').toLocaleLowerCase('vi'))+'">'+(url?'<a class="photo-link" href="'+url+'" aria-label="Xem '+esc(p.name)+'">':'')+photo(p)+(url?'</a>':'')+'<div class="product-body"><div class="product-meta">'+esc(p.brand)+(p.category?' · '+esc(p.category):'')+'</div><h2>'+(url?'<a href="'+url+'">':'')+esc(p.name)+(url?'</a>':'')+'</h2><p class="product-use">'+esc(p.use||'Đang cập nhật công dụng.')+'</p><details class="product-spec"><summary>Cấu hình kỹ thuật</summary><p class="spec">'+esc(p.spec||'Đang cập nhật cấu hình.')+'</p></details><a class="product-cta" href="/#contact">Liên hệ tư vấn <span>↗</span></a></div></article>'}
function crumbs(b,c,p){return '<nav class="crumb" aria-label="Đường dẫn"><a href="/">Trang chủ</a><span>›</span><a href="'+BASE+'">Sản phẩm</a>'+(b?'<span>›</span><a href="'+brandPath(b.slug)+'">'+esc(b.name)+'</a>':'')+(c?'<span>›</span><a href="'+pathFor(b?.slug||'',c.slug)+'">'+esc(c.name)+'</a>':'')+(p?'<span>›</span><span>'+esc(p.name)+'</span>':'')+'</nav>'}
function listPage(all,b,c,ver){const filtered=all.filter(p=>(!b||p.slug===b.slug)&&(!c||p.category===c.name));const title=b&&c?b.name+' – '+c.name:b?'Sản phẩm '+b.name:c?'Sản phẩm '+c.name:'Danh mục sản phẩm công nghệ';const description='Khám phá '+(b?b.name+' ':'')+(c?c.name+' ':'')+'thiết bị công nghệ VNITS tư vấn, triển khai và lắp đặt cho khách hàng doanh nghiệp.';
 const directory=!b&&!c;
 const descriptions={
  cisco:'Switch kết nối máy tính, camera và điểm phát Wi-Fi.',
  hpe:'Máy chủ chạy ứng dụng và máy ảo doanh nghiệp.',
  aruba:'Wi-Fi cho văn phòng và các chi nhánh.',
  fortinet:'Tường lửa kiểm soát truy cập và kết nối VPN.',
  ruckus:'Wi-Fi cho lớp học, khách sạn và nơi đông người.',
  synology:'NAS lưu trữ, chia sẻ và sao lưu dữ liệu.',
  dell:'Máy chủ xử lý dữ liệu và vận hành ứng dụng.',
  sophos:'Tường lửa lọc web và ngăn chặn mã độc.',
  vertiv:'Bộ lưu điện giữ thiết bị hoạt động khi mất điện.',
  logitech:'Camera và thiết bị âm thanh cho họp trực tuyến.'
 };
 const tiles=brands.map(x=>{
   const products=all.filter(p=>p.slug===x.slug);
   const keys=[x.name,...products.map(p=>p.name)].join(' ');
   return '<a class="brand-tile" href="'+brandPath(x.slug)+'" data-search="'+esc(keys)+'"><span class="brand-art"><img src="/assets/'+x.logo+'" alt="" width="200" height="88"></span><span class="brand-line"><strong>'+esc(x.name)+'</strong><span>'+products.length+' sản phẩm</span><span aria-hidden="true">→</span></span><span class="brand-copy">'+esc(descriptions[x.slug]||x.name)+'</span></a>';
 }).join('');
 const directoryHtml='<section class="catalog-main" aria-label="Chọn hãng"><div class="toolbar"><p class="result"><strong id="count">'+brands.length+'</strong> hãng</p><label class="search"><span class="sr-only">Tìm hãng hoặc model</span><input id="search" type="search" placeholder="Tìm hãng hoặc model…" autocomplete="off"></label></div><div id="notice" role="status" class="notice" hidden></div><div id="grid" class="brand-directory">'+tiles+'</div></section>';
 const body='<main class="wrap">'+crumbs(b,c)+'<div class="intro"><div><p class="intro-label">SẢN PHẨM VNITS</p><h1>'+esc(title)+'</h1></div>'+(b?'<img class="hero-logo" src="/assets/'+b.logo+'" alt="'+esc(b.name)+'" width="156" height="58">':'')+'</div><div class="catalog-layout">'+sidebar(all,b?.slug||'',c?.slug||'')+''+(directory?directoryHtml:'<section class="catalog-main" aria-label="Kết quả sản phẩm"><div class="toolbar"><p class="result"><strong id="count">'+filtered.length+'</strong> sản phẩm</p><div class="catalog-actions"><div class="spec-controls" hidden><button type="button" id="spec-expand" aria-controls="grid">Mở tất cả cấu hình</button><button type="button" id="spec-collapse" aria-controls="grid">Thu gọn tất cả</button></div><label class="search"><span class="sr-only">Tìm sản phẩm</span><input id="search" type="search" placeholder="Tìm model hoặc tên sản phẩm…" autocomplete="off"></label></div></div><div id="notice" class="notice"'+(filtered.length?' hidden':'')+'>Chưa có sản phẩm được công bố cho danh mục này.</div><div id="grid" class="grid">'+filtered.map(card).join('')+'</div></section>')+'</div></main>';
 return layout(title,description,pathFor(b?.slug||'',c?.slug||''),body,ver,{noindex:!filtered.length||!!(b&&c)});
}
function detailPage(all,p,ver){const b=brands.find(b=>b.slug===p.slug),c=categories.find(c=>c.name===p.category);const body='<main class="wrap">'+crumbs(b,null,p)+'<div class="catalog-layout detail-layout">'+sidebar(all,b.slug,'')+'<article class="detail-card">'+photo(p)+'<div class="detail-content"><div class="product-meta">'+esc(p.brand)+(p.category?' · '+esc(p.category):'')+'</div><h1>'+esc(p.name)+'</h1><h2>Công dụng</h2><p>'+esc(p.use||'Đang cập nhật công dụng.')+'</p><h2>Cấu hình kỹ thuật</h2><p class="spec">'+esc(p.spec||'Đang cập nhật cấu hình.')+'</p><a class="button primary" href="/#contact">Liên hệ tư vấn ↗</a><p><a class="back" href="'+brandPath(b.slug)+'">← Xem sản phẩm '+esc(b.name)+'</a></p></div></article></div></main>';
 return layout(p.name,p.use.slice(0,160)||('Thông tin và cấu hình '+p.name+' tại VNITS.'),productPath(p),body,ver,{image:p.image});
}
const headers={'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' https:; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",'Strict-Transport-Security':'max-age=31536000','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()','Cache-Control':'no-store'};
function response(body,status=200,type='text/html; charset=utf-8',method='GET',extra={}){return new Response(method==='HEAD'?null:body,{status,headers:{...headers,'Content-Type':type,...extra}})}
function error(status,method){const title=status===503?'Danh mục tạm thời chưa thể cập nhật':'Không tìm thấy trang';return response(layout(title,title,BASE,'<main class="wrap"><div class="notice"><h1>'+title+'</h1><p>'+(status===503?'Vui lòng thử lại sau ít phút.':'Sản phẩm chưa được công bố hoặc không còn tồn tại.')+'</p><a href="'+BASE+'">Quay về danh mục sản phẩm</a></div></main>','',{noindex:true}),status,undefined,method,{'X-Robots-Tag':'noindex, nofollow',...(status===503?{'Retry-After':'60'}:{})})}
export async function catalogRequest(request,fetcher=fetch){
 const url=new URL(request.url),method=request.method;
 if(!['GET','HEAD'].includes(method))return response('Method Not Allowed',405,'text/plain; charset=utf-8',method,{Allow:'GET, HEAD','X-Robots-Tag':'noindex'});
 const path=url.pathname.replace(/\/$/,'')||'/';
 if(path!==url.pathname&&path!=='/'){url.pathname=path;return Response.redirect(url.toString(),301)}
 let b,c,p;
 const brand=path.match(/^\/sanpham\/hang\/([a-z0-9-]+)(?:\/loai\/([a-z0-9-]+))?$/),cat=path.match(/^\/sanpham\/loai\/([a-z0-9-]+)$/),detail=path.match(/^\/sanpham\/chi-tiet\/([a-z0-9-]+)\/([a-z0-9-]+)$/);
 if(brand||detail){b=brands.find(x=>x.slug===(brand||detail)[1]);if(!b)return error(404,method)}
 if(brand?.[2]||cat){c=categories.find(x=>x.slug===(brand?.[2]||cat?.[1]));if(!c)return error(404,method)}
 if(![BASE,BASE+'/data',BASE+'/sitemap.xml','/sitemap.xml'].includes(path)&&!brand&&!cat&&!detail)return error(404,method);
 try{
  const all=await products(fetcher),ver=await version(all);
  if(path===BASE+'/data')return response(JSON.stringify({ok:true,version:ver}),200,'application/json; charset=utf-8',method,{'X-Robots-Tag':'noindex'});
  if(path==='/sitemap.xml'||path===BASE+'/sitemap.xml'){
   const urls=[...(path==='/sitemap.xml'?['/']:[]),BASE,...brands.filter(x=>count(all,x.slug,'')).map(x=>brandPath(x.slug)),...categories.filter(x=>count(all,'',x.slug)).map(x=>categoryPath(x.slug)),...all.filter(p=>p.productSlug).map(productPath)];
   return response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(x=>'<url><loc>'+esc(ORIGIN+x)+'</loc></url>').join('')+'</urlset>',200,'application/xml; charset=utf-8',method)
  }
  if(detail){p=all.find(p=>p.slug===b.slug&&p.productSlug===detail[2]);if(!p)return error(404,method);return response(detailPage(all,p,ver),200,undefined,method)}
  return response(listPage(all,b,c,ver),200,undefined,method);
 }catch{return error(503,method)}
}
