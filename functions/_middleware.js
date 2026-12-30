import { ADMIN_ORIGIN, isAdminPath } from '../cms/admin-host.mjs';

export async function onRequest(context) {
 const url = new URL(context.request.url);
 // Do not redirect blocked administrative URLs or reveal the CMS address.
 if (isAdminPath(url.pathname)) {
  if (url.origin !== ADMIN_ORIGIN) {
   return new Response('Not Found', {
    status: 404,
    headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}
   });
  }
  const response = await context.next();
  const safe = new Response(response.body, response);
  safe.headers.set('Cache-Control','no-store');
  safe.headers.set('X-Robots-Tag','noindex, nofollow');
  return safe;
 }
 if (url.hostname === 'www.giaiphaptinhoc.vn') {
  url.protocol = 'https:';
  url.hostname = 'giaiphaptinhoc.vn';
  url.port = '';
  return Response.redirect(url.toString(), 301);
 }
 const res = await context.next();
 if (!['/', '/index', '/index.html'].includes(url.pathname) || !res.headers.get('content-type')?.includes('text/html') || !context.env.PRODUCTS) return res;
 try {
   const products = await context.env.PRODUCTS.get('catalog','json');
   if (!Array.isArray(products) || !products.length) return res;
   return new HTMLRewriter()
     .on('.links a[href="#partners"], .mobile-nav a[href="#partners"]', {
       element(e) { e.after('<a href="/san-pham" class="vn-products">Sản phẩm</a>', {html:true}); }
     })
     .on('head',{element(e){e.append('<style>.nav .links{gap:clamp(8px,1.2vw,22px)!important}.vn-products{white-space:nowrap}html[lang=en] a.vn-products{font-size:0!important}html[lang=en] a.vn-products:after{content:"Products";font-size:16px}</style>',{html:true})}})
     .transform(res);
 } catch {return res;}
}

