"""Make the test copies of the built template. Usage: python3 copies.py "<simulator_template.html>" <out dir>
plain.html   the template as built (SHEET_URL "")
midon.html   SHEET_URL=https://example.invalid/exec, mini-quiz on (default switches)
midoff.html  as midon, mini-quiz off (TESTS.mid=false)
open.html    as midoff, item 6 replaced by an open item (26 points, scored by the lecturer)
confoff.html as midoff, CONFIDENCE=false
nopredict.html as midoff, PREDICT=false
edit.html    as midoff, typo fix in item 2 (item code test)
whyedit.html as midoff, item 1 explanation changed (item code test)
one.html     as midon, one mini-quiz round only (no list of rounds, no board buttons)
mid4.html    as midon, round 2 has 4 items (the author check must report it)
flat.html    as midon, QUIZ_MID as the old 2026-11f flat list (3 items; read as one round, reported)
nomission.html as midoff, MISSIONS=false
tries1.html  as midoff, MISSION_TRIES=1
lateoff.html as midoff, TESTS.late=false (F1 plan without step 4)
decks.html   as midon, 2 decks (engine 2026-11q): deck 1 = QUIZ with rounds 1-2, deck 2 = QUIZ with " (2)" after each question (new item codes) with round 3 (= round 1)
decksbad.html as decks, deck 2 with the key of deck 1 and no English title (the author check must report it)
ordrep.html  as plain, the 16-point order item asks about "Damar 1'in yarıçapı azalınca", so its step "Damar 1'in yarıçapı azalır" repeats the question (author check, engine 2026-11p)
rounds26.html as midon, 2 decks with 26 mini-quiz rounds: deck 1 = rounds 1-12, deck 2 = rounds 13-26 (engine 2026-11r, Unit II plan)
rounds60.html as rounds26, deck 2 with 48 rounds: 60 rounds (the limit since engine 2026-12b; no author-check error)
rounds61.html as rounds26, deck 2 with 49 rounds: 61 rounds (the author check must report it)
rounds60_10decks.html as midon, 10 decks with 6 rounds each: 60 rounds (Now page chips of a long chapter-deck lecture)
late3.html   as midon, 3 decks (engine 2026-12b): LATE_CAP 12 gives 4 delayed-test items per deck; late lists d1 [2,4,5,6],
             d2 [1,2,3,4], d3 [6,3,4,5] (given out of order); one round per deck
late3nolist.html as late3 without the late lists (the author check warns 3 times; the first 4 items are used)
late3bad.html as late3, d2 late:[1,1,2,3] (an item twice) and d3 late:[2,4] (2 instead of 4) (the author check must report both)
late10.html  as midon, 10 decks, LATE_CAP 12 gives 1 item per deck, late:[1] (the mcq) in every deck; one round per deck
"""
import os, sys
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
s = open(src, encoding="utf8").read()

def sub(t, a, b):
    assert t.count(a) == 1, "not found once: " + a
    return t.replace(a, b)

def save(name, t):
    open(os.path.join(out, name), "w", encoding="utf8").write(t)

save("plain.html", s)
on = sub(s, 'const SHEET_URL="";', 'const SHEET_URL="https://example.invalid/exec";')
save("midon.html", on)
off = sub(on, "mid:true", "mid:false")
save("midoff.html", off)
# open item: replaces the 24-point order item (4+10+16+15+15+26 = 86; + 2 x 5 automatic items + 4 = 100)
i = off.index('  {type:"order",pts:24,')
j = off.index("\n];", i)
OPEN = ('  {type:"open",pts:26,mod:"ornek1",\n'
        '   q:{tr:"Bir negatif geri bildirim döngüsünü bir örnekle adım adım açıklayın.",en:"Explain a negative feedback loop step by step, using an example."},\n'
        '   ph:{tr:"Örneğin: Bozucu etki → … → …",en:"For example: disturbance → … → …"},\n'
        '   rubric:{tr:["Bir bozucu etki değişkeni ayar noktasından uzaklaştırır","Algılayıcı değişikliği ölçer","Kontrol merkezi değeri ayar noktasıyla karşılaştırır ve etkileyiciyi yönetir","Etkileyicinin yanıtı değişkeni ayar noktasına geri getirir"],\n'
        '           en:["A disturbance moves the variable away from its set point","The sensor measures the change","The control center compares the value with the set point and directs the effector","The effector\'s response brings the variable back toward the set point"]},\n'
        '   why:{tr:"Cevabınızı ölçütle karşılaştırın. Bu soruyu eğitimci, her basamak için tam / kısmen / yok olarak puanlar.",en:"Compare your answer with the guide. The lecturer scores this question as full / partial / none for each step."}}')
