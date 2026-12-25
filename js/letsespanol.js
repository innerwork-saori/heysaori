// 介紹頁的三題小測驗，題目取自 LetsEspañol 的範例作業
const QUESTIONS = [
  {
    prompt: '—¿Quedamos a las ocho? —___, nos vemos allí.',
    hint: '好，沒問題',
    options: ['Ojalá', 'Vale', 'Todavía'],
    answer: 'Vale',
    note: 'vale 是西班牙人整天掛在嘴邊的「好」。'
  },
  {
    prompt: 'Ya hemos terminado. ¿Nos traes la ___, por favor?',
    hint: '在餐廳吃完了，要結帳',
    options: ['cuenta', 'caña', 'terraza'],
    answer: 'cuenta',
    note: '吃完要結帳，請服務生拿 la cuenta。'
  },
  {
    prompt: '¿Vosotros ___ hambre?',
    hint: '你們餓了嗎？',
    options: ['tienen', 'tenemos', 'tenéis'],
    answer: 'tenéis',
    note: '西班牙說「你們」用 vosotros，-er 動詞結尾是 -éis。'
  }
];

function track(name, params) {
  if (typeof gtag === 'function') gtag('event', name, params || {});
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function initQuiz() {
  const body = document.getElementById('quiz-body');
  const count = document.getElementById('quiz-count');
  if (!body || !count) return;

  let index = 0;
  let score = 0;

  function showQuestion(moveFocus) {
    const q = QUESTIONS[index];
    count.textContent = `第 ${index + 1} 題，共 ${QUESTIONS.length} 題`;

    const prompt = el('p', 'quiz-prompt');
    prompt.lang = 'es';
    prompt.tabIndex = -1;
    const [before, after] = q.prompt.split('___');
    const gap = el('span', 'quiz-gap', '\u00a0');
    prompt.append(before, gap, after);

    const options = el('div', 'quiz-options');
    const result = el('div');
    result.setAttribute('aria-live', 'polite');

    q.options.forEach((option) => {
      const button = el('button', '', option);
      button.type = 'button';
      button.lang = 'es';
      button.addEventListener('click', () => showResult(q, option, options, gap, result));
      options.append(button);
    });

    body.replaceChildren(prompt, el('p', 'quiz-hint', `提示：${q.hint}`), options, result);
    if (moveFocus) prompt.focus({ preventScroll: true });
  }

  function showResult(q, picked, options, gap, result) {
    const isRight = picked === q.answer;
    if (isRight) score += 1;
    gap.textContent = q.answer;

    options.querySelectorAll('button').forEach((button) => {
      button.disabled = true;
      if (button.textContent === q.answer) button.classList.add('is-right');
      else if (button.textContent === picked) button.classList.add('is-wrong');
    });

    const verdict = el('p', isRight ? 'quiz-verdict' : 'quiz-verdict wrong');
    verdict.append(el('strong', '', isRight ? '答對了。' : `答案是 ${q.answer}。`), q.note);
    result.append(verdict);

    const isLast = index === QUESTIONS.length - 1;
    const next = el('button', 'btn btn-main', isLast ? '看結果' : '下一題');
    next.type = 'button';
    next.addEventListener('click', () => {
      index += 1;
      if (isLast) showEnd();
      else showQuestion(true);
    });
    // 放在 aria-live 外面，朗讀時只念結果
    result.after(next);
    next.focus({ preventScroll: true });
  }

  function showEnd() {
    count.textContent = '完成';
    const title = el('p', 'quiz-end', `答對 ${score} 題，共 ${QUESTIONS.length} 題`);
    title.tabIndex = -1;
    const text = el('p', 'quiz-hint', '在 LetsEspañol，答錯的題目隔天會再出現，直到你記住。範例裡還有填空、動詞變化、造句和口說。');
    const demo = el('a', 'btn btn-main', '用範例試用');
    demo.href = 'https://letsespanol.heysaori.com/';
    demo.target = '_blank';
    demo.rel = 'noopener';
    demo.addEventListener('click', () => track('letsespanol_demo_click', { position: 'quiz' }));
    const again = el('button', 'btn', '再練一次');
    again.type = 'button';
    again.addEventListener('click', () => {
      index = 0;
      score = 0;
      showQuestion(true);
    });
    body.replaceChildren(title, text, demo, again);
    title.focus({ preventScroll: true });
    track('letsespanol_quiz_done', { score });
  }

  showQuestion(false);
}

// GA：data-track 是點了什麼（app、github、guide、issues、contact），data-position 是在頁面哪裡
document.querySelectorAll('[data-track]').forEach((link) => {
  link.addEventListener('click', () => {
    track(`letsespanol_${link.dataset.track}_click`, { position: link.dataset.position });
  });
});

initQuiz();
