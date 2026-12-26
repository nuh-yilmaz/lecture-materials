/* ---------------- TEST ENGINE 2026-12c ----------------
   2026-12c: a full hall sends together: the page reads the reply of the script; "Sent" only after {ok:true}. Otherwise it sends
             again by itself after a random, growing wait, for 10 minutes; then the send button opens. A result that waits stays in
             the browser and is sent after a reload, or when the connection or the student is back. Several tabs share the results. Mini-quiz rounds start with a short random wait. Best with Apps Script
             2026-12c (one write for all waiting results); works with 2026-12a. (There is no Apps Script 2026-12b.)
   2026-12b: chapter decks (rule 2.2 of 2026-12-13): delayed test (M1) with k items per deck, k = LATE_CAP ÷ decks
             (at least 1; 2 decks: all items, as before), items chosen by the deck's late:[…] list, each part scaled to
             100 when shortened; mission author check 1–3 per deck (N–3·N for N decks); mini-quiz limit 1–60 rounds.
   2026-12a: mission author check counts 2–3 missions per deck: 2·N–3·N missions for N decks (was 2–3 per file).
   2026-11r: mini-quiz round limit 1–30 rounds over all decks (was 1–10; Unit II needs about 26 rounds).
   2026-11q: decks (rule 2.2): optional DECKS list; one pre-test and post-test per deck (#pre1, #post1 …, tabs <COURSE>-d1 …),
             one mini-quiz numbering, delayed test over all decks (total = mean of the deck parts, tab <COURSE>-late).
             Without DECKS the engine works as 2026-11p.
   2026-11p: author check: a warning when a step of an order item repeats the question (the question gives that step away).
             (2026-11o is the Apps Script fix of 2026-11-16; there is no engine 2026-11o.)
   2026-11n: an open box redrawn by the TR | EN buttons shows its last reply at once (no blank list while it asks again).
   2026-11m: TR | EN buttons inside the leaderboard (#board) and class summary (#summary) box (the box covers the page switch);
             a switch redraws the open box at once (title, buttons, rows).
   2026-11l: config name SURUM renamed VERSION (same values; Sheet column "Version" and ?ver= unchanged).
   2026-11k: "Şimdi / Now" page (#now): one QR per lecture; the phone shows the next step (pre-test, mini-quiz round, post-test).
             Delayed-test reminder (optional): calendar file / Google Calendar link (no data sent), or e-mail kept apart
             from the results (Apps Script 2026-11k, tab "reminders": no code, no scores; deleted after sending).
   2026-11j: pre-test class summary for the projector (#summary; Apps Script 2026-11j; no new Sheet column).
   2026-11i: F1 remediation plan on the post-test key screen (no Sheet or Apps Script change; Apps Script 2026-11h).
   2026-11h: M7 missions (fix the body, you are the organ); mini-quiz story rounds; streak bonus on the board.
   2026-11g: mini-quiz rounds (QUIZ_MID = list of rounds of 3 items; links #mid1… and #board1…; Q126–Q143).
   Any number of items, any order. Item types: mcq, tf, order, match, fill, open.
   Default test: 6 automatic items, 84 points (see QUIZ). Points rule: all item points + 2 per automatic item + 4 = 100.
   Automatic items are scored here; open items (special cases) are scored by the lecturer (Sheet columns).
   Pre-test: total + topic feedback only. Mid, post, delayed: key, item scores, topics.
   One row per test is sent to the Sheet (schema 2: values go under their column names). */
const tx=v=>(v&&typeof v==="object"&&!Array.isArray(v)&&("tr" in v))?v[LANG]:v;
const QT={
  choose:{tr:"Seçin…",en:"Choose…"},
  T:{tr:"D",en:"T"}, F:{tr:"Y",en:"F"}, pts:{tr:"puan",en:"points"},
  type_mcq:{tr:"Çoktan seçmeli",en:"Multiple choice"}, type_tf:{tr:"Doğru / yanlış",en:"True / false"}, type_order:{tr:"Sıralama",en:"Ordering"},
  type_match:{tr:"Eşleştirme",en:"Matching"}, type_fill:{tr:"Boşluk doldurma",en:"Fill in the blanks"}, type_open:{tr:"Açık uçlu",en:"Open-ended"},
  lecturerTag:{tr:"eğitimci puanlar",en:"scored by the lecturer"},
  check:{tr:"Cevapları kontrol et",en:"Check answers"}, clear:{tr:"Temizle",en:"Clear"},
  right:{tr:"Doğru.",en:"Correct."}, rightAns:{tr:"Doğru cevap:",en:"Correct answer:"}, rightOrder:{tr:"Doğru sıra:",en:"Correct order:"}, rightMatch:{tr:"Doğru eşleşme:",en:"Correct matches:"}, rightFill:{tr:"Doğru cevaplar:",en:"Correct answers:"},
  pairNote:{tr:"Doğru sıradaki her ardışık çift puan alır.",en:"Each consecutive pair in the correct order earns points."},
  tryIt:{tr:"Simülasyonda deneyin →",en:"Try it in the simulation →"},
  rubricT:{tr:"Kendi kontrolünüz: yazdığınız basamakları işaretleyin (puana eklenmez; bu soruyu eğitimci puanlar)",en:"Self-check: tick the steps you wrote (not added to your score; the lecturer scores this question)"},
  selfPts:{tr:"Kendi değerlendirmeniz: {x}/{m} (puana eklenmez)",en:"Your self-check: {x}/{m} (not added to your score)"},
  openSaved:{tr:"Cevabınız kaydedildi. Bu soruyu eğitimci puanlayacak.",en:"Your answer has been saved. The lecturer will score this question."},
  answer:{tr:"Cevabınız",en:"Your answer"},
  autoNote:{tr:"otomatik puan; açık uçlu soruyu eğitimci puanlar",en:"automatic score; the lecturer scores the open-ended question"},
  sure:{tr:"Bu cevaptan emin misiniz?",en:"Are you sure of this answer?"}, sureY:{tr:"Eminim",en:"Sure"}, sureN:{tr:"Emin değilim",en:"Not sure"},
  scoreBox:{tr:"Puanlama: «Eminim» işaretli soru doğruysa +2, yanlışsa −4 puan; «Emin değilim» 0 puan. Kısmen doğru sorularda puan orantılıdır. 4 puan bizden hediye.",en:"Scoring: a 'sure' item earns +2 if right and costs 4 if wrong; 'not sure' gives 0. Partly right items count in proportion. 4 points are a gift from us."},
  scoreBoxGift:{tr:"Puanlama: 4 puan bizden hediye.",en:"Scoring: 4 points are a gift from us."},
  totT:{tr:"Toplam",en:"Total"}, totItems:{tr:"sorular",en:"items"}, totConf:{tr:"güven",en:"confidence"}, totGift:{tr:"hediye",en:"gift"},
  sureWrong:{tr:"Emin olduğunuz hâlde yanlış: {list}. Bu soruların konularını tekrar edin.",en:"Sure but wrong: {list}. Review the topics of these questions."},
  topicsT:{tr:"Konulara göre sonucunuz",en:"Your result by topic"}, topicHint:{tr:"✓ iyi (en az %75) · ~ kısmen (%50–74) · ✗ tekrar edin (%50'nin altında)",en:"✓ good (75% or more) · ~ partly (50–74%) · ✗ review (below 50%)"},
  // F1 remediation plan (post-test only; Adaptive guide p. 8 without the video step). Step 4 only when the delayed test is on.
  remT:{tr:"Gözden Geçirme Planı",en:"Review plan"}, remFor:{tr:"Gözden Geçirilecek Konular:",en:"Topics to review:"},
  remSteps:{tr:["Simülatörde konunun modülünü aç; tahmin ve görevi yeniden dene.","Modül notundaki kitap sayfalarından 1–2 temel cümleyi işaretle.","Kendi sözcüklerinle 3 kısa not kartı yaz (önde soru, arkada yanıt)."],
            en:["Open the topic's module in the simulator; try the prediction and mission again.","Mark 1–2 key sentences in the book pages listed in the module note.","Write 3 short note cards in your own words (question on front, answer on back)."]},
  remLate:{tr:"{n} gün sonra açılan gecikmeli testte kendini yokla.",en:"Test yourself in the delayed test, which opens after {n} days."},
  send:{tr:"Sonucumu eğitimciye gönder",en:"Send my result to the lecturer"},
  sent:{tr:"Gönderildi. Teşekkürler! Kodunuz: {a}",en:"Sent. Thank you! Your code: {a}"}, sending:{tr:"Gönderiliyor…",en:"Sending…"},
  sentBefore:{tr:"Bu test için sonucunuz gönderildi.",en:"Your result for this test has been sent."},
  sendWait:{tr:"Sonucunuz sırada bekliyor ve kendiliğinden gönderilecek. Lütfen bu sayfayı kapatmayın.",en:"Your result is waiting in line and will be sent automatically. Please keep this page open."},
  sendOff:{tr:"İnternet bağlantısı yok. Bağlantı gelince sonucunuz kendiliğinden gönderilecek. Lütfen bu sayfayı kapatmayın.",en:"No internet connection. Your result will be sent automatically when the connection is back. Please keep this page open."},
  sendFail:{tr:"Gönderilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.",en:"Could not send. Check your internet connection and try again."},
  sendHint:{tr:"Gönderdikten sonra değiştirilemez.",en:"You cannot change it after sending."},
  sendHintOpen:{tr:"Önce açık uçlu sorudaki kendi kontrolünüzü yapın.",en:"First complete the self-check of the open-ended question."},
  sendHintForm:{tr:"Önce yukarıdaki kısa formu doldurun, sonra gönderin.",en:"First complete the short form above, then send."},
  myCode:{tr:"Kodunuz",en:"Your code"},
  testMode:{tr:"Test modu: SHEET_URL boş, sonuçlar gönderilmez.",en:"Test mode: SHEET_URL is empty, so results are not sent."},
  codeHelp:{tr:"Bu kod size rastgele verildi; adınız kaydedilmez. Kodunuzu not edin. Testlerin hepsini aynı cihazda çözün; böylece sonuçlarınız eşleşir.",en:"This code was given to you at random; your name is not stored. Write your code down. Take all the tests on the same device so that your results match."},
  otherDev:{tr:"İlk testi başka bir cihazda mı çözdünüz?",en:"Did you take the first test on another device?"},
  enterCode:{tr:"O cihazdaki kodunuzu yazın",en:"Type the code from that device"},
  codeSet:{tr:"Kod değiştirildi.",en:"Code changed."},
  codeBad:{tr:"Kod PHY- ile başlar ve 4 karakter içerir (ör. PHY-7KQ2).",en:"The code starts with PHY- and has 4 characters (e.g., PHY-7KQ2)."},
  prog:{tr:"Programınız",en:"Your program"}, progNeed:{tr:"Önce yukarıdan programınızı seçin.",en:"First choose your program above."},
  oneTry:{tr:"Her test bir kez çözülür. Kontrolden sonra cevaplar değiştirilemez.",en:"Each test can be taken once. Answers cannot be changed after checking."},
  lockPre:{tr:"Doğru cevaplar son testten sonra açılacak.",en:"The correct answers will open after the post-test."},
  preClosed:{tr:"Son testi çözdüğünüz için ön test kapandı.",en:"The pre-test is closed because you have already taken the post-test."},
  midClosed:{tr:"Son testi çözdüğünüz için kısa sınav turları kapandı.",en:"The mini-quiz rounds are closed because you have already taken the post-test."},
  nowT:{tr:"Şimdi ne yapacağım?",en:"What do I do now?"},
  nowHint:{tr:"Eğitimcinin söylediği adımı açın. Önerilen adım en üstte.",en:"Open the step the lecturer names. The suggested step is at the top."},
  nowNext:{tr:"▶ Sıradaki: {s}",en:"▶ Next: {s}"}, nowDone:{tr:"yapıldı",en:"done"}, nowLate:{tr:"{d} tarihinde açılır",en:"opens on {d}"}, nowLateN:{tr:"son testten {n} gün sonra açılır",en:"opens {n} days after the post-test"}, nowOpen:{tr:"açık",en:"open"},
  nowAll:{tr:"Bu dersin bütün adımları tamamlandı. Teşekkürler!",en:"All steps of this lecture are done. Thank you!"},
  nowWait:{tr:"Şimdilik yapılacak adım yok. Gecikmeli test {d} tarihinde açılır.",en:"Nothing to do for now. The delayed test opens on {d}."},
  nowBoard:{tr:"Eğitimci: sıralama tablosu",en:"Lecturer: leaderboard"},
  lrT:{tr:"Gecikmeli test hatırlatıcısı (isteğe bağlı)",en:"Delayed-test reminder (optional)"},
  lrP:{tr:"Gecikmeli test {d} tarihinde açılır. Unutmamak için bir hatırlatıcı ekleyin.",en:"The delayed test opens on {d}. Add a reminder so you do not forget it."},
  calIcs:{tr:"Takvime ekle",en:"Add to calendar"}, calG:{tr:"Google Takvim",en:"Google Calendar"},
  calTitle:{tr:"Gecikmeli test: {t}",en:"Delayed test: {t}"},
  calDesc:{tr:"Gecikmeli testi son testi çözdüğünüz cihaz ve tarayıcıda açın: {u}",en:"Open the delayed test on the same device and browser as your post-test: {u}"},
  mailL:{tr:"Ya da e-posta ile hatırlatılsın:",en:"Or get an e-mail reminder:"},
  mailConsent:{tr:"E-posta adresimin yalnızca bu hatırlatma için kullanılmasına, test sonuçlarımdan ayrı (kodum ve puanlarım olmadan) saklanmasına ve e-posta gönderildikten sonra silinmesine onay veriyorum.",en:"I agree that my e-mail address is used only for this reminder, is stored apart from my test results (without my code and scores) and is deleted after the e-mail is sent."},
  mailBtn:{tr:"E-posta hatırlatması iste",en:"Request an e-mail reminder"},
  mailBad:{tr:"Geçerli bir e-posta adresi yazın.",en:"Enter a valid e-mail address."},
  mailNeed:{tr:"Önce onay kutusunu işaretleyin.",en:"Tick the consent box first."},
  mailOK:{tr:"Kaydedildi. {d} tarihinde bir e-posta alacaksınız; adresiniz sonra silinir.",en:"Saved. You will get an e-mail on {d}; your address is deleted afterwards."},
  mailDone:{tr:"E-posta hatırlatması istendi ({d}).",en:"E-mail reminder requested ({d})."},
  kT:{tr:"Kısa sınav",en:"Mini-quiz"}, kRound:{tr:"Tur {r}/{n}",en:"Round {r}/{n}"}, kList:{tr:"Kısa sınav turları",en:"Mini-quiz rounds"},
  kListHint:{tr:"Eğitimcinin gösterdiği turu açın (QR kod ya da aşağıdaki liste). Her tur 3 kısa sorudur.",en:"Open the round the lecturer shows (QR code or the list below). Each round has 3 short questions."},
  kAll:{tr:"‹ Tüm turlar",en:"‹ All rounds"}, kClosed:{tr:"kapalı",en:"closed"}, kPill:{tr:"{r}/{n} doğru ({k} tur)",en:"{r}/{n} right ({k} rounds)"},
  kIntro:{tr:"{n} kısa soru. Her sorunun süresi var (10–30 saniye). Doğru ve hızlı cevap daha çok puan alır; grubun zorlandığı sorular daha çok puan verir. Art arda doğru cevaplar seri bonusu kazandırır. Süre telefonunuzda ölçülür; internet hızı puanınızı etkilemez. Puanlar herkes bitirince tahtada hesaplanır. Her tur bir kez çözülür.",en:"{n} short questions. Each question has a time limit (10–30 seconds). Right and fast answers earn more points; questions the group finds hard give more points. Right answers in a row earn a streak bonus. Time is measured on your phone, so your internet speed does not change your score. Points are calculated on the board when everyone has finished. Each round can be taken once."},
  kStart:{tr:"Başla",en:"Start"}, kNext:{tr:"Sonraki soru",en:"Next question"}, kSee:{tr:"Sonucumu gör",en:"See my result"}, kSubmit:{tr:"Cevapla",en:"Answer"},
  kQ:{tr:"Soru {i}/{n}",en:"Question {i}/{n}"}, kSoFar:{tr:"{r}/{n} doğru",en:"{r}/{n} right"},
  kRight:{tr:"Doğru! ({s} sn)",en:"Correct! ({s} s)"}, kWrong:{tr:"Yanlış.",en:"Wrong."}, kTimeout:{tr:"Süre doldu.",en:"Time is up."},
  kSum:{tr:"{r}/{n} doğru",en:"{r}/{n} right"}, kPtsBoard:{tr:"Puanlar herkes bitirince tahtada hesaplanır: doğru ve hızlı cevaplar, grubun zorlandığı sorularda daha çok puan alır.",en:"Points are calculated on the board when everyone has finished: right and fast answers earn more on questions the group found hard."},
  kBoard:{tr:"Tahtaya bakın! Kodunuz:",en:"Look at the board! Your code:"},
  kResend:{tr:"Tekrar gönder",en:"Send again"}, kTrue:{tr:"Doğru",en:"True"}, kFalse:{tr:"Yanlış",en:"False"},
  noPre:{tr:"Ön testi çözmediniz. Son testi yine de çözebilirsiniz; karşılaştırma yapılamaz.",en:"You did not take the pre-test. You can still take the post-test, but no comparison is possible."},
  toPost:{tr:"Ön testi tamamladınız ({x}). Son testi dersin son 10 dakikasında çözün.",en:"You have completed the pre-test ({x}). Take the post-test in the last 10 minutes of the lecture."},
  goPost:{tr:"Son teste geç",en:"Go to the post-test"}, goLate:{tr:"Gecikmeli teste geç",en:"Go to the delayed test"},
  postDone:{tr:"Son test tamamlandı ({y}).",en:"Post-test completed ({y})."},
  lateWhen:{tr:"Gecikmeli test {d} tarihinde açılacak. Aynı sorular, ne kadarını hatırladığınızı gösterir.",en:"The delayed test will open on {d}. The same questions show how much you remember."},
  lateNoPost:{tr:"Gecikmeli test, son testten {n} gün sonra açılır.",en:"The delayed test opens {n} days after the post-test."},
  lateOpen:{tr:"Gecikmeli test açıldı.",en:"The delayed test is open."},
  lateDeck:{tr:"Gecikmeli test, «{t}» son testinden {n} gün sonra açılır. Ünitenin bütün kısımlarından sorular sorulur.",en:"The delayed test opens {n} days after the post-test of “{t}”. It has items from every part of the unit."},
  lateNoPostD:{tr:"Gecikmeli test, «{t}» son testinden {n} gün sonra açılır.",en:"The delayed test opens {n} days after the post-test of “{t}”."},
  nowLateD:{tr:"«{t}» son testinden sonra",en:"after the post-test of “{t}”"},
  nowWaitD:{tr:"Şimdilik yapılacak adım yok. Gecikmeli test, «{t}» son testinden sonra açılır.",en:"Nothing to do for now. The delayed test opens after the post-test of “{t}”."},
  latePartsT:{tr:"bölümler:",en:"parts:"},
  lateDone:{tr:"Gecikmeli test tamamlandı ({z}).",en:"Delayed test completed ({z})."},
  wcount:{tr:"Kelime sayısı: {n} (puanlama için en az 10)",en:"Word count: {n} (at least 10 for scoring)"},
  noneAns:{tr:"Hiç cevap yok. Önce soruları cevaplayın.",en:"No answers yet. Answer the questions first."},
  blankWarn:{tr:"Boş ya da eksik soru var: {list}. Yine de kontrol edilsin mi? Kontrolden sonra cevaplar değiştirilemez.",en:"Unanswered or incomplete: {list}. Check anyway? Answers cannot be changed after checking."},
  bOrder:{tr:"{n} (numarasız adım: {u})",en:"{n} (steps without a number: {u})"},
  ordHint:{tr:"Adımlara doğru sırayla dokunun. Numarayı silmek için numaralı adıma yeniden dokunun. Numarasız adımlar sona eklenir.",en:"Tap the steps in the correct order. To remove a number, tap the numbered step again. Steps without a number go to the end."},
  ordClear:{tr:"Sırayı temizle",en:"Clear order"}, ordNone:{tr:"numara yok",en:"no number"},
  bShort:{tr:"{n} (10 kelimeden kısa: eğitimci 0 puan verir)",en:"{n} (under 10 words: the lecturer gives 0 points)"},
  force:{tr:"Yine de kontrol et",en:"Check anyway"}, back:{tr:"Geri dön",en:"Go back"},
  fbT:{tr:"Kısa değerlendirme (isteğe bağlı)",en:"Short feedback (optional)"},
  fbScale:{tr:"1 = Kesinlikle katılmıyorum · 5 = Kesinlikle katılıyorum",en:"1 = Strongly disagree · 5 = Strongly agree"},
  resetQ:{tr:"Bu tarayıcıdaki test kayıtları silinsin mi? (Ortak bilgisayar için)",en:"Delete the test records in this browser? (For a shared computer)"},
  testP_base:{tr:"Ön testi dersten önce, son testi dersin son 10 dakikasında çözün. Her test bir kez çözülür. Ön testte toplam puanınızı ve konu başına sonucunuzu görürsünüz; doğru cevaplar son testten sonra açılır.",en:"Take the pre-test before the lecture and the post-test in the last 10 minutes of the lecture. Each test can be taken once. In the pre-test you see your total and your result by topic; the correct answers open after the post-test."},
  testP_open:{tr:" Açık uçlu soruyu eğitimci puanlar.",en:" The lecturer scores the open-ended question."},
  testP_mid:{tr:" Ders boyunca süreli kısa sınav turları vardır.",en:" There are timed mini-quiz rounds during the lecture."},
  testP_late:{tr:" Son testten {n} gün sonra aynı sorularla gecikmeli test açılır.",en:" A delayed test with the same questions opens {n} days after the post-test."}
};
const FB=[ // M4 feedback form (handbook p. 114 style); M5 one-minute paper
  {k:"helped",tr:"Simülasyon konuyu anlamama yardım etti.",en:"The simulation helped me understand the topic."},
  {k:"clear",tr:"Ekrandaki açıklamalar açık ve anlaşılırdı.",en:"The explanations on the screen were clear."},
  {k:"easy",tr:"Simülasyonu kullanmak kolaydı.",en:"The simulation was easy to use."},
  {k:"matched",tr:"Test soruları derste öğrendiklerimle uyumluydu.",en:"The test questions matched what I learned in the lecture."}];
