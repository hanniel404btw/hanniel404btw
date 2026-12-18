import os
import re
import urllib.request
from urllib.parse import urljoin


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return r.read()


def scrape_site(base_url, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    html = fetch(base_url).decode("utf-8", errors="replace")
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    print(f"[{base_url}] index.html saved ({len(html)} chars)")

    assets = re.findall(r'(?:href|src)=["\']([^"\']+\.(?:css|js))["\']', html)
    print(f"[{base_url}] assets found: {assets}")
    for a in assets[:12]:
        full = urljoin(base_url + "/", a)
        name = os.path.basename(a.split("?")[0])
        if not name:
            continue
        try:
            data = fetch(full)
            with open(os.path.join(out_dir, name), "wb") as f:
                f.write(data)
            print(f"  saved {name} ({len(data)} bytes)")
        except Exception as e:
            print(f"  failed {full}: {e}")


if __name__ == "__main__":
    scrape_site("https://deckerj.com", "extracts/deckerj")
    scrape_site("https://sebg.ch", "extracts/sebg")
