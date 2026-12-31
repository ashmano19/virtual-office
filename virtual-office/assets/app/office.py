# المكتب الافتراضي — سيرفر صغير (stdlib) بيعرض المكتب ويقرأ تقارير الموظفين
import asyncio, base64, hashlib, re, json, mimetypes, os, sys, threading, time, glob, webbrowser
import colorsys
from urllib.parse import unquote
from urllib.request import urlopen
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

BASE = os.path.dirname(os.path.abspath(__file__))
REPORTS = os.path.join(BASE, "reports")
INBOX = os.path.join(BASE, "inbox")
TASKS = os.path.join(os.path.expanduser("~"), ".claude", "scheduled-tasks")
STAFF = [
    {"id": "editor", "dept": "prod", "task": "office-editor", "name": "المونتير", "every": "بالأوامر", "does": "مونتاج الفيديوهات والريلز"},
    {"id": "designer", "dept": "prod", "task": "office-designer", "name": "المصمم", "every": "بالأوامر", "does": "تصميم البوستات والهوية"},
    {"id": "voice", "dept": "prod", "task": "office-voice", "name": "مسؤول الصوت", "every": "بالأوامر", "does": "التعليق الصوتي والموسيقى"},
    {"id": "writer", "dept": "content", "task": "office-writer", "name": "كاتب المحتوى", "every": "كل يوم 11 ص", "does": "السكريبتات والكابشن"},
    {"id": "social", "dept": "content", "task": "office-social-manager", "name": "مدير السوشيال", "every": "كل يوم 10 ص", "does": "خطة المحتوى والحسابات"},
    {"id": "sites", "dept": "tech", "task": "office-site-monitor", "name": "مراقب المواقع", "every": "كل 4 ساعات", "does": "متابعة المواقع"},
    {"id": "dev", "dept": "tech", "task": "office-developer", "name": "المبرمج", "every": "بالأوامر", "does": "البرمجة والأدوات"},
    {"id": "qa", "dept": "tech", "task": "office-qa", "name": "مختبر الجودة", "every": "كل يوم 2 م", "does": "مراجعة الشغل قبل التسليم"},
    {"id": "daily", "dept": "biz", "task": "office-daily-report", "name": "محلل الأرقام", "every": "كل يوم 9 ص", "does": "الأرقام والتقارير"},
    {"id": "ads", "dept": "biz", "task": "office-ads", "name": "مسؤول الإعلانات", "every": "بالأوامر", "does": "الحملات الإعلانية"},
    {"id": "research", "dept": "biz", "task": "office-research", "name": "باحث السوق", "every": "كل اتنين 12 م", "does": "دراسة السوق والمنافسين"},
    {"id": "publisher", "dept": "content", "task": "office-publisher", "name": "مسؤول النشر", "every": "بالأوامر", "does": "تجهيز وجدولة النشر"},
]


CONFIG = os.path.join(BASE, "office.json")
try:
    PORT = int(os.environ.get("OFFICE_PORT") or json.load(open(CONFIG, encoding="utf-8")).get("port") or 8765)
except Exception:
    PORT = 8765


def config():
    """إعدادات المكتب: company, boss, boss_woman, color, logo, port, staff{id: اسم}, women[id]"""
    try:
        with open(CONFIG, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def names():
    c = config()
    return {**{k: v for k, v in (c.get("staff") or {}).items() if v}, "boss": c.get("boss") or "مكتب المدير", "company": c.get("company") or "شركتي"}


def boss_title():
    c = config()
    return f"{'المديرة' if c.get('boss_woman') else 'المدير'} {c.get('boss') or ''}".strip()


# لون الشركة: الكود مكتوب باللون الافتراضي ودرجاته، والسيرفر بيبدّلهم وقت الإرسال
BASE_COLOR = "17605a"
SHADES = {"17605a": 1, "104843": .75, "1a6b64": 1.1, "2a8a80": 1.4, "125049": .84, "092624": .38}


def paint(b):
    c = str(config().get("color") or "").lstrip("#").lower()
    if not re.fullmatch(r"[0-9a-f]{6}", c) or c == BASE_COLOR:
        return b
    h, l, sat = colorsys.rgb_to_hls(*(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)))
    l = min(l, .42)  # الكلام الأبيض فوق اللون لازم يفضل مقروء
    hexa = lambda f, q: "".join("%02x" % round(v * 255) for v in colorsys.hls_to_rgb(h, min(.8, l * f), q)).encode()
    for k, f in SHADES.items():
        b = b.replace(b"0x" + k.encode(), b"0x" + hexa(f * .82, sat * .72))  # خامات المبنى أهدى من لون الزراير
        b = b.replace(k.encode(), hexa(f, sat))
    return b