const MP=[{k:"learned",tr:"Bugün öğrendiğim en önemli şey:",en:"The most important thing I learned today:"},
          {k:"unclear",tr:"Hâlâ tam anlamadığım şey:",en:"What is still unclear to me:"}];
const qt=(k,o)=>{let s=(QT[k][LANG]||QT[k].tr); if(o) for(const p in o) s=s.split("{"+p+"}").join(o[p]); return s;};
const LU="ABCDEFGH", ll="abcdefgh", r2=v=>Math.round(v*100)/100, nf=v=>dec(r2(v),Number.isInteger(r2(v))?0:(Number.isInteger(r2(v)*10)?1:2));
const MODES=["pre","mid","post","late"].filter(m=>TESTS[m]);
/* decks (2026-11q): DK = the decks; without DECKS one deck made from QUIZ and QUIZ_MID (MULTI false: keys, links and tabs as 2026-11p) */
const MULTI=Array.isArray(DECKS)&&DECKS.length>0;
const DK=MULTI?DECKS.map(D=>({key:(D&&D.key)||"",title:(D&&D.title)||null,QUIZ:(D&&D.QUIZ)||[],QUIZ_MID:(D&&D.QUIZ_MID)||[],late:D&&D.late})):[{key:"",title:null,QUIZ,QUIZ_MID}];
const ND=DK.length;
let kd=0;   // deck shown on the test tab (0 … ND−1)
const QZ=d=>DK[d].QUIZ;
const sk=(m,d)=>MULTI&&(m==="pre"||m==="post")?m+(d+1):m;   // storage key: pre / post (one deck) or pre1, post1 … (decks)
const deckName=d=>tx(DK[d].title)||String(d+1);
/* delayed test with decks (2026-12b): k items per deck (LATE_CAP ÷ decks, at least 1, at most all), chosen by the deck's
   late:[item numbers]; a missing or wrong list gives the first k items (checkLate names it in the console) */
const LATEK=DK.map(D=>MULTI?Math.min(D.QUIZ.length,Math.max(1,Math.floor((typeof LATE_CAP==="number"&&LATE_CAP>0?LATE_CAP:12)/DK.length))):D.QUIZ.length);
const lateOk=(D,k)=>Array.isArray(D.late)&&D.late.length===k&&new Set(D.late).size===k&&D.late.every(n=>Number.isInteger(n)&&n>=1&&n<=D.QUIZ.length);
const LATEIDX=DK.map((D,d)=>{ const k=LATEK[d]; return k===D.QUIZ.length?D.QUIZ.map((_,i)=>i):lateOk(D,k)?D.late.slice().sort((a,b)=>a-b).map(n=>n-1):D.QUIZ.slice(0,k).map((_,i)=>i); });
const LATESET=MULTI?DK.flatMap((D,d)=>LATEIDX[d].map(i=>D.QUIZ[i])):QUIZ;   // delayed test: k items of each deck, in deck order
const LOFF=LATEIDX.map((_,d)=>LATEIDX.slice(0,d).reduce((a,x)=>a+x.length,0));
const isLate=set=>MULTI&&set===LATESET;
/* mini-quiz rounds (2026-11g): a 2026-11f flat list of items is read as one round (checkMid reports it); one numbering over the decks (2026-11q) */
const isFlat=Q=>Array.isArray(Q)&&Q.length&&Q[0]&&Q[0].type;
const ROUNDS=DK.flatMap((D,d)=>(isFlat(D.QUIZ_MID)?[{items:D.QUIZ_MID}]:(D.QUIZ_MID||[]).map(r=>({items:(r&&r.items)||[],story:(r&&r.story)||null}))).map(R=>Object.assign(R,{d})));   // story (2026-11h, T1): one line that ties the 3 items to one person or situation; d = deck
const RS=()=>(ROUNDS[kr-1]||{}).story, rsHtml=()=>RS()?`<p class="kstory">${tx(RS())}</p>`:"";
const NR=ROUNDS.length, MIDS=ROUNDS.flatMap(r=>r.items);
let kr=1;   // round shown on the test tab (1…NR); 0 = list of rounds
const mk=r=>"mid"+r, RQ=()=>(ROUNDS[kr-1]||{items:[]}).items;
const setOf=m=>m==="mid"?RQ():m==="late"?LATESET:QZ(kd);
const setFor=(m,d)=>m==="late"?LATESET:QZ(d);
const isAuto=q=>q.type!=="open";
const HAS_OPEN=DK.some(D=>D.QUIZ.some(q=>!isAuto(q)));
const maxOf=set=>r2(set.filter(isAuto).reduce((a,q)=>a+q.pts,0));
const nOf=q=>q.type==="mcq"?1:q.type==="match"?tx(q.left).length:q.type==="fill"?q.blanks.length:tx(q.o).length;
let ST=store.get(KST); if(!ST||typeof ST!=="object") ST={};
if("mid" in ST){ if(ST.mid&&!ST.mid1) ST.mid1=ST.mid; delete ST.mid; store.set(KST,ST); }   // a 2026-11f mini-quiz result counts as round 1 (stored once)
const stKeys=()=>DK.flatMap((_,d)=>[sk("pre",d),sk("post",d)]).concat(["late"],ROUNDS.map((_,i)=>mk(i+1)));
stKeys().forEach(m=>{if(!(m in ST)) ST[m]=null;});
/* Each QR code opens a new tab, and every tab holds all results. Before it writes, a tab takes over what another tab has added,
   sent or left waiting, so an old tab never deletes a result (2026-12c). */
function saveST(){
  const old=store.get(KST)||{};
  stKeys().forEach(k=>{ const a=ST[k], b=old[k]; if(!b) return;
    if(!a) ST[k]=b; else if(a.t===b.t&&!a.sent&&(b.sent||(b.out&&!a.out))){ delete a.out; Object.assign(a,b); } });
  store.set(KST,ST);
}
const curKey=()=>qmode==="mid"?mk(kr):sk(qmode,kd);
const hashOf=()=>qmode==="now"?"now":qmode==="mid"?(kr?mk(kr):"mini"):sk(qmode,kd);   // #mid1… for a round, #mini for the list of rounds
const hashSync=()=>{ try{ if(location.hash.slice(1)!==hashOf()) history.replaceState(null,"","#"+hashOf()); }catch(e){} };
let qmode=MODES[0], seq={}, warned=false, devMem=null;   // seq[i] = rows of order item i in the order they were tapped
const ordAns=(q,i)=>{ const s=seq[i]||[]; return s.concat(tx(q.o).map((_,k)=>k).filter(k=>!s.includes(k))); };   // steps without a number go to the end
UI.testP={tr:QT.testP_base.tr+(HAS_OPEN?QT.testP_open.tr:"")+(TESTS.mid?QT.testP_mid.tr:"")+(TESTS.late?QT.testP_late.tr.replace("{n}",LATE_DAYS):""),en:QT.testP_base.en+(HAS_OPEN?QT.testP_open.en:"")+(TESTS.mid?QT.testP_mid.en:"")+(TESTS.late?QT.testP_late.en.replace("{n}",LATE_DAYS):"")};
UI.mode_now={tr:"Şimdi",en:"Now"}; UI.mode_pre=UI.pre; UI.mode_post=UI.post; UI.mode_mid={tr:"Kısa sınav",en:"Mini-quiz"}; UI.mode_late={tr:"Gecikmeli test",en:"Delayed test"};
function countWords(s){return (s||"").split(/[\s,;:.!?()\/\-–—>→←↑↓=+]+/).filter(w=>/\p{L}{2,}|\d/u.test(w)).length;}
const CODE_RE=/^PHY-[A-Z2-9]{4}$/;
function myCode(){ let c=store.get("sim-code")||devMem; const old=typeof c==="string"&&c.match(/^NF-([A-Z2-9]{4})$/); if(old){ c="PHY-"+old[1]; store.set("sim-code",c); }
  if(!c||!CODE_RE.test(c)){ const A="ABCDEFGHJKLMNPRSTUVYZ23456789"; c="PHY-"+Array.from({length:4},()=>A[Math.floor(Math.random()*A.length)]).join(""); store.set("sim-code",c); } devMem=c; return c; }
const anyDone=()=>Object.keys(ST).some(m=>ST[m]);
const prog=()=>{ const p=store.get("sim-program"); return PROGRAMS.some(x=>x.k===p)?p:""; };
const progOK=()=>PROGRAMS.length<2||!!prog();
function progHtml(){ if(PROGRAMS.length<2) return ""; const p=prog();
  return `<div class="progline${p?"":" need"}"><label for="prog">${qt("prog")}:</label> <select id="prog"><option value="">${qt("choose")}</option>${PROGRAMS.map(x=>`<option value="${x.k}" ${x.k===p?"selected":""}>${x[LANG]}</option>`).join("")}</select></div>`; }
function renderCodeBox(){
  const box=$("#rumuzbox"); if(!box) return; box.hidden=false;
  box.innerHTML=(SHEET_URL?"":`<p class="testmode" role="note">${qt("testMode")}</p>`)+`<div class="codeline">${qt("myCode")}: <span class="code" id="mycode">${myCode()}</span></div><small>${qt("codeHelp")}</small>`+progHtml()+
    (anyDone()?"":`<details class="othercode"><summary>${qt("otherDev")}</summary><label for="rumuz">${qt("enterCode")}</label> <input id="rumuz" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="PHY-7KQ2"> <button class="btn ghost" type="button" id="codeok">OK</button> <span id="codemsg" role="status"></span></details>`);
  const ok=$("#codeok"); if(ok) ok.onclick=()=>{ const v=($("#rumuz").value||"").trim().toLocaleUpperCase("tr-TR").replace(/^NF-?/,"PHY-").replace(/^PHY(?!-)/,"PHY-");
    if(!CODE_RE.test(v)){ $("#codemsg").textContent=qt("codeBad"); return; } store.set("sim-code",v); devMem=v; $("#mycode").textContent=v; $("#codemsg").textContent=qt("codeSet"); };
  const ps=$("#prog"); if(ps) ps.onchange=()=>{ store.set("sim-program",ps.value||null); if(qmode==="mid"&&kr&&!ST[mk(kr)]) renderQuiz(); else renderCodeBox(); };
}
/* ----- delayed test ----- */
const posts=()=>DK.map((_,d)=>ST[sk("post",d)]).filter(Boolean);
const lastPost=()=>ST[sk("post",ND-1)];   // the last deck's post-test (one deck: the post-test)
const rClosed=r=>!!ST[sk("post",(ROUNDS[r-1]||{d:0}).d)];   // a deck's rounds close after that deck's post-test
const lateAt=()=>{ const p=posts(); return p.length?Math.max(...p.map(x=>x.t))+LATE_DAYS*864e5:null; };   // 2026-11q: the latest post-test taken
const lateOpen=()=>posts().length>0&&Date.now()>=lateAt();
const fmtDate=ms=>new Date(ms).toLocaleDateString(LANG==="en"?"en-GB":"tr-TR",{day:"numeric",month:"long",year:"numeric"});
/* ----- scoring ----- */
function grade(set,raw){
  return set.map((q,i)=>{ const r=raw.ans[i];
    if(q.type==="open") return null;
    if(q.type==="mcq") return r===q.a?q.pts:0;
    if(q.type==="order"){ const n=q.a.length, pos=k=>q.a.indexOf(k); let p=0; for(let k=0;k<n-1;k++) if(pos(r[k+1])===pos(r[k])+1) p++; return r2(p*q.pts/(n-1)); }
    const key=q.type==="fill"?q.blanks.map(b=>b.a):q.a; let c=0; key.forEach((a,j)=>{ if(r[j]===a) c++; }); return r2(c*q.pts/key.length);
  });
}
function unitOK(q,r,j){ // is sub-unit j right? (tf statement, match row, fill blank)
  if(q.type==="tf"||q.type==="match") return r[j]===q.a[j];
  if(q.type==="fill") return r[j]===q.blanks[j].a; return false;
}
function topics(set,rec){
  const T={}; const add=(m,e,p)=>{ if(!T[m]) T[m]={e:0,p:0}; T[m].e+=e; T[m].p+=p; };
  set.forEach((q,i)=>{ if(!isAuto(q)) return; const r=rec.raw.ans[i];
    if(q.type==="mcq"||q.type==="order") add(q.mod,rec.qs[i],q.pts);
    else { const n=nOf(q); for(let j=0;j<n;j++) add((q.mods&&q.mods[j])||q.mod, unitOK(q,r,j)?q.pts/n:0, q.pts/n); } });
  return Object.keys(T).map(m=>{ const pc=T[m].p?T[m].e/T[m].p:0; return {m, label:M[m]?t(M[m].tab):m, pc, mark:pc>=.75?"✓":pc>=.5?"~":"✗"}; });
}
const topicStr=(set,rec)=>topics(set,rec).map(x=>`${x.label}: ${Math.round(x.pc*100)}%`).join(" · ");
const selfOf=(set,rec)=>set.map((q,i)=>q.type==="open"?r2((rec.self[i]||[]).filter(Boolean).length*q.pts/tx(q.rubric).length):null);
/* Confidence points and gift (Q107-B, Q108-A, Q109-A): per automatic item "sure" = +2·s − 4·(1 − s), s = item score share
   (fully right +2, fully wrong −4); "not sure" or no mark = 0. Gift: 4 points per test. Total = items + confidence + 4,
   never below 0, at most 100. Topic feedback and item analysis use the item points only. Not used in the mini-quiz. */
