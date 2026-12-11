import base64
import io
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

from build import PALETTES, STARTERS, generate, image

P = Path(__file__).parent
REFS = ['Q044', 'Q042_01', 'Q042_02', 'Q027_D1', 'Q027_B', 'Q027_ornate']


def canvas_pixels(locator):
    encoded = locator.evaluate("canvas => canvas.toDataURL().split(',')[1]")
    return np.array(Image.open(io.BytesIO(base64.b64decode(encoded))).convert('RGBA'))


def run():
    with TemporaryDirectory() as directory, sync_playwright() as playwright:
        temp = Path(directory)
        executable = os.environ.get('CHROMIUM_EXECUTABLE')
        if not executable and Path('/usr/lib/chromium/chromium').exists():
            executable = '/usr/bin/chromium'
        browser = playwright.chromium.launch(executable_path=executable, args=['--no-sandbox'])
        page = browser.new_page(
            viewport={'width': 390, 'height': 844}, accept_downloads=True,
            device_scale_factor=1, is_mobile=True, has_touch=True,
        )
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto((P / 'sword_studio.html').as_uri())
        large = page.locator('#large')
        native = page.locator('#native')
        save = page.locator('#save')
        page.wait_for_function("!document.querySelector('#save').disabled")
        assert np.array_equal(canvas_pixels(large), np.array(Image.open(P / 'baselines/Q044.png')))

        page.locator('#references summary').click()
        for name in REFS:
            button = page.locator(f'#refs [data-choice="{name}"]')
            button.tap()
            page.wait_for_function("!document.querySelector('#save').disabled")
            path = P / 'baselines' / f'{name}.png'
            pixels = np.array(Image.open(path).convert('RGBA'))
            assert np.array_equal(canvas_pixels(large), pixels), name
            assert np.array_equal(canvas_pixels(native), pixels), name
            with page.expect_download() as download:
                save.tap()
            exact = temp / f'{name}.png'
            download.value.save_as(str(exact))
            assert exact.read_bytes() == path.read_bytes(), name
        page.locator('#references summary').click()

        for typ, (*shape, starter_palette) in STARTERS.items():
            button = page.locator(f'#starters [data-choice="{typ}"]')
            button.tap()
            slots, error = generate((typ, *shape))
            assert error is None
            assert np.array_equal(canvas_pixels(button.locator('canvas')), np.array(image(slots, starter_palette)))
            assert np.array_equal(canvas_pixels(large), np.array(image(slots, starter_palette)))
            for palette in PALETTES:
                page.select_option('#pal', palette)
                assert np.array_equal(canvas_pixels(large), np.array(image(slots, palette))), (typ, palette)
            page.locator('#reset').tap()
            assert page.locator('#pal').input_value() == starter_palette

        for typ, (*shape, palette) in STARTERS.items():
            page.locator(f'#starters [data-choice="{typ}"]').tap()
            for guard in range(3,12):
                page.select_option('#guard',str(guard))
                l,w,tip,_,grip,deco=shape
                slots,error=generate((typ,l,w,tip,guard,grip,deco))
                assert error is None
                assert np.array_equal(canvas_pixels(large),np.array(image(slots,palette)))
            previous=canvas_pixels(large)
            before=page.evaluate("Object.fromEntries(Object.entries(state()).filter(([key])=>key!=='guard'))")
            page.locator('#randomGuard').tap()
            after=page.evaluate("Object.fromEntries(Object.entries(state()).filter(([key])=>key!=='guard'))")
            assert before==after
            assert not np.array_equal(canvas_pixels(large),previous)
        page.select_option('#guard','10')
        expected=canvas_pixels(large)
        page.locator('#showImage').tap()
        assert page.locator('#exportImage').is_visible()
        fallback = page.locator('#exportImage').get_attribute('src').split(',')[1]
        assert np.array_equal(np.array(Image.open(io.BytesIO(base64.b64decode(fallback)))), expected)
        with page.expect_download() as download:
            save.tap()
        png_path = temp / 'export.png'
        download.value.save_as(str(png_path))
        assert download.value.suggested_filename.endswith('_gold.png')
        assert np.array_equal(np.array(Image.open(png_path).convert('RGBA')), expected)

        page.locator('summary', has_text='設計JSONの保存・読込').tap()
        with page.expect_download() as download:
            page.locator('#json').tap()
        design_path = temp / 'design.json'
        download.value.save_as(str(design_path))
        page.locator('#reset').tap()
        assert page.locator('#export').is_hidden()
        page.locator('#file').set_input_files(str(design_path))
        page.wait_for_function("document.querySelector('#file').value === ''")
        assert np.array_equal(canvas_pixels(large), expected)

        # Edit both asymmetric and mirrored strokes through the touch controls.
        page.locator('#starters [data-choice="great"]').tap()
        page.select_option('#guard','7')
        page.locator('#editGuard').tap()
        canvas=page.locator('#guardCanvas')
        initial=page.evaluate("guardJSON()")
        assert page.evaluate("""() => {
          const settings=state();
          const {slots}=composeCustom(settings,customGuard);
          const shades=new Set();
          for (const i of customGuard.pixels) {
            const slot=slots[translateGuard(i,DATA.guardRoots[settings.typ])];
            if (slot<7 || slot>11) continue;
            shades.add(slot);
            const {x,y}=cells[i];
            const editable=editorCtx.getImageData(x-editFrame.x,y-editFrame.y,1,1).data;
            if (!editable.every((value,k)=>value===palettes[settings.pal][slot][k])) return false;
          }
          return shades.has(7) && shades.has(11) && shades.size>=3;
        }""")

        cell=page.evaluate("""() => cells.findIndex((point,i) => {
          if (point.q>=-3 || !canEditGuard(i) || customGuard.pixels.has(i)) return false;
          const probe={pixels:new Set([...customGuard.pixels,i])};
          return !composeCustom(state(),probe).error;
        })""")
        assert cell>=0
        bounds=canvas.bounding_box()
        point=page.evaluate("(i)=>({x:(i%32-editFrame.x+.5)/editorCanvas.width,y:((i>>5)-editFrame.y+.5)/editorCanvas.height})",cell)
        position={'x':point['x']*bounds['width'],'y':point['y']*bounds['height']}
        canvas.tap(position=position)
        assert page.evaluate("(i)=>customGuard.pixels.has(i)&&customGuard.pixels.has(mirrorGuard(i))",cell)
        page.locator('#undoGuard').tap()
        assert page.evaluate("guardJSON()")==initial
        page.locator('#mirrorGuard').tap()
        canvas.tap(position=position)
        assert page.evaluate("(i)=>customGuard.pixels.has(i)&&!customGuard.pixels.has(mirrorGuard(i))",cell)
        page.select_option('#editSide','right')
        page.locator('#mergeGuard').tap()
        assert page.evaluate("(i)=>customGuard.pixels.has(mirrorGuard(i))",cell)
        merged=page.evaluate("guardJSON()")
        page.locator('#flipGuard').tap()
        assert page.evaluate("(old)=>old.pixels.every(i=>customGuard.pixels.has(flipGuard(i)))",merged)
        page.locator('#undoGuard').tap()
        assert page.evaluate("guardJSON()")==merged
        page.select_option('#pal','ice')
        assert page.evaluate("guardJSON()")==merged
        page.locator('#starters [data-choice="dagger"]').tap()
        assert page.evaluate("guardJSON()")==merged
        page.locator('#starters [data-choice="great"]').tap()
        page.locator('#guardName').fill('自作の翼形')
        page.locator('#saveGuard').tap()
        assert page.locator('#savedGuard option').count()==2
        expected=canvas_pixels(large)
        with page.expect_download() as d:
            save.tap()
        d.value.save_as(str(png_path))
        assert d.value.suggested_filename.endswith('_custom.png')
        assert np.array_equal(np.array(Image.open(png_path).convert('RGBA')),expected)
        with page.expect_download() as d:
            page.locator('#json').tap()
        d.value.save_as(str(design_path))
        page.locator('#usePresetGuard').tap()
        page.locator('#file').set_input_files(str(design_path))
        page.wait_for_function("document.querySelector('#file').value === ''")
        assert page.evaluate("guardJSON()")==merged
        assert np.array_equal(canvas_pixels(large),expected)
        page.reload()
        page.select_option('#savedGuard','0')
        assert page.evaluate("guardJSON()")==merged
        if editor_shot := os.environ.get('GUARD_EDITOR_SCREENSHOT'):
            page.screenshot(path=editor_shot,full_page=True)
        # Legacy import replaces an active custom guard.
        page.locator('summary',has_text='設計JSONの保存・読込').tap()

        # v0.1 saved versions use the same setting keys, including numeric values.
        legacy = {
            'version': 1, 'mode': 'new', 'ref': 'Q044',
            'settings': dict(typ='great', l=1, w=1, tip=1, guard=1, grip=0, deco=0, pal='steel'),
        }
        design_path.write_text(json.dumps(legacy))
        page.locator('#file').set_input_files(str(design_path))
        page.wait_for_function("document.querySelector('#file').value === ''")
        slots, error = generate(('great', 1, 1, 1, 1, 0, 0))
        assert error is None
        expected = np.array(image(slots, 'steel'))
        assert np.array_equal(canvas_pixels(large), expected)
        legacy['settings']['w'] = 9
        design_path.write_text(json.dumps(legacy))
        page.locator('#file').set_input_files(str(design_path))
        page.wait_for_function("document.querySelector('#file').value === ''")
        assert page.locator('#status').get_attribute('class') == 'status bad'
        assert np.array_equal(canvas_pixels(large), expected)

        for width in [320, 390, 430]:
            page.set_viewport_size({'width': width, 'height': 844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
            assert page.locator('#starters button').first.bounding_box()['height'] >= 44
        if screenshot := os.environ.get('SWORD_STUDIO_SCREENSHOT'):
            page.set_viewport_size({'width': 390, 'height': 844})
            page.reload()
            page.wait_for_function("!document.querySelector('#save').disabled")
            page.screenshot(path=screenshot, full_page=True)
        assert not errors, errors
        browser.close()
    print('PASS 16 palette comparisons, 6 pixel- and byte-exact baselines, starter thumbnails, guard editing and persistence, PNG/JSON round trips, 3 mobile widths')


if __name__ == '__main__':
    run()
