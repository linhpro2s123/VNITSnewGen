(() => {
 const sidebar=document.querySelector('.sidebar'),toggle=document.querySelector('.filter-toggle'),mobile=matchMedia('(max-width:780px)');
 if(sidebar&&toggle){const set=collapsed=>{sidebar.classList.toggle('mobile-collapsed',collapsed);toggle.setAttribute('aria-expanded',String(!collapsed));toggle.textContent=collapsed?'Mở bộ lọc':'Thu gọn bộ lọc'};set(mobile.matches);toggle.addEventListener('click',()=>set(!sidebar.classList.contains('mobile-collapsed')));mobile.addEventListener('change',e=>set(e.matches));}
 const grid=document.getElementById('grid'),search=document.getElementById('search'),count=document.getElementById('count'),notice=document.getElementById('notice');
 document.querySelectorAll('.product-photo>img').forEach(img=>{const fail=()=>{img.hidden=true;if(img.nextElementSibling)img.nextElementSibling.hidden=false};img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail()});
 const norm=s=>s.toLocaleLowerCase('vi').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
 if(grid&&search){const total=grid.children.length;const apply=()=>{let n=0,q=norm(search.value.trim());for(const el of grid.children){el.hidden=!norm(el.dataset.search||'').includes(q);if(!el.hidden)n++}count.textContent=n;notice.hidden=n>0;notice.textContent=total?'Không tìm thấy sản phẩm phù hợp.':'Chưa có sản phẩm được công bố cho danh mục này.'};search.addEventListener('input',apply);}
 const ver=document.body.dataset.version;if(!ver)return;
 let refreshing=false;
 async function refresh(){if(document.hidden||refreshing)return;refreshing=true;try{const r=await fetch('/sanpham/data',{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();if(!d.ok||typeof d.version!=='string')throw Error();if(d.version!==ver)location.reload();}catch{location.reload();}finally{refreshing=false}}
 setInterval(refresh,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
