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
 const response = await context.next();
 if (!context.env.PRODUCTS || !['/', '/index.html'].includes(url.pathname) ||
     response.status !== 200 || !response.headers.get('Content-Type')?.includes('text/html')) return response;
 return new HTMLRewriter()
  .on('head',{element(el){el.append('<style>.vn-en,html[lang^="en"] .vn-vi{display:none}html[lang^="en"] .vn-en{display:inline}@media(min-width:821px) and (max-width:1390px){.nav .links{gap:8px}.nav .links a{font-size:14px!important;padding-inline:2px!important}.nav .brand small{display:none}}</style>',{html:true})}})
  .on('nav.links a[href="#partners"],nav.mobile-nav a[href="#partners"]',{element(el){
    el.after('<a data-vne-key="vnits-catalog" href="/san-pham"><span class="vn-vi">Sản phẩm</span><span class="vn-en">Products</span></a>',{html:true});
  }}).transform(response);
}

