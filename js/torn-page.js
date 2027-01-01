/* ── 內容（要改文字只改這一段）──────────────────────────
   類型名稱與情境為自行撰寫；每種類型在完整版出現 7 次、現場版 2 次。 */
const TYPES = {
  craft:  {name:'磨刀的人',     desc:'你在意把一件事做到很深。別人覺得夠好了，你還想再磨一下。', cost:'有時候，你會為了守住手藝，錯過更大的舞台。', ask:'如果沒有人看得出差別，你還會想把它做好嗎？'},
  lead:   {name:'掌舵的人',     desc:'你想站在能做決定的位置，帶一群人去到某個地方。', cost:'有時候，你會離自己原本喜歡的工作越來越遠。', ask:'你想帶大家去的地方，是誰想去的？'},
  free:   {name:'自己排路線的人', desc:'你可以很努力，但想自己決定怎麼走、什麼時候走。', cost:'有時候，自由的另一面是沒有人幫你接住。', ask:'你想離開的是這份工作，還是被安排的感覺？'},
  steady: {name:'先鋪好地板的人', desc:'腳下踩得穩，你才有力氣想別的事。', cost:'有時候，地板鋪好了，你卻忘了原本想走去哪裡。', ask:'要多穩，你才會覺得可以了？'},
  build:  {name:'從空地蓋起的人', desc:'看到一塊空地，你會忍不住想像上面可以有什麼。', cost:'有時候，蓋好之後的日子，反而讓你坐不住。', ask:'你想留下的是那個作品，還是「這是我做的」？'},
  serve:  {name:'為了誰而做的人', desc:'知道這件事幫到了誰，你就有理由繼續。', cost:'有時候，你照顧了很多人，最後才輪到自己。', ask:'如果對方沒有說謝謝，這件事對你還成立嗎？'},
  climb:  {name:'專挑難題的人',  desc:'太順的路你會分心，卡住的地方反而讓你醒過來。', cost:'有時候，解開了，你就不知道接下來要做什麼。', ask:'你是喜歡這道題，還是喜歡解開它的自己？'},
  life:   {name:'把生活留在桌上的人', desc:'工作是生活的一部分，你不想讓它把整張桌子占滿。', cost:'有時候，你得看著別人先往前走。', ask:'你說的「生活」，最近一次出現是什麼時候？'}
};
/* 4 章，每章 7 題。8 種類型兩兩都對上一次，所以每種類型會出現 7 次。
   quick:1 的 8 題是講座現場版，每種類型出現 2 次。 */