const GIFT=4;
const confOf=(q,s,c)=>CONFIDENCE&&isAuto(q)&&c===1?r2(2*s-4*(1-s)):0;
const confPts=(set,rec)=>r2(set.reduce((a,q,i)=>a+(isAuto(q)?confOf(q,(rec.qs[i]||0)/q.pts,rec.raw.conf[i]):0),0));
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const totMax=set=>isLate(set)?r2(mean(DK.map(D=>totMax(D.QUIZ)))):Math.min(100,r2(maxOf(set)+(CONFIDENCE?2*set.filter(isAuto).length:0)+GIFT));
const totalOf=(set,rec)=>isLate(set)?r2(mean(lateParts(rec).map(p=>p.tot))):cl(r2(rec.auto+confPts(set,rec)+GIFT),0,100);
/* delayed test with decks (2026-11q): each deck part is scored as its own test (items + confidence + 4); total = mean of the parts.
   2026-12b: a part with fewer items than its deck is scaled to 100 (share of its own maximum × 100); a full part is as before */
function lateParts(rec){ return DK.map((D,d)=>{ const o=LOFF[d], n=LATEIDX[d].length, set=LATEIDX[d].map(i=>D.QUIZ[i]), qs=rec.qs.slice(o,o+n);
  const r={qs, auto:r2(qs.reduce((a,b)=>a+(b||0),0)), raw:{ans:rec.raw.ans.slice(o,o+n), conf:rec.raw.conf.slice(o,o+n)}};
  if(n===D.QUIZ.length) return {d, set:D.QUIZ, rec:r, tot:totalOf(D.QUIZ,r), max:totMax(D.QUIZ)};
  const M=r2(maxOf(set)+(CONFIDENCE?2*set.filter(isAuto).length:0)+GIFT), raw=cl(r2(r.auto+confPts(set,r)+GIFT),0,M);
  return {d, set, rec:r, tot:M>0?r2(100*raw/M):0, max:100}; }); }
const sgn=v=>v>0?"+"+nf(v):v<0?"−"+nf(-v):"0";
const totalStr=(set,rec)=>`${nf(totalOf(set,rec))}/${nf(totMax(set))}`;
/* ----- rendering ----- */
function modeList(){   // test-tab buttons; with decks: Now · Pre 1 · Kısa sınav · Post 1 · Pre 2 · Post 2 … · Delayed (2026-11q)
  const L=MODES.length?[{m:"now"}]:[];
  if(!MULTI) MODES.forEach(m=>L.push({m}));
  else { DK.forEach((_,d)=>{ if(TESTS.pre) L.push({m:"pre",d}); if(d===0&&TESTS.mid) L.push({m:"mid"}); if(TESTS.post) L.push({m:"post",d}); }); if(TESTS.late) L.push({m:"late"}); }
  return L;
}
function renderModes(){
  const box=$("#qmode"); if(!box) return;
  box.innerHTML=modeList().map(x=>`<button type="button" data-m="${x.m}"${x.d!=null?` data-d="${x.d}"`:""} aria-pressed="${x.m===qmode&&(x.d==null||x.d===kd)}">${x.d!=null?stepName(x.m,0,x.d):t(UI["mode_"+x.m])}</button>`).join("");
  box.querySelectorAll("button").forEach(b=>b.onclick=()=>{qmode=b.dataset.m; if(b.dataset.d!=null) kd=+b.dataset.d; if(qmode==="mid") kr=NR===1?1:0; renderModes(); renderQuiz(); hashSync(); });
}
function itemHtml(q,i,done){
  const o=q.o?tx(q.o):[], id=`${qmode}-${i}`; let body="";
  if(q.type==="mcq") body=`<div class="opts">${o.map((x,j)=>`<label class="opt" id="o${i}_${j}"><input type="radio" name="q${i}" value="${j}" id="r-${id}-${j}"><span><b>${LU[j]})</b> ${x}</span></label>`).join("")}</div>`;
  if(q.type==="order") body=`<div class="ordbox" id="ord${i}"></div>`;
  if(q.type==="match") body=`<div class="match">${tx(q.left).map((h,j)=>`<div class="mrow" id="m${i}_${j}"><label for="sel-${id}-${j}"><b>${j+1}.</b> ${h}</label><select id="sel-${id}-${j}"><option value="">${qt("choose")}</option>${o.map((x,k)=>`<option value="${k}">${ll[k]}) ${x}</option>`).join("")}</select></div>`).join("")}</div>`;
  if(q.type==="tf") body=`<div class="tfl">${o.map((x,j)=>`<div class="tfrow" id="tf${i}_${j}"><span><b>${ll[j]})</b> ${x}</span><span class="tfbtns"><label><input type="radio" name="tf${i}_${j}" value="1" id="tf-${id}-${j}-d"> ${qt("T")}</label><label><input type="radio" name="tf${i}_${j}" value="0" id="tf-${id}-${j}-y"> ${qt("F")}</label></span><div class="fix" id="fix${i}_${j}" hidden></div></div>`).join("")}</div>`;
  if(q.type==="fill"){ const sg=tx(q.segs); body=`<p class="filltext">`+sg.map((s,j)=>s+(j<q.blanks.length?`<span class="fblank" id="f${i}_${j}"><label class="sr" for="fl-${id}-${j}">${j+1}</label><select id="fl-${id}-${j}"><option value="">${j+1} …</option>${tx(q.blanks[j].o).map((x,k)=>`<option value="${k}">${x}</option>`).join("")}</select></span>`:"")).join("")+`</p>`; }
  if(q.type==="open") body=`<label for="open-${id}" class="sr">${qt("answer")}</label><textarea id="open-${id}" data-q="${i}" rows="6" placeholder="${tx(q.ph)||t(UI.ph)}"></textarea><small class="wc" id="wc${i}">${qt("wcount",{n:0})}</small><div class="rubric" id="rubric${i}" hidden><b>${qt("rubricT")}</b>${tx(q.rubric).map((r,j)=>`<label class="rb"><input type="checkbox" id="rb-${id}-${j}" data-rb="${j}" data-q="${i}"> ${r}</label>`).join("")}<p class="selfpts" id="self${i}"></p></div>`;
  const conf=CONFIDENCE&&isAuto(q)?`<div class="conf"><span>${qt("sure")}</span><label><input type="radio" name="cf${i}" value="1" id="cf-${id}-1"> ${qt("sureY")}</label><label><input type="radio" name="cf${i}" value="0" id="cf-${id}-0"> ${qt("sureN")}</label></div>`:"";
  const tag=`${i+1} · ${tx(q.tag)||qt("type_"+q.type)} · ${nf(q.pts)} ${qt("pts")}${isAuto(q)?"":" · "+qt("lecturerTag")}`;
  return `<div class="q" id="q${i}"><fieldset><legend><span class="qtag">${tag}</span>${tx(q.q)}</legend>${body}${conf}<div class="why" id="w${i}" hidden></div></fieldset></div>`;
}
/* Tap ordering (Q105-A): tap the steps in order; each tap shows the next number; tapping a numbered step removes its
   number and the later numbers move down (Q115-A); "Clear order" starts again; steps without a number go to the end.
   After checking, the steps are shown in the student's order (right / wrong marks per row). */
function renderOrder(i,locked){
  const q=setOf(qmode)[i], o=tx(q.o), box=document.getElementById("ord"+i); if(!box) return;
  if(locked){ const r=ST[curKey()].raw.ans[i];
    box.innerHTML=`<ol class="ord">${r.map((idx,pos)=>`<li class="ordrow" id="ordrow${i}_${pos}"><span class="tnum on">${pos+1}</span><span class="otext"><b>${LU[idx]})</b> ${o[idx]}</span></li>`).join("")}</ol>`; return; }
  const s=seq[i]||(seq[i]=[]);
  box.innerHTML=`<p class="ordhint">${qt("ordHint")}</p><div class="tapord" role="group" aria-label="${qt("type_order")}">`+
    o.map((x,k)=>{ const at=s.indexOf(k); return `<button type="button" class="tstep" data-q="${i}" data-tap="${k}" aria-pressed="${at>=0}"><span class="tnum">${at>=0?at+1:`<span class="sr">${qt("ordNone")}</span>`}</span><span class="otext"><b>${LU[k]})</b> ${x}</span></button>`; }).join("")+
    `</div><div class="ordbar"><button type="button" class="btn ghost" data-oclear="${i}" ${s.length?"":"disabled"}>${qt("ordClear")}</button></div>`;
}
function gateHtml(){
  if(qmode==="pre"&&!ST[sk("pre",kd)]&&ST[sk("post",kd)]) return qt("preClosed");
  if(qmode==="mid"&&kr&&!ST[mk(kr)]&&rClosed(kr)) return qt("midClosed");
  if(qmode==="late"&&!ST.late&&!lateOpen()) return lateAt()?lateWhenStr():qt(MULTI?"lateNoPostD":"lateNoPost",{n:LATE_DAYS,t:deckName(ND-1)});
  return "";
}
const deckBtn=d=>MULTI?` data-deck="${d}"`:"";
/* with decks, before the last deck's post-test: "the delayed test opens after the last deck" (Q2-A of 2026-11-20) */
const lateWhenStr=()=>MULTI&&!lastPost()?qt("lateDeck",{n:LATE_DAYS,t:deckName(ND-1)}):qt("lateWhen",{d:fmtDate(lateAt())});
function noteHtml(){
  const rec=ST[curKey()], pre=ST[sk("pre",kd)], post=ST[sk("post",kd)];
  if(qmode==="pre"&&rec&&!post) return `${qt("toPost",{x:totalStr(QZ(kd),rec)})} ${qt("lockPre")} <button class="btn ghost" type="button" data-go="test" data-mode="post"${deckBtn(kd)}>${qt("goPost")}</button>`;
  if(qmode==="post"&&!rec) return (pre?"":qt("noPre")+" ")+qt("oneTry");
  if(qmode==="post"&&rec&&TESTS.late) return qt("postDone",{y:totalStr(QZ(kd),rec)})+" "+(lateOpen()?qt("lateOpen"):lateWhenStr());
  return rec?"":qt("oneTry");
}
function renderQuiz(){
  clearInterval(kTick); if(qmode==="now") return renderNow(); if(qmode==="mid") return renderKahoot();
  const set=setOf(qmode), rec=ST[curKey()], done=!!rec, f=$("#quiz"); warned=false;
  const g=gateHtml(); if(g&&!done){ f.innerHTML=`<div class="q qnote">${g}</div>`; testNote(); renderCodeBox(); return; }
  set.forEach((q,i)=>{ if(q.type==="order") seq[i]=[]; });
  const note=noteHtml();
  const dh=MULTI&&qmode!=="late"?`<div class="q qnote deckhead"><b>${esc(deckName(kd))}</b></div>`:"";   // 2026-11q: deck title above the test
  f.innerHTML=dh+(note?`<div class="q qnote" id="qnote">${note}</div>`:"")+`<div class="q scorebox" id="qscorebox" role="note">${qt(CONFIDENCE?"scoreBox":"scoreBoxGift")}</div>`+set.map((q,i)=>itemHtml(q,i,done)).join("")+
    `<div class="q"><div class="blankwarn" id="qwarn" role="alert" hidden></div><div class="score">${done?"":`<button class="btn" type="submit" id="qsubmit">${qt("check")}</button><button class="btn ghost" type="button" id="qclear">${qt("clear")}</button>`}<span id="qres"></span></div>`+
    `<div class="topics" id="qtopics" hidden></div><div class="remplan" id="qrem" hidden></div><div class="latebox" id="qlate" hidden></div><div class="surewrong" id="qsure" hidden></div><div class="compare" id="qcmp" style="margin-top:12px"></div>`+
    `<div class="fbform" id="fbform" hidden></div><div class="sendbox" id="sendbox" hidden><button class="btn" type="button" id="qsend">${qt("send")}</button><span id="sendmsg" role="status"></span></div></div>`;
  set.forEach((q,i)=>{ if(q.type==="order") renderOrder(i,done); });
  if(done) showResult(set,rec); else $("#qclear").onclick=()=>renderQuiz();
  $("#qsend").onclick=sendResult;
  showCompare(); testNote(); renderCodeBox();
}
function fillAnswers(set,rec){
  const A=rec.raw.ans, id=i=>`${qmode}-${i}`;
  set.forEach((q,i)=>{ const r=A[i];
    if(q.type==="mcq"&&r>=0){const el=document.getElementById(`r-${id(i)}-${r}`); if(el) el.checked=true;}
    if(q.type==="match") r.forEach((v,j)=>{const s=document.getElementById(`sel-${id(i)}-${j}`); if(s) s.value=v===null?"":String(v);});
    if(q.type==="fill") r.forEach((v,j)=>{const s=document.getElementById(`fl-${id(i)}-${j}`); if(s) s.value=v===null?"":String(v);});
    if(q.type==="tf") r.forEach((v,j)=>{ if(v!==null){const el=document.getElementById(`tf-${id(i)}-${j}-${v?"d":"y"}`); if(el) el.checked=true;}});
    if(q.type==="open"){ const ta=document.getElementById("open-"+id(i)); if(ta){ ta.value=r; ta.readOnly=true; } const w=document.getElementById("wc"+i); if(w) w.textContent=qt("wcount",{n:countWords(r)}); }
    const c=rec.raw.conf[i]; if(c!==null&&c!==undefined){ const el=document.getElementById(`cf-${id(i)}-${c}`); if(el) el.checked=true; }
  });
  $("#quiz").querySelectorAll("input:not([data-rb]):not([data-fb]),select").forEach(x=>x.disabled=true);
}
function wh(i,p,q,txt,link,cp){const w=document.getElementById("w"+i); w.hidden=false; w.innerHTML=(p==null?"":`<b>${nf(p)}/${nf(q.pts)} ${qt("pts")}${cp==null?"":" · "+qt("totConf")+" "+sgn(cp)}.</b> `)+txt+(link&&q.mod&&M[q.mod]?` <a href="#${q.mod}" data-go="${q.mod}">${qt("tryIt")}</a>`:"");}
function markKey(set,rec){
  set.forEach((q,i)=>{ const r=rec.raw.ans[i], o=q.o?tx(q.o):[], s=rec.qs[i], cp=CONFIDENCE&&isAuto(q)&&rec.raw.conf[i]===1?confOf(q,s/q.pts,1):null;
    const W=(i,p,q,txt,link)=>wh(i,p,q,txt,link,cp);   // item line with the confidence points of this item
    if(q.type==="mcq"){ o.forEach((_,j)=>{const el=document.getElementById(`o${i}_${j}`); el.classList.toggle("right",j===q.a); el.classList.toggle("wrong",j===r&&j!==q.a);});
      W(i,s,q,(r===q.a?qt("right")+" ":qt("rightAns")+" "+LU[q.a]+") "+o[q.a]+". ")+tx(q.why),true); }
    if(q.type==="order"){ const pos=k=>q.a.indexOf(k); r.forEach((idx,p)=>{ const okNext=p<r.length-1&&pos(r[p+1])===pos(idx)+1, okPrev=p>0&&pos(r[p-1])===pos(idx)-1; document.getElementById(`ordrow${i}_${p}`).classList.add(okNext||okPrev?"right":"wrong"); });
      W(i,s,q,qt("rightOrder")+" "+q.a.map(k=>LU[k]).join(" → ")+". "+qt("pairNote")+" "+tx(q.why),true); }
    if(q.type==="match"){ q.a.forEach((k,j)=>document.getElementById(`m${i}_${j}`).classList.add(r[j]===k?"right":"wrong"));
      W(i,s,q,qt("rightMatch")+" "+q.a.map((k,j)=>(j+1)+"-"+ll[k]).join(", ")+". "+tx(q.why),true); }
    if(q.type==="fill"){ q.blanks.forEach((b,j)=>document.getElementById(`f${i}_${j}`).classList.add(r[j]===b.a?"right":"wrong"));
      W(i,s,q,qt("rightFill")+" "+q.blanks.map((b,j)=>(j+1)+") "+tx(b.o)[b.a]).join(", ")+". "+tx(q.why),true); }
    if(q.type==="tf"){ const fx=tx(q.fix); q.a.forEach((a,j)=>{document.getElementById(`tf${i}_${j}`).classList.add(r[j]===a?"right":"wrong"); const el=document.getElementById(`fix${i}_${j}`); el.hidden=false; el.textContent=fx[j];});
      W(i,s,q,tx(q.why),true); }
    if(q.type==="open") W(i,null,q,tx(q.why),true);
  });
}
function showResult(set,rec){
  fillAnswers(set,rec);
  const keyed=qmode!=="pre";
  if(keyed){ markKey(set,rec);
    set.forEach((q,i)=>{ if(q.type!=="open") return; const rb=document.getElementById("rubric"+i); rb.hidden=false;
      rb.querySelectorAll("[data-rb]").forEach((x,j)=>{x.checked=!!(rec.self[i]&&rec.self[i][j]); x.disabled=rec.sent;}); }); }
  else set.forEach((q,i)=>{ if(q.type==="open") wh(i,null,q,qt("openSaved"),false); });
  // topic feedback (all modes)
  const tp=topics(set,rec), tb=$("#qtopics");
  if(tp.length){ tb.hidden=false; tb.innerHTML=`<b>${qt("topicsT")}</b><ul>${tp.map(x=>`<li><span class="tm ${x.mark==="✓"?"ok":x.mark==="~"?"mid":"bad"}">${x.mark}</span> ${x.label}</li>`).join("")}</ul><small>${qt("topicHint")}</small>`; }
  // F1 remediation plan: post-test key screen, only topics marked ✗ or ~ (none → no block)
  const weak=tp.filter(x=>x.mark!=="✓"), rb=$("#qrem");
  if(qmode==="post"&&weak.length){ const steps=QT.remSteps[LANG].concat(TESTS.late?[qt("remLate",{n:LATE_DAYS})]:[]);
    rb.hidden=false; rb.innerHTML=`<b>${qt("remT")}</b><p>${qt("remFor")} ${weak.map(x=>`<a href="#${x.m}" data-go="${x.m}"><span class="tm ${x.mark==="~"?"mid":"bad"}">${x.mark}</span>${x.label}</a>`).join(" · ")}</p><ol>${steps.map(x=>`<li>${x}</li>`).join("")}</ol>`; }
  // confidence: sure but wrong (keyed modes only; in the pre-test it would hint at the key)
  if(CONFIDENCE&&keyed){ const sw=set.map((q,i)=>isAuto(q)&&rec.raw.conf[i]===1&&rec.qs[i]<q.pts?i+1:null).filter(Boolean);
    if(sw.length){ const el=$("#qsure"); el.hidden=false; el.textContent=qt("sureWrong",{list:sw.join(", ")}); } }
  if(qmode==="post") renderLateBox($("#qlate"));
  if(qmode==="post"&&(FEEDBACK||MINUTE)) renderFb(rec);
  updateTotal();
  $("#sendbox").hidden=false;
  if(!SHEET_URL){ $("#qsend").disabled=true; $("#sendmsg").innerHTML=`<span class="testmode">${qt("testMode")}</span>`; }
  else { if(rec.sent){ $("#qsend").disabled=true; $("#sendmsg").textContent=qt("sentBefore")+(rec.alias?" ("+rec.alias+")":""); }
    else if(SENDING.has(rec)){ sendLock(true); sendNote(rec); }
    else if(rec.out) $("#sendmsg").textContent=qt("sendFail");   // 10 minutes without success
    else if(keyed) $("#sendmsg").textContent=[HAS_OPEN?qt("sendHintOpen"):"",qmode==="post"&&(FEEDBACK||MINUTE)?qt("sendHintForm"):"",qt("sendHint")].filter(Boolean).join(" "); }
}
function renderFb(rec){
  const box=$("#fbform"); box.hidden=false; rec.fb=rec.fb||{}; rec.mp=rec.mp||{};
  box.innerHTML=`<b>${qt("fbT")}</b>`+(FEEDBACK?`<small>${qt("fbScale")}</small>`+FB.map(x=>`<div class="likert" role="radiogroup" aria-label="${x[LANG]}"><span>${x[LANG]}</span><span class="lk">${[1,2,3,4,5].map(v=>`<label><input type="radio" name="fb-${x.k}" value="${v}" data-fb="${x.k}" ${rec.fb[x.k]===v?"checked":""} ${rec.sent?"disabled":""}> ${v}</label>`).join("")}</span></div>`).join(""):"")+
    (MINUTE?MP.map(x=>`<label class="mp" for="mp-${x.k}">${x[LANG]}</label><textarea id="mp-${x.k}" data-mp="${x.k}" rows="2" ${rec.sent?"readonly":""}>${(rec.mp[x.k]||"").replace(/</g,"&lt;")}</textarea>`).join(""):"");
}
function updateTotal(){
  const rec=ST[curKey()], el=$("#qres"); if(!rec||!el) return; const set=setOf(qmode);
  const parts=[`${qt("totItems")} ${nf(rec.auto)}/${nf(maxOf(set))}`].concat(CONFIDENCE?[`${qt("totConf")} ${sgn(confPts(set,rec))}`]:[],[`${qt("totGift")} ${GIFT}`],
    isLate(set)?[qt("latePartsT")+" "+lateParts(rec).map(p=>`${esc(deckName(p.d))}: ${nf(p.tot)}/${nf(p.max)}`).join(" · ")]:[]);   // 2026-11q: total = mean of the deck parts
  el.innerHTML=`<span class="big">${qt("totT")} ${totalStr(set,rec)}</span> <span class="tparts">${parts.join(" · ")}</span>`+(HAS_OPEN?` <span class="tnote">(${qt("autoNote")})</span>`:"");
  set.forEach((q,i)=>{ if(q.type!=="open"||qmode==="pre") return; const s=document.getElementById("self"+i); if(s) s.textContent=qt("selfPts",{x:nf(selfOf(set,rec)[i]),m:nf(q.pts)}); });
  const n=$("#qnote"); if(n) n.innerHTML=noteHtml();
  showCompare(); testNote();
}
/* ----- "Şimdi / Now" page (2026-11j): one QR per lecture opens #now; the next step is suggested, every step can be opened ----- */
const stepName=(m,r,d)=>m==="mid"?(NR>1?`${t(UI.mode_mid)} ${r}`:t(UI.mode_mid)):t(UI["mode_"+m])+(MULTI&&(m==="pre"||m==="post")?" "+((d||0)+1):"");
function nextStep(){   // with decks (2026-11q): deck 1 pre → its rounds → deck 1 post → deck 2 pre … → delayed
  const run=store.get(KRUN); if(run&&MODES.includes("mid")) return {m:"mid",r:run.r||1};   // a started round first
  for(let d=0;d<ND;d++){ const post=ST[sk("post",d)];
    if(MODES.includes("pre")&&!ST[sk("pre",d)]&&!post) return {m:"pre",d};
    if(MODES.includes("mid")&&!post) for(let r=1;r<=NR;r++) if(ROUNDS[r-1].d===d&&!ST[mk(r)]) return {m:"mid",r};
    if(MODES.includes("post")&&!post) return {m:"post",d}; }
  if(MODES.includes("late")&&!ST.late&&lateOpen()) return {m:"late"};
  return null;
}
function nowStatus(m,d){
  const rec=ST[sk(m,d)];
  if(rec) return `<span class="tm ok">✓</span> ${qt("nowDone")} · ${totalStr(setFor(m,d),rec)}`;
  if(m==="pre"&&ST[sk("post",d)]) return `<small>${qt("kClosed")}</small>`;
  if(m==="late"&&!lateOpen()) return `<small>${lateAt()?(MULTI&&!lastPost()?qt("nowLateD",{t:esc(deckName(ND-1))}):qt("nowLate",{d:fmtDate(lateAt())})):qt(MULTI?"nowLateD":"nowLateN",{n:LATE_DAYS,t:esc(deckName(ND-1))})}</small>`;
  return `<small>${qt("nowOpen")}</small>`;
}
function renderNow(){
  const f=$("#quiz"), nx=nextStep(); renderCodeBox(); testNote();
  const isNx=(m,r,d)=>nx&&nx.m===m&&(m!=="mid"||nx.r===r)&&(nx.d==null||nx.d===d);
  const row=(m,d)=>{ if(m==="mid"){ const rs=ROUNDS.map((R,i)=>({R,r:i+1})).filter(x=>x.R.d===d); if(!rs.length) return "";
      return `<li><span class="nowlab">${t(UI.mode_mid)}</span><span class="nowrounds">`+
      rs.map(({r})=>{ const done=!!ST[mk(r)], cl=done?"done":rClosed(r)?"closed":isNx("mid",r)?"next":"";
        return `<button type="button" class="btn ghost ${cl}" data-step="mid" data-r="${r}" aria-label="${stepName("mid",r)}${done?" ✓":""}">${r}${done?"✓":""}</button>`; }).join("")+`</span></li>`; }
    return `<li><button type="button" class="btn ghost${isNx(m,0,d)?" next":""}" data-step="${m}"${MULTI&&m!=="late"?` data-d="${d}"`:""}>${stepName(m,0,d)}</button> ${nowStatus(m,d)}</li>`; };
  const list=MULTI?DK.map((_,d)=>`<li class="nowdeck"><b>${esc(deckName(d))}</b></li>`+MODES.filter(m=>m!=="late").map(m=>row(m,d)).join("")).join("")+(MODES.includes("late")?row("late",0):"")
    :MODES.map(m=>row(m,0)).join("");
  f.innerHTML=`<div class="q nowpage"><h3 class="kh">${qt("nowT")}</h3><p>${qt("nowHint")}</p>`+
    (nx?`<button type="button" class="btn nownext" data-step="${nx.m}" data-r="${nx.r||""}"${nx.d!=null&&MULTI?` data-d="${nx.d}"`:""}>${qt("nowNext",{s:stepName(nx.m,nx.r,nx.d)})}</button>`:`<p class="nowall">${TESTS.late&&posts().length&&!ST.late?(MULTI&&!lastPost()?qt("nowWaitD",{t:esc(deckName(ND-1))}):qt("nowWait",{d:fmtDate(lateAt())})):qt("nowAll")}</p>`)+
    `<ul class="nowlist">${list}</ul>`+
    `<div class="latebox" id="qlate" hidden></div>`+(MODES.includes("mid")?`<p class="nowlect"><a href="#board">${qt("nowBoard")}</a></p>`:"")+`</div><div class="compare" id="qcmp"></div>`;
  renderLateBox($("#qlate"));
  f.querySelectorAll("[data-step]").forEach(b=>b.onclick=()=>{ qmode=b.dataset.step; if(qmode==="mid") kr=+b.dataset.r||1; if(b.dataset.d) kd=+b.dataset.d; renderModes(); renderQuiz(); hashSync(); window.scrollTo({top:0}); });
  showCompare();
  const np=f.querySelector(".nowpage"); if(np&&np.scrollIntoView){ const go=()=>np.scrollIntoView({block:"start"}); requestAnimationFrame(go); setTimeout(go,250); }   // again after the browser restores an old scroll position on reload   // Q26-A: the "next" button is visible on a phone
}
/* ----- delayed-test reminder (2026-11j; Q28-C): calendar (nothing sent) or e-mail (Apps Script tab "reminders", apart from the results) ----- */
const KREM=PFX+"-remreq";   // only the date of a requested e-mail is kept in the browser, never the address
const pad2=n=>("0"+n).slice(-2), ymdC=d=>`${d.getFullYear()}${pad2(d.getMonth()+1)}${pad2(d.getDate())}`;
const lateUrl=()=>location.href.split("#")[0]+"#late";
const icsEsc=v=>String(v).replace(/\\/g,"\\\\").replace(/;/g,"\;").replace(/,/g,"\\,").replace(/\n/g,"\\n");
function icsText(){ const d=new Date(lateAt()), e=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1), now=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const ti=qt("calTitle",{t:document.title}), de=qt("calDesc",{u:lateUrl()});
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Physiology simulators//TR","BEGIN:VEVENT","UID:"+Math.random().toString(36).slice(2)+"-late@sim","DTSTAMP:"+now,
    "DTSTART;VALUE=DATE:"+ymdC(d),"DTEND;VALUE=DATE:"+ymdC(e),"SUMMARY:"+icsEsc(ti),"DESCRIPTION:"+icsEsc(de),"URL:"+lateUrl(),
    "BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+icsEsc(ti),"TRIGGER:PT9H","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n")+"\r\n"; }
