/* career-4s.js — 轉換期 4S 盤點
 * 流程：15 題（情境 4、自我 4、支持 4、策略 3），每題 1–5 分，一次一題。
 * 各面向取平均（題數不同，不能直接比總分），平均最低的就是最需要補的那一塊。
 * 結果頁三步：選一句最像自己的慌張（分數最低的幾題）→ 選 5 分鐘、15 分鐘或這週的行動 → 選哪一天做。
 * 盤點本身純前端計算，不存檔；分數與選擇放在網址 # 後面，讓使用者自己保存或傳給 Saori（js/result-share.js）。
 * GA 只記開始、完成、最弱面向、選了多大的行動與分享方式，不含使用者輸入的文字。
 */

// ─── 內容 ────────────────────────────────────────────────────────────────────
// 每題的 5 分都代表「這是幫助你的資源」，1 分代表「這在拖住你」。
// fear：這一題分數低時，可能在慌的事（結果頁讓使用者自己選）。
// steps：依序是 5 分鐘、15 分鐘、這週。act 做什麼，done 怎樣算完成，say 可以直接傳出去的話（選填，
//   {change} 會換成使用者填的改變），link 相關工具（選填）。情境裡改變不了的事，行動要落在還能動的地方。
const FS_AREAS = [
  {
    key: 'situation',
    name: '這件事本身',
    theory: '情境 Situation',
    weak: '讓你慌的，多半是這個改變本身：來得突然、時機不巧，或看不到什麼時候會結束。這不代表你能力不夠，是這一局本來就比較難。',
    questions: [
      { q: '這個改變，是你自己選的嗎？', low: '完全是被迫的', high: '完全是我選的',
        fear: '這件事不是我選的，我覺得什麼都決定不了',
        steps: [
          { act: '寫下這件事裡你還能決定的三件小事，例如哪天談、先告訴誰、下班後做什麼。', done: '紙上有三件事，再小都算。' },
          { act: '從還能決定的事裡挑一件，現在就決定，並告訴一個會受影響的人。', done: '決定了一件事，而且有一個人知道。' },
          { act: '約主管或負責的人談一次，問清楚哪些還能調整。', done: '問到一個明確的答案，就算答案是「不能調整」。',
            say: '關於這次的改變，我想先弄清楚哪些已經確定、哪些還能調整。\n這週可以給我 15 分鐘嗎？' }
        ] },
      { q: '它來的時間點好嗎？', hint: '想想同一時間，你手上還有沒有別的壓力。', low: '偏偏挑最亂的時候', high: '來得正是時候',
        fear: '事情全擠在一起，我不知道要先顧哪一個',
        steps: [
          { act: '把現在壓著你的事全部寫下來，圈出這週不做也不會出事的。', done: '至少圈出一件。' },
          { act: '挑一件可以晚點做的事，傳訊息延後，或請人接手。', done: '訊息已經送出。',
            say: '這陣子手上的事比較多，這件事我想延到下週再處理，可以嗎？' },
          { act: '空出一個晚上，不處理任何跟這個改變有關的事。', done: '那個晚上真的沒有打開它。' }
        ] },
      // 持續時間（Duration）：不管還在觀望、正在離開或已進新環境都答得出來
      { q: '這段不確定的日子會持續多久，你心裡有底嗎？', low: '完全不知道要多久', high: '大概知道何時會穩下來',
        fear: '我不知道這種日子什麼時候會結束',
        steps: [
          { act: '在行事曆訂一個「到那天再看看」的日期，例如一個月後。', done: '行事曆上有這個日期。' },
          { act: '寫下一個月後要看的兩個訊號，例如收到幾個面試、上班前還會不會緊張。', done: '兩個訊號都看得出「有」或「沒有」。' },
          { act: '找一位知道進度的人，問清楚接下來的時程。', done: '知道下一個確定的日期，或知道現在還沒有日期。',
            say: '想請問這件事接下來的時程，目前有哪些日期已經確定了？' }
        ] },
      { q: '你以前走過類似的改變嗎？', hint: '換工作、換角色、換領域都算。', low: '完全沒有', high: '有，而且走過來了',
        fear: '我沒遇過這種事，怕自己撐不過去',
        steps: [
          { act: '想一次你換到新環境的經驗，換學校、搬家也算，寫下當時最怕什麼。', done: '寫下一句就好。' },
          { act: '寫下那次幫到你的兩個做法，圈一個這次也能用的。', done: '圈出一個。' },
          { act: '挑一個以前對你有用的做法，這週真的用一次。', done: '用過一次，不管有沒有效。' }
        ] }
    ]
  },
  {
    key: 'self',
    name: '你自己',
    theory: '自我 Self',
    weak: '這段時間你對自己比較沒把握。剛進入新角色時懷疑自己很常見，不等於你做不到。',
    questions: [
      { q: '你有多少把握能撐過這一段？', low: '幾乎沒把握', high: '很有把握',
        fear: '我不確定自己撐不撐得住',
        steps: [
          { act: '寫下今天做完的兩件事，回一封信也算。', done: '寫下兩件。' },
          { act: '翻出一則別人謝謝你或稱讚你的訊息，存到找得到的地方。', done: '下次沒把握時，你知道去哪裡看。' },
          { act: '連續五天，下班前各記兩件做完的事。', done: '記滿三天就算。' }
        ] },
      { q: '想到接下來的日子，你的心情比較接近哪一邊？', low: '很怕出錯', high: '期待能學到東西',
        fear: '我很怕做錯，怕別人發現我不行',
        steps: [
          { act: '把最怕發生的事寫成一句話，再寫「如果真的發生，我會先＿＿」。', done: '兩句都寫下來。' },
          { act: '挑一件怕做錯的事，先做一小段，請一個你信任的人看。', done: '有一個人看過。',
            say: '我先做了一小段，還沒做完。\n想請你幫我看看方向對不對，五分鐘就好。' },
          { act: '問主管或同事一個你一直不敢問的問題。', done: '問出口了。' }
        ] },
      // 價值（Values）：問的是「知不知道自己在乎什麼」，還沒有方向的人也能回答
      { q: '你清楚自己在工作上最在乎什麼嗎？', hint: '例如成就感、穩定、自由、學習、陪家人的時間。', low: '很模糊，說不上來', high: '很清楚',
        fear: '我不知道自己要什麼，選哪個都怕選錯',
        steps: [
          { act: '寫下最近一次覺得「今天還不錯」的時候，你正在做什麼。', done: '寫下一個場景。' },
          { act: '玩一次「撕不掉的那一頁」，看看最後你留下哪一張紙條。', done: '寫下那張紙條上的話。', link: { href: 'torn-page.html', text: '打開撕不掉的那一頁' } },
          { act: '挑出工作上你最在乎的一件事，用它檢查這週要做的一個決定。', done: '說得出「我選這個，因為我在乎＿＿」。' }
        ] },
      { q: '你分得清目前需要補充的是技能，還是對自己的信心嗎？', low: '一團亂，說不清', high: '很清楚需要什麼',
        fear: '我說不清楚自己是真的不會，還是只是沒信心',
        steps: [
          { act: '把擔心的事分成兩欄：「真的不會」和「會，但沒把握」。', done: '兩欄加起來有三件事。' },
          { act: '挑一件真的不會的事，找一個教學，或一個會的人。', done: '存下一個連結或一個名字。' },
          { act: '挑一件會但沒把握的事，這週做一次。', done: '做完一次，好不好都算。' }
        ] }
    ]
  },
  {
    key: 'support',
    name: '身邊的人',
    theory: '支持 Support',
    weak: '你現在比較像一個人在扛。能問的人、能靠的後援還不夠，或是其實有，但你還沒開口。',
    questions: [
      { q: '家人或伴侶，理解你現在的狀況嗎？', low: '不理解，或幫不上忙', high: '很理解也很支持',
        fear: '身邊的人不懂我在煩什麼，我也不知道怎麼說',
        steps: [
          { act: '寫下你希望家人怎麼幫你，只寫一件，例如「先聽我講完」。', done: '寫成一句話。' },
          { act: '傳訊息給家人或伴侶，說出你現在的狀況。', done: '訊息已經送出。',
            say: '我最近在面對{change}，心裡有點亂。\n不用幫我想辦法，今天晚上聽我說十分鐘就好。' },
          { act: '找一個晚上，和對方好好聊一次這件事。', done: '說出了「我希望你怎麼幫我」。' }
        ] },
      { q: '有沒有走過這條路的人可以讓你問？', hint: '前輩、導師、資深同事都算。', low: '一個都沒有', high: '有，而且問得到',
        fear: '這條路沒有人可以問，我只能自己猜',
        steps: [
          { act: '寫下三個可能走過類似的路的人，不熟的也算。', done: '寫下三個名字。' },
          { act: '傳訊息給一位走過類似路的人，約一次短短的請教。', done: '訊息已經送出，對方還沒回也算。',
            say: '最近我在面對{change}，想到你也走過類似的路。\n方便找 20 分鐘，聽你說說當時怎麼過來的嗎？' },
          { act: '和一位走過的人聊 20 分鐘，問：「你當時最慌的是什麼？」', done: '聊完後，寫下一個對方當時的做法。' }
        ] },
      { q: '課程、社群、諮詢或存款，這類後援夠用嗎？', low: '幾乎沒有', high: '很夠',
        fear: '萬一出了狀況，我沒有後路',
        steps: [
          { act: '算一下存款能撐幾個月：存款除以每個月的固定開銷。', done: '有一個數字。' },
          { act: '查一個用得上的資源，例如社群、課程、政府的就業服務。', done: '存下一個連結或一支電話。' },
          { act: '報名一個用得上的課程或社群，或打一通電話問清楚。', done: '報名了，或問到一個答案。' }
        ] },
      { q: '需要幫忙的時候，你開得了口嗎？', low: '很難開口', high: '很自然就問了',
        fear: '我需要幫忙，可是開不了口',
        steps: [
          { act: '寫下一個別人五分鐘就能回答的小問題。', done: '寫成一句問句。' },
          { act: '把問題傳給你最不尷尬的那個人。', done: '訊息已經送出，對方還沒回也算。',
            say: '想請教你一個小問題，有空再回就好：＿＿' },
          { act: '請人幫一個小忙。', done: '對方知道你需要什麼。' }
        ] }
    ]
  },
  {
    key: 'strategy',
    name: '你的做法',
    theory: '策略 Strategies',
    weak: '你手上的應對方法還不夠多。動手處理、換個角度看、照顧壓力，三種都要有一點才撐得久。',
    questions: [
      { q: '你有在動手處理這件事嗎？', hint: '例如問人、學新東西、改履歷、排每天的計畫。', low: '還沒開始', high: '持續在做',
        fear: '我一直在想，卻什麼都還沒做',
        steps: [
          { act: '把一直在拖的那件事，切出 15 分鐘做得完的一小步。', done: '這一步是一個動作，例如「打開履歷，改第一段」。' },
          { act: '設 15 分鐘的鬧鐘，現在就做一小步，例如改履歷的第一段。', done: '鬧鐘響了就停，沒做完也算。' },
          { act: '在行事曆排兩個 30 分鐘，處理一直在拖的那件事。', done: '兩次都有打開來做。' }
        ] },
      { q: '你能換個角度看這件事嗎？', hint: '例如把它當成學習的機會，或接受自己慢慢上手。', low: '很難，一直往壞處想', high: '常常可以',
        fear: '我一直往壞處想，停不下來',
        steps: [
          { act: '寫下一直在轉的那句話，在旁邊寫「目前真的發生的是＿＿」。', done: '兩句都寫下來。' },
          { act: '把「我要一次做到好」改成「這週先做到＿＿」，寫清楚做到哪裡。', done: '看得出這週做到哪裡可以停。' },
          { act: '找一個人說這件事，請對方告訴你他看到什麼。', done: '聽到一個你沒想過的看法。',
            say: '我最近在面對{change}，一直往壞處想。\n想聽聽你怎麼看，方便聊 15 分鐘嗎？' }
        ] },
      { q: '你有在照顧自己的壓力嗎？', hint: '運動、休息、做喜歡的事、找人說說都算。', low: '完全沒有', high: '固定在做',
        fear: '我已經很累了，但不敢停下來',
        steps: [
          { act: '放下手機，喝杯水，看窗外五分鐘。', done: '五分鐘內沒有看手機。' },
          { act: '出門走 15 分鐘，不聽跟工作有關的內容。', done: '走完回來。' },
          { act: '在行事曆排三個 30 分鐘給自己，什麼都不做也可以。', done: '至少有一次真的用在自己身上。' }
        ] }
    ]
  }
];

