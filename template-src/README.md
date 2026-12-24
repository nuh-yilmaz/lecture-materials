# Simulator template: build sources

Builds `simulator_template.html` (the file saved in Drive: common/).
The built file is not stored here. Guide: project doc `claude/simulator_template.md`.

## Build
    cd template-src
    python3 build.py        # writes simulator_template.html in this folder

The page head and CSS come from `base/Sindirim_v2_base.html`. The parts are joined in this order:
`cfg.js`, `mods.js`, `quiz.js`, `engine2.js`, `frame.js` (script) and `body.html` (page body).
Build of 2026-12-24 (engine 2026-12b, sendResult fix: a reply that comes after the student has left the result does not touch the screen, no script error; texts, values, keys and VERSION unchanged): 217,625 bytes, sha256 e2298d6d5da9175a068ebc617781303c0c20444bb812b04aa01a68eb7af83449.
Previous build of 2026-12-24 (engine 2026-12b, texts only: the mini-quiz is «Kısa sınav» in the Turkish texts; includes the long-option CSS rule of 2026-12-19): 217,395 bytes, sha256 e04903ee62be484ad684505a0b7752f782b1bd98cb4b1234d6e706b39a222300.
Previous build of 2026-12-14 (engine 2026-12b, chapter decks, rule 2.2 of 2026-12-13: delayed test with k = LATE_CAP ÷ decks items per deck, new switch `LATE_CAP` 12, items from the deck's `late:[…]` list, a shortened part scaled to 100; mission author check 1–3 per deck, N–3·N for N decks; mini-quiz limit 1–60 rounds over all decks; Apps Script 2026-12a unchanged): 217,137 bytes, sha256 bc865e0374b97a6a63334688455ffe4a892ff1f89e03603440d9645f40da107a.
Previous build of 2026-12-09 (engine 2026-12a: the mission author check expects 2–3 missions per deck, 2·N–3·N for N decks, was 2–3 per file; how-to steps 1 and 6 updated; Apps Script 2026-11o unchanged): 214,313 bytes, sha256 73ae50cae8052c0ac515c0f3e9a1e6a3933bca06a550638c67c6a6cd15783c99.
Previous build of 2026-11-23 (engine 2026-11r: mini-quiz round limit 1–30 rounds over all decks, was 1–10; Apps Script 2026-11o unchanged): 213,866 bytes, sha256 337e250c5fd2637a2b06d930f051f519580a7bed78241a99bfdb52a98be7f2e6.
Previous build of 2026-11-21 (engine 2026-11q: decks, rule 2.2: optional `DECKS` list, set at the end of the quiz part; one pre-test and post-test per deck, links `#pre1`, `#post1` …, class summary `#summary1` …, Sheet tabs `<COURSE>-d1` …; one mini-quiz numbering; delayed test over all decks, total = mean of the deck parts, tab `<COURSE>-late`; without `DECKS` the engine works as 2026-11p; Apps Script 2026-11o unchanged): 213,695 bytes, sha256 2b8821160e9b79cbaec38ff8883a434fb4ac1441b05de51623e37470cdb6ea99.
Previous build of 2026-11-17 (engine 2026-11p: author check, a console warning when a step of an order item repeats the question; there is no engine 2026-11o, that letter is the Apps Script fix of 2026-11-16): 205,147 bytes, sha256 01eb5bb37ad7109dc06b18f24b2348b9be273345a84669b2d7725c2fcfc69720.
Previous build of 2026-11-16 (engine 2026-11n: an open box redrawn by TR | EN shows its last reply at once; engine 2026-11m: TR | EN buttons inside the leaderboard and class summary box, which redraws at once; engine 2026-11l: config name SURUM renamed VERSION, same values; before it, engine 2026-11k: "Şimdi / Now" page `#now`, one QR per lecture; delayed-test reminder by calendar or e-mail; Ganong author order Barrett, Brooks, Barman, Yuan; needs Apps Script 2026-11k): 203,657 bytes, sha256 76e59981fb2d41d46e26b6992085a07e4a67a6a0fda0e9aaf166b9cc49c5b52c.
Previous build (engine 2026-11j: pre-test class summary for the projector, `#summary`; needs Apps Script 2026-11j): 190,670 bytes, sha256 f67c64d561621045297c9843ed23b941362495e387c2d3dc712cbef98ac66de9.
Previous build (engine 2026-11i: F1 remediation plan on the post-test key screen; CSS rule `.ctl{min-width:0} .ctl.wide .seg{width:auto}`): 184,244 bytes, sha256 3a2634e1ce59c049920f134cbd9d5dce0ca18b116a52789553ca133c14edaaed.
Older build (engine 2026-11h: M7 missions, story rounds, streak bonus): 182,347 bytes, sha256 0a33ac72c144c4f85394697357f9bfe4a8c6aa0f2147ff8cd254fcf7660f3dee.

## Tests (Node + Playwright; usage is in the first lines of each file)
Run everything: `bash tests/run_all.sh [out dir]`. It builds the template, makes the test copies (`tests/copies.py`: plain, midoff, midon, open, edit, whyedit, nopredict, one, mid4, flat, nomission, tries1, lateoff, ordrep, decks, decksbad, rounds26, rounds60, rounds61, rounds60_10decks, late3, late3nolist, late3bad, late10), starts a local server on port 8799 and prints one line per test (29 tests, 644 checks; ordrep added 2026-11-17, decks added 2026-11-21, rounds added 2026-11-23, mcount added 2026-12-09, latecap added 2026-12-14, longopt added 2026-12-19, sendleave added 2026-12-24).
- `tests/tsmoke.js` (16): modules and layout, plain template.
- `tests/flow2.js` (57): test engine (mid-off and mid-on, scoring, Sheet columns); writes `posts.json` and `posts_open.json`.
- `tests/kflow.js` (36): mini-quiz rounds (#mid = round 1, #mid2, list of rounds, one round, 2026-11f data, story line); `tests/bflow.js` (26): one leaderboard per round (`#board1`, `#board2`, previous/next, reset per round, story and streak lines).
- `tests/tap.js` (20): tap ordering. `tests/conf.js` (18): confidence points, gift, scoring box.
- `tests/rem.js` (16): F1 remediation plan (engine 2026-11i): post-test only, ✗ and ~ topics only, TR/EN text, step 4 only with the delayed test.
- `tests/csum.js` (23): pre-test class summary `#summary` (engine 2026-11j): request, at least 5 students, topic % by item points and module, marks and order, items of another version left out, reset, "open module" at the prediction task, TR/EN, 390 px, no SHEET_URL.
- `tests/langsw.js` (25): TR | EN buttons inside the `#summary` and `#board` box (engines 2026-11m and -11n): the last reply is shown at once with a slow script, also in the default window, not after "Reset"; the box covers the page switch, a switch redraws title, buttons and rows at once, one request, window start kept, one timer, Close, 390 px.
- `tests/now.js` (28): "Şimdi / Now" page (engine 2026-11k): next step order, round chips, started round first, delayed test, EN, 390 px, lecturer link, old links.
- `tests/laterem.js` (22): delayed-test reminder: calendar file and Google link (no code), e-mail checks and consent, message without code or scores, browser keeps only the date, test mode, late:false.
- `tests/gas_rem.js` (32): Apps Script 2026-11k reminders tab: storage without code, sorting, refused addresses, daily sending, quota, deletion, trigger, menu.
- `tests/cols.js` (8): item codes and part marks. `tests/m2.js` (24): M2 "predict first" box.
- `tests/m7.js` (42): M7 missions (engine 2026-11h): fix and organ kinds, locks, moves, stars, 3 tries, #mission- links, Sheet columns, switches, 390 px.
- `tests/gas_test.js` (33) with `posts.json`: runs `../apps-script/Code.gs` against a simulated Sheet (`tests/gasmock.js`).
- `tests/gas_items.js` (25): item analysis (500 students, 10, pooling, ties).
- `tests/gas_rounds.js` (26): Apps Script 2026-11g/h: one row per student and round, board `&test=midN`, streak bonus `&streak=1` (2026-11h), item analysis of a `-quiz` tab.
- `tests/gas_sum.js` (16): Apps Script 2026-11j: `?summary=<course>&test=pre&since=&ver=`; pre-test rows of this Version only, mean share per item, nothing below 5 students, no codes in the reply, other tabs refused.
- `tests/decks.js` (49): decks (engine 2026-11q): mode buttons and Now page per deck, `#pre1`/`#post2` links (`#pre` = deck 1), one round numbering, a deck's rounds close after its post-test, gates, reminder box only after the last deck, tabs `-d1`/`-d2`/`-late`, M2 and M7 only with the last deck's post-test, delayed test of 12 items (total = mean of the parts; also when the last deck was missed), `#summary2`, `#board3`, EN, 390 px, reset, author check (`decksbad.html`).
- `tests/rounds.js` (22): mini-quiz round limit (engine 2026-12b; 2026-11r: 30): 26 rounds in 2 decks (12 + 14) and 60 rounds pass the author check, 61 are reported; `#mid60` at 390 px; 10 decks × 6 rounds on the Now page at 390 px; Now page chips per deck, list of rounds, `#mid13`, `#mid26`, `#mid27`, round 26 sent as `mid26`, `#board26` and `#board13`, previous round, deck 1 rounds close after post-test 1; 390 px without sideways scroll.
- `tests/mcount.js` (12): mission count author check (engine 2026-12b; 2026-12a: 2–3): 1–3 missions per deck; 1 deck with 1, 2, 3, 4 missions, 2 decks with 1, 2, 4, 6, 7 missions and 10 decks with 2 missions (copies served with `?nm=N`, which repeat the 2 example missions N times); no warning without missions.
- `tests/latecap.js` (20): delayed test with chapter decks (engine 2026-12b): 3 decks give 4 items each from their `late` lists (deck order, item order), parts scaled to 100 and their mean, Sheet columns and item codes; no lists: first 4 items and one warning per deck; wrong lists: author-check errors; 10 decks: 1 item each; 2 decks: all 12 items as before; 390 px.
- `tests/ordrep.js` (7): author check of engine 2026-11p: no warning for the template; a question that names a step gives one warning (item, language, step, how to fix); English unchanged; the page still runs.
- `tests/nosheet.js` (4), `tests/mob.js` (2), `tests/midcheck.js` (6): no-Sheet mode, 390 px width, mini-quiz author check (3 items per round, old flat list).
- `tests/longopt.js` (5): long match and fill options at 390 px (pre-test and post-test) do not widen the page (CSS rule in `build.py`, 2026-12-19).
- `tests/sendleave.js` (24: 12 per page): the student leaves the result while it is being sent (Now page, post-test screen, TR | EN switch, mini-quiz round; reply and failed sending): no script error, the right result is marked as sent, the other screen does not change. It takes any page addresses, so it also checks the simulator pages; requests to the Sheet are caught, no row is sent.
Serve the copies over local http, because localStorage is lost on reload for file://. Needs Python 3, Node and Playwright (Chromium).
