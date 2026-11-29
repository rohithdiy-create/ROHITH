import urllib.request, json, time, subprocess
from capture_stages import CDPClient

target = r'c:\Users\Acer\Downloads\PART 2\rohith-portfolio-standalone.html'
html_url = 'file:///' + target.replace('\\', '/')
user_data = r'c:\Users\Acer\Downloads\PART 2\.chrome_tmp_scroll_test'

proc = subprocess.Popen([
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--remote-debugging-port=9227',
    '--allow-file-access-from-files',
    f'--user-data-dir={user_data}',
    html_url
])

try:
    time.sleep(2)
    with urllib.request.urlopen('http://127.0.0.1:9227/json') as r:
        page = next(p for p in json.loads(r.read()) if p.get('type') == 'page')
        ws_url = page['webSocketDebuggerUrl']

    cdp = CDPClient(ws_url)
    cdp.call('Page.enable')
    cdp.call('Runtime.enable')

    time.sleep(1)

    s1 = cdp.evaluate("const el = document.getElementById('why-hire-me'); el.scrollIntoView(); window.scrollY;")
    print("el.scrollIntoView window.scrollY:", s1)

    s2 = cdp.evaluate("window.lenis.scrollTo('#why-hire-me', { immediate: true }); window.scrollY;")
    print("lenis.scrollTo window.scrollY:", s2)

    # Emulate mobile
    cdp.call('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 2, 'mobile': True})
    time.sleep(0.5)

    s3 = cdp.evaluate("window.lenis.scrollTo('#why-hire-me', { immediate: true }); window.scrollY;")
    print("Mobile lenis.scrollTo window.scrollY:", s3)

    s4 = cdp.evaluate("document.getElementById('why-hire-me').offsetTop;")
    print("why-hire-me offsetTop:", s4)

    cdp.capture_screenshot("screenshots/debug_mobile_why_hire_me.png")
finally:
    proc.terminate()
