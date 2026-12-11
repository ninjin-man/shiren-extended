"""Verify the 3 evaluated guards and browser export through normal controls."""
import base64
import io
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

from build import P, PROFILES, PALETTES, DEFAULT_PALETTES, generate, rgba


def pixels(canvas):
    data = canvas.evaluate("c=>c.toDataURL().split(',')[1]")
    return np.array(Image.open(io.BytesIO(base64.b64decode(data))).convert('RGBA'))


def check():
    with TemporaryDirectory() as directory, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'), args=['--no-sandbox'])
        page = browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,accept_downloads=True)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto((P/'guard_studio.html').as_uri())
        for family in PROFILES:
            page.locator(f'[data-family="{family}"]').tap()
            assert page.locator('#palette').input_value()==DEFAULT_PALETTES[family]
            for width in range(3):
                page.select_option('#width',str(width))
                for curve in range(3):
                    page.select_option('#curve',str(curve))
                    for thick in range(2):
                        page.select_option('#thick',str(thick))
                        slots=generate(family,width,curve,thick)
                        for palette in PALETTES:
                            page.select_option('#palette',palette)
                            expected=np.array(rgba(slots,palette))
                            assert np.array_equal(pixels(page.locator('#large')),expected)
                            assert np.array_equal(pixels(page.locator('#native')),expected)
        previous=pixels(page.locator('#large'))
        page.locator('#random').tap()
        expected=pixels(page.locator('#large'))
        assert not np.array_equal(previous,expected)
        assert page.evaluate('state().family')=='diamond'
        page.select_option('#scope','all')
        page.locator('#random').tap()
        expected=pixels(page.locator('#large'))
        page.locator('#showImage').tap()
        assert page.locator('#exportImage').is_visible()
        with page.expect_download() as d:
            page.locator('#save').tap()
        png=Path(directory)/'export.png'
        d.value.save_as(str(png))
        assert np.array_equal(np.array(Image.open(png)),expected)
        page.locator('summary').tap()
        with page.expect_download() as d:
            page.locator('#json').tap()
        design=Path(directory)/'design.json'
        d.value.save_as(str(design))
        page.locator('#reset').tap()
        page.locator('#file').set_input_files(str(design))
        page.wait_for_function("document.querySelector('#file').value===''")
        assert np.array_equal(pixels(page.locator('#large')),expected)
        data=json.loads(design.read_text())
        data['settings']['width']=99
        design.write_text(json.dumps(data))
        page.locator('#file').set_input_files(str(design))
        page.wait_for_function("document.querySelector('#file').value===''")
        assert '読み込めません' in page.locator('#message').inner_text()
        assert np.array_equal(pixels(page.locator('#large')),expected)
        for width in (320,390,430):
            page.set_viewport_size(dict(width=width,height=844))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        if screenshot:=os.environ.get('GUARD_SCREENSHOT'):
            page.set_viewport_size(dict(width=390,height=844))
            page.locator('[data-family="wing"]').tap()
            page.screenshot(path=screenshot,full_page=True)
        assert not errors,errors
        browser.close()
    print('PASS 162 browser/Python pixel matches, PNG/JSON roundtrip, invalid JSON, random generation, 3 mobile widths')


if __name__=='__main__':
    check()