const FS_SCALE = [1, 2, 3, 4, 5];
const FS_SIZES = ['5 分鐘', '15 分鐘', '這週'];
const FS_FEAR_AT = 3;    // 3 分以下才列進「可能在慌的事」
const FS_FEAR_FIRST = 3; // 先給幾句
const FS_DAYS = 7;       // 可以選今天起的幾天
const FS_STRONG_AT = 4; // 平均 4 分以上：穩
const FS_OK_AT = 3;     // 3 分以上：還可以；以下：偏弱
const FS_ADVANCE_DELAY = 260; // 點選後停一下再跳題，讓人看見自己選了什麼

// 把題目攤平成一維，方便一次一題往前往後
const FS_FLAT = FS_AREAS.flatMap((area, a) =>
  area.questions.map((question, i) => ({ areaIdx: a, qIdx: i, question }))
);

// ─── 狀態 ────────────────────────────────────────────────────────────────────
const state = {
  step: 0,
  answers: new Array(FS_FLAT.length).fill(null),
  change: '',
  finishedAt: 0,
  pick: null,     // 選了哪一句慌張（FS_FLAT 的索引）
  size: null,     // 選了哪個行動（FS_SIZES 的索引）
  day: null,      // 選了哪一天（YYYYMMDD）
  showAll: false, // 是否展開其他句
  planSent: false // 這次盤點是否已記過 career_4s_plan
};
let advanceTimer = null;

