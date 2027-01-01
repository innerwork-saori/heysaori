/* work-style.js — 個人風格檢核表
 * 流程：12 個工作情境，每題依序點兩個反應：最先做的 +2、接著做的 +1，累計四種風格的分數。
 * 題目、選項與類型說明皆為自行撰寫。純前端計算，不存檔、不送出；四種分數、完成時間和使用者自填的名字會放在網址 # 後面（見 result-share.js）。
 */

// ─── 題庫 ────────────────────────────────────────────────────────────────────
// 每題四個反應各對應一種風格：U 先看懂、P 先排好、T 先試做、A 先問人
const WS_QUESTIONS = [
  { q: '主管丟來一個你沒做過的案子。',
    U: '先弄清楚這個案子為什麼要做', P: '先把要做的事列出來，排好日期', T: '先做一個粗糙的版本看看', A: '先去找做過類似案子的人聊聊' },
  { q: '會議開了四十分鐘，還沒有結論。',
    U: '把大家講不清楚的地方問明白', P: '提醒剩下的時間，把議題排個順序', T: '提議先挑一個做法，試一週再說', A: '請還沒開口的人也說說看' },
  { q: '新工具上線，下個月全公司都要用。',
    U: '先讀說明，了解它和舊的差在哪裡', P: '先想好資料怎麼搬、哪一天切換', T: '直接打開來按按看', A: '問問同事最擔心哪個部分' },
  { q: '客戶臨時說，方向要改。',
    U: '追問是什麼事情讓他們改變想法', P: '重排時程，看哪些地方會受影響', T: '當天就改一小段給他們看', A: '先打電話，聽聽對方現在急不急' },
  { q: '你要教新來的同事一件工作。',
    U: '先講這件事的來龍去脈', P: '給他一份照著做就會的步驟', T: '讓他先動手，卡住了再教', A: '先聊聊他以前做過什麼、怕什麼' },
  { q: '成果出來了，數字比預期差很多。',
    U: '一筆一筆往回找，看問題出在哪裡', P: '回頭檢查流程，看漏掉了哪一步', T: '換個做法，馬上再跑一次', A: '找一起做的人，說說各自看到的狀況' },
  { q: '星期五下午，突然多出兩個小時。',
    U: '讀那篇存了很久、一直沒看的資料', P: '清掉待辦，把下週先排好', T: '玩一個一直想試的新點子', A: '約同事喝杯咖啡，聊聊近況' },
  { q: '兩個同事為了做法僵住了。',
    U: '把兩邊的理由攤開來比較', P: '訂出期限，還有最後怎麼決定', T: '兩種都先小規模做做看', A: '分別聽他們說，讓氣氛緩下來' },
  { q: '你下週要上台分享。',
    U: '先確定自己真的懂要講的內容', P: '先排出大綱，算好每段幾分鐘', T: '先講一遍給自己聽，邊講邊改', A: '先打聽台下是誰，想聽什麼' },
  { q: '手上同時有三件急事。',
    U: '先想哪一件影響最大', P: '排出時段，一件一件完成', T: '挑一件馬上能動的，先做再說', A: '問問三邊的人，誰可以等一下' },
  { q: '公司宣布組織要調整。',
    U: '想弄懂為什麼是現在調整', P: '先整理手上的工作，準備好交接', T: '趁這個機會提一個新的做法', A: '先關心身邊的人有沒有受影響' },
  { q: '一個做了很久的案子，終於結束了。',
    U: '想想這一次到底學到了什麼', P: '把檔案收好，下次找得到', T: '已經開始想下一個要做什麼', A: '謝謝一起做的人，約大家吃飯' }
];

const WS_POINTS = [2, 1]; // 最先做的、接著做的
const WS_MAX_PER_TYPE = WS_QUESTIONS.length * WS_POINTS[0];

