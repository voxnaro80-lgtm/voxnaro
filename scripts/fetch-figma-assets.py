"""Download Figma MCP asset URLs referenced in code files into public/assets/<hash>.<ext>
and rewrite the code to reference "/assets/<hash>.<ext>".

Usage: python -I fetch_assets.py <file.tsx> [<file2.tsx> ...]
Handles both `${assetPathPrefix}/abc.png` template strings (with the
`const assetPathPrefix = "..."` line in the same file) and full
https://www.figma.com/api/mcp/asset/<uuid>/<hash>.<ext> URLs.
"""
import os
import re
import sys
import subprocess

ROOT = "C:/Users/Yash/Desktop/Internship_EdandRuss/voxnara/public/assets"
os.makedirs(ROOT, exist_ok=True)

for path in sys.argv[1:]:
    src = open(path, encoding="utf-8").read()
    m = re.search(r'const assetPathPrefix = "([^"]+)";?', src)
    prefix = m.group(1) if m else None
    urls = set(re.findall(r"https://www\.figma\.com/api/mcp/asset/[0-9a-fA-F-]+/[0-9a-fA-F]+\.\w+", src))
    if prefix:
        for name in re.findall(r"\$\{assetPathPrefix\}/([0-9a-fA-F]+\.\w+)", src):
            urls.add(prefix + "/" + name)
    for u in sorted(urls):
        fname = u.rsplit("/", 1)[1]
        dest = os.path.join(ROOT, fname)
        for _ in range(3):
            if os.path.exists(dest) and os.path.getsize(dest) > 0:
                break
            subprocess.run(["curl", "-sSL", "--fail", "-o", dest, u], check=False)
        if not os.path.exists(dest) or os.path.getsize(dest) == 0:
            print("EMPTY", fname, "(download failed)")
            continue
        print("ok", fname, os.path.getsize(dest))
    src = re.sub(r"`\$\{assetPathPrefix\}/([0-9a-fA-F]+\.\w+)`", r'"/assets/\1"', src)
    src = re.sub(r"https://www\.figma\.com/api/mcp/asset/[0-9a-fA-F-]+/([0-9a-fA-F]+\.\w+)", r"/assets/\1", src)
    src = re.sub(r'const assetPathPrefix = "[^"]+";?\n?', "", src)
    open(path, "w", encoding="utf-8").write(src)
    print("rewrote", path)
