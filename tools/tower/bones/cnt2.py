exec(open('/tmp/bz.py').read().split("with sync_playwright")[0])
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for f in range(16,26):
        if f==10:continue
        p=b.new_page(viewport={'width':300,'height':200});p.set_default_timeout(150000);p.add_init_script("performance.setResourceTimingBufferSize(900)");p.goto(f'http://127.0.0.1:{s.server_port}/play.html#f{f}-torg-mage-d1');p.wait_for_function("document.body.classList.contains('ready')");print(f'{f}:',p.evaluate("performance.getEntriesByType('resource').length"),end=', ',flush=True);p.close()