const el = (id) => document.getElementById(id);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── 計算（不碰 DOM）────────────────────────────────────────────────────────
function areaAnswers(areaIdx) {
  return FS_FLAT.map((item, n) => (item.areaIdx === areaIdx ? state.answers[n] : null))
    .filter((v) => v !== null);
}

function areaAverage(areaIdx) {
  const list = areaAnswers(areaIdx);
  return list.reduce((sum, v) => sum + v, 0) / list.length;
}

function statusOf(avg) {
  if (avg >= FS_STRONG_AT) return '穩';
  if (avg >= FS_OK_AT) return '還可以';
  return '偏弱';
}

// 回傳 { averages, weakest: [areaIdx…], strongest: [areaIdx…] }，同分時並列
function summarize() {
  const averages = FS_AREAS.map((_, a) => areaAverage(a));
  const min = Math.min(...averages);
  const max = Math.max(...averages);
  const idxOf = (target) => averages.map((v, a) => (v === target ? a : -1)).filter((a) => a >= 0);
  return { averages, weakest: idxOf(min), strongest: idxOf(max), min, max };
}

// 可能在慌的事：分數低的在前，同分時先列比較短的那隻腳
function fearList(averages) {
  return FS_FLAT.map((item, n) => n)
    .filter((n) => state.answers[n] <= FS_FEAR_AT)
    .sort((a, b) => state.answers[a] - state.answers[b]
      || averages[FS_FLAT[a].areaIdx] - averages[FS_FLAT[b].areaIdx]
      || a - b);
}