const CHAPTERS = [
  {name:'有人來找你', rounds:[
    {quick:1, q:'主管想升你帶人。代價是每天開會，很少再碰你最拿手的工作。', a:['craft','留在原本的位置，把這門功夫練得更深'], b:['lead','接下來，試試看帶一群人往前走']},
    {quick:1, q:'有人想長期找你接案，但下半年的收入說不準。', a:['free','去接案，時間終於是自己的'], b:['steady','先留在每個月都會準時入帳的地方']},
    {q:'一間很有名的工作室找你。師傅手藝頂尖，但幾點來、怎麼做都有規定。', a:['craft','進去，跟最厲害的人學'], b:['free','不去，寧可用自己的方法慢慢摸']},
    {quick:1, q:'朋友要從零開始做一個品牌，問你要不要一起。', a:['steady','祝福他，我想守住現在安穩的日子'], b:['build','一起去，想看看空地能長出什麼']},
    {quick:1, q:'你很佩服的前輩願意親自教你，條件是每個週末都要到。', a:['life','謝謝他，週末我想留給自己和家人'], b:['craft','去，這種學功夫的機會很少']},
    {q:'公司要開新分部，請你去當負責人，成敗還不知道。', a:['lead','去，帶一支自己的隊伍'], b:['steady','不去，留在運作多年的總部']},
    {q:'你的專長快被新工具取代了。公司願意把你轉到不會被裁的部門。', a:['craft','留在原本的領域，想辦法做到更好'], b:['steady','轉過去，先確定明年還有位子']}
  ]},
  {name:'只能選一個', rounds:[
    {quick:1, q:'兩份工作同時找上你，薪水一樣。', a:['lead','能拍板的位置，但行程由會議決定'], b:['free','一個人作業，做什麼、何時做都自己排']},
    {q:'下一季只能進修一個方向。', a:['craft','把已經會的那一項學到頂'], b:['climb','挑一個完全不懂、聽說很難的']},
    {quick:1, q:'兩個案子只能選一個。', a:['serve','做法很普通，但用的人會當面跟你說謝謝'], b:['climb','沒有人解得開，解開了也沒幾個人知道']},
    {q:'公司讓你自己挑一種上班方式。', a:['free','沒有固定時間，但工作和休假常常混在一起'], b:['life','時間固定，六點一到就完全離線']},
    {q:'手上的作品還差一點點，這時冒出一個全新的點子。', a:['craft','先把手上這件磨到滿意'], b:['build','先去試新點子，趁它還熱']},
    {q:'部門要重新分組，你可以先選。', a:['steady','熟悉的業務，閉著眼睛也能做好'], b:['climb','沒有人做成過的題目，失敗機率一半']},
    {q:'一場比賽有兩組找你。', a:['build','做一個沒人想過的小東西'], b:['climb','破解一道多年沒人解開的題']}
  ]},
  {name:'代價來了', rounds:[
    {quick:1, q:'公司最棘手的專案問你接不接。接了，三個月都趕不上晚餐。', a:['climb','接，這種題目不是每天都有'], b:['life','不接，晚餐那張桌子我想在']},
    {q:'有人願意投資你的點子，但每個月都要向他報告。', a:['free','不拿，沒有人管比較重要'], b:['build','拿，先讓它真的蓋起來']},
    {q:'升上總監，手機就得二十四小時開著。', a:['lead','接，有些事坐在那裡才推得動'], b:['life','不接，下班後的手機想放進抽屜']},
    {q:'今年最難的任務，每一步都要照總部的規定走。', a:['free','放棄，綁手綁腳我做不來'], b:['climb','接，規定再多也想解開它']},
    {q:'一份保證十年的工作，但要搬到離家很遠的城市。', a:['steady','搬，十年不用擔心很難得'], b:['life','不搬，想留在熟悉的人身邊']},
    {q:'有人想買下你的小生意，條件是你留下來管理更大的團隊。', a:['lead','賣，去帶那個大團隊'], b:['build','不賣，回去想下一個新產品']},
    {q:'你的點子終於有人買單，接下來半年每晚都得趕工。', a:['build','趕，想看它長大的樣子'], b:['life','慢慢來，晚上的時間不拿去換']}
  ]},
  {name:'有人在等你', rounds:[
    {quick:1, q:'你突然多出半年，可以做任何一件事。', a:['build','做出一個世界上還沒有的東西'], b:['serve','加入一個小團隊，陪一群人度過難關']},
    {q:'專案卡住了，大家都在等。', a:['lead','先分配工作，讓每個人動起來'], b:['climb','關上門，自己把最難的那段解開']},
    {q:'對方急著要用。你知道再給一週，成果會更好。', a:['craft','爭取一週，交出自己認可的東西'], b:['serve','今天就交，先解他的急']},
    {q:'一個你很認同的團體缺人手，但每週時間固定，不能改。', a:['free','不排固定班，能幫忙的時候再去'], b:['serve','加入，他們需要有人每週都在']},
    {q:'今年的預算只夠做一件事，由你決定。', a:['lead','讓團隊擴編，以後能做更大的事'], b:['serve','先幫眼前最需要的那幾個人']},
    {q:'一個你很想幫的單位請你去上班，約聘一年，之後不知道。', a:['steady','留在正職，用假日去幫忙'], b:['serve','去，這一年能陪到很多人']},
    {q:'朋友這陣子常在半夜打來，談工作上的難關。', a:['serve','接起來，他現在需要有人聽'], b:['life','明天再回，先好好睡一覺']}
  ]}
];
/* ─────────────────────────────────────────────── */

const app = document.getElementById('app');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
let steps = [], answers = [], clock = null;   // answers[i] 對應 steps[i]：題目存 'a'/'b'，挑選頁存被留下的題目步驟編號

const slipOf = i => steps[i].round[answers[i]];   // [類型, 紙條文字]

