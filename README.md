<div dir="rtl">

# المكتب الافتراضي · Virtual Office

شركة كاملة على جهازك، وكل موظفينها ذكاء اصطناعي. مكتب 3D بيفتح في المتصفح وفيه 12 موظف: مونتير ومصمم وكاتب محتوى ومبرمج وغيرهم. تكلّم المدير بصوتك أو كتابة، وهو يوزّع الشغل، وClaude ينفّذ.

![لقطات من المكتب](preview.jpg)

## حمّله

**[تحميل virtual-office.skill](../../releases/latest/download/virtual-office.skill)** (حوالي 29 ميجا)

## محتاج إيه

- برنامج Claude على الكمبيوتر (الـSkill بيشتغل على جهازك، مش على الموبايل ولا على موقع claude.ai لوحده)
- Python 3.8 أو أحدث
- متصفح Chrome أو Edge وكارت شاشة عادي

اتجرّب على ويندوز. لسه ماتجرّبش على ماك.

## التركيب

1. حمّل الملف من اللينك اللي فوق.
2. ارفعه من صفحة الـSkills في إعدادات Claude. لو بتستخدم Claude Code، حط فولدر `virtual-office` جوه `~/.claude/skills/`.
3. افتح محادثة جديدة واكتب: **اعملي مكتب افتراضي**.
4. هيسألك عن اسم الشركة والمدير والموظفين واللون واللوجو. تقدر تتخطى أي سؤال.

### تركيب بيتحدّث لوحده (Claude Code)

اكتب السطرين دول في محادثة Claude Code:

```
/plugin marketplace add ashmano19/virtual-office
/plugin install virtual-office@virtual-office
```

بعدها افتح `/plugin`، ومن **Marketplaces** اختار `virtual-office` وشغّل التحديث التلقائي.

## التحديثات

المكتب بيتحدّث لوحده: لما Claude يشتغل فيه بيسأل GitHub مرة في اليوم بالكتير، ولو فيه إصدار جديد بينزّله ويركّبه. شركاتك وموظفينك وتقاريرك بتفضل زي ما هي. لو مش عايز كده، اكتب `"auto_update": false` في `office.json`.

لو عندك إصدار 1.0: حمّل الملف الجديد مرة واحدة، وقول لـClaude **حدّث المكتب** على نفس الفولدر.

## الفتح

بتفتح المكتب من ملف `Open Office` في فولدر المكتب، وتقول لـClaude **نفّذ أوامر المكتب** لما تبعت طلبات من جوّاه.

## اعرف قبل ما تبدأ

- الموظفين مابيشتغلوش لوحدهم. الشغل بيتنفّذ لما Claude ينفّذ الأوامر، وده بيتحسب من اشتراكك في Claude.
- المكتب بيفتح على جهازك بس. ماتفتحوش على الإنترنت، لأنه من غير كلمة سر.
- الموافقات بتاعتك إنت: الـSkill متعلّم مايكتبهاش بدالك، ومايِنشرش من غير ما يسألك.
- واجهة المكتب بالمصري.

## الرخصة

الكود برخصة [MIT](LICENSE). المجسمات والخطوط ليها رخصها، والأسماء في [CREDITS.md](virtual-office/assets/app/CREDITS.md). لو نشرت صورة أو فيديو للمكتب، اكتب أسماء صنّاع العربيات والسمك والقطة.

مشروع مستقل، مش تابع لـAnthropic.

</div>

---

**English:** a local 3D office with 12 AI employees, run by Claude. Give orders by text or voice, approve work, see who is busy. Needs Claude on your computer, Python 3.8+ and Chrome or Edge. Tested on Windows only; the interface is in Egyptian Arabic. [Download the skill](../../releases/latest/download/virtual-office.skill), add it in Claude's Skills settings, then say "set up a virtual office". In Claude Code: `/plugin marketplace add ashmano19/virtual-office`, then `/plugin install virtual-office@virtual-office`. Offices check GitHub for a new release at most once a day while Claude works in them; set `"auto_update": false` in `office.json` to turn that off.