def logo_file():
    n = os.path.basename(str(config().get("logo") or ""))
    f = os.path.join(BASE, "brand", n)
    return f if n and os.path.isfile(f) else None


ICON = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#fff"/><g transform="translate(32 32) scale(.054) translate(-966 -767)"><path fill="#17605a" d="M866 1145V440L1066 389V1145Z"/><path fill="#17191c" d="M606 1145V760L806 709V1145ZM1126 1145V640L1326 589V1145Z"/></g></svg>"""


def page():
    c = config()
    women = c.get("women")
    b = {"logo": f"/logo?{int(os.path.getmtime(logo_file()))}" if logo_file() else None, "bossWoman": bool(c.get("boss_woman")), "women": women if isinstance(women, list) else None}
    with open(os.path.join(BASE, "office.html"), encoding="utf-8") as f:
        t = f.read()
    return paint(t.encode()).replace(b"/*BRAND*/{}/*END*/", json.dumps(b).replace("<", "\\u003c").encode())


def state():
    out, nm = [], names()
    for s in STAFF:
        files = sorted(glob.glob(os.path.join(REPORTS, s["id"] + "-*.md")), key=os.path.getmtime)
        last = files[-1] if files else None
        age = time.time() - os.path.getmtime(last) if last else None
        # ملف now/<الموظف> = ماسك شغل دلوقتي (بيتعمل أول المهمة ويتمسح آخرها، وبيبطل لوحده بعد ساعتين)
        mark = os.path.join(BASE, "now", s["id"])
        busy = os.path.exists(mark) and time.time() - os.path.getmtime(mark) < 7200
        out.append({**s, "name": nm.get(s["id"], s["name"]), "job": s["name"],
                    "hired": os.path.exists(os.path.join(TASKS, s["task"], "SKILL.md")),
                    "status": "working" if busy or (age is not None and age < 300) else ("done" if age is not None and age < 86400 else "idle"),
                    "last": os.path.basename(last) if last else None,
                    "age": int(age) if age is not None else None,
                    "orders": sorted(os.path.basename(f) for f in glob.glob(os.path.join(INBOX, s["id"], "*.md"))),
                    "report": open(last, encoding="utf-8").read()[-6000:] if last else ""})
    return {"staff": out, "boss": nm["boss"], "company": nm["company"], "now": time.strftime("%H:%M")}


NAMES_LOCK = threading.Lock()
SAY_LOCK = threading.Lock()
WOMEN = {"designer", "writer", "social", "qa", "research"}


def say(sid):
    """آخر تقرير للموظف بصوت مصري. النص بيتبعت لخدمة مايكروسوفت (edge-tts) أول مرة بس، وبعدها من voice/."""
    files = sorted(glob.glob(os.path.join(REPORTS, sid + "-*.md")), key=os.path.getmtime)
    if not files:
        return None
    with open(files[-1], encoding="utf-8") as f:
        txt = f.read()[-6000:]
    txt = re.sub(r"https?://\S+|\S+/\S+\.\w+", " ", txt)          # مسارات ولينكات مالهاش لازمة في السمع
    txt = re.sub(r"(?<=\d),(?=\d)", "", re.sub(r"[#|*`_«»]", " ", txt)).strip()
    if not txt:
        return None
    w = config().get("women")
    voice = "ar-EG-SalmaNeural" if sid in (w if isinstance(w, list) else WOMEN) else "ar-EG-ShakirNeural"
    d = os.path.join(BASE, "voice")
    out = os.path.join(d, hashlib.sha1((voice + txt).encode()).hexdigest()[:16] + ".mp3")
    with SAY_LOCK:
        if not os.path.exists(out):
            import edge_tts
            os.makedirs(d, exist_ok=True)
            asyncio.run(asyncio.wait_for(edge_tts.Communicate(txt, voice).save(out + ".tmp"), 60))
            os.replace(out + ".tmp", out)
    with open(out, "rb") as f:
        return f.read()


AP_LOCK = threading.Lock()


