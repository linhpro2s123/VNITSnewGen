#!/usr/bin/env python3
"""VNITS product catalog harness. Sheet is private; only explicit approved rows are public."""
import argparse, base64, dataclasses, datetime as dt, hashlib, ipaddress, json, logging, os, re, socket, time
import urllib.error, urllib.parse as urlp, urllib.request as req, urllib.robotparser as robotparser
from pathlib import Path
from lxml import html

LOG=logging.getLogger('vnits-catalog')
UA='VNITSProductCatalogBot/1.0'
PRODUCTS_HEADERS=['Trạng thái duyệt','Tên','Hãng','Danh mục','Công dụng','Cấu hình','URL hình ảnh','Ảnh xem trước','Nguồn chính hãng','Model / dòng','Mã sản phẩm','Phiên bản','Ngày thu thập','Ghi chú kiểm tra']
SOURCE_HEADERS=['Bật','Hãng','Danh mục','Model / dòng','Tên kỳ vọng','URL chính hãng','Loại nguồn','Regex liên kết sản phẩm','XPath công dụng','XPath cấu hình','XPath ảnh','Ảnh chỉ định (URL)','Ghi chú nguồn']
PENDING,APPROVE,REJECT,REMOVE='CHỜ DUYỆT','DUYỆT','TỪ CHỐI','GỠ XUẤT BẢN'
# Exact vendor domain or its subdomain only. CDNs here are first-party/known official product asset channels.
HOSTS={
'RUCKUS':('ruckusnetworks.com','ruckuswireless.com','vistancenetworks.com','commscope.com'),
'HPE':('hpe.com','hpe-cdn.com'),
'Cisco':('cisco.com','ciscopress.com'),
'Aruba':('hpe.com','arubanetworks.com','hpe-cdn.com'),
'Fortinet':('fortinet.com','fortinet.net'),
'Logitech':('logitech.com','logi.com','logitechg.com'),
'Synology':('synology.com','synologydownload.com','synologyimg.com'),
'Dell':('dell.com','delltechnologies.com','dellcdn.com'),
'Sophos':('sophos.com','sophos.net'),
'Vertiv':('vertiv.com','vertivco.com'),
}
CATEGORIES={'Wi-Fi / Access Point','Switch','Router','Máy chủ','Firewall / Bảo mật','NAS / Lưu trữ','Thiết bị hội nghị','Thiết bị ngoại vi','UPS / Nguồn điện','Data Center','Khác'}

def clean(value, limit=1500):
    return ' '.join(str(value or '').split())[:limit].strip()
def slug(value):
    return re.sub(r'[^a-z0-9]+','-',value.lower()).strip('-')
def key(brand,model):
    return f'{slug(brand)}:{slug(model)}'
def safe_url(url,brand):
    """Syntactic domain allowlist; no userinfo, arbitrary ports, private origins or tracking params."""
    p=urlp.urlsplit(str(url or '').strip()); host=(p.hostname or '').lower().rstrip('.')
    if not host or p.scheme!='https' or p.username or p.password or p.port not in (None,443):
        raise ValueError('Chỉ nhận URL HTTPS chuẩn')
    if brand not in HOSTS or not any(host==x or host.endswith('.'+x) for x in HOSTS[brand]):
        raise ValueError(f'URL ngoài danh sách domain chính hãng: {host}')
    # Preserve signed/vendor CDN parameters verbatim; only remove known tracking keys.
    params=[]
    for segment in p.query.split('&') if p.query else []:
        k=urlp.unquote_plus(segment.split('=',1)[0]).lower()
        if not k.startswith('utm_') and k not in {'gclid','fbclid','msclkid'}:params.append(segment)
    return urlp.urlunsplit(('https',host,p.path or '/','&'.join(params),''))
def public_addresses(url):
    host=urlp.urlsplit(url).hostname
    for addr in socket.getaddrinfo(host,443,type=socket.SOCK_STREAM):
        if not ipaddress.ip_address(addr[4][0]).is_global:
            raise ValueError('DNS trỏ tới địa chỉ không công khai')
