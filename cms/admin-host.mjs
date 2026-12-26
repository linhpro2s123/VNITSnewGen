// Only the canonical Pages hostname may serve the CMS, regardless of Access or env configuration.
export const ADMIN_ORIGIN = 'https://vnits-website-cbt.pages.dev';
export function isAdminPath(pathname) {
 let path = pathname;
 // Account for URL encoding, repeated slashes and alternate case.
 for (let i = 0; i < 4; i++) {
  try { const decoded = decodeURIComponent(path); if (decoded === path) break; path = decoded; }
  catch { break; }
 }
 path = path.replace(/\\/g, '/').replace(/\/{2,}/g, '/').toLowerCase();
 const parts=[];
 for (const part of path.split('/')) {
  if (!part || part === '.') continue;
  if (part === '..') parts.pop(); else parts.push(part);
 }
 const normalized = '/' + parts.join('/');
 return /^\/(?:admin(?:[./]|$)|api\/admin(?:[./]|$))/.test(normalized);
}