function gcalUrl(){ const d=new Date(lateAt()), e=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(qt("calTitle",{t:document.title}))+"&dates="+ymdC(d)+"/"+ymdC(e)+"&details="+encodeURIComponent(qt("calDesc",{u:lateUrl()})); }
function renderLateBox(el){
  if(!el) return; if(!(TESTS.late&&lastPost()&&!ST.late&&!lateOpen())){ el.hidden=true; return; }   // 2026-11q (Q2-A): after the last deck's post-test only
  const dd=fmtDate(lateAt()), req=store.get(KREM);
  el.hidden=false;
  el.innerHTML=`<b>${qt("lrT")}</b><p>${qt("lrP",{d:dd})}</p><div class="score">`+
    `<a class="btn" id="calics" download="gecikmeli-test.ics" href="data:text/calendar;charset=utf-8,${encodeURIComponent(icsText())}">${qt("calIcs")}</a>`+
    `<a class="btn ghost" id="calg" target="_blank" rel="noopener" href="${gcalUrl()}">${qt("calG")}</a></div>`+
    (req?`<p class="mailok">${qt("mailDone",{d:dd})}</p>`:
    `<div class="mailrem"><label for="remmail">${qt("mailL")}</label> <input id="remmail" type="email" maxlength="120" autocomplete="email" placeholder="ad@ornek.com">`+
    `<label class="consent"><input type="checkbox" id="remok"> <span>${qt("mailConsent")}</span></label>`+
    `<div class="score"><button class="btn ghost" type="button" id="remsend" ${SHEET_URL?"":"disabled"}>${qt("mailBtn")}</button><span id="remmsg" role="status">${SHEET_URL?"":`<span class="testmode">${qt("testMode")}</span>`}</span></div></div>`);
  const b=el.querySelector("#remsend"); if(b) b.onclick=async()=>{
    const v=(el.querySelector("#remmail").value||"").trim(), m=el.querySelector("#remmsg");
    if(!/^[A-Za-z0-9][^\s@<>",;=]*@[^\s@<>",;=]+\.[A-Za-z]{2,}$/.test(v)||v.length>120){ m.textContent=qt("mailBad"); return; }
    if(!el.querySelector("#remok").checked){ m.textContent=qt("mailNeed"); return; }
    b.disabled=true; m.textContent=qt("sending");
    let ok=false;   // 2026-12c: "saved" only after {ok:true}; 5 tries in about half a minute
    for(let n=0;n<5&&!ok;n++){ if(n) await new Promise(z=>setTimeout(z,SEND_FIRST*2**(n-1)*(.5+Math.random()))); ok=await postRow({schema:"rem",course:COURSE,email:v,days:LATE_DAYS,lang:LANG}); }   // no code, no scores
    if(ok){ store.set(KREM,{d:ymdC(new Date(lateAt()))}); el.querySelector(".mailrem").outerHTML=`<p class="mailok">${qt("mailOK",{d:dd})}</p>`; } else { b.disabled=false; m.textContent=qt("sendFail"); } };
}
function showCompare(){
  const el=$("#qcmp"); if(!el) return; let h="";
  ["pre","mid","post","late"].forEach(m=>{
    if(m==="mid"){ let r=0,n=0,k=0; ROUNDS.forEach((R,i)=>{ const x=ST[mk(i+1)]; if(x){ r+=x.auto; n+=R.items.length; k++; } });   // one pill for all rounds
      if(k) h+=`<span class="pill">${t(UI.mode_mid)}: ${qt("kPill",{r,n,k})}</span>`; return; }
    (m==="late"?[0]:DK.map((_,d)=>d)).forEach(d=>{ const x=ST[sk(m,d)]; if(x) h+=`<span class="pill">${stepName(m,0,d)}: ${totalStr(setFor(m,d),x)}</span>`; }); });
  DK.forEach((_,k)=>{ const a=ST[sk("pre",k)], b=ST[sk("post",k)];   // gain per deck (2026-11q)
    if(a&&b){const d=r2(totalOf(QZ(k),b)-totalOf(QZ(k),a)); h+=`<span class="pill" style="color:var(--ok)">${MULTI?(k+1)+": ":""}${d>=0?"+":""}${nf(d)} ${qt("pts")}</span>`;} });
  el.innerHTML=h;
}
function testNote(){
  const el=document.getElementById("testnote"); if(!el) return; let h="";
  const pre=ST[sk("pre",kd)], post=ST[sk("post",kd)], pd=DK.map((_,d)=>d).filter(d=>ST[sk("post",d)]), py=pd.length?pd.includes(kd)?kd:pd[pd.length-1]:0;   // py: deck of the post-test named in the note
  if(ST.late) h=qt("lateDone",{z:totalStr(LATESET,ST.late)});
  else if(pre&&!post) h=`<span>${qt("toPost",{x:totalStr(QZ(kd),pre)})}</span> <button class="btn" type="button" data-go="test" data-mode="post"${deckBtn(kd)}>${qt("goPost")}</button>`;
  else if(pd.length){ const y=totalStr(QZ(py),ST[sk("post",py)]); h=TESTS.late?(lateOpen()?`<span>${qt("lateOpen")}</span> <button class="btn" type="button" data-go="test" data-mode="late">${qt("goLate")}</button>`:qt("postDone",{y})+" "+lateWhenStr()):qt("postDone",{y}); }
  el.hidden=!h; el.innerHTML=h;
}
function readRaw(set){
  const id=i=>`${qmode}-${i}`;
  const ans=set.map((q,i)=>{
    if(q.type==="mcq"){ const s=document.querySelector(`input[name=q${i}]:checked`); return s?+s.value:-1; }
    if(q.type==="order") return ordAns(q,i);
    if(q.type==="match") return tx(q.left).map((_,j)=>{const e=document.getElementById(`sel-${id(i)}-${j}`); return e&&e.value!==""?+e.value:null;});
    if(q.type==="fill") return q.blanks.map((_,j)=>{const e=document.getElementById(`fl-${id(i)}-${j}`); return e&&e.value!==""?+e.value:null;});
    if(q.type==="tf") return tx(q.o).map((_,j)=>{const e=document.querySelector(`input[name=tf${i}_${j}]:checked`); return e?e.value==="1":null;});
    return (document.getElementById("open-"+id(i))||{}).value||"";
  });
  const conf=set.map((q,i)=>{ const e=document.querySelector(`input[name=cf${i}]:checked`); return e?+e.value:null; });
  return {ans,conf};
}
function blankList(set,raw){
  const b=[];
  set.forEach((q,i)=>{ const r=raw.ans[i], n=i+1;
    if(q.type==="mcq"&&r<0) b.push(n);
    if(q.type==="order"){ const u=tx(q.o).length-(seq[i]||[]).length; if(u>0) b.push(qt("bOrder",{n,u})); }
    if((q.type==="match"||q.type==="fill"||q.type==="tf")&&r.some(v=>v===null)) b.push(n);
    if(q.type==="open"){ const w=countWords(r); if(w===0) b.push(n); else if(w<MINW) b.push(qt("bShort",{n})); } });
  return b;
}
const isEmpty=(set,raw)=>set.every((q,i)=>{ const r=raw.ans[i]; return q.type==="mcq"?r<0:q.type==="order"?!(seq[i]||[]).length:q.type==="open"?!countWords(r):r.every(v=>v===null); });
function finish(set,raw){
  const qs=grade(set,raw);
  ST[curKey()]={raw, qs, auto:r2(qs.reduce((a,b)=>a+(b||0),0)), self:{}, fb:null, mp:null, sent:false, t:Date.now()};
  saveST(); renderQuiz();
  const el=$("#qres"); if(el) el.scrollIntoView({block:"center",behavior:"smooth"});
}
$("#quiz").addEventListener("submit",e=>{
  e.preventDefault(); if(qmode==="now"||qmode==="mid"||ST[curKey()]) return; const set=setOf(qmode);
  const r=readRaw(set), wbox=$("#qwarn");
  if(!progOK()){ wbox.hidden=false; wbox.textContent=qt("progNeed"); $("#rumuzbox").scrollIntoView({block:"center",behavior:"smooth"}); return; }
  if(isEmpty(set,r)){ wbox.hidden=false; wbox.textContent=qt("noneAns"); return; }
  const b=blankList(set,r);
  if(b.length&&!warned){
    warned=true; wbox.hidden=false;
    wbox.innerHTML=`<p>${qt("blankWarn",{list:b.join(", ")})}</p><div class="score"><button class="btn" type="button" id="qforce">${qt("force")}</button><button class="btn ghost" type="button" id="qback">${qt("back")}</button></div>`;
    $("#qforce").onclick=()=>finish(set,readRaw(set));
    $("#qback").onclick=()=>{wbox.hidden=true; warned=false;};
    wbox.scrollIntoView({block:"nearest",behavior:"smooth"}); return;
  }
  finish(set,r);
});
$("#quiz").addEventListener("click",e=>{ if(qmode==="now"||qmode==="mid"||ST[curKey()]) return;
  const c=e.target.closest("[data-oclear]");
  if(c){ const i=+c.dataset.oclear; seq[i]=[]; renderOrder(i,false); const f=document.querySelector(`#ord${i} [data-tap]`); if(f) f.focus(); return; }
  const b=e.target.closest("[data-tap]"); if(!b) return;
  const i=+b.dataset.q, k=+b.dataset.tap, s=seq[i]||(seq[i]=[]), at=s.indexOf(k);
  if(at>=0) s.splice(at,1); else s.push(k);          // a numbered step loses its number; later numbers move down
  renderOrder(i,false); const nb=document.querySelector(`#ord${i} [data-tap="${k}"]`); if(nb) nb.focus(); });
