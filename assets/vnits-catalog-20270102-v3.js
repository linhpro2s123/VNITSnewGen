(() => {
 const sidebar=document.querySelector('.sidebar'),toggle=document.querySelector('.filter-toggle'),mobile=matchMedia('(max-width:780px)');
 if(sidebar&&toggle){const set=collapsed=>{sidebar.classList.toggle('mobile-collapsed',collapsed);toggle.setAttribute('aria-expanded',String(!collapsed));toggle.textContent=collapsed?'Mở bộ lọc':'Thu gọn bộ lọc'};set(mobile.matches);toggle.addEventListener('click',()=>set(!sidebar.classList.contains('mobile-collapsed')));mobile.addEventListener('change',e=>set(e.matches));}
 const grid=document.getElementById('grid'),search=document.getElementById('search'),count=document.getElementById('count'),notice=document.getElementById('notice');
 document.querySelectorAll('.product-photo>img').forEach(img=>{const fail=()=>{img.hidden=true;if(img.nextElementSibling)img.nextElementSibling.hidden=false};img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail()});
 const norm=s=>s.toLocaleLowerCase('vi').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
 if(grid&&search){const total=grid.children.length;const apply=()=>{let n=0,q=norm(search.value.trim());for(const el of grid.children){if(el.classList.contains('brand-tile')){const u=new URL(el.href);u.search='';if(q)u.searchParams.set('q',search.value.trim());el.href=u.href}el.hidden=!norm(el.dataset.search||'').includes(q);if(!el.hidden)n++}count.textContent=n;notice.hidden=n>0;notice.textContent=grid.classList.contains('brand-directory')?'Không tìm thấy hãng hoặc model phù hợp.':total?'Không tìm thấy sản phẩm phù hợp.':'Chưa có sản phẩm được công bố cho danh mục này.'};search.addEventListener('input',apply);const q=new URLSearchParams(location.search).get('q');if(q){search.value=q;apply()}}
 const tools=document.querySelector('.spec-controls'),expand=document.getElementById('spec-expand'),collapse=document.getElementById('spec-collapse');
 if(grid&&tools&&expand&&collapse){
  const visible=()=>Array.from(grid.querySelectorAll('.product:not([hidden]) .product-spec'));
  const sync=()=>{const ds=visible();expand.disabled=!ds.some(d=>!d.open);collapse.disabled=!ds.some(d=>d.open)};
  tools.hidden=false;
  expand.addEventListener('click',()=>{visible().forEach(d=>d.open=true);sync()});
  collapse.addEventListener('click',()=>{visible().forEach(d=>d.open=false);sync()});
  grid.querySelectorAll('.product-spec').forEach(d=>d.addEventListener('toggle',sync));
  search?.addEventListener('input',sync);sync();
 }
 const ver=document.body.dataset.version;if(!ver)return;
 let refreshing=false;
 async function refresh(){if(document.hidden||refreshing)return;refreshing=true;try{const r=await fetch('/sanpham/data',{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();if(!d.ok||typeof d.version!=='string')throw Error();if(d.version!==ver)location.reload();}catch{/* Keep the current usable page when refresh temporarily fails. */}finally{refreshing=false}}
 setInterval(refresh,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