class NoRedirect(req.HTTPRedirectHandler):
    def redirect_request(self,*a,**kw):return None
class Fetcher:
    def __init__(self,delay=2):
        self.delay=max(1,delay); self.last={};self.robots={};self.opener=req.build_opener(NoRedirect)
    def _open(self,url,brand,limit=4_000_000,robots=True,image=False):
        for _ in range(5):
            url=safe_url(url,brand);public_addresses(url)
            if robots and not self.allowed(url,brand):raise ValueError('robots.txt không cho phép')
            h=urlp.urlsplit(url).hostname;wait=self.delay-(time.monotonic()-self.last.get(h,0));
            if wait>0:time.sleep(wait)
            self.last[h]=time.monotonic()
            headers={'User-Agent':UA,'Accept':'image/*' if image else 'text/html,application/xhtml+xml,text/plain','Accept-Encoding':'identity'}
            if image:headers['Range']='bytes=0-1023'
            try:
                with self.opener.open(req.Request(url,headers=headers),timeout=25) as res:
                    data=res.read(limit+1 if not image else 1024)
                    if len(data)>limit:raise ValueError('Tài liệu vượt giới hạn')
                    return url,res.headers.get_content_type(),data
            except urllib.error.HTTPError as e:
                if e.code in (301,302,303,307,308) and e.headers.get('Location'):
                    url=urlp.urljoin(url,e.headers['Location']);continue
                # No bypass and no aggressive retries on anti-bot/rate limits.
                raise
        raise ValueError('Quá nhiều redirect')
    def allowed(self,url,brand):
        p=urlp.urlsplit(url);root=f'{p.scheme}://{p.netloc}'
        if root not in self.robots:
            rp=robotparser.RobotFileParser();rp.set_url(root+'/robots.txt')
            try:
                _,_,data=self._open(root+'/robots.txt',brand,limit=512_000,robots=False)
                rp.parse(data.decode('utf-8','replace').splitlines())
            except urllib.error.HTTPError as e:
                if e.code==404:rp.parse(['User-agent: *','Disallow:'])
                else:raise ValueError(f'Không đọc được robots.txt ({e.code}); bỏ qua') from e
            self.robots[root]=rp
        rp=self.robots[root]
        # Honor published delay (within bounded time; fail if prohibitively large).
        crawl_delay=rp.crawl_delay(UA) or rp.crawl_delay('*') or 0
        if crawl_delay>60:raise ValueError('Crawl-delay lớn hơn 60s; bỏ qua')
        self.delay=max(self.delay,crawl_delay)
        return rp.can_fetch(UA,url)
    def page(self,url,brand):
        final,kind,body=self._open(url,brand)
        if kind not in ('text/html','application/xhtml+xml'):raise ValueError(f'Không phải HTML: {kind}; cần nguồn trang sản phẩm')
        return final,html.fromstring(body,base_url=final)
    def image_ok(self,url,brand):
        try:
            _,kind,data=self._open(url,brand,limit=1_000_000,image=True)
            return kind in ('image/jpeg','image/png','image/webp','image/gif','image/avif') and bool(data)
        except Exception as e:
            LOG.warning('Ảnh không xác minh được (%s): %s',brand,type(e).__name__);return False

@dataclasses.dataclass
class Source:
    enabled:str;brand:str;category:str;model:str;expected_name:str;url:str;kind:str;pattern:str='';purpose_xpath:str='';spec_xpath:str='';image_xpath:str='';image_override:str='';note:str=''
    @classmethod
    def row(cls,row):return cls(*([clean(x,4000) for x in row]+['']*13)[:13])