$("#quiz").addEventListener("change",e=>{ const el=e.target, rec=ST[curKey()]; if(!rec||rec.sent) return;
  if(el.dataset.rb!==undefined){ const i=+el.dataset.q; rec.self[i]=rec.self[i]||[]; rec.self[i][+el.dataset.rb]=el.checked; saveForm(rec); updateTotal(); }
  if(el.dataset.fb!==undefined){ rec.fb=rec.fb||{}; rec.fb[el.dataset.fb]=+el.value; saveForm(rec); } });
$("#quiz").addEventListener("input",e=>{ const el=e.target;
  if(el.dataset.mp!==undefined){ const rec=ST[curKey()]; if(rec&&!rec.sent){ rec.mp=rec.mp||{}; rec.mp[el.dataset.mp]=el.value.slice(0,1000); saveForm(rec); } return; }
  if(el.tagName!=="TEXTAREA"||el.dataset.q===undefined) return; const w=document.getElementById("wc"+el.dataset.q); if(w) w.textContent=qt("wcount",{n:countWords(el.value)}); warned=false; });
/* ----- M6 mini-quiz (Kahoot style). The phone measures time (Date.now when the question appears), so a slow
   connection does not change the score. The phone shows right/wrong and time; the POINTS are calculated on the
   board (#board) when the group has answered (Q84-A):
     P = share of the round who answered right (time-out = wrong); S = 1 − time/limit
     right: 500 + 500 × (2 − P) × S      wrong: 0
     streak bonus (2026-11h, Apps Script 2026-11h): 2nd right answer in a row +100, 3rd +200 (inside one round)
   One run per browser; progress is saved after every step, so a reload continues the same question with the
   time that is left. ----- */
const KRUN=KST+"-mid", KLIM={tf:10,mcq:20,fill:20,match:30};
const kSec=q=>q.sec||KLIM[q.type]||20;
MIDS.forEach(q=>{ q.pts=1; });   // the test page counts right answers; points come from the board
let kTick=null;
{ const run=store.get(KRUN); if(run&&MODES.includes("mid")){ const r=run.r||1; if(r>=1&&r<=NR){ qmode="mid"; kr=r; } else store.set(KRUN,null); } }   // a round in progress opens first (a 2026-11f run is round 1)
const kKey=q=>q.type==="mcq"?q.a:q.type==="fill"?q.blanks.map(b=>b.a):q.a;
const kOK=(q,a)=>a!==null&&a!==undefined&&(q.type==="mcq"?a===q.a:Array.isArray(a)&&kKey(q).every((k,j)=>a[j]===k));
const kRightN=run=>run.ok.reduce((x,y)=>x+(y?1:0),0);
function kAnsStr(q,a){ if(a===null||a===undefined) return "-";
  if(q.type==="mcq") return LU[a]; if(q.type==="tf") return a.map(v=>v===null?"-":(v?"D":"Y")).join("");
  return a.map((v,j)=>(j+1)+"-"+(v===null?"?":ll[v])).join(" "); }
function kRightStr(q){ const o=q.o?tx(q.o):[];
  if(q.type==="mcq") return LU[q.a]+") "+o[q.a];
  if(q.type==="tf") return q.a.map(v=>v?qt("kTrue"):qt("kFalse")).join(", ");
  if(q.type==="fill") return q.blanks.map(b=>tx(b.o)[b.a]).join(", ");
  return tx(q.left).map((h,j)=>h+" → "+o[q.a[j]]).join("; "); }
const kHead=()=>`${qt("kT")}${NR>1?" · "+qt("kRound",{r:kr,n:NR}):""}`;
const kBack=()=>NR>1?`<button class="btn ghost" type="button" id="kall">${qt("kAll")}</button>`:"";
function kBackOn(){ const b=$("#kall"); if(b) b.onclick=()=>{ kr=0; hashSync(); renderKahoot(); }; }
function kList(){   // list of rounds (the "Kısa sınav" button when there are several rounds)
  const f=$("#quiz"); renderCodeBox(); testNote();
  f.innerHTML=`<div class="q kq"><h3 class="kh">${qt("kList")}</h3><p>${qt("kListHint")}</p><ul class="klist kround">`+
    ROUNDS.map((R,i)=>{ const r=i+1, rec=ST[mk(r)];
      return `<li><button type="button" class="btn ghost" data-kr="${r}">${qt("kRound",{r,n:NR})}</button> `+
        (rec?`<span class="tm ok">✓</span> ${qt("kSum",{r:rec.auto,n:R.items.length})}`:rClosed(r)?`<small>${qt("kClosed")}</small>`:"")+`</li>`; }).join("")+`</ul></div>`;
  f.querySelectorAll("[data-kr]").forEach(b=>b.onclick=()=>{ kr=+b.dataset.kr; hashSync(); renderKahoot(); });
  showCompare();
}
function renderKahoot(){
  const f=$("#quiz"); clearInterval(kTick);
  const run=store.get(KRUN); if(run&&(run.r||1)!==kr){ kr=run.r||1; hashSync(); }   // a started round must be finished first
  if(!kr) return kList();
  const set=RQ(), n=set.length, rec=ST[mk(kr)];
  const g=gateHtml(); if(g&&!rec){ f.innerHTML=`<div class="q qnote">${g}</div>${NR>1?`<div class="score">${kBack()}</div>`:""}`; kBackOn(); testNote(); renderCodeBox(); return; }
  renderCodeBox(); testNote();
  if(rec) return kDone();
  if(!run){ f.innerHTML=`<div class="q kq"><h3 class="kh">${kHead()}</h3>${rsHtml()}<p>${qt("kIntro",{n})}</p>`+
      `<div class="score"><button class="btn" type="button" id="kstart" ${progOK()?"":"disabled"}>${qt("kStart")}</button>${kBack()}${progOK()?"":`<span class="testmode">${qt("progNeed")}</span>`}</div></div>`;
    kBackOn(); $("#kstart").onclick=()=>{ store.set(KRUN,{r:kr,i:0,ans:[],ms:[],ok:[],ph:"q",t0:null}); renderKahoot(); }; return; }
  if(run.i>=n) return kFinish(run);
  if(run.ph==="fb") return kFeedback(run);
  kQuestion(run);
}
function kQuestion(run){
  const set=RQ(), q=set[run.i], n=set.length, lim=kSec(q)*1000, f=$("#quiz");
  if(!run.t0){ run.t0=Date.now(); store.set(KRUN,run); }
  if(Date.now()-run.t0>=lim) return kAnswer(null);
  const o=q.o?tx(q.o):[]; let body="";
  if(q.type==="mcq") body=`<div class="kopts">${o.map((x,j)=>`<button type="button" class="kopt" data-k="${j}"><b>${LU[j]}</b> ${x}</button>`).join("")}</div>`;
  if(q.type==="tf") body=`<p class="kstmt">${o[0]}</p><div class="kopts two"><button type="button" class="kopt" data-tf="1"><b>${qt("T")}</b> ${qt("kTrue")}</button><button type="button" class="kopt" data-tf="0"><b>${qt("F")}</b> ${qt("kFalse")}</button></div>`;
  if(q.type==="fill"){ const sg=tx(q.segs); body=`<p class="kstmt">${sg[0]}<span class="kblank">____</span>${sg[1]||""}</p><div class="kopts">${tx(q.blanks[0].o).map((x,k)=>`<button type="button" class="kopt" data-k="${k}">${x}</button>`).join("")}</div>`; }
  if(q.type==="match") body=`<div class="match">${tx(q.left).map((h,j)=>`<div class="mrow"><label for="ksel-${j}"><b>${j+1}.</b> ${h}</label><select id="ksel-${j}"><option value="">${qt("choose")}</option>${o.map((x,k)=>`<option value="${k}">${ll[k]}) ${x}</option>`).join("")}</select></div>`).join("")}</div><div class="score"><button class="btn" type="button" id="kgo">${qt("kSubmit")}</button></div>`;
  f.innerHTML=`<div class="q kq"><div class="khead"><span>${NR>1?qt("kRound",{r:kr,n:NR})+" · ":""}${qt("kQ",{i:run.i+1,n})} · ${kSec(q)} ${L("sn","s")}</span><span class="ktime" id="ktime"></span></div>`+
    `<div class="kbar"><i id="kbar"></i></div>${rsHtml()}<p class="kstem">${tx(q.q)}</p>${body}</div>`;
  kFocus();
  f.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>kAnswer(q.type==="fill"?[+b.dataset.k]:+b.dataset.k));
  f.querySelectorAll("[data-tf]").forEach(b=>b.onclick=()=>kAnswer([b.dataset.tf==="1"]));
  const go=$("#kgo"); if(go) go.onclick=()=>kAnswer(tx(q.left).map((_,j)=>{ const v=$("#ksel-"+j).value; return v===""?null:+v; }));
  const tick=()=>{ if(qmode!=="mid"||$("#v-test").hidden){ clearInterval(kTick); return; } const left=Math.max(0,lim-(Date.now()-run.t0)); const tm=$("#ktime"), bar=$("#kbar");
    if(tm) tm.textContent=Math.ceil(left/1000); if(bar) bar.style.width=(100*left/lim)+"%"; if(left<=0) kAnswer(null); };
  tick(); kTick=setInterval(tick,100);
}
function kAnswer(a){
  clearInterval(kTick); const run=store.get(KRUN); if(!run||run.ph!=="q") return;
  const q=RQ()[run.i], lim=kSec(q)*1000, ms=Math.min(lim,Date.now()-(run.t0||Date.now()));
  run.ans[run.i]=a; run.ms[run.i]=ms; run.ok[run.i]=kOK(q,a)?1:0; run.ph="fb";
  store.set(KRUN,run); kFeedback(run);
}
function kFeedback(run){
  const set=RQ(), q=set[run.i], a=run.ans[run.i], right=run.ok[run.i], last=run.i===set.length-1;
  const msg=right?qt("kRight",{s:dec(run.ms[run.i]/1000,1)}):(a===null?qt("kTimeout"):qt("kWrong"));
  $("#quiz").innerHTML=`<div class="q kq"><div class="khead"><span>${NR>1?qt("kRound",{r:kr,n:NR})+" · ":""}${qt("kQ",{i:run.i+1,n:set.length})}</span><span>${qt("kSoFar",{r:kRightN(run),n:run.i+1})}</span></div>`+
    `<p class="kres ${right?"ok":"bad"}">${msg}</p><p>${qt("rightAns")} <b>${kRightStr(q)}</b></p><p class="why">${tx(q.why)}</p>`+
    `<div class="score"><button class="btn" type="button" id="knext">${last?qt("kSee"):qt("kNext")}</button></div></div>`;
  kFocus();
  $("#knext").onclick=()=>{ const r=store.get(KRUN); r.i++; r.ph="q"; r.t0=null; store.set(KRUN,r); renderKahoot(); };
}
function kFocus(){ const rb=$("#rumuzbox"); if(rb) rb.hidden=true; const k=$("#quiz .kq"); if(k&&k.scrollIntoView) k.scrollIntoView({block:"start"}); }   // during the run only the question is shown
function kFinish(run){
  ST[mk(kr)]={raw:{ans:run.ans,ms:run.ms,ok:run.ok,conf:[]}, qs:run.ok.slice(), auto:kRightN(run), self:{}, fb:null, mp:null, sent:false, t:Date.now()};
  saveST(); store.set(KRUN,null); kDone();
}
function kDone(){
  const rec=ST[mk(kr)], set=RQ();
  $("#quiz").innerHTML=`<div class="q kq"><h3 class="kh">${kHead()}</h3><p class="kbig">${qt("kSum",{r:rec.auto,n:set.length})}</p>`+
    `<ul class="klist">${set.map((q,i)=>`<li><span class="tm ${rec.qs[i]?"ok":"bad"}">${rec.qs[i]?"✓":"✗"}</span> ${qt("kQ",{i:i+1,n:set.length})}: ${dec((rec.raw.ms[i]||0)/1000,1)} ${L("sn","s")}</li>`).join("")}</ul>`+
    `<p>${qt("kPtsBoard")}</p><p class="kboard">${qt("kBoard")} <span class="code">${myCode()}</span></p>`+
    `<div class="sendbox" id="sendbox"><button class="btn" type="button" id="qsend">${qt("kResend")}</button><span id="sendmsg" role="status"></span></div>`+
    (NR>1?`<div class="score">${kBack()}</div>`:"")+`</div>`;
  $("#qsend").onclick=sendResult; kBackOn();
  if(!SHEET_URL){ $("#qsend").disabled=true; $("#sendmsg").innerHTML=`<span class="testmode">${qt("testMode")}</span>`; }
  else if(rec.sent){ $("#qsend").hidden=true; $("#sendmsg").textContent=qt("sentBefore")+(rec.alias?" ("+rec.alias+")":""); }
  else if(SENDING.has(rec)){ sendLock(true); sendNote(rec); }
  else if(rec.out) $("#sendmsg").textContent=qt("sendFail");
  else if(!rec.tried){ rec.tried=true; saveST(); sendResult(); }
  showCompare();
}
function kPayload(rec,alias){   // one row per student and round (Q134-A): Test = mid1, mid2 …
  const set=RQ(), cols=[["Round",kr]];
  set.forEach((q,i)=>{ const n=i+1, lim=kSec(q)*1000, ms=Math.min(lim,rec.raw.ms[i]||lim), ok=rec.raw.ok[i]?1:0;
    cols.push([`R${n}`,ok],[`S${n}`,ok?r2(1-ms/lim):0],[`A${n}`,kAnsStr(q,rec.raw.ans[i])],[`T${n} sec`,r2(ms/1000)]); });
  cols.push(["Mini-quiz right",rec.auto],["Mini-quiz items",set.length]);
  if(PROGRAMS.length>1) cols.push(["Program",prog()]);
  cols.push(["Item codes",itemCodes(set)],["Version",VERSION],["Language",LANG]);
  return {schema:2, course:COURSE+"-quiz", alias, test:mk(kr), cols};
}
function checkMid(){   // 2026-11g: exactly 3 items per round (Q126-A, Q127-A, Q128-A); 2026-11q: rounds of all decks; 2026-11r: 1–30 rounds (was 1–10); 2026-12b: 1–60 rounds
  if(DK.some(D=>isFlat(D.QUIZ_MID))) console.error("QUIZ_MID: write rounds: [ {items:[3 items]}, {items:[…]}, … ] (engine 2026-11g); this flat list is read as one round");
  if(NR<1||NR>60) console.error(`QUIZ_MID: use 1–60 rounds over all decks (this file has ${NR})`);
  ROUNDS.forEach((R,ri)=>{ if(R.story&&(!R.story.tr||!R.story.en)) console.error(`QUIZ_MID round ${ri+1}: story needs tr and en`); });
  ROUNDS.forEach((R,ri)=>{
    if(R.items.length!==3) console.error(`QUIZ_MID round ${ri+1}: use exactly 3 items (this round has ${R.items.length})`);
    R.items.forEach((q,i)=>{ const err=m=>console.error(`QUIZ_MID round ${ri+1}, item ${i+1} (${q.type}): ${m}`); const L=x=>(tx(x)||[]).length;
      if(!["mcq","tf","match","fill"].includes(q.type)) err("mini-quiz types: mcq, tf, match, fill");
      if(!q.mod||!M[q.mod]) err("mod is not a module key: "+q.mod);
      if(q.type==="mcq"&&!(q.a>=0&&q.a<L(q.o))) err("a out of range");
      if(q.type==="tf"&&(L(q.o)!==1||q.a.length!==1)) err("tf: one statement and one answer");
      if(q.type==="match"&&(L(q.left)!==2||q.a.length!==2||L(q.o)<3)) err("match: 2 left items, 2 answers, 3 options");
      if(q.type==="fill"&&(q.blanks.length!==1||L(q.segs)!==2)) err("fill: 1 blank and 2 text pieces"); }); });
}
/* ----- leaderboard for the projector: #board1, #board2 … (#board = round 1). Reads the "-quiz" tab through the Apps Script
   every 5 s; only the rows of that round (Test = mid1, mid2 …; Apps Script 2026-11g). "Reset (new group)" restarts the time
   window of this round only (e.g. a second class section); the default window is the last 20 minutes (Q136–Q138, Q143-A). ----- */
