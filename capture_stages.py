import os
import sys
import time
import json
import socket
import struct
import base64
import urllib.request
import urllib.parse
import subprocess
import shutil

class SimpleWebSocket:
    def __init__(self, url):
        parsed = urllib.parse.urlparse(url)
        self.host = parsed.hostname
        self.port = parsed.port or 80
        self.path = parsed.path + ('?' + parsed.query if parsed.query else '')

        self.sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        self.sock.settimeout(20)
        self.sock.connect((self.host, self.port))

        key = base64.b64encode(os.urandom(16)).decode('utf-8')
        req = (
            f"GET {self.path} HTTP/1.1\r\n"
            f"Host: {self.host}:{self.port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode('utf-8'))

        resp = b""
        while b"\r\n\r\n" not in resp:
            chunk = self.sock.recv(4096)
            if not chunk:
                break
            resp += chunk
        if b" 101 " not in resp:
            raise RuntimeError(f"Handshake failed: {resp}")

    def send(self, data):
        payload = data.encode('utf-8') if isinstance(data, str) else data
        length = len(payload)
        mask = os.urandom(4)

        header = bytearray([0x81])
        if length <= 125:
            header.append(0x80 | length)
        elif length <= 65535:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))

        header.extend(mask)
        masked = bytearray(payload[i] ^ mask[i % 4] for i in range(length))
        self.sock.sendall(header + masked)

    def recv(self):
        def recv_exact(n):
            buf = bytearray()
            while len(buf) < n:
                chunk = self.sock.recv(n - len(buf))
                if not chunk:
                    raise ConnectionError("Socket closed")
                buf.extend(chunk)
            return buf

        b1, b2 = struct.unpack("!BB", recv_exact(2))
        opcode = b1 & 0x0f
        length = b2 & 0x7f

        if length == 126:
            length = struct.unpack("!H", recv_exact(2))[0]
        elif length == 127:
            length = struct.unpack("!Q", recv_exact(8))[0]

        is_masked = bool(b2 & 0x80)
        mask = recv_exact(4) if is_masked else None
        data = recv_exact(length)

        if is_masked:
            data = bytearray(data[i] ^ mask[i % 4] for i in range(length))

        if opcode == 0x8:
            raise ConnectionError("WebSocket Closed by Remote")
        return data.decode('utf-8', errors='ignore')

    def close(self):
        try:
            self.sock.close()
        except:
            pass


class CDPClient:
    def __init__(self, ws_url):
        self.ws = SimpleWebSocket(ws_url)
        self.msg_id = 0
        self.console_logs = []
        self.console_errors = []

    def call(self, method, params=None):
        self.msg_id += 1
        curr_id = self.msg_id
        req = {"id": curr_id, "method": method}
        if params:
            req["params"] = params
        self.ws.send(json.dumps(req))

        while True:
            raw = self.ws.recv()
            data = json.loads(raw)
            if "method" in data:
                if data["method"] == "Runtime.consoleAPICalled":
                    args = data.get("params", {}).get("args", [])
                    txt = " ".join([str(a.get("value", "")) for a in args])
                    t = data.get("params", {}).get("type", "log")
                    self.console_logs.append(f"[{t}] {txt}")
                    if t == "error":
                        self.console_errors.append(txt)
                elif data["method"] == "Runtime.exceptionThrown":
                    exc = data.get("params", {}).get("exceptionDetails", {})
                    self.console_errors.append(exc.get("text", "Exception"))
            if data.get("id") == curr_id:
                if "error" in data:
                    raise RuntimeError(f"CDP Error in {method}: {data['error']}")
                return data.get("result", {})

    def evaluate(self, expr):
        res = self.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return res.get("result", {}).get("value")

    def mouse_move(self, x, y):
        self.call("Input.dispatchMouseEvent", {"type": "mouseMoved", "x": x, "y": y})

    def mouse_click(self, x, y):
        self.call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": x, "y": y, "button": "left", "clickCount": 1})
        time.sleep(0.05)
        self.call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": x, "y": y, "button": "left", "clickCount": 1})

    def capture_screenshot(self, filepath):
        res = self.call("Page.captureScreenshot", {"format": "png"})
        b64_data = res.get("data", "")
        with open(filepath, "wb") as f:
            f.write(base64.b64decode(b64_data))
        print(f"Saved: {filepath} ({os.path.getsize(filepath):,} bytes)")