save("open.html", off[:i] + OPEN + off[j:])
save("confoff.html", sub(off, "const CONFIDENCE=true;", "const CONFIDENCE=false;"))
save("nopredict.html", sub(off, "const PREDICT=true;", "const PREDICT=false;"))
# item codes: a typo fix in item 2 (comma removed) must change only that code; an explanation edit in item 1 must change none
save("edit.html", sub(off, "Negatif geri bildirim, değişkendeki değişikliği büyütür.", "Negatif geri bildirim değişkendeki değişikliği büyütür."))
save("whyedit.html", sub(off, "Negatif geri bildirimde etkileyici, sapmanın tersi yönde çalışır ve değişkeni ayar noktasına doğru geri çeker.", "Negatif geri bildirimde etkileyici sapmanın tersi yönde çalışır; değişkeni ayar noktasına doğru geri çeker."))
# mini-quiz rounds (engine 2026-11g)
r2s = on.index(" ]},\n {items:[   // round 2")
r2e = on.index("\n ]}\n];", r2s) + len("\n ]}\n];")
save("one.html", on[:r2s] + " ]}\n];" + on[r2e:])
TF = ('  {type:"tf",mod:"ornek2",\n'
      '   q:{tr:"Doğru mu, yanlış mı?",en:"True or false?"},\n'
      '   o:{tr:["Akım basınç farkıyla doğru orantılıdır."],en:["Flow is directly proportional to the pressure difference."]},a:[true],\n'
      '   why:{tr:"Doğru.",en:"True."}}')
END = 'en:"True: flow = pressure difference / resistance."}}\n ]}'
save("mid4.html", sub(on, END, END[:-4] + ",\n" + TF + "\n ]}"))
flat = on[:r2s] + "\n];" + on[r2e:]
fi = flat.index("const QUIZ_MID=[\n"); fj = flat.index("items:[   // round 1\n", fi) + len("items:[   // round 1\n")
save("flat.html", flat[:fi] + "const QUIZ_MID=[\n" + flat[fj:])
# missions (engine 2026-11h)
save("nomission.html", sub(off, "const MISSIONS=true;", "const MISSIONS=false;"))
save("tries1.html", sub(off, "const MISSION_TRIES=3;", "const MISSION_TRIES=1;"))
print("copies in", out)
save("lateoff.html", sub(off, "late:true", "late:false"))
# author check (engine 2026-11p): an order step that repeats the question
save("ordrep.html", sub(s, "Damar 1 daralınca olanları doğru sıraya koyun.", "Damar 1'in yarıçapı azalınca olanları doğru sıraya koyun."))
# decks (engine 2026-11q): DECKS is set at the end of the quiz part
DK = ('\nDECKS=[{key:"d1",title:{tr:"Bölüm 1: Geri bildirim",en:"Part 1: Feedback"},QUIZ,QUIZ_MID:[QUIZ_MID[0],QUIZ_MID[1]]},\n'
      ' {key:"d2",title:{tr:"Bölüm 2: Akım",en:"Part 2: Flow"},QUIZ:QUIZ.map(q=>Object.assign({},q,{q:{tr:q.q.tr+" (2)",en:q.q.en+" (2)"}})),QUIZ_MID:[QUIZ_MID[0]]}];')
k = on.index("const QUIZ_MID=[")
e = on.index("\n];", k) + 3
decks = on[:e] + DK + on[e:]
save("decks.html", decks)
save("decksbad.html", sub(decks, '{key:"d2",title:{tr:"Bölüm 2: Akım",en:"Part 2: Flow"}', '{key:"d1",title:{tr:"Bölüm 2: Akım"}'))
# round limit (engine 2026-11r: 1-30; engine 2026-12b: 1-60 rounds over all decks); the rounds repeat the 2 template rounds
def rounds(n1, n2):
    R = lambda n: "[" + ",".join("QUIZ_MID[%d]" % (i % 2) for i in range(n)) + "]"
    return ('\nDECKS=[{key:"d1",title:{tr:"Bölüm 1: Geri bildirim",en:"Part 1: Feedback"},QUIZ,QUIZ_MID:' + R(n1) + '},\n'
            ' {key:"d2",title:{tr:"Bölüm 2: Akım",en:"Part 2: Flow"},QUIZ:QUIZ.map(q=>Object.assign({},q,{q:{tr:q.q.tr+" (2)",en:q.q.en+" (2)"}})),QUIZ_MID:' + R(n2) + '}];')
for name, n2 in (("rounds26.html", 14), ("rounds60.html", 48), ("rounds61.html", 49)):
    save(name, on[:e] + rounds(12, n2) + on[e:])
# chapter decks (engine 2026-12b): n decks; deck i asks the template items with " (i)" after each question (new item codes)
def chdecks(n, lates=None, rmid=1):
    mids = lambda: "[" + ",".join("QUIZ_MID[%d]" % (j % 2) for j in range(rmid)) + "]"
    parts = []
    for i in range(1, n + 1):
        qz = "QUIZ" if i == 1 else 'QUIZ.map(q=>Object.assign({},q,{q:{tr:q.q.tr+" (%d)",en:q.q.en+" (%d)"}}))' % (i, i)
        lt = (",late:" + lates[i - 1]) if lates and lates[i - 1] is not None else ""
        parts.append('{key:"d%d",title:{tr:"Bölüm %d",en:"Part %d"},QUIZ:%s,QUIZ_MID:%s%s}' % (i, i, i, qz, mids(), lt))
    return "\nDECKS=[" + ",\n ".join(parts) + "];"
save("rounds60_10decks.html", on[:e] + chdecks(10, rmid=6) + on[e:])
save("late3.html", on[:e] + chdecks(3, ["[2,4,5,6]", "[1,2,3,4]", "[6,3,4,5]"]) + on[e:])
save("late3nolist.html", on[:e] + chdecks(3) + on[e:])
save("late3bad.html", on[:e] + chdecks(3, ["[2,4,5,6]", "[1,1,2,3]", "[2,4]"]) + on[e:])
save("late10.html", on[:e] + chdecks(10, ["[1]"] * 10) + on[e:])