const BT={tr:{t:"Kısa sınav · Liderlik tablosu",tr_:"Kısa sınav {r}/{n} · Liderlik tablosu",prev:"‹ Önceki tur",next:"Sonraki tur ›",n:"{n} öğrenci gönderdi",none:"Henüz sonuç yok. Öğrenciler kısa sınavı bitirince burada görünür.",
    reset:"Sıfırla (yeni grup)",close:"Kapat",q:"Soru {k}: {r}/{n} doğru",formula:"Doğru cevap = 500 + 500 × (2 − P) × hız · P = soruyu doğru yapanların oranı",streak:" · Seri bonusu: art arda 2. doğru +100, 3. doğru +200",off:"SHEET_URL boş: tablo yalnızca sonuç gönderen bir simülatörde çalışır.",err:"Bağlantı yok, tekrar deneniyor…",pts:"puan",upd:"Son güncelleme"},
  en:{t:"Mini-quiz · Leaderboard",tr_:"Mini-quiz {r}/{n} · Leaderboard",prev:"‹ Previous round",next:"Next round ›",n:"{n} students sent a result",none:"No results yet. Students appear here when they finish the mini-quiz.",
    reset:"Reset (new group)",close:"Close",q:"Question {k}: {r}/{n} right",formula:"Right answer = 500 + 500 × (2 − P) × speed · P = share who got the question right",streak:" · Streak bonus: 2nd right in a row +100, 3rd +200",off:"SHEET_URL is empty: the board only works in a simulator that sends results.",err:"No connection, trying again…",pts:"points",upd:"Last update"}};
let bTimer=null, bR=1;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const bt=(k,v)=>{ let s=BT[LANG][k]; if(v) Object.keys(v).forEach(x=>s=s.replace("{"+x+"}",v[x])); return s; };
const bTitle=()=>NR>1?bt("tr_",{r:bR,n:NR}):bt("t");
/* TR | EN inside the box (engine 2026-11m): the box covers the page's own switch */
const bLangHTML=()=>`<span class="blang" role="group" aria-label="Language">${["tr","en"].map(l=>`<button class="btn ghost" type="button" data-bl="${l}" aria-pressed="${l===LANG}">${l.toUpperCase()}</button>`).join("")}</span>`;
const bLangBind=el=>el.querySelectorAll("[data-bl]").forEach(b=>b.onclick=()=>{ if(b.dataset.bl!==LANG) setLang(b.dataset.bl); });
function boardSince(){ const s=store.get(KST+"-board"+bR); return (s&&Date.now()-s<3*3600e3)?s:Date.now()-20*60e3; }   // default: the last 20 minutes
function showBoard(r){
  bR=Math.min(Math.max(1,r||1),Math.max(1,NR));
  try{ if(location.hash.slice(1)!=="board"+bR) history.replaceState(null,"","#board"+bR); }catch(e){}
  let el=$("#board"); if(!el){ el=document.createElement("div"); el.id="board"; el.setAttribute("role","dialog"); document.body.appendChild(el); }
  el.setAttribute("aria-label",bTitle()); el.hidden=false; document.body.classList.add("boardon");
  const nav=NR>1?`<button class="btn ghost" type="button" id="bprev" ${bR>1?"":"disabled"}>${bt("prev")}</button><button class="btn" type="button" id="bnext" ${bR<NR?"":"disabled"}>${bt("next")}</button>`:"";
  el.innerHTML=`<div class="bwrap"><div class="bhead"><h2>${bTitle()}</h2><div class="bbtn">${bLangHTML()}${nav}<button class="btn ghost" type="button" id="breset">${bt("reset")}</button><button class="btn ghost" type="button" id="bclose">${bt("close")}</button></div></div>`+
    ((ROUNDS[bR-1]||{}).story?`<p class="bstory">${tx(ROUNDS[bR-1].story)}</p>`:"")+
    `<p class="bcount" id="bcount"></p><ol class="blist" id="blist"></ol><p class="bitems" id="bitems"></p><p class="bnote" id="bformula">${bt("formula")}</p><p class="bnote" id="bnote" role="status"></p></div>`;
  bLangBind(el); $("#breset").onclick=()=>{ store.set(KST+"-board"+bR,Date.now()); boardLoad(); };
  if(NR>1){ $("#bprev").onclick=()=>showBoard(bR-1); $("#bnext").onclick=()=>showBoard(bR+1); }
  $("#bclose").onclick=()=>{ clearInterval(bTimer); el.hidden=true; document.body.classList.remove("boardon"); open("giris"); };
  clearInterval(bTimer);
  if(!SHEET_URL){ $("#bnote").textContent=bt("off"); return; }
  if(bLast.board&&bLast.board.k===bKey()) boardDraw(bLast.board.d);   // 2026-11n: last reply at once
  boardLoad(); bTimer=setInterval(boardLoad,5000);
}
const bLast={board:null,sum:null};   // last reply of each box (engine 2026-11n); key = round + the stored "Reset" time ("d" = default window)
const bKey=()=>bR+":"+(store.get(KST+"-board"+bR)||"d"), sKey=()=>sD+":"+String(store.get(sumK())||"d");
function boardLoad(){
  const u=SHEET_URL+(SHEET_URL.includes("?")?"&":"?")+"board="+encodeURIComponent(COURSE+"-quiz")+"&test="+mk(bR)+"&since="+boardSince()+"&n="+BOARD_TOP+"&streak=1";   // streak bonus (Apps Script 2026-11h; an older script ignores it)
  const r0=bR, k0=bKey();
  fetch(u,{cache:"no-store"}).then(r=>r.json()).then(d=>{
    if(!d||!d.ok) throw new Error(d&&d.error||"bad");
    bLast.board={k:k0,d}; if(r0===bR) boardDraw(d);
  }).catch(()=>{ const n=$("#bnote"); if(n) n.textContent=bt("err"); });
}
function boardDraw(d){
    if(!$("#bcount")) return;
    $("#bcount").textContent=bt("n",{n:d.n}); $("#bformula").textContent=bt("formula")+(d.streak?bt("streak"):"");   // the bonus line only when the script gives the bonus
    $("#blist").innerHTML=d.top.length?d.top.map(r=>`<li class="r${Math.min(r.rank,4)}"><span class="brank">${r.rank}</span><span class="balias">${esc(r.alias)}</span><span class="bpts">${r.points} ${bt("pts")}</span></li>`).join(""):`<li class="bempty">${bt("none")}</li>`;
    $("#bitems").textContent=(d.items||[]).map(x=>bt("q",{k:x.k,r:x.right,n:x.n})).join(" · ");
    $("#bnote").textContent=bt("upd")+": "+new Date().toLocaleTimeString(LANG==="tr"?"tr-TR":"en-US");
}
/* ----- pre-test class summary for the projector: #summary (engine 2026-11j; review_ai_in_education.md, pre-test focus
   procedure; Q1-A to Q5-A of 2026-11-14). Reads the class totals of the pre-test (Apps Script 2026-11j, ?summary=…): rows of
   this course with Test = pre, this Version, sent in the last 30 minutes ("Reset (new group)" restarts the window). Shows
   nothing below 5 students. Topic % = item points weighted by the item's module (q.mod), same marks as the student feedback
   (✓ 75% and above, ~ 50–74%, ✗ below 50%), weakest first. "Open module" opens the module at its prediction task. Uses the
   leaderboard box and styles; it refreshes every 10 s. ----- */
const ST_={tr:{t:"Ön test · Sınıf özeti",n:"{n} öğrenci ön testi gönderdi",few:"Sonuçlar en az {m} öğrenci gönderince görünür ({n}/{m}).",
    items:"Sorular",q:"S",open:"Modülü aç ›",legend:"✓ %75 ve üzeri · ~ %50–74 · ✗ %50 altı",
    hint:"✗ ve ~ konular: o modülün slaytlarında yavaşlayın; ✗ konularda tahmin görevini canlı yapın (yaklaşık 3 dk).",
    off:"SHEET_URL boş: sınıf özeti yalnızca sonuç gönderen bir simülatörde çalışır.",none:"Bu sürümün sorularıyla eşleşen sonuç yok."},
  en:{t:"Pre-test · Class summary",n:"{n} students sent the pre-test",few:"Results appear when at least {m} students have sent the pre-test ({n}/{m}).",
    items:"Items",q:"Q",open:"Open module ›",legend:"✓ 75% and above · ~ 50–74% · ✗ below 50%",
    hint:"✗ and ~ topics: slow down at that module's slides; for ✗ topics, run the prediction task live (about 3 min).",
    off:"SHEET_URL is empty: the class summary only works in a simulator that sends results.",none:"No results match the items of this version."}};
const SUM_MIN=5;
const st_=(k,v)=>{ let s=ST_[LANG][k]; if(v) Object.keys(v).forEach(x=>s=s.split("{"+x+"}").join(v[x])); return s; };
let sD=0;   // deck of the class summary (#summary1, #summary2 …; 2026-11q)
const sumK=()=>KST+"-sum"+(MULTI?sD+1:"");
function sumSince(){ const s=store.get(sumK()); return (s&&Date.now()-s<3*3600e3)?s:Date.now()-30*60e3; }   // default: the last 30 minutes
function showSummary(n){
  if(n) sD=Math.min(Math.max(n,1),ND)-1; const h="#summary"+(MULTI?sD+1:"");
  try{ if(location.hash!==h) history.replaceState(null,"",h); }catch(e){}
  let el=$("#board"); if(!el){ el=document.createElement("div"); el.id="board"; el.setAttribute("role","dialog"); document.body.appendChild(el); }
  const ti=st_("t")+(MULTI?" · "+deckName(sD):"");
  el.setAttribute("aria-label",ti); el.hidden=false; document.body.classList.add("boardon");
  el.innerHTML=`<div class="bwrap csum"><div class="bhead"><h2>${esc(ti)}</h2><div class="bbtn">${bLangHTML()}<button class="btn ghost" type="button" id="breset">${bt("reset")}</button><button class="btn ghost" type="button" id="bclose">${bt("close")}</button></div></div>`+
    `<p class="bcount" id="bcount"></p><ol class="blist slist" id="blist"></ol><p class="bitems" id="bitems"></p><p class="bnote" id="slegend">${st_("legend")}</p><p class="bnote" id="shint">${st_("hint")}</p><p class="bnote" id="bnote" role="status"></p></div>`;
  bLangBind(el); $("#breset").onclick=()=>{ store.set(sumK(),Date.now()); sumLoad(); };
  $("#bclose").onclick=()=>{ clearInterval(bTimer); el.hidden=true; document.body.classList.remove("boardon"); open("giris"); };
  clearInterval(bTimer);
  if(!SHEET_URL){ $("#bnote").textContent=st_("off"); return; }
  if(bLast.sum&&bLast.sum.k===sKey()) sumDraw(bLast.sum.d);   // 2026-11n: last reply at once
  sumLoad(); bTimer=setInterval(sumLoad,10000);
}
/* topic shares from the item shares of the reply; an item counts only when its number, type and points match this version */
function sumTopics(items){
  const T={}, used=[];
  (items||[]).forEach(x=>{ const q=QZ(sD)[x.q-1]; if(!q||!isAuto(q)||q.type!==x.type||Math.abs(q.pts-x.pts)>1e-6) return;
    const s=Math.min(Math.max(Number(x.share)||0,0),1); used.push({q:x.q,s});
    if(!T[q.mod]) T[q.mod]={e:0,p:0}; T[q.mod].e+=s*q.pts; T[q.mod].p+=q.pts; });
  const tops=Object.keys(T).map(m=>{ const pc=T[m].e/T[m].p; return {m, label:M[m]?t(M[m].tab):m, pc, mark:pc>=.75?"✓":pc>=.5?"~":"✗"}; }).sort((a,b)=>a.pc-b.pc);
  return {tops, used};
}
function sumOpen(m){ clearInterval(bTimer); const el=$("#board"); if(el) el.hidden=true; document.body.classList.remove("boardon"); open(m);
  const b=$("#m-predict"); if(b&&!b.hidden){ b.tabIndex=-1; b.scrollIntoView({block:"start"}); b.focus({preventScroll:true}); } }
function sumLoad(){
  const u=SHEET_URL+(SHEET_URL.includes("?")?"&":"?")+"summary="+encodeURIComponent(MULTI?COURSE+"-d"+(sD+1):COURSE)+"&test=pre&since="+sumSince()+"&ver="+encodeURIComponent(VERSION);
  const k0=sKey();
  fetch(u,{cache:"no-store"}).then(r=>r.json()).then(d=>{
    if(!d||!d.ok) throw new Error(d&&d.error||"bad");
    bLast.sum={k:k0,d}; sumDraw(d);
  }).catch(()=>{ const e=$("#bnote"); if(e) e.textContent=bt("err"); });
}
function sumDraw(d){
    if(!$("#bcount")||!$("#board .csum")) return;
    const n=+d.n||0, min=Math.max(+d.min||0,SUM_MIN);
    $("#bcount").textContent=st_("n",{n});
    if(n<min){ $("#blist").innerHTML=`<li class="bempty">${st_("few",{n,m:min})}</li>`; $("#bitems").textContent=""; }
    else { const {tops,used}=sumTopics(d.items);
      $("#blist").innerHTML=tops.length?tops.map(x=>`<li class="s${x.mark==="✓"?"ok":x.mark==="~"?"mid":"bad"}"><span class="brank">${x.mark}</span><span class="slabel">${esc(x.label)}</span><span class="bpts">${pct(x.pc)}</span>`+
        (x.mark!=="✓"&&M[x.m]?`<button class="btn ghost sopen" type="button" data-m="${esc(x.m)}">${st_("open")}</button>`:"<span></span>")+`</li>`).join(""):`<li class="bempty">${st_("none")}</li>`;
      document.querySelectorAll("#blist .sopen").forEach(b=>b.onclick=()=>sumOpen(b.dataset.m));
      $("#bitems").textContent=used.length?st_("items")+": "+used.map(x=>st_("q")+x.q+" "+pct(x.s)).join(" · "):""; }
    $("#bnote").textContent=bt("upd")+": "+new Date().toLocaleTimeString(LANG==="tr"?"tr-TR":"en-US");
}
/* ----- M2 "predict first" (Q100-A, Q122-A, Q123-A). A module with predict:{q,set,a,why} shows a box above its controls:
   the student picks ↑ / ↓ / no change and presses "Lock" (one try). Lock applies the task's settings like a preset and runs
   the module; the box then shows the prediction, the right answer and the explanation. "Skip" uses the try and shows the
   answer and the explanation. 0 points. The post-test row sends "M2 answers" (U up, D down, S no change, - skipped / not
   done; one letter per task in module order) and "M2 right" (number of right predictions). ----- */
const KM2=PFX+"-m2", ARW={up:"↑",down:"↓",same:"="};
const M2_TASKS=PREDICT?ORDER.filter(k=>M[k]&&M[k].predict):[];
let M2=store.get(KM2); if(!M2||typeof M2!=="object") M2={};
const M2T={title:{tr:"Önce tahmin edin",en:"Predict first"}, noPts:{tr:"(puan yok)",en:"(no points)"},
  o_up:{tr:"Artar",en:"Rises"}, o_down:{tr:"Azalır",en:"Falls"}, o_same:{tr:"Değişmez",en:"No change"},
  lock:{tr:"Kilitle",en:"Lock"}, skip:{tr:"Atla",en:"Skip"}, yours:{tr:"Tahmininiz",en:"Your prediction"}, answer:{tr:"Doğru cevap",en:"Right answer"},
  skipped:{tr:"Atladınız.",en:"You skipped this task."},
  note:{tr:"Tek deneme. Kilitleyince ayarlar uygulanır ve modül çalışır; sonra doğru cevabı görürsünüz.",en:"One try. When you lock, the settings are applied and the module runs; then you see the right answer."}};
const m2t=k=>t(M2T[k]), m2Opt=a=>ARW[a]+"\u00a0"+m2t("o_"+a);   // no line break between arrow and word
function renderPredict(){
  const box=$("#m-predict"); if(!box) return; const m=M[cur], P=m&&M2_TASKS.includes(cur)?m.predict:null;
  box.hidden=!P; if(!P){ box.innerHTML=""; return; }
  const r=M2[cur], head=`<div class="phead"><b>${m2t("title")}</b> <small>${m2t("noPts")}</small></div><p class="pq">${t(P.q)}</p>`;
  if(r){ const ok=r.p===P.a;
    box.innerHTML=head+`<p class="pres" role="status">`+(r.p?`${m2t("yours")}: <b>${m2Opt(r.p)}</b> · ${m2t("answer")}: <b>${m2Opt(P.a)}</b> <span class="tm ${ok?"ok":"bad"}">${ok?"✓":"✗"}</span>`
      :`${m2t("skipped")} ${m2t("answer")}: <b>${m2Opt(P.a)}</b>`)+`</p><p class="pwhy">${t(P.why)}</p>`; return; }
  box.innerHTML=head+`<div class="popts" role="radiogroup" aria-label="${m2t("yours")}">${["up","down","same"].map(a=>`<label><input type="radio" name="m2opt" value="${a}"> ${m2Opt(a)}</label>`).join("")}</div>`+
    `<div class="pbtns"><button type="button" class="btn" id="m2lock" disabled>${m2t("lock")}</button><button type="button" class="btn ghost" id="m2skip">${m2t("skip")}</button></div><small class="pnote">${m2t("note")}</small>`;
  box.querySelectorAll("input[name=m2opt]").forEach(x=>x.onchange=()=>{ $("#m2lock").disabled=false; });
  $("#m2lock").onclick=()=>{ const s=box.querySelector("input[name=m2opt]:checked"); if(s) m2Done(s.value); };
  $("#m2skip").onclick=()=>m2Done(null);
}
function m2Done(p){
  const m=M[cur], P=m.predict; M2[cur]={p, t:Date.now()}; store.set(KM2,M2);
  if(p){ Object.keys(P.set||{}).forEach(id=>unPreset(m,id)); Object.assign(C,P.set||{}); buildControls(m);   // like a preset
    if(paused){ paused=false; $("#b-pause").textContent=t(UI.pause); } uiTick(true); }                        // run the module
  renderPredict(); const r=$("#m-predict .pres"); if(r){ r.tabIndex=-1; r.focus(); }
}
const m2Answers=()=>M2_TASKS.map(k=>{ const r=M2[k]; return r&&r.p?{up:"U",down:"D",same:"S"}[r.p]:"-"; }).join("");
const m2Right=()=>M2_TASKS.filter(k=>M2[k]&&M2[k].p===M[k].predict.a).length;
/* ----- M7 missions (engine 2026-11h; CP1 S1–S6, Q3-A, Q4-A, Q5-B, Q7-A). A module with mission:{…} shows a box under the
   prediction box. 0 points. MISSION_TRIES tries per mission and browser; a started try counts (also after a reload or when
   the student leaves the module); the best stars are kept.
   fix    start values (start), run warm s, locked controls (lock). The student moves the free controls until every goal
          value stays in its zone for hold s. Moves = control changes (changes of the same control within 1.5 s are one
          move). Stars: moves ≤ stars[0] → 3, ≤ stars[1] → 2, more → 1; limit s without success → 0.
   organ  the student is one organ. Every `every` s the module stops; the student chooses ↑ / ↓ / no change for the
          control `act` (step delta). Events change the body at t s; an event at a turn time comes before that choice.
          Stars: share of the run time with all goals in zone ≥ stars[0] → 3, ≥ stars[1] → 2, ≥ stars[2] → 1, else 0.
   Times are simulation seconds (pause stops the clock; speed 2×–4× runs it faster).
   The post-test row sends "M7 stars" (best stars per mission in module order, x = not tried, e.g. 3-2-x) and "M7 tries"
   (e.g. 1-3-0). #mission-<module key> opens the module and shows its mission box (for the projector or a QR code). ----- */