// ─── 日期：YYYYMMDD ──────────────────────────────────────────────────────────
function dayCode(date) {
  return String(date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate());
}
function dayLabel(code) {
  const date = new Date(+code.slice(0, 4), +code.slice(4, 6) - 1, +code.slice(6));
  return `${date.getMonth() + 1}/${date.getDate()}（${'日一二三四五六'[date.getDay()]}）`;
}
function nextDays() {
  const now = new Date();
  return Array.from({ length: FS_DAYS }, (_, i) => dayCode(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)));
}

// ─── 結果 ↔ 網址（見 result-share.js）────────────────────────────────────────
// 15 個分數，後面接選了哪一題＋哪個行動，再接日期，例如 423543542132432-9b-20270105；還沒選的就省略
function encodeResult() {
  return state.answers.join('')
    + (state.pick === null ? '' : `-${state.pick}${state.size === null ? '' : 'abc'[state.size]}`)
    + (state.day ? `-${state.day}` : '');
}
function decodeResult(code) {
  const m = /^([1-5]{15})(?:-(\d{1,2})([abc])?(?:-(20\d{6}))?)?$/.exec(code || '');
  if (!m) return null;
  const answers = m[1].split('').map(Number);
  const pick = m[2] === undefined ? null : Number(m[2]);
  if (pick !== null && (pick >= FS_FLAT.length || answers[pick] > FS_FEAR_AT)) return null;
  const size = m[3] ? 'abc'.indexOf(m[3]) : null;
  let day = m[4] || null;
  if (day && (size === null || dayCode(new Date(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6))) !== day)) day = null;
  return { answers, pick, size, day };
}
function saveToLink() {
  const saved = ResultShare.read() || {};
  ResultShare.write({ code: encodeResult(), time: state.finishedAt, name: saved.name, note: state.change });
}

