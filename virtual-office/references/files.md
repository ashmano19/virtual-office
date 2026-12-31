# Office files

All JSON is UTF-8. `<client>` and `<key>` use only English letters, digits, `-` and `_`.

## Employees (ids)

| id | Job | id | Job |
|---|---|---|---|
| editor | Video editing | dev | Programming, tools |
| designer | Posts, identity | qa | Checks work before delivery |
| voice | Voice-over, music | daily | Numbers, reports |
| writer | Scripts, captions | ads | Ad campaigns |
| social | Content plan, accounts | research | Market, competitors, ideas |
| sites | Website monitoring | publisher | Prepares publishing |

`manager` is not a figure: it is the company manager who receives «كلّم المدير» orders and splits them.

## office.json (settings; setup.py writes it)

`company`, `boss`, `boss_woman`, `color`, `logo` (file inside `brand/`), `port`, `staff` {id: name}, `women` [ids], `auto_update` (`false` turns off updates from GitHub).

## clients/<client>/company.json

```json
{
 "name": "محمصة الركن",
 "what": "بن محمّص طازة وتوصيل للبيت",
 "color": "#5b3a24", "ink": "#ffffff", "mark": "ر",
 "links": [["إنستجرام @example", "https://www.instagram.com/example"]],
 "team": ["social", "writer", "designer"],
 "pace": "3 بوستات في الأسبوع",
 "items": [
  {"t": "ريل: التحميص", "where": "إنستجرام", "s": "scheduled", "at": "2027-01-03T20:00+02:00", "kind": "reel", "key": "roast", "url": "https://..."},
  {"t": "صور المنتجات", "s": "needs", "note": "3 صور للعبوات"}
 ]
}
```

- Every field above the items is required; `links` and `items` may be `[]`. `mark` is one or two letters, `ink` is its colour on `color`. Optional `logo`: a path the page can load.
- `s`: `scheduled` (needs `at` with a time zone), `published`, `needs` (needs `note`), `skipped`. Mark `scheduled` or `published` only after checking on the platform itself.
- `where`: any of إنستجرام، تيك توك، يوتيوب، تليجرام، الموقع. `kind`: `reel` or `post`. `key` links to a ready piece so its picture appears.

## clients/<client>/ideas.json

```json
[{"id": "first-cup", "title": "أول فنجان الصبح", "kind": "ريل", "why": "ليه الفكرة دي", "views": 120000, "src": "channel name", "by": "research", "s": "open"}]
```

`views` and `src` are the real views of a real similar video. If you did not check a number, use `"views": 0` and leave `src` empty. When the piece is made, set `"s": "done"`. Decisions are in `ideas-decisions.json` (read only).

## Work waiting for approval

- Files: `clients/<client>/ready/<key>-ig/`, `<key>-tt/`, `<key>-yt/` with `.png`, `.jpg` or `.mp4`, named so they sort in order (`1.png`, `2.png`).
- Text: `clients/<client>/ready/items.json`

```json
{"roast": {"title": "ريل التحميص", "by": "editor", "caption": {"ig": "...", "tt": "..."}}}
```

- Answer: `GET /api/approvals` gives `state` (`pending`, `approved`, `changes`) and `note`. Always read `note`, also when approved. If a file or caption changes, the approval cancels itself.
- Direct link to one piece: `http://localhost:<port>/#approve=<client>/<key>`

## Orders, reports, status

- `inbox/<id>/<date>.md`: an order, sometimes with a `.webm` recording. `inbox/manager/`: the original of an order the manager split; copies go to the employees.
- `reports/<id>-<YYYY-MM-DD>.md`: the newest file for each id shows on the employee's card.
- `now/<id>`: an empty file = working now. Ignored after 2 hours.