const KM7=PFX+"-m7";
const M7_TASKS=MISSIONS?ORDER.filter(k=>M[k]&&M[k].mission):[];
let M7=store.get(KM7); if(!M7||typeof M7!=="object") M7={};
let MR=null, m7Acc=0;   // MR = the try that is running (one at a time)
const M7T={
  fix:{tr:"Görev · Sorunu giderin",en:"Mission · Fix the problem"}, organ:{tr:"Görev · Organ sizsiniz",en:"Mission · You are the organ"},
  noPts:{tr:"(puan yok)",en:"(no points)"},
  ruleFix:{tr:"{g} yeşil bölgeye getirin ve {h} saniye orada tutun. Süre: {l} saniye. Daha az hamle, daha çok yıldız (3★: en çok {s} hamle).",en:"Bring {g} into the green zone and keep it there for {h} seconds. Time: {l} seconds. Fewer moves, more stars (3★: {s} moves or fewer)."},
  ruleOrgan:{tr:"Her {e} saniyede simülasyon durur ve {a} için seçim yaparsınız: ↑ artır, ↓ azalt ya da değiştirme. {n} seçim. {g} ne kadar uzun süre yeşil bölgede kalırsa o kadar çok yıldız (3★: sürenin en az %{s}'i).",en:"Every {e} seconds the simulation stops and you choose for {a}: ↑ raise, ↓ lower, or no change. {n} choices. The longer {g} stays in the green zone, the more stars (3★: at least {s}% of the time)."},
  locked:{tr:"Kilitli kontroller görev boyunca değiştirilemez.",en:"Locked controls cannot be changed during the mission."},
  tries:{tr:"Kalan deneme: {n}/{m}",en:"Tries left: {n}/{m}"}, best:{tr:"En iyi sonucunuz",en:"Your best result"},
  start:{tr:"Göreve başla",en:"Start the mission"}, again:{tr:"Tekrar dene",en:"Try again"}, stop:{tr:"Görevi bırak",en:"Stop the mission"},
  counts:{tr:"Başlattığınız deneme sayılır.",en:"A try counts once you start it."},
  noTries:{tr:"Deneme hakkınız bitti.",en:"No tries left."},
  time:{tr:"Süre",en:"Time"}, moves:{tr:"Hamle",en:"Moves"}, inZone:{tr:"Yeşil bölgede",en:"In the green zone"},
  choice:{tr:"Seçim {i}/{n}",en:"Choice {i}/{n}"}, zoneShare:{tr:"Yeşil bölgede geçen süre: %{p}",en:"Time in the green zone: {p}%"},
  ask:{tr:"{a} için seçiminiz:",en:"Your choice for {a}:"}, up:{tr:"↑ Artır",en:"↑ Raise"}, down:{tr:"↓ Azalt",en:"↓ Lower"}, same:{tr:"= Değiştirme",en:"= No change"},
  won:{tr:"Görev tamamlandı!",en:"Mission complete!"}, timeout:{tr:"Süre doldu.",en:"Time is up."}, ended:{tr:"Görev bitti.",en:"Mission over."},
  stopped:{tr:"Görevi bıraktınız. Bu deneme 0★ sayıldı.",en:"You stopped the mission. This try counts as 0★."},
  resFix:{tr:"{m} hamle, {s} saniye.",en:"{m} moves, {s} seconds."},
  zone:{tr:"yeşil bölge",en:"green zone"}, and:{tr:" ve ",en:" and "}, stars:{tr:"yıldız",en:"stars"}};
const m7t=(k,o)=>{ let s=t(M7T[k]); if(o) for(const p in o) s=s.split("{"+p+"}").join(o[p]); return s; };
const m7Def=X=>X.kind==="organ"?{every:10,turns:6,warm:10,stars:[0.8,0.6,0.4]}:{hold:5,limit:120,warm:20,stars:[3,6]};
const m7Cfg=k=>Object.assign(m7Def(M[k].mission),M[k].mission);
const m7Rec=k=>M7[k]||{tries:0,best:0,last:null};
const m7Left=k=>Math.max(0,MISSION_TRIES-m7Rec(k).tries);
const m7Star=n=>"★".repeat(n)+"☆".repeat(3-n);
function m7Ser(m,g){ return m.series.find(x=>x.k===g.k); }
function m7Name(m,g){ const s=m7Ser(m,g); return t(g.n)||(s?t(s.n):g.k); }
function m7Fmt(m,g,v){ const s=m7Ser(m,g); return g.fmt?g.fmt(v):s&&s.fmt?s.fmt(v):s&&s.axis?s.axis(v):pct(v); }
const m7In=(g,v)=>typeof v==="number"&&v>=g.lo&&v<=g.hi;
const m7Goals=(m,X)=>X.goal.map(g=>`<b>${m7Name(m,g)}</b> (${m7Fmt(m,g,g.lo)}–${m7Fmt(m,g,g.hi)})`).join(m7t("and"));
const m7Ctl=(m,id)=>m.controls.find(c=>c.id===id);
function m7Locked(m,X){   // controls that cannot be moved during a try
  const ids=new Set(X.lock||[]); m.controls.forEach(c=>{ if(c.type==="preset") ids.add(c.id); });
  (X.events||[]).forEach(e=>Object.keys(e.set||{}).forEach(id=>ids.add(id))); if(X.kind==="organ") ids.add(X.act);
  return ids; }
function missionLockUI(){   // called by buildControls
  if(!MR||MR.k!==cur) return; const m=M[cur], ids=m7Locked(m,MR.X);
  ids.forEach(id=>{ const el=document.getElementById("c-"+id); if(!el) return; const box=el.closest(".ctl");
    if(el.matches("[role=group]")) el.querySelectorAll("button").forEach(b=>b.disabled=true); else el.disabled=true;
    if(box) box.classList.add("m7lock"); });
}
function missionMove(id){   // called by buildControls when the student changes a control
  if(!MR||MR.k!==cur||MR.X.kind!=="fix"||MR.done) return;
  const now=Date.now(); if(id===MR.lastId&&now-MR.lastAt<1500){ MR.lastAt=now; return; }
  MR.moves++; MR.lastId=id; MR.lastAt=now; m7Live();
}
function missionStart(){
  const k=cur, m=M[k], X=m7Cfg(k); if(!m7Left(k)||MR) return;
  const r=m7Rec(k); r.tries++; r.last=0; M7[k]=r; store.set(KM7,M7);   // a started try counts
  S=m.init(); C=ctlDefaults(m); Object.assign(C,X.start||{}); m.controls.forEach(c=>{ if(c.type==="preset") C[c.id]=-1; });
  for(let i=0,n=Math.round((X.warm||0)/0.05);i<n;i++) m.step(S,0.05,C);
  hist=[]; simT=0;
  MR={k,X,t:0,moves:0,lastId:null,lastAt:0,inT:0,zT:0,turn:0,fired:[],news:null,wait:false,done:null,choices:[]};
  m7Events(); if(X.kind==="organ") MR.wait=true;
  if(paused){ paused=false; $("#b-pause").textContent=t(UI.pause); }
  buildControls(m); uiTick(true); renderMission(); const b=$("#m-mission"); if(b){ b.tabIndex=-1; b.focus(); }
}
function m7Events(){   // apply the events whose time has come
  let ch=false; (MR.X.events||[]).forEach((e,i)=>{ if(MR.fired[i]||MR.t<e.t-1e-9) return; MR.fired[i]=true; Object.assign(C,e.set||{}); MR.news=e.text; ch=true; });
  return ch;
}
function missionTick(dt){   // called by the loop after the model steps (dt = simulation seconds)
  if(!MR||MR.done||MR.wait||MR.k!==cur) return; const m=M[cur], X=MR.X;
  MR.t+=dt; if(m7Events()){ buildControls(m); renderMission(); }
  const inz=X.goal.every(g=>m7In(g,S[g.k]));
  if(X.kind==="fix"){
    MR.inT=inz?MR.inT+dt:0;
    if(MR.inT>=X.hold) return missionEnd(MR.moves<=X.stars[0]?3:MR.moves<=X.stars[1]?2:1,"won");
    if(MR.t>=X.limit) return missionEnd(0,"timeout");
  } else {
    if(inz) MR.zT+=dt;
    if(MR.t>=(MR.turn)*X.every-1e-9){
      if(MR.turn>=X.turns){ const sh=MR.zT/(X.turns*X.every); return missionEnd(sh>=X.stars[0]?3:sh>=X.stars[1]?2:sh>=X.stars[2]?1:0,"ended"); }
      if(m7Events()) buildControls(m);
      MR.wait=true; renderMission(); return;
    }
  }
  m7Acc+=dt; if(m7Acc>0.2){ m7Acc=0; m7Live(); }
}
function missionChoose(a){
  if(!MR||!MR.wait) return; const m=M[cur], X=MR.X, ctl=m7Ctl(m,X.act), d=X.delta||(ctl.max-ctl.min)/4;
  const v=cl(C[X.act]+(a==="up"?d:a==="down"?-d:0),ctl.min,ctl.max); C[X.act]=Math.round(v/ctl.step)*ctl.step;
  MR.choices.push(a); MR.turn++; MR.wait=false; buildControls(m); uiTick(true); renderMission();
}
function missionEnd(stars,why){
  const k=MR.k, r=m7Rec(k); r.last=stars; r.best=Math.max(r.best||0,stars); M7[k]=r; store.set(KM7,M7);
  MR.done={stars,why}; const res=MR; MR=null; m7Last=res;
  if(cur===k){ buildControls(M[k]); renderMission(); const p=$("#m-mission .mres"); if(p){ p.tabIndex=-1; p.focus(); } }
}
let m7Last=null;   // the last finished try, shown in the box until the student leaves the module
function missionStop(){ if(MR) missionEnd(0,"stopped"); }
function missionLeave(){ if(MR) missionEnd(0,"stopped"); m7Last=null; }   // open() and reset() call this
function m7Zones(m){ return MR&&MR.k===cur?MR.X.goal.map(g=>({s:m7Ser(m,g),lo:g.lo,hi:g.hi})).filter(z=>z.s):[]; }
function m7Live(){
  const el=$("#m7live"); if(!el||!MR) return; const m=M[MR.k], X=MR.X;
  const chips=X.goal.map(g=>{ const v=S[g.k], ok=m7In(g,v); return `<span class="m7chip ${ok?"ok":"bad"}">${m7Name(m,g)}: ${m7Fmt(m,g,v)} ${ok?"✓":"✗"}</span>`; }).join(" ");
  el.innerHTML=X.kind==="fix"
    ?`<div>${m7t("time")}: ${Math.floor(MR.t)}/${X.limit} ${t(UI.sec)} · ${m7t("moves")}: ${MR.moves} · ${m7t("inZone")}: ${dec(Math.min(MR.inT,X.hold),1)}/${X.hold} ${t(UI.sec)}</div><div>${chips}</div>`
    :`<div>${m7t("time")}: ${Math.floor(MR.t)}/${X.turns*X.every} ${t(UI.sec)} · ${m7t("zoneShare",{p:MR.t>0?Math.round(100*MR.zT/MR.t):0})}</div><div>${chips}</div>`;
}
function renderMission(){
  const box=$("#m-mission"); if(!box) return; const m=M[cur]; const on=!!(m&&M7_TASKS.includes(cur));
  box.hidden=!on; if(!on){ box.innerHTML=""; return; }
  const X=m7Cfg(cur), r=m7Rec(cur), left=m7Left(cur), run=MR&&MR.k===cur?MR:null, fin=!run&&m7Last&&m7Last.k===cur?m7Last:null;
  const ctl=X.kind==="organ"?m7Ctl(m,X.act):null;
  const rule=X.kind==="fix"?m7t("ruleFix",{g:m7Goals(m,X),h:X.hold,l:X.limit,s:X.stars[0]})
    :m7t("ruleOrgan",{e:X.every,a:`<b>${t(ctl.label)}</b>`,n:X.turns,g:m7Goals(m,X),s:Math.round(100*X.stars[0])});
  let h=`<div class="phead"><b>${m7t(X.kind)}</b> <small>${m7t("noPts")}</small></div><p class="pq">${t(X.title)}</p><p class="m7story">${t(X.story)}</p>`;
  if(run){
    h+=`<p class="m7rule">${rule}</p>`+(run.news?`<p class="m7news" role="status">${t(run.news)}</p>`:"")+`<div class="m7live" id="m7live" aria-live="off"></div>`;
    if(X.kind==="organ"&&run.wait) h+=`<div class="m7ask"><p>${m7t("choice",{i:run.turn+1,n:X.turns})} · ${m7t("ask",{a:t(ctl.label)})}</p><div class="pbtns">`+
      ["up","down","same"].map(a=>`<button type="button" class="btn${a==="same"?" ghost":""}" data-m7="${a}">${m7t(a)}</button>`).join("")+`</div></div>`;
    h+=`<div class="pbtns"><button type="button" class="btn ghost" id="m7stop">${m7t("stop")}</button></div><small class="pnote">${m7t("locked")}</small>`;
  } else {
    if(fin){ const d=fin.done;
      h+=`<div class="mres" role="status"><p class="m7big">${d.why==="won"?m7t("won"):d.why==="timeout"?m7t("timeout"):d.why==="ended"?m7t("ended"):m7t("stopped")} <span class="m7stars" aria-label="${d.stars} ${m7t("stars")}">${m7Star(d.stars)}</span></p>`+
        (X.kind==="fix"&&d.why==="won"?`<p>${m7t("resFix",{m:fin.moves,s:Math.round(fin.t)})}</p>`:"")+
        (X.kind==="organ"&&d.why!=="stopped"?`<p>${m7t("zoneShare",{p:Math.round(100*fin.zT/(X.turns*X.every))})}</p>`:"")+
        (d.why!=="stopped"?`<p class="pwhy">${t(X.why)}</p>`:"")+`</div>`; }
    else h+=`<p class="m7rule">${rule}</p>`;
    h+=`<p class="m7meta">${m7t("tries",{n:left,m:MISSION_TRIES})}`+(r.tries?` · ${m7t("best")}: <span class="m7stars" aria-label="${r.best||0} ${m7t("stars")}">${m7Star(r.best||0)}</span>`:"")+`</p>`;
    h+=left?`<div class="pbtns"><button type="button" class="btn" id="m7start">${r.tries?m7t("again"):m7t("start")}</button></div><small class="pnote">${m7t("counts")}</small>`:`<p class="pnote">${m7t("noTries")}</p>`;
  }
  box.innerHTML=h; m7Live();
  const st=$("#m7start"); if(st) st.onclick=missionStart;
  const sp_=$("#m7stop"); if(sp_) sp_.onclick=missionStop;
  box.querySelectorAll("[data-m7]").forEach(b=>b.onclick=()=>missionChoose(b.dataset.m7));
}
const m7StarsStr=()=>M7_TASKS.map(k=>{ const r=M7[k]; return r&&r.tries?String(r.best||0):"x"; }).join("-");
const m7TriesStr=()=>M7_TASKS.map(k=>String((M7[k]&&M7[k].tries)||0)).join("-");
function checkMission(){   // M7 author check (console)
  M7_TASKS.forEach(k=>{ const m=M[k], X=m7Cfg(k), err=x=>console.error(`M.${k}.mission: ${x}`), ids=m.controls.map(c=>c.id), s0=m.init();
    if(!["fix","organ"].includes(X.kind)) err('kind must be "fix" or "organ"');
    ["title","story","why"].forEach(f=>{ if(!X[f]||!X[f].tr||!X[f].en) err(f+" needs tr and en"); });
    Object.keys(X.start||{}).forEach(id=>{ if(!ids.includes(id)) err("start: unknown control id "+id); });
    (X.lock||[]).forEach(id=>{ if(!ids.includes(id)) err("lock: unknown control id "+id); });
    if(!Array.isArray(X.goal)||X.goal.length<1||X.goal.length>3) err("goal: 1–3 values");
    (X.goal||[]).forEach(g=>{ if(!(g.k in s0)) err("goal: "+g.k+" is not a key of the state (init)"); if(!(g.lo<g.hi)) err("goal "+g.k+": lo must be below hi"); });
    (X.events||[]).forEach((e,i)=>{ if(!(e.t>=0)) err(`events[${i}]: t missing`); if(!e.text||!e.text.tr||!e.text.en) err(`events[${i}]: text needs tr and en`);
      Object.keys(e.set||{}).forEach(id=>{ if(!ids.includes(id)) err(`events[${i}]: unknown control id `+id); }); });
    if(X.kind==="fix"){ if(!X.solve||typeof X.solve!=="object"||Array.isArray(X.solve)) err("fix: solve = {controlId:value,…}");
      else Object.keys(X.solve).forEach(id=>{ if(!ids.includes(id)) err("solve: unknown control id "+id); if(m7Locked(m,X).has(id)) err("solve uses a locked control: "+id); });
      if(!(X.stars[0]<X.stars[1])) err("fix: stars = [moves for 3★, moves for 2★]"); }
    if(X.kind==="organ"){ const a=m7Ctl(m,X.act); if(!a||a.type!=="range") err("organ: act must be the id of a range control");
      if(!Array.isArray(X.solve)||X.solve.length!==X.turns||X.solve.some(v=>!["up","down","same"].includes(v))) err(`organ: solve = ${X.turns} choices ("up", "down", "same")`);
      if(!(X.stars[0]>X.stars[1]&&X.stars[1]>X.stars[2])) err("organ: stars = [share for 3★, 2★, 1★], falling"); } });
  const nM=M7_TASKS.length, nD=DK.length, lo=nD, hi=3*nD;   // 2026-12b: 1–3 missions per deck (2026-12a: 2–3)
  if(nM&&(nM<lo||nM>hi)) console.warn(`M7: the design is 1–3 missions per deck (one per main module); this file has ${nM} mission${nM>1?"s":""} for ${nD} deck${nD>1?"s":""} (expected ${lo}–${hi}).`);
  if(!(MISSION_TRIES>=1)) console.error("MISSION_TRIES must be 1 or more");
}
/* ----- sending (schema 2: [column name, value] pairs; null = create the column, write nothing) -----
   Column order (engine 2026-11f): per item Q<n> <type> (<pts>), A<n>, K<n> parts (tf, match, fill, order), C<n> sure
   (open item: Q<n> open: lecturer, notes, self-check, words, answer) → Auto total (84) → Confidence points → Gift (4) →
   Total (100) → [Total incl. lecturer: only with an open item] → Topics → form answers → [M2 answers, M2 right] →
   [M7 stars, M7 tries (2026-11h)] →
   Program → Item codes → Version → Language. */