const WS_TYPES = {
  U: {
    label: '先看懂',
    name: '先看懂的人',
    trait: '你要知道事情為什麼是這樣，才能放心往前走。大家急著開始時，你常常是問出關鍵問題的那一位。',
    pro: '能看出真正卡住的地方',
    con: '想得太久，別人以為你還沒開始',
    ask: '這件事要懂到幾分，你才願意動手？',
    low: '你比較少先停下來問原因。下次動手前，可以多問一句：「這件事到底要解決什麼？」'
  },
  P: {
    label: '先排好',
    name: '先排好的人',
    trait: '事情有了順序，你就安心了。一團亂的案子到你手上，會慢慢變成一張看得懂的清單。',
    pro: '說好的事情，會準時完成',
    con: '計畫被打亂時，容易跟著心煩',
    ask: '上一次計畫被打亂，後來真的變糟了嗎？',
    low: '你比較少先排順序。下次事情一多，可以先寫下三件事和各自的期限，再開始做。'
  },
  T: {
    label: '先試做',
    name: '先試做的人',
    trait: '與其討論，你寧可先做一個出來看看。很多事是因為你先動了，大家才知道可不可行。',
    pro: '能讓停住的事情動起來',
    con: '新的開始很多，收尾常常留給別人',
    ask: '手上開了頭的事，哪一件最值得你做完？',
    low: '你比較少先動手試。下次想得差不多時，可以先花三十分鐘做一個很粗糙的版本。'
  },
  A: {
    label: '先問人',
    name: '先問人的人',
    trait: '你會先注意到人。誰還沒說話、誰最近很累，你通常比別人早知道，事情也因此比較好談。',
    pro: '大家願意跟你說真話',
    con: '顧著別人，自己的意見最後才說',
    ask: '最近一次，你把自己的意見吞回去，是什麼事？',
    low: '你比較少先問身邊的人。下次決定之前，可以先找一個會受影響的人聊五分鐘。'
  }
};
const WS_ORDER = ['U', 'P', 'T', 'A'];

// 合作對象：怎麼認出這種人（look）、下次可以先說的話（say）
const WS_PARTNERS = {
  U: { look: '一直問為什麼', say: '「我先講為什麼要做這件事。你聽完，覺得哪裡還不清楚？」' },
  P: { look: '一直催進度', say: '「我星期三先給你初稿，星期五定稿。這樣排可以嗎？」' },
  T: { look: '沒講完就動手', say: '「你先試半天，下午我們一起看結果，再決定要不要繼續。」' },
  A: { look: '總要先問大家', say: '「你覺得這件事會影響到誰？我們先一起去問那個人。」' }
};
// 兩種風格碰在一起時容易卡住的地方，鍵依 WS_ORDER 的順序組合
const WS_PAIRS = {
  UU: '你們都想先弄懂，討論很深，卻可能一直沒有人開始動手。',
  UP: '一個還在問為什麼，一個已經在排日期。一邊覺得太趕，一邊覺得怎麼還沒定案。',
  UT: '一個想先想清楚，一個想先做了再說。一邊覺得對方太衝，一邊覺得對方在拖。',
  UA: '一個在談事情的道理，一個在想大家的感受。一邊覺得沒講到重點，一邊覺得有點冷。',
  PP: '你們都有自己的排法，累的常常是要照誰的順序走。',
  PT: '一個照計畫走，一個邊做邊改。一邊覺得說好的又變了，一邊覺得被綁住。',
  PA: '一個急著把時間定下來，一個想先問過大家。一邊覺得進度卡住，一邊覺得沒有人被問到。',
  TT: '你們都動得很快，事情開了很多頭，最後不知道誰要收尾。',
  TA: '一個已經動手了，一個還在顧慮其他人。一邊覺得綁手綁腳，一邊覺得沒被告知。',
  AA: '你們都很顧慮對方，真正不同意的地方，可能兩個人都沒說出口。'
};

// ─── 狀態 ────────────────────────────────────────────────────────────────────
const state = {
  idx: 0,
  answers: WS_QUESTIONS.map(() => []), // 每題依序存兩個風格代號
  score: null // 做完或從連結打開時的四種分數
};

