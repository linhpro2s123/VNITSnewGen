import { catalogRequest } from '../cms/product-catalog.mjs';
import { ADMIN_ORIGIN, isAdminPath } from '../cms/admin-host.mjs';

// Apply defense-in-depth headers to static pages, CMS responses, and errors.
function secure(response) {
 const result=new Response(response.body,response);
 const h=result.headers;
 for (const [k,v] of Object.entries({
  'Strict-Transport-Security':'max-age=31536000',
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
 })) if(!h.has(k))h.set(k,v);
 // The homepage retains its existing hash-based meta CSP. frame-ancestors
 // is enforced by the HTTP header because browsers ignore it in meta CSP.
 if(!h.has('Content-Security-Policy'))h.set('Content-Security-Policy',"frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
 return result;
}
export async function onRequest(context) {
 const url = new URL(context.request.url);
 // Do not redirect blocked administrative URLs or reveal the CMS address.
 if (isAdminPath(url.pathname)) {
  if (url.origin !== ADMIN_ORIGIN) {
   return secure(new Response('Not Found', {
    status: 404,
    headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}
   }));
  }
  const response = await context.next();
  const safe = new Response(response.body, response);
  safe.headers.set('Cache-Control','no-store');
  safe.headers.set('X-Robots-Tag','noindex, nofollow');
  return secure(safe);
 }
 if (url.hostname === 'www.giaiphaptinhoc.vn') {
  url.protocol = 'https:';
  url.hostname = 'giaiphaptinhoc.vn';
  url.port = '';
  return secure(Response.redirect(url.toString(), 301));
 }
 // Catalog is public read-only; the existing CMS and sync endpoints are untouched.
 if (url.pathname === '/sanpham' || url.pathname.startsWith('/sanpham/') || url.pathname === '/sitemap.xml') {
  return secure(await catalogRequest(context.request));
 }
 return secure(await context.next());
}

