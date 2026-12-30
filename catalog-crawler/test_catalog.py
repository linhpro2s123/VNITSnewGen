import unittest
from lxml import html
from catalog import *
URL='https://www.ruckusnetworks.com/products/wireless-access-points/r670/'
IMAGE='https://productresources.vistancenetworks.com/r670.png'
SOURCE=Source('YES','RUCKUS','Wi-Fi / Access Point','R670','RUCKUS R670',URL,'PRODUCT')
FIXTURE='''<html><head><meta name="description" content="RUCKUS R670 serves enterprise indoor wireless networks."><script type="application/ld+json">{"@type":"Product","name":"RUCKUS R670","description":"Indoor Wi-Fi access point","additionalProperty":[{"name":"Wi-Fi","value":"7"},{"name":"Ethernet","value":"5 Gbps"},{"name":"Price","value":"999"}],"image":"https://evil.example/product.png"}</script></head><body><h1>RUCKUS R670 Indoor Access Point</h1><img alt="Company Logo" src="https://www.ruckusnetworks.com/logo.png"><img alt="R670 | RUCKUS R670 Indoor Access Point" data-src="https://productresources.vistancenetworks.com/r670.png"><div id="specifications"><table><tr><td>Ethernet</td><td>5 Gbps</td></tr></table></div></body></html>'''
def row(status=PENDING,purpose='Cấp Wi-Fi',image=IMAGE,version='a'*24,date='2026-12-30T00:00:00+07:00',name='RUCKUS R670'):
    return [status,name,'RUCKUS','Wi-Fi / Access Point',purpose,'Wi-Fi 7',image,'',URL,'R670','ruckus:r670',version,date,'internal note']
class TestExtract(unittest.TestCase):
    def test_product(self):
        p=extract(SOURCE,URL,html.fromstring(FIXTURE));self.assertEqual(p.image,IMAGE);self.assertEqual(p.id(),'ruckus:r670');self.assertIn('5 Gbps',p.specs);self.assertNotIn('Price',p.specs);self.assertEqual(p.row()[0],PENDING)
    def test_model_exact(self):
        with self.assertRaises(ValueError):extract(dataclasses.replace(SOURCE,model='R6700'),URL,html.fromstring(FIXTURE))
    def test_incomplete(self):
        p=extract(SOURCE,URL,html.fromstring('<h1>RUCKUS R670</h1>'));self.assertEqual(p.image,'');self.assertIn('Thiếu',p.note)
    def test_urls(self):
        self.assertEqual(safe_url(URL+'?utm_source=chatgpt.com','RUCKUS'),URL)
        for u in ['http://www.ruckusnetworks.com/a','https://www.ruckusnetworks.com.evil.example/x','https://www.ruckusnetworks.com@evil.example/','https://127.0.0.1/','https://www.ruckusnetworks.com:8443/']:
            with self.subTest(u=u),self.assertRaises(ValueError):safe_url(u,'RUCKUS')
    def test_discovery(self):
        src=dataclasses.replace(SOURCE,kind='CATALOG',pattern=r'/products/wireless-access-points/r\d+/')
        root=html.fromstring('<div><a href="/products/wireless-access-points/r770/">R770</a><a href="https://evil.example/products/wireless-access-points/r670/">fake</a><a href="/support/">support</a></div>')
        recovered=discover(src,URL,root,10);self.assertEqual(len(recovered),1);self.assertEqual(recovered[0].url,'https://www.ruckusnetworks.com/products/wireless-access-points/r770/')
    def test_version_stable(self):
        p=extract(SOURCE,URL,html.fromstring(FIXTURE));self.assertEqual(p.version(),p.version());self.assertNotEqual(p.version(),dataclasses.replace(p,image='').version())
class TestApproval(unittest.TestCase):
    def test_pending_rejected_not_public(self):
        for status in [PENDING,REJECT,'','Approved']:
            self.assertEqual(plan_publication([row(status)],[])[0],[])
    def test_valid_approval(self):
        result,bad=plan_publication([row(APPROVE)],[]);self.assertEqual(len(result),1);self.assertFalse(bad);self.assertEqual(set(result[0]),{'id','version','name','brand','category','purpose','specs','image'});self.assertNotIn('internal note',str(result))
    def test_missing_or_bad_image(self):
        for r in [row(APPROVE,image=''),row(APPROVE,image='https://evil.example/x'),row(APPROVE,purpose='')]:
            result,bad=plan_publication([r],[]);self.assertEqual(result,[]);self.assertTrue(bad)
        self.assertEqual(plan_publication([row(APPROVE)],[],lambda *_:False)[0],[])
    def test_pending_update_preserves_current(self):
        old=plan_publication([row(APPROVE)],[])[0];new=row(PENDING,purpose='Mới',version='b'*24,date='2026-12-31T00:00:00+07:00');self.assertEqual(plan_publication([new,row(APPROVE)],old)[0],old)
    def test_new_approved_revision(self):
        old=plan_publication([row(APPROVE)],[])[0];new=row(APPROVE,purpose='Mới',version='b'*24,date='2026-12-31T00:00:00+07:00');self.assertEqual(plan_publication([new,row(APPROVE)],old)[0][0]['purpose'],'Mới')
    def test_missing_input_keeps_current(self):
        old=plan_publication([row(APPROVE)],[])[0];self.assertEqual(plan_publication([],old)[0],old)
    def test_revoke_explicit(self):
        old=plan_publication([row(APPROVE)],[])[0];self.assertEqual(plan_publication([row(REMOVE)],old)[0],[])
    def test_same_revision_edit_blocked(self):
        old=plan_publication([row(APPROVE)],[])[0];new,bad=plan_publication([row(APPROVE,purpose='Edited after publish')],old);self.assertEqual(old,new);self.assertTrue(bad)
    def test_duplicate_fail_closed(self):
        with self.assertRaises(ValueError):plan_publication([row(APPROVE),row(APPROVE)],[])
    def test_invalid_latest_approval_preserves(self):
        old=plan_publication([row(APPROVE)],[])[0];new=row(APPROVE,image='',version='b'*24,date='2026-12-31T00:00:00+07:00');self.assertEqual(plan_publication([new,row(APPROVE)],old)[0],old)
class FakeSheets:
    def __init__(self):self.appended=[];self.old=[]
    def values(self,tab,*args):return self.old if tab=='SAN_PHAM' else [['YES','RUCKUS','Wi-Fi / Access Point','R670','RUCKUS R670',URL,'PRODUCT']]
    def append_products(self,rows):self.appended.extend(rows);self.old.extend(rows)
class FakeFetcher:
    def page(self,*_):return URL,html.fromstring(FIXTURE)
    def image_ok(self,*_):return True
class TestPipeline(unittest.TestCase):
    def test_idempotent_crawl(self):
        s=FakeSheets();f=FakeFetcher();self.assertEqual(crawl(s,f),1);self.assertEqual(crawl(s,f),0);self.assertEqual(len(s.appended),1);self.assertEqual(s.appended[0][0],PENDING)
    def test_no_write_dry_run(self):
        s=FakeSheets();s.old=[row(APPROVE)]
        class Git:
            def current(self):return 'sha',[]
            def write(self,*_):raise AssertionError('dry run wrote GitHub')
        self.assertEqual(publish(s,Git(),FakeFetcher(),True),1)
if __name__=='__main__':unittest.main()