const el = (id) => document.getElementById(id);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── 狀態變更與計分 ──────────────────────────────────────────────────────────
function resetQuiz() {
  state.idx = 0;
  state.answers = WS_QUESTIONS.map(() => []);
}

// 再點一次取消；已經選滿兩個時不動作
function toggleOption(type) {
  const picked = state.answers[state.idx];
  const at = picked.indexOf(type);
  if (at >= 0) picked.splice(at, 1);
  else if (picked.length < WS_POINTS.length) picked.push(type);
  else {
    renderCount('已經選了兩個，點一下可以取消');
    return;
  }
  renderOptions();
  renderCount();
}

function totalScore() {
  const score = { U: 0, P: 0, T: 0, A: 0 };
  state.answers.forEach((picked) => picked.forEach((t, n) => { score[t] += WS_POINTS[n]; }));
  return score;
}

// 分數 ↔ 網址（依 WS_ORDER，例如 5-6-17-8）；數字對不起來就當作沒有結果
const encodeScore = (score) => WS_ORDER.map((t) => score[t]).join('-');
function decodeScore(code) {
  if (!/^\d{1,2}(-\d{1,2}){3}$/.test(code || '')) return null;
  const nums = code.split('-').map(Number);
  const total = WS_QUESTIONS.length * (WS_POINTS[0] + WS_POINTS[1]);
  if (nums.some((n) => n > WS_MAX_PER_TYPE) || nums.reduce((a, b) => a + b, 0) !== total) return null;
  return Object.fromEntries(WS_ORDER.map((t, i) => [t, nums[i]]));
}

function typesAt(score, value) {
  return WS_ORDER.filter((t) => score[t] === value);
}
const pairKey = (a, b) => WS_ORDER.filter((t) => t === a || t === b).join('').padEnd(2, a);
const topTypes = (score) => typesAt(score, Math.max(...Object.values(score)));
const lowTypes = (score) => typesAt(score, Math.min(...Object.values(score)));

// 每題換一個起點、每四題換一次方向，讓每種風格在四個位置各出現三次
function optionOrder(idx) {
  const shift = idx % WS_ORDER.length;
  const order = WS_ORDER.slice(shift).concat(WS_ORDER.slice(0, shift));
  return Math.floor(idx / WS_ORDER.length) % 2 ? order.reverse() : order;
}

// ─── 畫面 ────────────────────────────────────────────────────────────────────
function showPanel(id) {
  ['ws-home', 'ws-quiz', 'ws-result'].forEach((p) => { el(p).hidden = p !== id; });
}

