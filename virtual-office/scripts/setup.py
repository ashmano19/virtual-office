#!/usr/bin/env python3
"""Install or update a virtual office. Standard library only.

  python setup.py --dir "D:/My Office" --company "Company name" --boss "Manager name" --boss-woman
                  --color "#1d4ed8" --logo logo.png --staff staff.json --women designer,writer --demo

Safe to run again on the same folder: the code is refreshed, while office.json, clients/,
reports/, inbox/ and roles/ are kept. Only the options you pass are changed.
"""
import argparse, json, os, re, shutil, socket, sys, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(os.path.dirname(HERE), "assets")
IDS = "editor designer voice writer social sites dev qa daily ads research publisher".split()


def die(msg):
    sys.exit("setup: " + msg)


def free_port(start):
    for p in range(start, start + 50):
        with socket.socket() as s:
            if s.connect_ex(("127.0.0.1", p)):
                return p
    die("no free port found")


def main():
    if sys.version_info < (3, 8):
        die("Python 3.8 or newer is needed")
    sys.stdout.reconfigure(encoding="utf-8")
    a = argparse.ArgumentParser()
    a.add_argument("--dir", required=True, help="office folder (created if missing)")
    a.add_argument("--company")
    a.add_argument("--boss", help="the manager's name; empty = no name on the sign")
    a.add_argument("--boss-woman", action=argparse.BooleanOptionalAction if hasattr(argparse, "BooleanOptionalAction") else "store_true", default=None)
    a.add_argument("--color", help="brand colour, #rrggbb")
    a.add_argument("--logo", help="png, jpg, webp or svg; a transparent background looks best")
    a.add_argument("--staff", help='JSON text or a .json file: {"designer": "name", ...}. Ids: ' + " ".join(IDS))
    a.add_argument("--women", help="comma separated staff ids shown (and voiced) as women; the rest are men")
    a.add_argument("--port", type=int)
    a.add_argument("--demo", action="store_true", help="add one sample client so the boards are not empty")
    o = a.parse_args()

    root = os.path.abspath(os.path.expanduser(o.dir))
    conf = os.path.join(root, "office.json")
    new = not os.path.exists(conf)
    if new and os.path.isdir(root) and os.listdir(root):
        die(f"{root} already has other files in it. Choose an empty or new folder.")

    # check every option before writing anything
    c = {}
    if not new:
        with open(conf, encoding="utf-8") as f:
            c = json.load(f)
    if o.color:
        if not re.fullmatch(r"#?[0-9a-fA-F]{6}", o.color):
            die("--color must look like #17605a")
        c["color"] = "#" + o.color.lstrip("#").lower()
    if o.staff:
        try:
            if os.path.isfile(o.staff):
                with open(o.staff, encoding="utf-8-sig") as f:
                    st = json.load(f)
            else:
                st = json.loads(o.staff)
        except ValueError as e:
            die(f"--staff is not valid JSON ({e})")
        bad = [k for k in st if k not in IDS]
        if bad:
            die(f"unknown staff ids {bad}. Use: {' '.join(IDS)}")
        c["staff"] = {**c.get("staff", {}), **{k: str(v).strip()[:24] for k, v in st.items()}}
    if o.women is not None:
        w = [x.strip() for x in o.women.split(",") if x.strip()]
        bad = [k for k in w if k not in IDS]
        if bad:
            die(f"unknown staff ids {bad}. Use: {' '.join(IDS)}")
        c["women"] = w
    if o.logo:
        if not os.path.isfile(o.logo):
            die(f"logo not found: {o.logo}")
        ext = os.path.splitext(o.logo)[1].lower()
        if ext not in (".png", ".jpg", ".jpeg", ".webp", ".svg"):
            die("logo must be png, jpg, webp or svg")
        c["logo"] = "logo" + ext
    for k, v in (("company", o.company), ("boss", o.boss), ("boss_woman", o.boss_woman)):
        if v is not None:
            c[k] = v.strip() if isinstance(v, str) else v
    c.setdefault("company", "شركتي")
    c["port"] = o.port or c.get("port") or free_port(8765)

    for d in ("clients", "reports", "inbox", "now", "brand"):
        os.makedirs(os.path.join(root, d), exist_ok=True)
    shutil.copytree(os.path.join(ASSETS, "app"), root, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__"))
    with zipfile.ZipFile(os.path.join(ASSETS, "media.zip")) as z:
        z.extractall(root)
    # the user may have edited these two, so they are written once
    for src, dst in (("CLAUDE.md", "CLAUDE.md"), ("roles", "roles")):
        s, d = os.path.join(ASSETS, "rules", src), os.path.join(root, dst)
        if not os.path.exists(d):
            (shutil.copytree if os.path.isdir(s) else shutil.copyfile)(s, d)
    if o.logo:
        dst = os.path.join(root, "brand", c["logo"])
        if os.path.abspath(o.logo) != dst:
            shutil.copyfile(o.logo, dst)
    if o.demo and not os.path.exists(os.path.join(root, "clients", "demo")):
        shutil.copytree(os.path.join(ASSETS, "demo"), os.path.join(root, "clients", "demo"))
    with open(conf, "w", encoding="utf-8") as f:
        json.dump(c, f, ensure_ascii=False, indent=1)

    # double-click launcher
    if os.name == "nt":
        exe = os.path.join(os.path.dirname(sys.executable), "pythonw.exe")
        exe = exe if os.path.exists(exe) else sys.executable
        start = os.path.join(root, "Open Office.vbs")
        with open(start, "w", encoding="utf-16") as f:  # utf-16 so folders with Arabic names work
            f.write('Set sh = CreateObject("WScript.Shell")\n'
                    'dir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)\n'
                    'sh.CurrentDirectory = dir\n'
                    f'sh.Run """{exe}"" """ & dir & "\\office.py""", 0, False\n')
    else:
        start = os.path.join(root, "Open Office.command" if sys.platform == "darwin" else "open-office.sh")
        with open(start, "w", encoding="utf-8") as f:
            f.write(f'#!/bin/sh\ncd "$(dirname "$0")" || exit 1\nnohup "{sys.executable}" office.py >/dev/null 2>&1 &\n')
        os.chmod(start, 0o755)
    print(json.dumps({"ok": True, "new": new, "dir": root, "launcher": start, "url": f"http://localhost:{c['port']}/"}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