function answerStr(q,r){
  if(q.type==="mcq") return r>=0?LU[r]:"-";
  if(q.type==="order") return r.map(k=>LU[k]).join("");
  if(q.type==="match"||q.type==="fill") return r.map((v,j)=>(j+1)+"-"+(v===null?"?":ll[v])).join(" ");
  if(q.type==="tf") return r.map(v=>v===null?"-":(v?"D":"Y")).join("");
  return r;
}
/* Part marks "K<n> parts" (item analysis of sub-parts): one 1/0 per tf statement, match row, fill blank, or order key pair
   (pair k = key steps k and k+1 next to each other in the student's order; the same pairs as the scoring). */
function partsStr(q,r){
  if(q.type==="order"){ const at=k=>r.indexOf(k); return q.a.slice(0,-1).map((k,j)=>at(q.a[j+1])===at(k)+1?1:0).join(""); }
  if(q.type==="tf"||q.type==="match"||q.type==="fill") return Array.from({length:nOf(q)},(_,j)=>unitOK(q,r,j)?1:0).join("");
  return null;
}
/* Item code (Q99-A, Q119-A): 6 characters made from the item's type, stem, options / rows / blanks and key, both languages.
   Any edit of these (even a typo fix) gives a new code; the explanation (why, fix), module and points do not count.
   "Item codes" = "<module>:<code>" per item, in item order (Q118-A); the item analysis pools rows by code. */
function itemCode(q){
  const s=JSON.stringify([q.type,q.q,q.o||null,q.left||null,q.segs||null,q.blanks?q.blanks.map(b=>[b.o,b.a]):null,q.a===undefined?null:q.a]);
  let h=0x811c9dc5; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; }   // FNV-1a, 32 bit
  const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let c=""; h>>>=2; for(let k=0;k<6;k++){ c+=A[h&31]; h>>>=5; } return c;
}
const itemCodes=set=>set.map(q=>q.mod+":"+itemCode(q)).join(" ");
function payloadOf(mode,rec,alias){
  if(mode==="mid") return kPayload(rec,alias);
  const set=setOf(mode), cols=[], self=selfOf(set,rec), keyed=mode!=="pre";
  set.forEach((q,i)=>{ const n=i+1, r=rec.raw.ans[i];
    if(q.type==="open"){
      cols.push([`Q${n} open: lecturer (${nf(q.pts)})`,null],[`Q${n} lecturer notes`,null]);
      cols.push([`Q${n} self-check (feedback)`,keyed?self[i]:null],[`Q${n} words`,countWords(r)],[`A${n} open answer`,r]);
    } else {
      cols.push([`Q${n} ${q.type} (${nf(q.pts)})`,rec.qs[i]],[`A${n}`,answerStr(q,r)]);
      const k=partsStr(q,r); if(k!==null) cols.push([`K${n} parts`,k]);
      if(CONFIDENCE){ const c=rec.raw.conf[i]; cols.push([`C${n} sure`,c===1?"E":c===0?"D":"-"]); }
    } });
  cols.push([`Auto total (${nf(maxOf(set))})`,rec.auto]);
  if(CONFIDENCE) cols.push(["Confidence points",confPts(set,rec)]);
  cols.push([`Gift (${GIFT})`,GIFT]);
  if(isLate(set)) lateParts(rec).forEach(p=>cols.push([`Part ${DK[p.d].key||"d"+(p.d+1)} (${nf(p.max)})`,p.tot]));   // 2026-11q: deck parts of the delayed test
  cols.push([`Total (${nf(totMax(set))})`,totalOf(set,rec)]);
  if(HAS_OPEN) cols.push([`Total incl. lecturer`,null]);   // lecturer columns only when the test has an open item
  cols.push(["Topics",topicStr(set,rec)]);
  // form columns are sent with every test (empty except after the post-test), so the column order stays fixed
  const isPost=mode==="post", isLastPost=isPost&&kd===ND-1;   // 2026-11q (Q3-A): M2 and M7 with the last deck's post-test only
  if(FEEDBACK) FB.forEach(x=>cols.push([`Feedback: ${x.k} (1-5)`,isPost?((rec.fb||{})[x.k]??""):null]));
  if(MINUTE) MP.forEach(x=>cols.push([x.k==="learned"?"Learned most":"Still unclear",isPost?((rec.mp||{})[x.k]||""):null]));
  if(M2_TASKS.length) cols.push(["M2 answers",isLastPost?m2Answers():null],["M2 right",isLastPost?m2Right():null]);   // sent with the post-test row
  if(M7_TASKS.length) cols.push(["M7 stars",isLastPost?m7StarsStr():null],["M7 tries",isLastPost?m7TriesStr():null]);   // engine 2026-11h, post-test row
  if(PROGRAMS.length>1) cols.push(["Program",prog()]);
  cols.push(["Item codes",itemCodes(set)],["Version",VERSION],["Language",LANG]);
  return {schema:2, course:MULTI?(mode==="late"?COURSE+"-late":COURSE+"-d"+(kd+1)):COURSE, alias, test:mode, cols};   // 2026-11q: tabs <COURSE>-d1 … and <COURSE>-late
}
/* 2026-12c: rec.out = the row as it is sent. It is kept in the browser from the first press of "send" (mini-quiz: from the end of
   the round) until the script answers {ok:true}, so a reload goes on sending. */
const SENDING=new WeakSet(), WAITING=new WeakSet();   // results on their way (one request per result, also when the screen is drawn again); WAITING: at least one try was not accepted
const SEND_FOR=600e3, SEND_FIRST=2e3, SEND_MAX=30e3, SEND_CUT=45e3, SEND_SPREAD=4e3;   // ms: how long the page tries; first and longest wait between two tries (each × 0.5–1.5); one request; random start of a mini-quiz round
function sendLock(on){   // send button and feedback form: closed while sending, open again when sending fails
  $("#qsend").disabled=on; document.querySelectorAll("[data-rb],[data-fb]").forEach(x=>x.disabled=on); document.querySelectorAll("[data-mp]").forEach(x=>x.readOnly=on);
}
const sendNote=rec=>{ $("#sendmsg").textContent=qt(!WAITING.has(rec)?"sending":navigator.onLine===false?"sendOff":"sendWait"); };
const saveForm=rec=>{ if(rec.out) rec.out=payloadOf(qmode,rec,rec.out.alias); saveST(); };   // the form was changed after 10 minutes without success: a later try sends the new form
function sendResult(){
  const rec=ST[curKey()]; if(!rec||rec.sent||SENDING.has(rec)||!SHEET_URL) return;
  saveST(); if(rec.sent){ renderQuiz(); return; }   // another tab has sent it
  rec.out=payloadOf(qmode,rec,myCode()); saveST(); deliver(rec,qmode==="mid"?SEND_SPREAD*Math.random():0);
}
async function postRow(row){   // true only when the script says that the row is in the Sheet
  const c=new AbortController(), cut=setTimeout(()=>c.abort(),SEND_CUT);
  try{ return (await (await fetch(SHEET_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(row),signal:c.signal})).json()).ok===true; }
  catch(err){ return false; }   // no connection, or Google's error page (the browser does not let the page read it)
  finally{ clearTimeout(cut); }
}
/* The same result in the browser's memory now. Each QR code opens a new tab, so another tab may have sent it or have newer results:
   deliver() looks here before each try and writes only this result back. */
function kept(rec){ const all=store.get(KST)||{}, key=Object.keys(ST).find(k=>ST[k]===rec), r=all[key]; return r&&r.t===rec.t?{all,key,r}:null; }
async function deliver(rec,wait){
  const here=()=>ST[curKey()]===rec&&!!$("#sendmsg"); let ok=false, left=SEND_FOR;   // here: the student can leave this result while it is sent; then the screen is not touched
  SENDING.add(rec); if(here()){ sendLock(true); sendNote(rec); }
  for(let next=SEND_FIRST;;next=Math.min(SEND_MAX,next*2)){
    if(wait) await new Promise(z=>setTimeout(z,wait));
    if(!Object.values(ST).includes(rec)) return;   // the tests were reset
    const t=Date.now(), k=kept(rec); if(k&&k.r.out) rec.out=k.r.out; ok=k&&k.r.sent?true:await postRow(rec.out); wait=next*(.5+Math.random()); left-=wait+Math.min(SEND_CUT,Date.now()-t);   // the time when the phone sleeps does not count
    if(ok||left<=0) break; WAITING.add(rec); if(here()) sendNote(rec);
  }
  SENDING.delete(rec); WAITING.delete(rec);
  if(ok){ rec.sent=true; rec.alias=rec.out.alias; delete rec.out; const k=kept(rec); if(k){ k.all[k.key]=rec; store.set(KST,k.all); } }
  if(!here()) return;
  sendLock(ok); $("#sendmsg").textContent=ok?qt("sent",{a:rec.alias}):qt("sendFail"); if(ok&&qmode==="mid") $("#qsend").hidden=true;
}
function resetCheck(){ if(location.hash!=="#test-sifirla") return; if(confirm(qt("resetQ"))){ ST={}; stKeys().forEach(m=>{ ST[m]=null; }); store.set(KST,ST); store.set(KRUN,null); kr=1; M2={}; store.set(KM2,null); M7={}; store.set(KM7,null); MR=null; m7Last=null; qmode=MODES[0]; renderModes(); } try{history.replaceState(null,"","#test");}catch(e){} }
resetCheck(); window.addEventListener("hashchange",resetCheck);
/* ----- format check for template authors: problems are listed in the browser console -----
   Rules (engine 2026-11f): all item points + 2 per automatic item (confidence) + 4 (gift) = 100;
   order: 4–7 rows and pts = 4 × (rows − 1); every item has a module (mod); tr and en have the same length. */
function checkQuiz(set,name){
  const nA=set.filter(isAuto).length, sum=r2(set.reduce((a,q)=>a+(q.pts||0),0));
  if(r2(sum+2*nA+4)!==100) console.error(`${name}: item points ${nf(sum)} + 2 × ${nA} automatic items + 4 = ${nf(r2(sum+2*nA+4))}; it must be 100 (default: 84 points in 6 automatic items)`);
  set.forEach((q,i)=>{ const err=m=>console.error(`${name}[${i}] (${q.type}): ${m}`); const L=x=>(tx(x)||[]).length;
    if(!q.pts||q.pts<=0) err("pts missing");
    if(q.type==="order"){ const n=L(q.o); if(n<4||n>7) err("order: use 4–7 rows"); if(r2(q.pts)!==4*(n-1)) err(`order: pts must be 4 × (rows − 1) = ${4*(n-1)} (4 points per consecutive pair)`); }
    if(!q.mod||!M[q.mod]) err("mod is not a module key: "+q.mod);
    ["tr","en"].forEach(lg=>{ const n=x=>x&&x[lg]?x[lg].length:-1;
      if(q.o&&q.o.tr&&n(q.o)!==q.o.tr.length) err("o."+lg+" length differs from o.tr");
      if(q.type==="fill"&&n(q.segs)!==q.blanks.length+1) err(`segs.${lg} must have ${q.blanks.length+1} pieces (one more than the blanks)`); });
    if(q.type==="mcq"&&!(q.a>=0&&q.a<L(q.o))) err("a out of range");
    if(q.type==="order"&&q.a.slice().sort((x,y)=>x-y).join()!==[...Array(L(q.o)).keys()].join()) err("a is not an order of all rows");
    if(q.type==="match"&&(q.a.length!==L(q.left)||q.a.some(k=>k<0||k>=L(q.o)))) err("a must give one option per left item");
    if(q.type==="tf"&&(q.a.length!==L(q.o)||L(q.fix)!==L(q.o))) err("a and fix need one entry per statement");
    if(q.type==="fill"&&q.blanks.some(b=>!(b.a>=0&&b.a<L(b.o)))) err("a blank answer is out of range");
    if(q.type==="open"&&L(q.rubric)<2) err("rubric needs steps");
    if(q.mods&&q.mods.some(m=>!M[m])) err("mods has an unknown module key");
    if(q.type==="order") checkOrderStem(q,i,name); });
}
/* 2026-11p: an order step must not repeat the question (handbook pp. 101, 112: no cue in the stem).
   A step "repeats" the question when at least 2/3 of its words (3+ letters, first 4 letters compared, common words left out)
   are in the question. Checked in tr and en; a warning only, because the test is a word match. */
const ORD_STOP=new Set(["the","and","for","with","into","from","that","this","are","its","after","put","correct","order","events",
  "bir","ile","için","olan","olanları","doğru","sıraya","koyun","olayları","olayı"]);
const ordWords=t=>String(t||"").toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]+/gu," ").split(" ")
  .filter(w=>w.length>=3&&!ORD_STOP.has(w)).map(w=>w.slice(0,4));
function checkOrderStem(q,i,name){
  ["tr","en"].forEach(lg=>{ const stem=new Set(ordWords(q.q&&q.q[lg])), rows=(q.o&&q.o[lg])||[];
    rows.forEach((r,k)=>{ const w=ordWords(r); if(w.length<2) return; const hit=w.filter(x=>stem.has(x)).length;
      if(hit*3>=w.length*2) console.warn(`${name}[${i}] (order, ${lg}): step "${r}" repeats the question; the question gives this step away. Start the steps after the event the question names, and keep the number of steps (points = 4 × (rows − 1)).`); }); });
}
function checkPredict(){   // M2 tasks: q and why in tr and en, a = up | down | same, set uses the module's control ids
  M2_TASKS.forEach(k=>{ const P=M[k].predict, err=x=>console.error(`M.${k}.predict: ${x}`), ids=M[k].controls.map(c=>c.id);
    if(!P.q||!P.q.tr||!P.q.en) err("q needs tr and en"); if(!P.why||!P.why.tr||!P.why.en) err("why needs tr and en");
    if(!["up","down","same"].includes(P.a)) err('a must be "up", "down" or "same"');
    Object.keys(P.set||{}).forEach(id=>{ if(!ids.includes(id)) err("set: unknown control id "+id); }); });
  if(M2_TASKS.length&&(M2_TASKS.length<2||M2_TASKS.length>3)) console.warn(`M2: the design is 2–3 prediction tasks per simulator (one per main module); this file has ${M2_TASKS.length}.`);
}
function checkDecks(){   // 2026-11q: DECKS author check (console)
  if(DECKS===null) return; if(!Array.isArray(DECKS)||!DECKS.length){ console.error("DECKS: use null (one deck) or a list of decks [{key, title:{tr,en}, QUIZ, QUIZ_MID}, …]"); return; }
  const keys=new Set();
  DECKS.forEach((D,i)=>{ const err=m=>console.error(`DECKS[${i}]: ${m}`);
    if(!D||!/^[a-z0-9]{1,8}$/.test(D.key||"")) err('key: short name, lower case letters and digits (e.g. "d1")'); else if(keys.has(D.key)) err("key used twice: "+D.key); else keys.add(D.key);
    if(!D||!D.title||!D.title.tr||!D.title.en) err("title needs tr and en");
    if(!D||!Array.isArray(D.QUIZ)||!D.QUIZ.length) err("QUIZ: the deck's pre-test and post-test items (default 6 items)"); });
}
function checkLate(){   // 2026-12b: the deck's late list for the delayed test (console)
  if(!MULTI||!TESTS.late) return;
  DK.forEach((D,i)=>{ const k=LATEK[i], n=D.QUIZ.length; if(k===n) return;
    if(D.late==null) console.warn(`DECKS[${i}].late: the delayed test uses ${k} of the deck's ${n} items; list them, e.g. late:[${D.QUIZ.slice(0,k).map((_,j)=>j+1).join(",")}] (now the first ${k} are used)`);
    else if(!lateOk(D,k)) console.error(`DECKS[${i}].late: use exactly ${k} different item numbers from 1 to ${n} (LATE_CAP ${typeof LATE_CAP==="number"?LATE_CAP:12} ÷ ${ND} decks); now the first ${k} items are used`); });
}
/* results that wait and are not on their way: after a reload, when the connection is back, when the student comes back to the page */
function resumeSending(){ if(SHEET_URL) Object.values(ST).forEach(rec=>{ if(rec&&rec.out&&!rec.sent&&!SENDING.has(rec)){ WAITING.add(rec); deliver(rec,SEND_SPREAD*Math.random()); } }); }
resumeSending(); window.addEventListener("online",resumeSending); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) resumeSending(); });
checkDecks(); checkLate(); DK.forEach((D,i)=>checkQuiz(D.QUIZ,MULTI?`DECKS[${i}].QUIZ`:"QUIZ")); if(TESTS.mid) checkMid(); checkPredict(); checkMission();
renderModes(); renderCodeBox(); testNote();