function formatScore(avg) {
  return avg.toFixed(1);
}

// ─── GA ──────────────────────────────────────────────────────────────────────
function track(name, params) {
  if (typeof gtag === 'function') gtag('event', name, params || {});
}
// 點了預約諮詢（事件名稱與其他職涯工具相同，用頁面網址分辨來源）
document.addEventListener('click', (e) => {
  const link = e.target.closest && e.target.closest('a[href]');
  if (!link) return;
  const href = link.getAttribute('href');
  if (href.indexOf('booking.html') >= 0) track('booking_click');
  else if (href.indexOf('lin.ee') >= 0) track('line_contact_click');
});

// ─── 畫面 ────────────────────────────────────────────────────────────────────
function showPanel(id) {
  ['fs-home', 'fs-quiz', 'fs-result'].forEach((p) => { el(p).hidden = p !== id; });
}

// 焦點給 target（讓鍵盤與螢幕閱讀器接上），畫面捲到 scrollTarget
function focusTop(target, scrollTarget = target) {
  target.focus({ preventScroll: true });
  scrollTarget.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

function renderProgress() {
  el('fs-progress').innerHTML = FS_AREAS.map((area, a) =>
    '<span class="fs-progress-area" style="flex:' + area.questions.length + '">' +
    FS_FLAT.map((item, n) => {
      if (item.areaIdx !== a) return '';
      const cls = n < state.step ? 'is-done' : n === state.step ? 'is-current' : '';
      return `<i class="${cls}"></i>`;
    }).join('') + '</span>'
  ).join('');
  el('fs-progress').setAttribute('aria-label', `第 ${state.step + 1} 題，共 ${FS_FLAT.length} 題`);
}

function renderQuestion() {
  const { areaIdx, question } = FS_FLAT[state.step];
  const chosen = state.answers[state.step];

  el('fs-part').textContent = `${FS_AREAS[areaIdx].name}　第 ${state.step + 1} 題，共 ${FS_FLAT.length} 題`;
  el('fs-question').textContent = question.q;
  el('fs-hint').textContent = question.hint || '';
  el('fs-hint').hidden = !question.hint;
  el('fs-end-low').textContent = question.low;
  el('fs-end-high').textContent = question.high;

  el('fs-scale').innerHTML = FS_SCALE.map((v) => {
    const on = chosen === v;
    const end = v === 1 ? `，${question.low}` : v === 5 ? `，${question.high}` : '';
    return `<button type="button" class="fs-score${on ? ' is-on' : ''}" data-v="${v}" aria-pressed="${on}" aria-label="${v} 分${end}">${v}</button>`;
  }).join('');

  el('fs-prev').disabled = state.step === 0;
  el('fs-next').disabled = chosen === null;
  el('fs-next').textContent = state.step === FS_FLAT.length - 1 ? '看結果' : '下一題';
}

function renderStep() {
  renderProgress();
  renderQuestion();
}

function renderResult() {
  const sum = summarize();
  const allStrong = sum.min >= FS_STRONG_AT;
  const allTied = sum.max === sum.min;

  const echo = el('fs-change-echo');
  echo.hidden = !state.change;
  echo.textContent = state.change ? `你正在面對：${state.change}` : ''; // textContent：使用者輸入不進 innerHTML

  renderFears(sum);
  renderPlan();

  el('fs-legs').innerHTML = FS_AREAS.map((area, a) => {
    const avg = sum.averages[a];
    const weak = !allStrong && !allTied && sum.weakest.includes(a);
    return `<li class="fs-leg${weak ? ' is-weak' : ''}">
      <span class="fs-leg-slot" aria-hidden="true"><span class="fs-leg-bar" style="height:${avg / 5 * 100}%"></span></span>
      <span class="fs-leg-name">${area.name}</span>
      <span class="fs-leg-score">${formatScore(avg)}</span>
      <span class="fs-leg-status">${statusOf(avg)}</span>
    </li>`;
  }).join('');

  const names = (list) => list.map((a) => `「${FS_AREAS[a].name}」`).join('和');
  el('fs-weak-desc').textContent = allTied ? '四個面向的分數相同，沒有哪一隻特別短。'
    : allStrong ? '' : sum.weakest.map((a) => FS_AREAS[a].weak).join('');
  el('fs-strong').hidden = allTied;
  if (!allTied) {
    el('fs-strong').textContent = `你目前較有把握的是${names(sum.strongest)}。可以運用這份資源，支持自己照顧其他面向。`;
  }

  renderShare(sum);
  return sum;
}

// 第一步：說出在慌什麼
function renderFears(sum) {
  const list = fearList(sum.averages);
  const calm = list.length === 0;
  el('fs-fear-title').textContent = calm ? '你現在站得很穩' : '哪一句最像你現在的感覺？';
  el('fs-fear-lead').textContent = calm
    ? '15 題都在 4 分以上，照現在的步調走就好。之後覺得慌的時候，再回來看一次。'
    : '這幾句來自你分數最低的題目。選一句，再看看可以先做什麼。';
  const shown = state.showAll ? list : list.slice(0, FS_FEAR_FIRST);
  if (state.pick !== null && !shown.includes(state.pick)) shown.push(state.pick);
  el('fs-fears').innerHTML = shown.map((n) =>
    `<button type="button" class="fs-choice${state.pick === n ? ' is-on' : ''}" data-fear="${n}" aria-pressed="${state.pick === n}">${FS_FLAT[n].question.fear}</button>`
  ).join('');
  el('fs-more').hidden = state.showAll || list.length <= shown.length;
}

// 第二步選行動，第三步選哪一天
function renderPlan() {
  const question = state.pick === null ? null : FS_FLAT[state.pick].question;
  const step = question && state.size !== null ? question.steps[state.size] : null;

  el('fs-plan').hidden = !question;
  if (!question) return;
  el('fs-steps').innerHTML = question.steps.map((item, i) =>
    `<button type="button" class="fs-choice${state.size === i ? ' is-on' : ''}" data-size="${i}" aria-pressed="${state.size === i}"><span class="fs-choice-size">${FS_SIZES[i]}</span><span>${item.act}</span></button>`
  ).join('');

  el('fs-step-detail').hidden = !step;
  if (!step) return;
  el('fs-step-done').textContent = step.done;
  el('fs-step-say').hidden = !step.say;
  // textContent：使用者輸入不進 innerHTML
  el('fs-say-text').textContent = step.say
    ? step.say.replace('{change}', () => (state.change ? `「${state.change}」` : '一個工作上的改變')) : '';
  el('fs-say-msg').textContent = '';
  el('fs-step-link').hidden = !step.link;
  if (step.link) {
    el('fs-step-link').href = step.link.href;
    el('fs-step-link').textContent = step.link.text;
  }

  // 從舊連結打開時，原本選的那天可能已經過了，還是要顯示出來
  const days = nextDays();
  if (state.day && !days.includes(state.day)) days.unshift(state.day);
  const today = dayCode(new Date());
  el('fs-days').innerHTML = days.map((code) =>
    `<button type="button" class="fs-day${state.day === code ? ' is-on' : ''}" data-day="${code}" aria-pressed="${state.day === code}">${code === today ? '今天' : dayLabel(code)}</button>`
  ).join('');
  el('fs-card').hidden = !state.day;
  if (state.day) el('fs-card-text').textContent = `${dayLabel(state.day)}，${planText(step)}`;
}

function planText(step) {
  return `${state.size === 2 ? '這一天開始' : `花 ${FS_SIZES[state.size]}`}：${step.act}`;
}

function renderShare(sum) {
  const question = state.pick === null ? null : FS_FLAT[state.pick].question;
  const step = question && state.size !== null ? question.steps[state.size] : null;
  const when = state.day ? `${dayLabel(state.day)}，` : '';
  const shortest = sum.weakest.length === FS_AREAS.length ? '四隻腳一樣長'
    : sum.weakest.map((a) => FS_AREAS[a].name).join('、');
  ResultShare.mount(el('fs-share'), {
    tool: 'career_4s',
    name: '轉換期 4S 盤點',
    note: '連結裡有 15 題的分數、你選的行動和日期、完成時間，還有你填的名字和正在面對的改變。網站不會另外存檔，但拿到連結的人都看得到。',
    meta: el('fs-meta'),
    summary: () => [
      question ? `我在慌的是「${question.fear}」` : `最短的是「${shortest}」`,
      step && `我打算：${when}${planText(step)}`,
      state.change && `正在面對的改變：${state.change}`
    ].filter(Boolean).join('\n'),
    image: () => ({
      title: '轉換期 4S 盤點',
      lead: question ? '我在慌的是' : '現在比較需要照顧的是',
      names: [{ text: question ? question.fear : shortest, color: '#a8543a' }],
      body: step ? `${when}${planText(step)}` : '',
      ask: step ? `做到這樣就算完成：${step.done}` : '',
      bars: FS_AREAS.map((area, a) => ({
        label: area.name, value: formatScore(sum.averages[a]), max: 5, color: sum.weakest.includes(a) ? '#a8543a' : '#1c1a17'
      }))
    })
  });
}

// 選了一句慌張、一個行動或一天之後：更新畫面與連結，焦點留在原本那一格
function updateChoice(selector) {
  saveToLink();
  renderResult();
  const again = el('fs-result').querySelector(selector);
  if (again) again.focus({ preventScroll: true });
  if (state.day && !state.planSent) {
    state.planSent = true;
    track('career_4s_plan', { size: ['5min', '15min', 'week'][state.size] });
  }
}

function resetChoices() {
  state.pick = null;
  state.size = null;
  state.day = null;
  state.showAll = false;
  state.planSent = false;
}

// 網址帶著結果時（重新整理、按上一頁回來、打開別人傳的連結）直接顯示結果
function openFromLink() {
  const saved = ResultShare.read();
  const result = saved && decodeResult(saved.code);
  if (!result) return;
  resetChoices();
  Object.assign(state, result, { change: saved.note, finishedAt: saved.time, planSent: true });
  renderResult();
  showPanel('fs-result');
  focusTop(el('fs-fear-title'), el('fs-result'));
}

// ─── 事件 ────────────────────────────────────────────────────────────────────
function handleStart() {
  state.step = 0;
  state.answers.fill(null);
  state.change = el('fs-change').value.trim();
  resetChoices();
  ResultShare.clear();
  showPanel('fs-quiz');
  renderStep();
  focusTop(el('fs-question'), el('fs-quiz'));
  track('career_4s_start');
}

function goNext() {
  clearTimeout(advanceTimer);
  if (state.answers[state.step] === null) return;
  if (state.step < FS_FLAT.length - 1) {
    state.step += 1;
    renderStep();
    el('fs-question').focus({ preventScroll: true });
    return;
  }
  state.finishedAt = Date.now();
  saveToLink();
  const sum = renderResult();
  showPanel('fs-result');
  focusTop(el('fs-fear-title'), el('fs-result'));
  track('career_4s_complete', { weakest: sum.weakest.map((a) => FS_AREAS[a].key).join(',') });
}

function goPrev() {
  clearTimeout(advanceTimer);
  if (state.step === 0) return;
  state.step -= 1;
  renderStep();
  el('fs-question').focus({ preventScroll: true });
}

function handleScore(value) {
  state.answers[state.step] = value;
  renderQuestion();
  // 重繪後把焦點放回同一格，鍵盤操作才不會掉
  const again = el('fs-scale').querySelector(`[data-v="${value}"]`);
  if (again) again.focus({ preventScroll: true });
  clearTimeout(advanceTimer);
  advanceTimer = setTimeout(goNext, FS_ADVANCE_DELAY);
}

function handleAgain() {
  ResultShare.clear();
  showPanel('fs-home');
  focusTop(el('fs-home'));
}

function init() {
  if (!el('fs-start') || !el('fs-scale')) return;
  el('fs-home').tabIndex = -1;
  el('fs-start').addEventListener('click', handleStart);
  el('fs-next').addEventListener('click', goNext);
  el('fs-prev').addEventListener('click', goPrev);
  el('fs-again').addEventListener('click', handleAgain);
  el('fs-change').addEventListener('keydown', (e) => { if (e.key === 'Enter') handleStart(); });
  el('fs-scale').addEventListener('click', (e) => {
    const btn = e.target.closest('.fs-score');
    if (btn) handleScore(Number(btn.dataset.v));
  });
  el('fs-fears').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fear]');
    if (!btn) return;
    const n = Number(btn.dataset.fear);
    if (n !== state.pick) { state.pick = n; state.size = null; state.day = null; }
    updateChoice(`[data-fear="${n}"]`);
  });
  el('fs-more').addEventListener('click', () => {
    state.showAll = true;
    renderFears(summarize());
    el('fs-fears').querySelectorAll('.fs-choice')[FS_FEAR_FIRST].focus({ preventScroll: true });
  });
  el('fs-steps').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-size]');
    if (!btn) return;
    state.size = Number(btn.dataset.size);
    updateChoice(`[data-size="${state.size}"]`);
  });
  el('fs-days').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-day]');
    if (!btn) return;
    state.day = btn.dataset.day;
    updateChoice(`[data-day="${state.day}"]`);
  });
  el('fs-say-copy').addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(el('fs-say-text').textContent); } catch (err) { ok = false; }
    el('fs-say-msg').textContent = ok ? '已複製' : '沒有複製成功，請直接選取文字';
  });
  window.addEventListener('hashchange', openFromLink);
  openFromLink();
}

init();