def run_capture_pipeline():
    base_dir = r"c:\Users\Acer\Downloads\part 3"
    screenshots_dir = os.path.join(base_dir, "screenshots")
    art_dir = r"C:\Users\Acer\.gemini\antigravity\brain\46bfe884-1499-4926-9b5b-a50837447bc4"
    os.makedirs(screenshots_dir, exist_ok=True)
    os.makedirs(art_dir, exist_ok=True)

    # Copy prep assets to screenshots & art_dir
    prep_assets = [
        "clay-front.png", "clay-side.png",
        "depth-clay-front.png", "depth-clay-side.png", "depth-photo.png",
        "bust-front.png", "bust-side.png", "bust-30deg.png",
        "dots-preview-front.png", "dots-preview-30deg.png", "dots-overlay-photo.png"
    ]
    for asset in prep_assets:
        src = os.path.join(base_dir, asset)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(screenshots_dir, asset))
            shutil.copy2(src, os.path.join(art_dir, asset))

    user_data = os.path.join(base_dir, ".chrome_tmp")
    os.makedirs(user_data, exist_ok=True)

    target_html = os.path.join(base_dir, "rohith-portfolio-standalone.html")
    html_url = "file:///" + target_html.replace("\\", "/")

    print(f"Starting Chrome headless on {html_url}...")
    chrome_proc = subprocess.Popen([
        r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--remote-debugging-port=9222',
        '--allow-file-access-from-files',
        f'--user-data-dir={user_data}',
        '--window-size=1440,900',
        html_url
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    try:
        time.sleep(2.5)
        with urllib.request.urlopen('http://127.0.0.1:9222/json', timeout=10) as res:
            pages = json.loads(res.read().decode())
            page = next((p for p in pages if p.get('type') == 'page'), pages[0])
            ws_url = page['webSocketDebuggerUrl']

        cdp = CDPClient(ws_url)
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")

        print("Connected to CDP! Running verification and capturing stages...")

        def save_both(filename):
            p1 = os.path.join(screenshots_dir, filename)
            cdp.capture_screenshot(p1)
            p2 = os.path.join(art_dir, filename)
            shutil.copy2(p1, p2)

        # 1. Capture Initial Preloader / Fly-in start
        time.sleep(0.4)
        save_both("01_preloader_flyin.png")

        # 2. Wait for 4.5s swirling particles + 1.6s sweep light + typography
        time.sleep(6.2)
        save_both("02_dots_assembled.png")

        # 3. Simulate cursor tracking: mouse movement to right side (head turning up to 30° toward it)
        cdp.mouse_move(1180, 380)
        time.sleep(0.9)
        save_both("03_cursor_tracking_30deg.png")

        # 4. Trigger Reveal Button Click
        cdp.evaluate("document.getElementById('reveal-toggle-btn').click()")
        print("Triggered Reveal click...")

        # 5. Capture Reveal Mid-Way (~1.8s into 3.6s sweep)
        time.sleep(1.8)
        save_both("04_reveal_midway.png")

        # 6. Capture Fully Revealed Photo
        time.sleep(2.4)
        save_both("05_revealed_photo.png")

        # Verify button text after reveal
        btn_text = cdp.evaluate("document.getElementById('reveal-btn-label').textContent")
        print("Reveal button label after reveal:", btn_text)

        # 7. Click 'Back to dots' and capture reversal
        cdp.evaluate("document.getElementById('reveal-toggle-btn').click()")
        time.sleep(1.8)
        save_both("06_back_to_dots.png")
        time.sleep(2.0)

        # 8. Scroll to each section and capture
        sections = [
            ("about", "07_section_about.png"),
            ("why-hire-me", "08_section_why_hire_me.png"),
            ("technical-skills", "09_section_technical_skills.png"),
            ("personal-skills", "10_section_personal_skills.png"),
            ("achievements", "11_section_achievements_timeline.png"),
            ("languages", "12_section_languages.png"),
            ("hobbies", "13_section_hobbies_interests.png"),
            ("contact", "14_section_contact.png")
        ]

        for sec_id, filename in sections:
            cdp.evaluate(f"if (window.lenis) window.lenis.scrollTo('#{sec_id}', {{ immediate: true }}); else {{ const el = document.getElementById('{sec_id}'); if (el) el.scrollIntoView(); }}")
            time.sleep(0.7)
            save_both(filename)

        # 9. Test Mobile Responsive Viewport (390 x 844 iPhone standard)
        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": 390,
            "height": 844,
            "deviceScaleFactor": 2,
            "mobile": True
        })
        time.sleep(0.6)

        # Scroll to top of mobile
        cdp.evaluate("if (window.lenis) window.lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);")
        time.sleep(0.7)
        save_both("15_mobile_intro.png")

        # Mobile Why Hire Me
        cdp.evaluate("if (window.lenis) window.lenis.scrollTo('#why-hire-me', { immediate: true });")
        time.sleep(0.7)
        save_both("16_mobile_why_hire_me.png")

        # Mobile Contact
        cdp.evaluate("if (window.lenis) window.lenis.scrollTo('#contact', { immediate: true });")
        time.sleep(0.6)
        save_both("17_mobile_contact.png")

        # 10. Test Tablet Viewport (768 x 1024 iPad standard)
        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": 768,
            "height": 1024,
            "deviceScaleFactor": 2,
            "mobile": False
        })
        cdp.evaluate("window.scrollTo(0, 0)")
        time.sleep(0.6)
        save_both("18_tablet_intro.png")

        # 11. Test Desktop 1440px+
        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": 1440,
            "height": 900,
            "deviceScaleFactor": 1,
            "mobile": False
        })
        cdp.evaluate("window.scrollTo(0, 0)")
        time.sleep(0.6)
        save_both("19_desktop_1440_intro.png")

        # Check console logs and errors
        print("\n--- Console Summary ---")
        print(f"Total console logs: {len(cdp.console_logs)}")
        print(f"Console errors: {len(cdp.console_errors)}")
        if cdp.console_errors:
            for err in cdp.console_errors:
                print("  [ERROR]", err)
        else:
            print("ZERO console errors detected! Verified clean execution.")

        cdp.ws.close()

    finally:
        chrome_proc.terminate()
        try:
            chrome_proc.wait(timeout=3)
        except:
            chrome_proc.kill()

if __name__ == "__main__":
    run_capture_pipeline()