function paint(html, keepScroll){
  clearInterval(clock);
  app.innerHTML = html;
  const h = app.querySelector('h2');
  h.tabIndex = -1;
  if (keepScroll) return;
  h.focus({preventScroll:true});
  app.scrollIntoView({block:'start'});
}
function start(firstLoad){
  ResultShare.clear();
  paint(`<h2>先選一個長度</h2>
    <p class="lead">完整版分成 4 章，適合自己慢慢玩。現場版比較短，適合和一群人一起玩。</p>
    <p class="facts">不用登入，網站不會存下你的答案。</p>
    <div class="row"><button class="btn" id="full">完整版：28 題，約 8 分鐘</button>
    <button class="btn ghost" id="quick">現場版：8 題，約 3 分鐘</button></div>`, firstLoad === true);
  document.getElementById('full').onclick = () => begin(false);
  document.getElementById('quick').onclick = () => begin(true);
}
function track(name, params){
  if (typeof gtag === 'function') gtag('event', name, params || {});
}
function begin(quick){
  track('torn_page_start', {mode: quick ? 'quick' : 'full'});
  steps = []; answers = [];
  if (quick) {
    const rs = CHAPTERS.flatMap(c => c.rounds).filter(r => r.quick);
    rs.forEach((round,n) => steps.push({round, label:`第 ${n+1} 題，共 ${rs.length} 題`, from:0}));
    steps.push({final:true, from:rs.map((_,n)=>n)});
  } else {
    const keeps = [];
    CHAPTERS.forEach((c,ci) => {
      const from = steps.length;
      c.rounds.forEach((round,n) => steps.push({round, label:`第 ${ci+1} 章，${c.name}（${n+1}／${c.rounds.length}）`, from}));
      keeps.push(steps.length);
      steps.push({keep:true, label:`第 ${ci+1} 章的最後一頁`, from:c.rounds.map((_,n)=>from+n)});
    });
    steps.push({final:true, keeps});
  }
  next();
}
function next(){
  const s = steps[answers.length];
  if (!s) return result();
  s.round ? ask(s) : choose(s);
}
function goBack(){ if (answers.length) { answers.pop(); next(); } else start(); }

function ask(s){
  const i = answers.length, r = s.round;
  let busy = false;
  const kept = []; for (let n=i-1; n>=s.from; n--) kept.push(slipOf(n)[1]);
  paint(`<p class="count">${s.label}</p>
    <h2>${r.q}</h2>
    <div class="slips">
      <button class="slip" data-k="a">${r.a[1]}</button>
      <button class="slip" data-k="b">${r.b[1]}</button>
    </div>
    <button class="back">回上一頁</button>
    ${kept.length?`<ul class="kept" aria-label="這一章留下的紙條">${kept.map((t,n)=>`<li class="${n?'':'new'}">${t}</li>`).join('')}</ul>`:''}`);
  app.querySelectorAll('.slip').forEach(b => b.onclick = () => {
    if (busy) return; busy = true;
    app.querySelectorAll('.slip').forEach(x => x.classList.add(x===b?'keep':'toss'));
    setTimeout(() => { answers.push(b.dataset.k); next(); }, calm.matches ? 0 : 480);
  });
  app.querySelector('.back').onclick = () => { if (!busy) goBack(); };
}
function choose(s){
  const from = s.keeps ? s.keeps.map(k => answers[k]) : s.from;
  paint(`<p class="count">${s.final ? '最後一頁' : s.label}</p>
    <h2>${s.final ? '這些是你留下的。如果只能留一張，哪一張撕不掉？' : '這一章只能帶走一張，你想留哪一張？'}</h2>
    <div class="pages">${from.map(n=>`<button class="page" data-n="${n}">${slipOf(n)[1]}</button>`).join('')}</div>
    <button class="back">回上一頁</button>`);
  app.querySelectorAll('.page').forEach(p => p.onclick = () => { answers.push(+p.dataset.n); next(); });
  app.querySelector('.back').onclick = goBack;
}
/* ── 結果 ↔ 網址（見 result-share.js）─────────────────
   完整版 f-題號選項-八種類型各留下幾次，例如 f-12a-43251670；現場版只有 q-題號選項。
   題號是全部題目由上往下數（從 0 開始），所以上線後不要調換題目順序，不然舊連結會對到別張紙條。 */
const ROUNDS = CHAPTERS.flatMap(c => c.rounds);
const KINDS = Object.keys(TYPES);
const PER_TYPE = 7;   // 完整版每種類型出現的次數

function currentResult(){
  const i = answers[answers.length-1], full = steps.some(s => s.keep), count = {};
  steps.forEach((s,n) => { if (s.round) { const k = slipOf(n)[0]; count[k] = (count[k]||0)+1; } });
  return {full, n:ROUNDS.indexOf(steps[i].round), k:answers[i], count};
}
const encode = r => `${r.full?'f':'q'}-${r.n}${r.k}` + (r.full ? '-' + KINDS.map(k => r.count[k]||0).join('') : '');
function decode(code){
  const m = /^(?:q-(\d{1,2})([ab])|f-(\d{1,2})([ab])-([0-7]{8}))$/.exec(code || '');
  if (!m) return null;
  const full = !!m[5], n = +(full ? m[3] : m[1]), k = full ? m[4] : m[2], count = {};
  if (!ROUNDS[n] || (!full && !ROUNDS[n].quick)) return null;
  if (full) {
    [...m[5]].forEach((c,i) => { if (+c) count[KINDS[i]] = +c; });
    if (Object.values(count).reduce((a,b) => a+b, 0) !== ROUNDS.length || !count[ROUNDS[n][k][0]]) return null;
  }
  return {full, n, k, count};
}