// 焦點給 target（讓鍵盤與螢幕閱讀器接上），畫面捲到 scrollTarget（預設同一個）
function focusTop(target, scrollTarget = target) {
  target.focus({ preventScroll: true });
  scrollTarget.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

function renderProgress() {
  el('ws-progress').innerHTML = WS_QUESTIONS.map((_, n) => {
    const cls = n < state.idx ? 'is-done' : n === state.idx ? 'is-current' : '';
    return `<i class="${cls}"></i>`;
  }).join('');
  el('ws-progress').setAttribute('aria-label', `第 ${state.idx + 1} 題，共 ${WS_QUESTIONS.length} 題`);
}

function renderOptions() {
  const item = WS_QUESTIONS[state.idx];
  const picked = state.answers[state.idx];
  el('ws-grid').innerHTML = optionOrder(state.idx).map((t) => {
    const at = picked.indexOf(t);
    const mark = at < 0 ? '' : at === 0 ? '先' : '再';
    return `<button type="button" class="ws-opt${at >= 0 ? ' is-on' : ''}" data-t="${t}" aria-pressed="${at >= 0}"><span class="ws-opt-mark">${mark}</span>${item[t]}</button>`;
  }).join('');
}

function renderCount(warning) {
  const n = state.answers[state.idx].length;
  const count = el('ws-count');
  count.classList.toggle('is-warn', Boolean(warning));
  count.textContent = warning || ['點你最先會做的', '再點接著會做的', '選好了'][n];
  el('ws-next').disabled = n !== WS_POINTS.length;
}

function renderQuestion() {
  renderProgress();
  el('ws-set-label').textContent = `第 ${state.idx + 1} 題，共 ${WS_QUESTIONS.length} 題`;
  el('ws-question').textContent = WS_QUESTIONS[state.idx].q;
  el('ws-back').textContent = state.idx ? '上一題' : '回說明';
  el('ws-next').textContent = state.idx === WS_QUESTIONS.length - 1 ? '看結果' : '下一題';
  renderOptions();
  renderCount();
}

function renderResult(fromLink) {
  const score = state.score;
  const top = topTypes(score);
  const low = lowTypes(score);

  el('ws-top').innerHTML = top.map((t) => {
    const x = WS_TYPES[t];
    return `<article class="ws-type" data-type="${t}">
      <h2 class="ws-type-name">${x.name}</h2>
      <p class="ws-type-trait">${x.trait}</p>
      <dl class="ws-type-points">
        <div><dt>別人可以靠你</dt><dd>${x.pro}</dd></div>
        <div><dt>自己要留意</dt><dd>${x.con}</dd></div>
      </dl>
      <p class="ws-type-ask">${x.ask}</p>
    </article>`;
  }).join('');

  el('ws-bars').innerHTML = WS_ORDER.map((t) => {
    const pct = Math.round(score[t] / WS_MAX_PER_TYPE * 100);
    return `<li class="ws-bar" id="ws-bar-${t}" data-type="${t}">
      <span class="ws-bar-name">${WS_TYPES[t].label}</span>
      <span class="ws-bar-track"><span class="ws-bar-fill" style="width:${pct}%"></span></span>
      <span class="ws-bar-score">${score[t]}</span>
    </li>`;
  }).join('');

  renderPartner(null);
  renderShare(top);
  el('ws-result-label').textContent = fromLink ? '這份結果是' : '你通常是';
  el('ws-again').textContent = fromLink ? '自己做一次' : '再做一次';

  // 四種同分時沒有「最少」可言
  el('ws-low').hidden = top.length === WS_ORDER.length;
  el('ws-low-text').innerHTML = low.map((t) => `<p class="ws-note">${WS_TYPES[t].low}</p>`).join('');
  return top;
}

// 選了合作對象後，說明兩個人容易卡在哪裡；自己同分時，每一種各列一句
function renderPartner(type) {
  el('ws-partner-list').innerHTML = WS_ORDER.map((t) =>
    `<button type="button" class="ws-partner-btn${t === type ? ' is-on' : ''}" data-t="${t}" aria-pressed="${t === type}">${WS_PARTNERS[t].look}</button>`
  ).join('');
  if (!type) {
    el('ws-partner-text').innerHTML = '';
    return;
  }
  const mine = topTypes(state.score);
  el('ws-partner-text').innerHTML = mine.map((t) =>
    `<p class="ws-partner-why">${mine.length > 1 ? `<b>你${WS_TYPES[t].label}時：</b>` : ''}${WS_PAIRS[pairKey(t, type)]}</p>`
  ).join('') + `<p class="ws-note">下次可以先這樣說</p><p class="ws-partner-say">${WS_PARTNERS[type].say}</p>`;
}

function renderShare(top) {
  const names = top.map((t) => WS_TYPES[t].name);
  const color = (t) => getComputedStyle(el('ws-top').querySelector(`[data-type="${t}"]`) || el(`ws-bar-${t}`)).getPropertyValue('--type').trim();
  ResultShare.mount(el('ws-share'), {
    tool: 'work_style',
    name: '個人風格檢核表',
    note: '連結和圖片裡有四種分數、完成時間，還有你填的名字。網站不會另外存檔，但拿到連結的人都看得到。',
    meta: el('ws-result-meta'),
    summary: () => names.join('、'),
    image: () => ({
      title: '個人風格檢核表',
      lead: '事情來了，我通常是',
      names: top.map((t) => ({ text: WS_TYPES[t].name, color: color(t) })),
      body: top.length === 1 ? WS_TYPES[top[0]].trait : '',
      ask: top.length === 1 ? WS_TYPES[top[0]].ask : '',
      bars: WS_ORDER.map((t) => ({ label: WS_TYPES[t].label, value: state.score[t], max: WS_MAX_PER_TYPE, color: color(t) }))
    })
  });
}

// ─── GA 事件 ─────────────────────────────────────────────────────────────────
// 只送事件名稱與結果類型，不送姓名、Email 或使用者寫的文字。GA 會自動帶頁面網址。
function track(name, params) {
  if (typeof gtag === 'function') gtag('event', name, params || {});
}
// 點了預約諮詢（booking.html）或 LINE 聯繫 Saori
document.addEventListener('click', function (e) {
  const link = e.target.closest && e.target.closest('a[href]');
  if (!link) return;
  const href = link.getAttribute('href');
  if (href.indexOf('booking.html') >= 0) track('booking_click');
  else if (href.indexOf('lin.ee') >= 0 || href.indexOf('line.me') >= 0) track('line_contact_click');
});

// ─── 事件 ────────────────────────────────────────────────────────────────────
function handleStart() {
  resetQuiz();
  showPanel('ws-quiz');
  renderQuestion();
  focusTop(el('ws-question'));
  track('work_style_start');
}

function handleNext() {
  if (state.answers[state.idx].length !== WS_POINTS.length) return;
  if (state.idx === WS_QUESTIONS.length - 1) {
    state.score = totalScore();
    ResultShare.write({ code: encodeScore(state.score), time: Date.now() });
    const top = renderResult(false);
    showPanel('ws-result');
    focusTop(el('ws-top'), el('ws-result'));
    track('work_style_complete', { type: top.map((t) => WS_TYPES[t].name).join(',') });
    return;
  }
  state.idx += 1;
  renderQuestion();
  focusTop(el('ws-question'));
}

function handleBack() {
  if (state.idx === 0) {
    handleAgain();
    return;
  }
  state.idx -= 1;
  renderQuestion();
  focusTop(el('ws-question'));
}

function handleAgain() {
  ResultShare.clear();
  showPanel('ws-home');
  focusTop(el('ws-home'));
}

// 網址帶著結果時（重新整理、按上一頁回來、打開別人傳的連結）直接顯示結果
function openFromLink() {
  const saved = ResultShare.read();
  const score = saved && decodeScore(saved.code);
  if (!score) return;
  state.score = score;
  renderResult(true);
  showPanel('ws-result');
  focusTop(el('ws-top'), el('ws-result'));
}

function init() {
  if (!el('ws-start') || !el('ws-grid')) return;
  el('ws-home').tabIndex = -1;
  el('ws-start').addEventListener('click', handleStart);
  el('ws-next').addEventListener('click', handleNext);
  el('ws-back').addEventListener('click', handleBack);
  el('ws-again').addEventListener('click', handleAgain);
  el('ws-partner-list').addEventListener('click', (e) => {
    const btn = e.target.closest('.ws-partner-btn');
    if (!btn) return;
    renderPartner(btn.dataset.t);
    el('ws-partner-list').querySelector(`[data-t="${btn.dataset.t}"]`).focus({ preventScroll: true });
  });
  el('ws-grid').addEventListener('click', (e) => {
    const opt = e.target.closest('.ws-opt');
    if (!opt) return;
    const type = opt.dataset.t;
    toggleOption(type);
    // 重繪後把焦點放回同一格，鍵盤操作才不會掉
    el('ws-grid').querySelector(`[data-t="${type}"]`).focus({ preventScroll: true });
  });
  window.addEventListener('hashchange', openFromLink);
  openFromLink();
}

init();
