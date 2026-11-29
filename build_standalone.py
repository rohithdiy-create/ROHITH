import base64
import os
import glob
import re

print("Building standalone HTML file for Rohith K's Cyber Violet Maker Portfolio...")

# 1. Base64 encode photo-cutout.png
with open('photo-cutout.png', 'rb') as f:
    photo_b64 = base64.b64encode(f.read()).decode('utf-8')
photo_data_uri = f"data:image/png;base64,{photo_b64}"
print(f"photo-cutout.png encoded: {len(photo_data_uri)} chars")

# 2. Base64 encode dots.bin
with open('dots.bin', 'rb') as f:
    dots_b64 = base64.b64encode(f.read()).decode('utf-8')
print(f"dots.bin encoded: {len(dots_b64)} chars")

# 3. Read CSS from dist/assets/*.css
css_files = glob.glob('dist/assets/*.css')
if not css_files:
    raise FileNotFoundError("No CSS found in dist/assets/")
with open(css_files[0], 'r', encoding='utf-8') as f:
    css_content = f.read()

# 4. Read JS from dist/assets/*.js
js_files = glob.glob('dist/assets/*.js')
if not js_files:
    raise FileNotFoundError("No JS found in dist/assets/")
with open(js_files[0], 'r', encoding='utf-8') as f:
    js_content = f.read()

# 5. Read dist/index.html
with open('dist/index.html', 'r', encoding='utf-8') as f:
    index_html = f.read()

# Remove external css and js tags from index_html
cleaned_html = re.sub(r'<link\s+rel="stylesheet"[^>]*>', '', index_html)
cleaned_html = re.sub(r'<script\s+type="module"[^>]*></script>', '', cleaned_html)

# Inject Google Fonts
fonts_head = """
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Orbitron:wght@600;700;800;900&family=Rajdhani:wght@600;700&display=swap" rel="stylesheet">
  <style>
""" + css_content + """
  </style>
"""

# Prepare inline script that sets embedded globals before bundle executes
embedded_globals_script = f"""
  <script>
    window.__EMBEDDED_PHOTO__ = "{photo_data_uri}";
    (function() {{
      const b64 = "{dots_b64}";
      const binaryString = window.atob(b64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {{
        bytes[i] = binaryString.charCodeAt(i);
      }}
      window.__EMBEDDED_DOTS__ = bytes.buffer;
    }})();
  </script>
  <script type="module">
{js_content}
  </script>
"""

# Combine into final standalone HTML
standalone_html = cleaned_html.replace('</head>', f'{fonts_head}\n</head>')
standalone_html = standalone_html.replace('</body>', f'{embedded_globals_script}\n</body>')

output_paths = [
    'rohith-portfolio-standalone.html',
    'portfolio-standalone.html',
    os.path.join('dist', 'rohith-portfolio-standalone.html'),
    os.path.join('dist', 'portfolio-standalone.html')
]

for out_path in output_paths:
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(standalone_html)
    print(f"Generated standalone HTML: {out_path} ({os.path.getsize(out_path):,} bytes)")

print("Standalone build complete!")
