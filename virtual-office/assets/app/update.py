#!/usr/bin/env python3
"""Update this office from the official GitHub release. Standard library only.

  python update.py            check at most once a day, update if there is a newer version
  python update.py --check    only say if there is a newer version
  python update.py --force    check now, even if checked today or "auto_update" is false in office.json

Only the app code and models are replaced. office.json, clients/, reports/, inbox/, roles/ and CLAUDE.md are kept.
"""
import hashlib, json, os, subprocess, sys, tempfile, time, zipfile
from urllib.request import Request, urlopen

REPO = "ashmano19/virtual-office"
ASSET = "virtual-office.skill"
BASE = os.path.dirname(os.path.abspath(__file__))
STAMP = os.path.join(BASE, ".update-check")


def out(**k):
    print(json.dumps(k, ensure_ascii=False, indent=1))
    sys.exit(0 if k.get("ok") else 1)


def get(url):
    return urlopen(Request(url, headers={"User-Agent": "virtual-office-update"}), timeout=30)


def num(v):
    return tuple(int(x) for x in v.lstrip("v").split("."))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    check, force = "--check" in sys.argv, "--force" in sys.argv
    conf = os.path.join(BASE, "office.json")
    if not os.path.exists(conf):
        out(ok=False, error="run this inside an office folder")
    with open(os.path.join(BASE, "VERSION"), encoding="utf-8") as f:
        now = f.read().strip()
    if not (check or force):
        with open(conf, encoding="utf-8") as f:
            if json.load(f).get("auto_update") is False:
                out(ok=True, updated=False, version=now, why="auto_update is off in office.json")
        if os.path.exists(STAMP) and time.time() - os.path.getmtime(STAMP) < 86400:
            out(ok=True, updated=False, version=now, why="already checked today")
    try:
        with get(f"https://api.github.com/repos/{REPO}/releases/latest") as r:
            rel = json.load(r)
        new = rel["tag_name"].lstrip("v")
        newer = num(new) > num(now)
    except Exception as e:  # offline or rate limited: the office still works as it is
        out(ok=False, updated=False, version=now, error=f"could not check: {e}")
    if check or not newer:
        if not check:
            open(STAMP, "w").close()
        out(ok=True, updated=False, version=now, latest=new, available=newer, notes=rel.get("body") if newer else None)
    a = next((x for x in rel["assets"] if x["name"] == ASSET), None)
    want = ((a or {}).get("digest") or "").replace("sha256:", "")
    if not want:
        out(ok=False, updated=False, version=now, error="the release has no file to install")
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, ASSET)
        try:
            with get(a["browser_download_url"]) as r, open(p, "wb") as f:
                while True:
                    b = r.read(1 << 20)
                    if not b:
                        break
                    f.write(b)
        except Exception as e:
            out(ok=False, updated=False, version=now, error=f"download failed: {e}")
        h = hashlib.sha256()
        with open(p, "rb") as f:
            for b in iter(lambda: f.read(1 << 20), b""):
                h.update(b)
        if h.hexdigest() != want:
            out(ok=False, updated=False, version=now, error="the download is damaged, nothing was changed")
        with zipfile.ZipFile(p) as z:
            z.extractall(t)
        r = subprocess.run([sys.executable, os.path.join(t, "virtual-office", "scripts", "setup.py"), "--dir", BASE],
                           capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            out(ok=False, updated=False, version=now, error=(r.stderr or r.stdout).strip())
    open(STAMP, "w").close()
    out(ok=True, updated=True, was=now, version=new, notes=rel.get("body"), restart="close the running office.py and open the office again")


if __name__ == "__main__":
    main()