def approvals():
    """القطع الجاهزة: clients/<عميل>/ready/<قطعة>-<ig|tt>/ والعناوين في ready/items.json والموافقات في approvals.json.
    لو أي صورة اتغيّرت بعد الموافقة، القطعة بترجع «مستني موافقتك» لوحدها."""
    out = []
    for meta in sorted(glob.glob(os.path.join(BASE, "clients", "*", "ready", "items.json"))):
        ready = os.path.dirname(meta)
        client = os.path.basename(os.path.dirname(ready))
        done = {}
        ap = os.path.join(os.path.dirname(ready), "approvals.json")
        if os.path.exists(ap):
            with open(ap, encoding="utf-8") as f:
                done = json.load(f)
        with open(meta, encoding="utf-8") as f:
            items = json.load(f)
        for key, it in items.items():
            sets, h = {}, hashlib.sha1(json.dumps(it, sort_keys=True).encode())
            for d in sorted(glob.glob(os.path.join(ready, key + "-*" + os.sep))):
                files = sorted(glob.glob(os.path.join(d, "*.png")) + glob.glob(os.path.join(d, "*.jpg")) + glob.glob(os.path.join(d, "*.mp4")))
                for f in files:
                    with open(f, "rb") as fh:
                        h.update(fh.read())
                name = os.path.basename(d.rstrip(os.sep))
                if files:
                    sets[name.rsplit("-", 1)[1]] = [f"/ready/{client}/{name}/{os.path.basename(f)}?{int(os.path.getmtime(f))}" for f in files]
            if not sets:
                continue
            sig, was = h.hexdigest()[:16], done.get(key, {})
            same = was.get("sig") == sig
            out.append({"id": f"{client}/{key}", "title": it["title"], "caption": it.get("caption", ""), "by": it.get("by", "designer"),
                        "sets": sets, "sig": sig, "state": was.get("state", "pending") if same else "pending", "note": was.get("note", "") if same else ""})
    return out


def companies():
    """شركاتنا: clients/<شركة>/company.json، وأفكارها في ideas.json، وقرارات المدير في ideas-decisions.json."""
    wait, out, art = {}, [], {}
    for a in approvals():
        art[a["id"]] = next(iter(a["sets"].values()))[0]
        if a["state"] == "pending":
            wait.setdefault(a["id"].split("/")[0], []).append({"id": a["id"], "t": a["title"], "img": art[a["id"]]})
    for path in sorted(glob.glob(os.path.join(BASE, "clients", "*", "company.json"))):
        d = os.path.dirname(path)
        cid = os.path.basename(d)
        try:
            with open(path, encoding="utf-8") as f:
                c = json.load(f)
            ideas, dec = [], {}
            if os.path.exists(os.path.join(d, "ideas.json")):
                with open(os.path.join(d, "ideas.json"), encoding="utf-8") as f:
                    ideas = json.load(f)
            if os.path.exists(os.path.join(d, "ideas-decisions.json")):
                with open(os.path.join(d, "ideas-decisions.json"), encoding="utf-8") as f:
                    dec = json.load(f)
        except ValueError:  # ملف لسه بيتكتب: الباقي يفضل ظاهر
            continue
        ideas = [{**x, "state": dec.get(x["id"], {}).get("state", "pending")} for x in ideas if x.get("s") == "open"]
        for i in c["items"]:  # صورة الشغل من ready/
            if i.get("key"):
                i["img"] = art.get(f"{cid}/{i['key']}")
        out.append({**c, "id": cid, "pending": wait.get(cid, []), "ideas": ideas})
    return out