@dataclasses.dataclass
class Product:
    name:str;brand:str;category:str;model:str;purpose:str;specs:str;image:str;url:str;note:str=''
    def id(self):return key(self.brand,self.model)
    def version(self):
        data=[self.name,self.brand,self.category,self.model,self.purpose,self.specs,self.image,self.url]
        return hashlib.sha256(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()[:24]
    def row(self):
        return [PENDING,self.name,self.brand,self.category,self.purpose,self.specs,self.image,'',self.url,self.model,self.id(),self.version(),dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'),self.note]

def xpath_text(root,xpath,limit):
    if not xpath:return ''
    try:
        result=root.xpath(xpath)
        if isinstance(result,(str,float,bool)):return clean(result,limit)
        return clean(' ; '.join(x.text_content() if hasattr(x,'text_content') else str(x) for x in result),limit)
    except (ValueError,TypeError,AttributeError):return ''
def ld_products(root):
    def walk(x):
        if isinstance(x,dict):
            types=x.get('@type',[]); types=[types] if isinstance(types,str) else types
            if 'Product' in types:yield x
            for v in x.values():yield from walk(v)
        elif isinstance(x,list):
            for i in x:yield from walk(i)
    for t in root.xpath('//script[@type="application/ld+json"]/text()'):
        try:yield from walk(json.loads(t))
        except (ValueError,TypeError):continue

def model_match(a,b):
    if not a or not b:return False
    # Ignore separators but require matching tokens, so R670 doesn't match R6700.
    idx=slug(a).split('-');seq=slug(b).split('-')
    return any(idx[c:c+len(seq)]==seq for c in range(len(idx)))
def prop_values(ld):
    result=[]
    props=ld.get('additionalProperty',[])
    if isinstance(props,dict):props=[props]
    for p in props if isinstance(props,list) else []:
        if not isinstance(p,dict):continue
        n=clean(p.get('name'),80);v=clean(p.get('value'),180);unit=clean(p.get('unitText'),20)
        if n and v and not re.search(r'price|rating|stock|currency|availability',n,re.I):result.append(f'{n}: {v} {unit}'.strip())
    return result[:14]
def spec_rows(root):
    # A page-level specs table is safer than extracting arbitrary numbers from marketing copy.
    out=[]
    for table in root.xpath('//table'):
        region=table.xpath('ancestor::*[contains(translate(@id,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz"),"spec") or contains(translate(@class,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz"),"spec")][1]')
        context=clean(' '.join(table.xpath('./caption//text()')+table.xpath('preceding::*[self::h2 or self::h3 or self::h4][1]//text()')),180)
        if not region and not re.search('specification|technical detail|thông số|cấu hình',context,re.I):continue
        for tr in table.xpath('.//tr'):
            cells=[clean(c.text_content(),180) for c in tr.xpath('./th|./td')]
            if len(cells)==2 and all(cells) and not re.search(r'price|rating|currency|availability|warranty',cells[0],re.I):out.append(f'{cells[0]}: {cells[1]}')
            if len(out)>=14:return out
    return out

def choose_image(root,ld,source,final,model,name):
    candidates=[]
    if source.image_override:candidates.append(source.image_override)
    if source.image_xpath:
        try:
            for x in root.xpath(source.image_xpath):
                candidates.append((x.get('data-src') or x.get('src') or x.get('href')) if hasattr(x,'get') else str(x))
        except Exception:pass
    image=ld.get('image',[]);image=[image] if isinstance(image,(str,dict)) else image
    for x in image if isinstance(image,list) else []:candidates.append(x.get('url') or x.get('contentUrl') if isinstance(x,dict) else x)
    # Only model-specific labelled pictures; avoid generic OG logos and unrelated banners.
    for x in root.xpath('//img[@alt]'):
        if model_match(x.get('alt',''),model) or model_match(x.get('alt',''),name):
            candidates.extend([x.get('data-src'),x.get('data-lazy-src'),x.get('src')])
    for u in candidates:
        if not u or re.search(r'logo|placeholder|sprite|icon\.',u,re.I):continue
        try:return safe_url(urlp.urljoin(final,u),source.brand)
        except (ValueError,TypeError):pass
    return ''

MODEL_PATTERNS={
    'RUCKUS':r'(?i)\b[RHMT]\d{3,4}[a-z]?\b',
    'HPE':r'(?i)\b(?:DL|ML|BL|EL|XL)\d{2,4}[a-z]?\s+Gen\s*\d+\b',
    'Cisco':r'(?i)\bCatalyst\s+\d{4}[a-z]?(?:\s+Series)?\b',
    'Synology':r'(?i)\b(?:DS|RS|FS|SA|HD|UC)\d{3,5}[a-z]*\+?',
    'Dell':r'(?i)\bPowerEdge\s+R\d{3,4}[a-z]?\b',
}
def discovered_model(brand,h1,final):
    pattern=MODEL_PATTERNS.get(brand)
    if not pattern:return ''
    match=re.search(pattern,h1)
    if not match:return ''
    model=match.group(0)
    if brand=='Cisco' and 'series-switches' in final and not model.lower().endswith('series'):model+=' Series'
    return model

def extract(source,final,root):
    h1=clean(' '.join(root.xpath('//h1[1]//text()')),160)
    expected_model=source.model
    ldall=list(ld_products(root));ld={}
    if expected_model:
        ld=next((x for x in ldall if model_match(clean(x.get('name') or x.get('model') or x.get('sku')),expected_model)),{})
        # No invented model. An explicitly configured product must appear in page content.
        if not ld and not model_match(h1,expected_model):
            page_text=clean(root.text_content(),100_000)
            if not model_match(page_text,expected_model):raise ValueError('Không tìm thấy model đã cấu hình trên trang')
            # Family overview may contain multiple models. Never derive variant-specific specs or image by guessing.
            if h1 and not model_match(h1,expected_model):raise ValueError('Trang có nhiều model; cần URL cụ thể hoặc nguồn riêng')
    elif ldall:
        matching=[x for x in ldall if model_match(h1,clean(x.get('name'))) or model_match(clean(x.get('name')),h1)]
        if len(matching)==1:ld=matching[0]
        elif len(ldall)==1:ld=ldall[0]
        else:raise ValueError('Nhiều Product JSON-LD; cần nguồn chi tiết')
        expected_model=discovered_model(source.brand,h1,final) or clean(ld.get('model') or ld.get('sku') or ld.get('name'),120)
    else:
        expected_model=discovered_model(source.brand,h1,final)
        if not expected_model:raise ValueError('Trang khám phá chưa có Product JSON-LD hoặc model nhận diện; thêm URL cụ thể vào NGUON')
    name=clean(source.expected_name or ld.get('name') or h1,160)
    if not name or not expected_model:raise ValueError('Thiếu định danh sản phẩm')
    purpose=xpath_text(root,source.purpose_xpath,300) or clean(ld.get('description'),300)
    if not purpose:
        meta=root.xpath('//meta[translate(@name,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="description"]/@content')
        if meta and model_match(meta[0],expected_model):purpose=clean(meta[0],250)
    if not purpose and h1 and model_match(h1,expected_model):
        p=root.xpath('//h1[1]/following::p[normalize-space()][1]');purpose=clean(p[0].text_content(),250) if p else ''
    specs=xpath_text(root,source.spec_xpath,1600) or '; '.join(prop_values(ld) or spec_rows(root))[:1600]
    image=choose_image(root,ld,source,final,expected_model,name)
    gaps=[n for n,v in [('công dụng',purpose),('cấu hình',specs),('ảnh',image)] if not v]
    note='Crawler: dữ liệu trích xuất từ trang hãng; kiểm tra đúng model và dịch nếu cần. '+('Thiếu '+', '.join(gaps)+'.' if gaps else 'Xác nhận quyền sử dụng ảnh trước khi duyệt.')
    return Product(name,source.brand,source.category,expected_model,purpose,specs,image,final,note)

def discover(source,final,root,cap):
    if not source.pattern or len(source.pattern)>240:raise ValueError('CATALOG yêu cầu regex đường dẫn giới hạn')
    # Simple explicit path prefix or regex, restricted to a bounded set of links.
    pattern=re.compile(source.pattern)
    urls=[]
    for href in root.xpath('//a[@href]/@href')[:1500]:
        try:
            u=safe_url(urlp.urljoin(final,href),source.brand)
            if u!=final and pattern.fullmatch(urlp.urlsplit(u).path) and u not in urls:urls.append(u)
        except ValueError:continue
        # Rotate bounded discovery through the vendor's catalog across days instead of crawling the same first products.
    if not urls:return []
    urls.sort();pages=(len(urls)+cap-1)//cap;offset=(dt.date.today().toordinal()%pages)*cap
    return [dataclasses.replace(source,kind='PRODUCT',url=u,model='',expected_name='',image_override='') for u in urls[offset:offset+cap]]

class Sheets:
    def __init__(self):
        from google.oauth2 import service_account
        from google.auth.transport.requests import AuthorizedSession
        self.id=os.environ['GOOGLE_SHEET_ID'];cred=service_account.Credentials.from_service_account_file(os.environ['GOOGLE_APPLICATION_CREDENTIALS'],scopes=['https://www.googleapis.com/auth/spreadsheets']);self.session=AuthorizedSession(cred);self.base=f'https://sheets.googleapis.com/v4/spreadsheets/{self.id}'
    def call(self,method,path='',**kw):
        r=self.session.request(method,self.base+path,timeout=45,**kw);r.raise_for_status();return r.json()
    def values(self,tab,last,header):
        r=self.call('GET','/values/'+urlp.quote(f"'{tab}'!B5:{last}",safe=''),params={'valueRenderOption':'UNFORMATTED_VALUE'})
        vals=r.get('values',[])
        if not vals or vals[0]!=header:raise RuntimeError(f'Header {tab} không đúng; dừng để tránh ghi nhầm')
        return vals[1:]
    def info(self):return self.call('GET',params={'fields':'sheets(properties(sheetId,title,gridProperties(rowCount)),tables(tableId,name,range))'})['sheets']
    def append_products(self,rows):
        if not rows:return
        info=next(x for x in self.info() if x['properties']['title']=='SAN_PHAM'); sid=info['properties']['sheetId']; data=[]
        for row in rows:
            cells=[{}]
            for i,value in enumerate(row):
                # Untrusted HTML text is written as literal strings, never USER_ENTERED/formula.
                cell={'userEnteredValue':{'stringValue':str(value)}}
                if i==7 and row[6]:cell={'userEnteredValue':{'formulaValue':'=IFERROR(IMAGE("'+row[6].replace('"','""')+'");"Xem URL ảnh")'}}
                cells.append(cell)
            data.append({'values':cells})
        self.call('POST',':batchUpdate',json={'requests':[{'appendCells':{'sheetId':sid,'rows':data,'fields':'userEnteredValue'}}]})
        # Extend native table and row height/validation for new rows. No data values are overwritten.
        count=len(self.values('SAN_PHAM','O',PRODUCTS_HEADERS))+5
        info=next(x for x in self.info() if x['properties']['title']=='SAN_PHAM');table=next((t for t in info.get('tables',[]) if t['name']=='ProductReview'),None)
        if table and count>table['range']['endRowIndex']:
            new=dict(table['range'],endRowIndex=count)
            self.call('POST',':batchUpdate',json={'requests':[{'updateTable':{'table':{'tableId':table['tableId'],'range':new},'fields':'range'}}]})
        # Use bounded formatting on appended data rows.
        start=max(5,count-len(rows));g={'sheetId':sid,'startRowIndex':start,'endRowIndex':count,'startColumnIndex':1,'endColumnIndex':15}
        self.call('POST',':batchUpdate',json={'requests':[{'repeatCell':{'range':g,'cell':{'userEnteredFormat':{'wrapStrategy':'WRAP','verticalAlignment':'MIDDLE'}},'fields':'userEnteredFormat(wrapStrategy,verticalAlignment)'}},{'updateDimensionProperties':{'range':{'sheetId':sid,'dimension':'ROWS','startIndex':start,'endIndex':count},'properties':{'pixelSize':96},'fields':'pixelSize'}},{'setDataValidation':{'range':dict(g,endColumnIndex=2),'rule':{'condition':{'type':'ONE_OF_LIST','values':[{'userEnteredValue':x} for x in (PENDING,APPROVE,REJECT,REMOVE)]},'strict':True,'showCustomUi':True}}}]})

class GitCatalog:
    def __init__(self):
        self.repo=os.environ.get('GITHUB_REPOSITORY','linhpro2s123/VNITSnewGen');self.branch=os.environ.get('GITHUB_BRANCH','cloudflare-cms');self.token=os.environ['GITHUB_TOKEN'];self.path='products/catalog.json'
        if not self.token:raise ValueError('Thiếu GITHUB_TOKEN')
        if not re.fullmatch(r'[\w.-]+/[\w.-]+',self.repo):raise ValueError('Repository không hợp lệ')
        self.api='https://api.github.com/repos/'+self.repo+'/contents/'+self.path
    def call(self,method,url,body=None):
        headers={'Authorization':'Bearer '+self.token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':UA}
        if body is not None:headers['Content-Type']='application/json'
        request=req.Request(url,method=method,headers=headers,data=json.dumps(body).encode() if body is not None else None)
        with req.urlopen(request,timeout=35) as r:return json.load(r)
    def current(self):
        result=self.call('GET',self.api+'?'+urlp.urlencode({'ref':self.branch}));data=json.loads(base64.b64decode(result['content']));
        if data.get('schema')!=1 or not isinstance(data.get('products'),list):raise ValueError('Catalog hiện tại sai schema; dừng xuất bản')
        return result['sha'],data['products']
    def write(self,sha,products):
        body={'schema':1,'products':products};raw=json.dumps(body,ensure_ascii=False,indent=2)+'\n'
        return self.call('PUT',self.api,{'message':'catalog: synchronize explicitly approved products','content':base64.b64encode(raw.encode()).decode(),'sha':sha,'branch':self.branch})

def crawl(sheets,fetcher,cap=50):
    existing=sheets.values('SAN_PHAM','O',PRODUCTS_HEADERS);known={(str(r[10]),str(r[11])) for r in existing if len(r)>11 and r[10] and r[11]};sources=sheets.values('NGUON','N',SOURCE_HEADERS);rows=[];visited=set();errors=0;source_attempts=0
    existing_by_url={}
    for r in existing:
        if len(r)>10 and r[8] and r[9]:
            try:existing_by_url[(r[2],safe_url(r[8],r[2]))]=(r[9],r[1])
            except (ValueError,TypeError):continue
    for raw in sources:
        source=Source.row(raw)
        if source.enabled!='YES':continue
        if source.brand not in HOSTS or source.category not in CATEGORIES or source.kind not in ('PRODUCT','CATALOG'):
            LOG.warning('Bỏ qua nguồn sai hãng/danh mục/loại: %s',source.brand);errors+=1;continue
        if len(visited)>=cap or source_attempts>=50:break
        source_attempts+=1
        try:
            url=safe_url(source.url,source.brand)
            if source.kind=='PRODUCT' and (source.brand,url) in visited:continue
            # Record failed direct source attempts against the cap as well.
            if source.kind=='PRODUCT':visited.add((source.brand,url))
            final,root=fetcher.page(url,source.brand)
            targets=discover(source,final,root,min(4,cap-len(visited))) if source.kind=='CATALOG' else [source]
            for t in targets:
                u=safe_url(t.url,t.brand)
                if source.kind=='CATALOG':
                    if len(visited)>=cap:break
                    if (t.brand,u) in visited:continue
                    visited.add((t.brand,u))
                    if (t.brand,u) in existing_by_url:
                        model,name=existing_by_url[(t.brand,u)];t=dataclasses.replace(t,model=model,expected_name=name)
                try:
                    f,r=(final,root) if u==url else fetcher.page(u,t.brand)
                    p=extract(t,f,r)
                    identity=(p.id(),p.version())
                    if identity in known:continue
                    rows.append(p.row());known.add(identity)
                except Exception as e:LOG.warning('Bỏ qua model %s: %s',t.model or u,type(e).__name__);errors+=1
        except Exception as e:LOG.warning('Nguồn %s không thu thập được: %s',source.brand,type(e).__name__);errors+=1
    sheets.append_products(rows);LOG.info('Crawler: %s mới; %s lỗi/không phù hợp; %s được kiểm tra',len(rows),errors,len(visited));return len(rows)

def parse_row(raw):
    r=([str(x or '').strip() for x in raw]+['']*14)[:14]
    if not r[10]:return None
    try:
        date=dt.datetime.fromisoformat(r[12].replace('Z','+00:00'));date=date.replace(tzinfo=date.tzinfo or dt.timezone.utc)
    except ValueError:raise ValueError(f'Ngày thu thập không hợp lệ: {r[10]}')
    if r[10]!=key(r[2],r[9]) or not re.fullmatch(r'[a-f0-9]{24}',r[11]):raise ValueError('Mã hoặc phiên bản không hợp lệ')
    return r,date

def plan_publication(rows,current,verify_image=lambda *_:True):
    """Publish only valid APPROVE, explicitly remove with REMOVE, and preserve prior on missing/failed data."""
    old={p['id']:p for p in current};out=dict(old);decisions={};bad=[];seen=set()
    for raw in rows:
        try:parsed=parse_row(raw)
        except ValueError as e:bad.append(str(e));continue
        if not parsed:continue
        r,date=parsed; k=r[10];v=r[11]
        if (k,v) in seen:raise ValueError(f'Phiên bản trùng: {k}; dừng xuất bản')
        seen.add((k,v))
        if r[0] not in (APPROVE,REMOVE):continue
        timestamp=(date,v)
        if k not in decisions or timestamp>decisions[k][0]:decisions[k]=(timestamp,r)
    for k,(_,r) in decisions.items():
        if r[0]==REMOVE:out.pop(k,None);continue
        _,name,brand,category,purpose,specs,image,_,source,model,_,revision,*_=r
        try:
            if not all([name,brand,category,purpose,specs,image,source,model]):raise ValueError('Thiếu thuộc tính hoặc nguồn')
            if brand not in HOSTS or category not in CATEGORIES:raise ValueError('Hãng/danh mục không hợp lệ')
            if any(len(x)>n for x,n in [(name,160),(purpose,600),(specs,2200),(image,2500),(source,2500)]):raise ValueError('Trường vượt giới hạn')
            safe_url(source,brand);image=safe_url(image,brand)
            p={'id':k,'version':revision,'name':name,'brand':brand,'category':category,'purpose':purpose,'specs':specs,'image':image}
            if old.get(k)==p:continue
            if old.get(k,{}).get('version')==revision:raise ValueError('Đã công bố phiên bản này; tạo phiên bản chờ duyệt mới khi cập nhật')
            if not verify_image(image,brand):raise ValueError('URL hình ảnh không truy cập được / sai MIME')
            out[k]=p
        except (ValueError,TypeError) as e:bad.append(f'{k}: {e}')
    return sorted(out.values(),key=lambda p:(p['category'],p['brand'],p['name'],p['id'])),bad

def publish(sheets,git,fetcher,dry_run=False):
    rows=sheets.values('SAN_PHAM','O',PRODUCTS_HEADERS);sha,current=git.current();planned,bad=plan_publication(rows,current,fetcher.image_ok)
    for msg in bad:LOG.warning('Không xuất bản: %s',msg)
    if planned==current:LOG.info('Không có thay đổi công khai');return 0
    LOG.info('Dự kiến catalog %s -> %s sản phẩm',len(current),len(planned))
    if not dry_run:git.write(sha,planned);LOG.info('Đã gửi commit catalog cho Cloudflare Pages; kiểm tra deployment')
    return len(planned)

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('command',choices=['crawl','publish']);parser.add_argument('--max-products',type=int,default=50);parser.add_argument('--dry-run',action='store_true',help='Chỉ áp dụng publish, không ghi GitHub');args=parser.parse_args()
    logging.basicConfig(level=logging.INFO,format='%(asctime)s %(levelname)s %(message)s')
    if args.command=='crawl' and args.dry_run:parser.error('--dry-run chỉ áp dụng publish')
    sheets=Sheets();fetcher=Fetcher(delay=float(os.environ.get('CRAWL_DELAY_SECONDS','2')))
    if args.command=='crawl':crawl(sheets,fetcher,cap=min(200,max(1,args.max_products)))
    else:publish(sheets,GitCatalog(),fetcher,args.dry_run)
if __name__=='__main__':main()
