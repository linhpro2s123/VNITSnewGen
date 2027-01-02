import { catalogRequest } from '../cms/product-catalog.mjs';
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
 // Catalog is public read-only; the existing CMS and sync endpoints are untouched.
 if (url.pathname === '/sanpham' || url.pathname.startsWith('/sanpham/') || url.pathname === '/sitemap.xml') {
  return catalogRequest(context.request);
 }
 return context.next();
}