def decide(body):
    cid, iid, st = str(body.get("company")), str(body.get("idea")), body.get("state")
    with AP_LOCK:
        c = next((x for x in companies() if x["id"] == cid), None)
        if not c or st not in ("approved", "rejected", "pending") or iid not in [x["id"] for x in c["ideas"]]:
            return {"error": "bad"}
        path = os.path.join(BASE, "clients", cid, "ideas-decisions.json")
        data = {}
        if os.path.exists(path):
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
        if st == "pending":
            data.pop(iid, None)
        else:
            data[iid] = {"state": st, "at": time.strftime("%Y-%m-%d %H:%M")}
        with open(path + ".tmp", "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        os.replace(path + ".tmp", path)
        return {"ok": True}


def order(sid, txt):
    d = os.path.join(INBOX, sid)
    os.makedirs(d, exist_ok=True)
    stamp = time.strftime("%Y-%m-%d_%H-%M-%S")
    with open(os.path.join(d, stamp + ".md"), "w", encoding="utf-8") as f:
        f.write(f"# أمر من {boss_title()} - {stamp}\n\n{txt}\n")


def approve(body):
    with AP_LOCK:
        it = next((x for x in approvals() if x["id"] == body.get("id")), None)
        st, note = body.get("state"), str(body.get("note") or "").strip()[:2000]
        if not it or st not in ("approved", "changes") or (st == "changes" and not note):
            return {"error": "bad"}
        if it["sig"] != body.get("sig"):
            return {"error": "changed"}
        client, key = it["id"].split("/")
        path = os.path.join(BASE, "clients", client, "approvals.json")
        data = {}
        if os.path.exists(path):
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
        data[key] = {"state": st, "note": note, "sig": it["sig"], "at": time.strftime("%Y-%m-%d %H:%M")}
        with open(path + ".tmp", "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        os.replace(path + ".tmp", path)
        if st == "approved":
            order("publisher", f"المدير وافق من المكتب على «{it['title']}» ({it['id']}). راجع إن الحالة لسه approved في approvals.json قبل النشر، والميعاد من الخطة." + (f"\n\nملحوظة: {note}" if note else ""))
        else:
            order(it["by"], f"المدير طلب تعديل على «{it['title']}» ({it['id']}):\n\n{note}")
        return {"ok": True}


class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def send(self, body, ctype):
        b = body if isinstance(body, bytes) else body.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(b)))
        if getattr(self, "tag", None):
            self.send_header("ETag", self.tag)
            self.send_header("Cache-Control", "no-cache")
            self.tag = None
        self.end_headers()
        self.wfile.write(b)

    def rename(self):
        # تغيير اسم موظف: بيتحفظ في office.json
        body = json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}")
        sid, name = body.get("staff"), " ".join(str(body.get("name") or "").split())
        if sid not in [x["id"] for x in STAFF] or not 1 <= len(name) <= 24:
            return self.send(b"{}", "application/json")
        with NAMES_LOCK:
            c = config()
            c.setdefault("staff", {})[sid] = name
            with open(CONFIG + ".tmp", "w", encoding="utf-8") as f:
                json.dump(c, f, ensure_ascii=False, indent=1)
            os.replace(CONFIG + ".tmp", CONFIG)
        self.send(json.dumps({"ok": True}), "application/json")

    def local(self):
        # المكتب للجهاز ده بس: أي عنوان تاني بيترفض
        if (self.headers.get("Host") or "").rsplit(":", 1)[0] in ("localhost", "127.0.0.1"):
            return True
        self.close_connection = True
        self.send_error(403)
        return False

    def do_POST(self):
        if not self.local():
            return
        if self.path == "/api/name" and self.headers.get("X-Office") == "1":
            return self.rename()
        if self.path == "/api/approve" and self.headers.get("X-Office") == "1":
            return self.send(json.dumps(approve(json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}"))), "application/json")
        if self.path == "/api/idea" and self.headers.get("X-Office") == "1":
            return self.send(json.dumps(decide(json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}"))), "application/json")
        if self.path == "/api/say" and self.headers.get("X-Office") == "1":
            sid = json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}").get("staff")
            try:
                mp3 = say(sid) if sid in [x["id"] for x in STAFF] else None
            except Exception as e:
                why = "setup" if isinstance(e, ImportError) else "net"
                return self.send(json.dumps({"error": why}), "application/json")
            return self.send(mp3, "audio/mpeg") if mp3 else self.send(b'{"error":"none"}', "application/json")
        # أوامر صوتية من المدير: النص المكتوب من الصوت + ملف الصوت نفسه
        if self.path != "/api/order" or self.headers.get("X-Office") != "1":
            self.close_connection = True
            return self.send(b"{}", "application/json")
        body = json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}")
        sid = body.get("staff")
        ids = [x["id"] for x in STAFF]
        to = [x for x in ids if x in (body.get("to") or [])] if sid == "manager" else []
        if sid not in ids and not to:
            return self.send(b"{}", "application/json")
        d = os.path.join(INBOX, sid)
        os.makedirs(d, exist_ok=True)
        stamp = time.strftime("%Y-%m-%d_%H-%M-%S")
        if body.get("audio"):
            with open(os.path.join(d, stamp + ".webm"), "wb") as f:
                f.write(base64.b64decode(body["audio"].split(",")[-1]))
        txt = (body.get("text") or "").strip() or f"(تسجيل صوتي من غير نص مكتوب: {stamp}.webm)"
        with open(os.path.join(d, stamp + ".md"), "w", encoding="utf-8") as f:
            f.write(f"# أمر من {boss_title()} - {stamp}\n\n{txt}\n" + (f"\nمدير الشركة وزّعه على: {', '.join(to)}\n" if to else ""))
        for x in to:  # كل موظف ياخد نسخة، ويعمل الجزء بتاعه بس
            order(x, f"{txt}\n\nمن مدير الشركة: اعمل الجزء بتاع تخصصك بس. معاك في الطلب: {', '.join(y for y in to if y != x) or 'لوحدك'}. الأصل: inbox/manager/{stamp}.md")
        self.send(json.dumps({"ok": True}), "application/json")

    def do_GET(self):
        if not self.local():
            return
        if self.path.split("?")[0] == "/logo" and logo_file():
            with open(logo_file(), "rb") as f:
                return self.send(f.read(), mimetypes.guess_type(logo_file())[0] or "image/png")
        if self.path == "/icon":
            if logo_file():
                with open(logo_file(), "rb") as f:
                    return self.send(f.read(), mimetypes.guess_type(logo_file())[0] or "image/png")
            return self.send(paint(ICON.encode()), "image/svg+xml")
        if self.path.startswith("/api/state"):
            return self.send(json.dumps(state(), ensure_ascii=False), "application/json; charset=utf-8")
        if self.path == "/api/approvals":
            return self.send(json.dumps({"items": approvals()}, ensure_ascii=False), "application/json; charset=utf-8")
        if self.path == "/api/companies":
            return self.send(json.dumps({"companies": companies()}, ensure_ascii=False), "application/json; charset=utf-8")
        m = re.fullmatch(r"/ready/([\w-]+)/([\w-]+)/([\w-]+\.(?:png|jpg|mp4))", self.path.split("?")[0], re.A)
        if m:
            f = os.path.join(BASE, "clients", m[1], "ready", m[2], m[3])
            if os.path.isfile(f):
                rng = re.fullmatch(r"bytes=(\d+)-(\d*)", self.headers.get("Range") or "")
                if rng:  # التقديم والتأخير في الفيديو
                    size = os.path.getsize(f)
                    lo, hi = int(rng[1]), min(int(rng[2] or size - 1), size - 1)
                    if lo > hi:
                        self.send_response(416)
                        self.send_header("Content-Range", f"bytes */{size}")
                        self.end_headers()
                        return
                    with open(f, "rb") as fh:
                        fh.seek(lo)
                        part = fh.read(hi - lo + 1)
                    self.send_response(206)
                    self.send_header("Content-Type", mimetypes.guess_type(f)[0])
                    self.send_header("Content-Range", f"bytes {lo}-{hi}/{size}")
                    self.send_header("Content-Length", str(len(part)))
                    self.end_headers()
                    self.wfile.write(part)
                    return
                with open(f, "rb") as fh:
                    return self.send(fh.read(), mimetypes.guess_type(f)[0])
        if self.path.startswith("/lib/"):
            f = os.path.normpath(os.path.join(BASE, unquote(self.path.split("?")[0]).lstrip("/")))
            if f.startswith(os.path.join(BASE, "lib") + os.sep) and os.path.isfile(f):
                # المتصفح بيسأل بس لو الملف اتغيّر، فالفتح التاني سريع
                js = os.path.dirname(f) == os.path.join(BASE, "lib") and f.endswith(("hq.js", "campus.js", "company.js"))
                tag = '"%x-%x%s"' % (os.stat(f).st_mtime_ns, os.path.getsize(f), "-" + str(config().get("color") or "").lstrip("#") if js else "")
                if self.headers.get("If-None-Match") == tag:
                    self.send_response(304)
                    self.send_header("ETag", tag)
                    self.end_headers()
                    return
                self.tag = tag
                with open(f, "rb") as fh:
                    ext = os.path.splitext(f)[1]
                    b = fh.read()
                    return self.send(paint(b) if js else b, "text/javascript; charset=utf-8" if ext == ".js" else mimetypes.guess_type(f)[0] or "application/octet-stream")
        self.send(page(), "text/html; charset=utf-8")


if __name__ == "__main__":
    try:
        if b'"staff"' not in urlopen(f"http://127.0.0.1:{PORT}/api/state", timeout=1).read():
            sys.exit(f"port {PORT} is used by another program: change it in office.json")
        if "--no-browser" not in sys.argv:  # المكتب شغال أصلًا: افتحه بس
            webbrowser.open(f"http://localhost:{PORT}/")
        sys.exit()
    except OSError:
        pass
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), H)
    if "--no-browser" not in sys.argv:
        webbrowser.open(f"http://localhost:{PORT}/")
    srv.serve_forever()