function pattern(t, count){
  const max = Math.max(...Object.values(count));
  const top = Object.keys(count).filter(k => count[k] === max);
  const times = `${PER_TYPE} 次裡留下了 ${count[t]} 次`;
  if (top.includes(t)) return `它出現的 ${times}，${top.length>1?'是你最常留下的其中一種':'也是你最常留下的'}。`;
  return `它出現的 ${times}。你更常留下的是${top.map(k=>`「${TYPES[k].name}」`).join('、')}，最後撕不掉的卻是這一張。想想看，差別在哪裡？`;
}
function result(){
  const r = currentResult();
  track('torn_page_complete', {mode: r.full ? 'full' : 'quick'});
  ResultShare.write({code: encode(r), time: Date.now()});
  showResult(r, false);
}
// 網址帶著結果時（重新整理、按上一頁回來、打開別人傳的連結）直接顯示結果
function openFromLink(){
  const saved = ResultShare.read(), r = saved && decode(saved.code);
  if (r) showResult(r, true);
  return !!r;
}
function showResult(r, fromLink){
  const slip = ROUNDS[r.n][r.k], t = slip[0], x = TYPES[t];
  paint(`<p class="count" id="meta" aria-live="off"></p>
    <p class="count">${fromLink?'撕不掉的是':'你撕不掉的是'}「${slip[1]}」</p>
    <h2>${x.name}</h2>
    <p class="lead">${x.desc}</p>
    <p class="cost">${x.cost}</p>
    ${r.full ? `<p class="cost">${pattern(t, r.count)}</p>` : ''}
    <p class="ask">${x.ask}</p>
    <p>在講座現場的話，和旁邊的人各說 3 分鐘。</p>
    <div class="row"><button class="btn timer" id="timer">開始 3 分鐘</button>
      <button class="btn ghost" id="again">${fromLink?'自己玩一次':'再玩一次'}</button></div>
    <div class="sub"><h3>留下這份結果</h3><div id="share"></div></div>
    <div class="sub"><p>想帶同事、學生或社群一起玩這一頁？</p>
      <div class="row"><a class="btn ghost" href="https://heysaori.com/speaking/">邀請 Saori 演講與工作坊</a>
      <a class="btn ghost" href="booking.html">一對一諮詢</a></div></div>
    <p class="note">這是用來開啟對話的小練習，不是心理測驗。構想受 Edgar Schein 的職業錨理論啟發，情境與類型名稱為自行撰寫。</p>`);
  ResultShare.mount(document.getElementById('share'), {
    tool: 'torn_page',
    name: '撕不掉的那一頁',
    note: `連結裡有你最後留下的那張紙條、${r.full ? '每種類型留下的次數、' : ''}完成時間，還有你填的名字。網站不會另外存檔，但拿到連結的人都看得到。`,
    meta: document.getElementById('meta'),
    summary: () => `${x.name}（${slip[1]}）`,
    image: () => ({title:'撕不掉的那一頁', lead:`我撕不掉的是「${slip[1]}」`, names:[{text:x.name, color:'#8b6f47'}], body:x.desc + x.cost, ask:x.ask})
  });
  document.getElementById('again').onclick = start;
  document.getElementById('timer').onclick = e => {
    const b = e.currentTarget, end = Date.now() + 180000;
    clearInterval(clock);
    const tick = () => { const s = Math.max(0, Math.ceil((end-Date.now())/1000));
      b.textContent = s ? `還有 ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}` : '時間到，再來 3 分鐘';
      if (!s) clearInterval(clock); };
    tick(); clock = setInterval(tick, 250);
  };
}
// 只記錄點了哪個入口，不記錄作答內容
app.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a) return;
  const name = a.href.includes('/speaking/') ? 'speaking_click' : a.href.includes('booking.html') ? 'booking_click' : 'line_contact_click';
  track(name, {from: 'torn_page'});
});
window.addEventListener('hashchange', openFromLink);
if (!openFromLink()) start(true);
