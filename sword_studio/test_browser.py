from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np,base64,io,json
from build import generate,image,TYPES
P=Path(__file__).parent
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True,device_scale_factor=1,is_mobile=True,has_touch=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((P/'sword_studio.html').read_text());page.wait_for_function("!document.querySelector('#save').disabled")
 def pixel():return np.array(Image.open(io.BytesIO(base64.b64decode(page.locator('#large').evaluate("c=>c.toDataURL().split(',')[1]")))).convert('RGBA'))
 baseline=np.array(Image.open(P/'baselines/Q044.png').convert('RGBA')); assert np.array_equal(pixel(),baseline),'baseline mismatch'
 for name in ['Q042_01','Q042_02','Q027_D1','Q027_B','Q027_ornate','Q044']:
  page.locator(f'button[data-ref="{name}"]').click();page.wait_for_function("!document.querySelector('#save').disabled");assert np.array_equal(pixel(),np.array(Image.open(P/'baselines'/f'{name}.png').convert('RGBA'))),name
 page.screenshot(path=str(P/'preview_mobile.png'),full_page=True)
 page.locator('#new').click()
 n=0
 for typ in TYPES:
  page.select_option('#typ',typ)
  for pal in ['steel','gold','dark','ice']:
   page.select_option('#pal',pal);a,err=generate((typ,1,1,1,1,0,0));assert np.array_equal(pixel(),np.array(image(a,pal)));n+=1
 page.select_option('#typ','great');page.select_option('#deco','2');page.select_option('#guard','2');page.select_option('#pal','dark');page.locator('#random').click();assert not page.locator('#save').is_disabled()
 expected=pixel();
 with page.expect_download() as d:page.locator('#save').click()
 d.value.save_as(str(P/'export_test.png'));assert np.array_equal(np.array(Image.open(P/'export_test.png').convert('RGBA')),expected)
 with page.expect_download() as d:page.locator('#json').click()
 d.value.save_as(str(P/'export_test.json'));page.locator('#reset').click();page.locator('#file').set_input_files(str(P/'export_test.json'));page.wait_for_function("document.querySelector('#file').value==='' ");assert np.array_equal(pixel(),expected)
 for width in [320,390,430]:
  page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
 assert not errors,errors
 print('PASS',n,'pixel matches, 6 exact baselines, PNG/JSON roundtrip, 3 viewport widths, no JS errors')
 browser.close()
