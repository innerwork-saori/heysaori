/* result-share.js — 工具結果頁共用：結果連結、結果圖片、傳給 Saori
 * 結果放在網址 # 後面：r＝結果、t＝完成時間（分鐘，36 進位）、n＝使用者自己填的名字（可省略）。
 * 瀏覽器不會把這段送到伺服器，也不存檔。姓名與時間不可以放進 GA 事件。
 * 用法：ResultShare.mount(容器, { tool, name, note, meta, summary(), image() })，結果改變後再呼叫一次即可。
 *   c＝使用者填的補充文字（可省略，目前只有 4S 盤點的「正在面對的改變」）。
 *   meta 是用來顯示「姓名・完成時間」的元素；lang 填 'en' 時介面用英文，預設中文。
 */
const ResultShare = (function () {
  const LINE_PAGE = 'https://lin.ee/mG0aU30';
  const LINE_CHAT = 'https://line.me/R/oaMessage/%40993toxmz/?'; // 手機版 LINE：打開對話並先填好文字
  const SITE = 'lab.heysaori.com';
  const W = 1080, H = 1920, PAD = 120;
  const isMobile = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); // iPadOS

  // ─── 網址裡的結果 ──────────────────────────────────────────────────────────
  const NAME_MAX = 20;
  const NOTE_MAX = 60;
  const MINUTE = 60000;
  const clean = (s, max) => Array.from(String(s || '').replace(/\s+/g, ' ').trim()).slice(0, max).join('');

  // 回傳 { code, time, name, note }；沒有結果時回傳 null。時間不合理就當作沒有
  function read() {
    const p = new URLSearchParams(location.hash.slice(1));
    const code = p.get('r');
    if (!/^[\w.-]+$/.test(code || '')) return null;
    const t = p.get('t') || '';
    const time = /^[0-9a-z]{1,7}$/.test(t) ? parseInt(t, 36) * MINUTE : 0;
    const valid = time > Date.UTC(2026, 11, 1) && time < Date.now() + 24 * 60 * MINUTE;
    return { code, time: valid ? time : 0, name: clean(p.get('n'), NAME_MAX), note: clean(p.get('c'), NOTE_MAX) };
  }
  // 用 replaceState：不多一筆瀏覽紀錄，離開後按上一頁會回到結果
  function write({ code, time, name, note }) {
    const p = new URLSearchParams({ r: code });
    if (time) p.set('t', Math.floor(time / MINUTE).toString(36));
    if (clean(name, NAME_MAX)) p.set('n', clean(name, NAME_MAX));
    if (clean(note, NOTE_MAX)) p.set('c', clean(note, NOTE_MAX));
    history.replaceState(null, '', '#' + p);
  }
  function formatTime(time) {
    if (!time) return '';
    const d = new Date(time);
    const two = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${two(d.getMonth() + 1)}/${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
  }
  // 「小安・2027/01/02 14:35 完成」，缺哪個就省略哪個
  function metaText(lang) {
    const r = read() || {};
    const when = r.time && (lang === 'en' ? 'Completed ' + formatTime(r.time) : formatTime(r.time) + ' 完成');
    return [r.name, when].filter(Boolean).join(lang === 'en' ? ' · ' : '・');
  }
  const clear = () => history.replaceState(null, '', location.pathname + location.search);

  // ─── 結果圖片 ──────────────────────────────────────────────────────────────
  const SERIF = '"Noto Serif TC", serif';
  const SANS = '"Noto Sans TC", sans-serif';

  // 中文逐字換行，英文與數字整個字換行；標點不放在行首
  function wrap(ctx, text, width) {
    const lines = [''];
    for (const ch of text.match(/[\x21-\x7e\u2018-\u201d]+|[^]/gu) || []) {
      const cur = lines[lines.length - 1];
      if (cur && ch !== ' ' && ctx.measureText(cur + ch).width > width && !'，。、？！：；」）'.includes(ch)) lines.push(ch);
      else lines[lines.length - 1] = cur + ch;
    }
    return lines;
  }

  // spec: { title, meta, lead, names:[{text,color}], body, ask, bars:[{label,value,max,color}] }
  async function draw(spec) {
    const all = JSON.stringify(spec) + SITE + 'Saori 謝孟娟';
    // 中文字型是分段下載的，先載好這張圖會用到的字；載不到就用系統字型
    await Promise.all([`700 90px ${SERIF}`, `600 46px ${SERIF}`, `400 38px ${SANS}`]
      .map((f) => document.fonts.load(f, all).catch(() => {})));
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const circle = (x, y, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    const para = (text, font, color, y, lineHeight) => {
      ctx.font = font;
      ctx.fillStyle = color;
      wrap(ctx, text, W - PAD * 2).forEach((line) => { ctx.fillText(line, PAD, y); y += lineHeight; });
      return y;
    };

    ctx.fillStyle = '#f5f0e8';
    ctx.fillRect(0, 0, W, H);
    circle(990, 330, 250, 'rgba(212,169,106,0.38)');
    circle(40, 1500, 230, 'rgba(184,124,110,0.24)');
    ctx.textBaseline = 'alphabetic';

    const bars = spec.bars || [];
    let y = bars.length ? 300 : 440; // 沒有分數條時往下放，畫面才不會頭重腳輕
    y = para(spec.title, `400 38px ${SANS}`, '#8c8278', y, 60);
    if (spec.meta) y = para(spec.meta, `400 34px ${SANS}`, '#8c8278', y, 54);
    y += 80;
    y = para(spec.lead, `400 42px ${SANS}`, '#5c5549', y, 60) + 60;
    // 名稱太長就縮小，盡量放在一行；縮到 64 還放不下就換行
    let size = spec.names.length > 2 ? 76 : 112;
    ctx.font = `700 ${size}px ${SERIF}`;
    size = Math.max(64, Math.floor(size * Math.min(1, (W - PAD * 2) / Math.max(...spec.names.map((n) => ctx.measureText(n.text).width)))));
    y += size * 0.35;
    spec.names.forEach((n) => { y = para(n.text, `700 ${size}px ${SERIF}`, n.color, y, size * 1.35); });
    y += 10;
    if (spec.body) y = para(spec.body, `400 40px ${SANS}`, '#2e2b26', y, 72) + 50;
    if (spec.ask) y = para(spec.ask, `600 46px ${SERIF}`, '#1c1a17', y, 76);

    // 分數條固定靠下，和上面的文字長短無關
    let by = 1610 - 78 * (bars.length - 1);
    const barFont = `600 ${bars.some((b) => b.label.length > 6) ? 32 : 38}px ${SERIF}`;
    ctx.font = barFont;
    const labelW = Math.max(150, ...bars.map((b) => ctx.measureText(b.label).width)) + 40;
    const x0 = PAD + labelW, barW = W - PAD * 2 - labelW - 90;
    bars.forEach((b) => {
      ctx.font = barFont;
      ctx.fillStyle = '#1c1a17';
      ctx.fillText(b.label, PAD, by + 14);
      ctx.fillStyle = '#e4dccd';
      ctx.fillRect(x0, by - 10, barW, 20);
      ctx.fillStyle = b.color;
      ctx.fillRect(x0, by - 10, barW * b.value / b.max, 20);
      ctx.fillStyle = '#1c1a17';
      ctx.textAlign = 'right';
      ctx.fillText(String(b.value), W - PAD, by + 14);
      ctx.textAlign = 'left';
      by += 78;
    });

    ctx.fillStyle = '#d9cfbd';
    ctx.fillRect(PAD, 1710, W - PAD * 2, 2);
    ctx.font = `400 36px ${SANS}`;
    ctx.fillStyle = '#5c5549';
    ctx.fillText('Saori 謝孟娟', PAD, 1776);
    ctx.textAlign = 'right';
    ctx.fillText(SITE, W - PAD, 1776);
    return canvas;
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }
  function track(name, params) {
    if (typeof gtag === 'function') gtag('event', name, params);
  }

  const openLine = (url) => { location.href = url; };

  // ─── 文字（頁面上看得到的都在這裡）──────────────────────────────────────────
  const TEXT = {
    zh: {
      name: '你的名字（可以不填）', placeholder: '例如：小安',
      link: '複製結果連結', image: '存成圖片', line: '用 LINE 傳給 Saori',
      did: (tool, result) => `我做了「${tool}」，結果是：${result}`,
      who: (n) => `姓名：${n}`, when: (t) => `完成時間：${t}`,
      linkOk: '已複製，打開連結就能回到這份結果', linkFail: '沒有複製成功，請直接複製網址列的網址',
      lineMobile: '訊息已經填好，送出就可以了；如果是空白的，直接貼上',
      lineOk: '已複製結果，到 LINE 和 Saori 的對話貼上就可以了', lineFail: '請複製網址列的網址，貼到 LINE 給 Saori',
      making: '正在做圖片', hold: '長按下面的圖片，就能存到手機', saved: '圖片已經下載',
      imageFail: '圖片沒有做成功，可以先用螢幕截圖', alt: (tool, result) => `${tool}結果：${result}`, file: '結果'
    },
    en: {
      name: 'Your name (optional)', placeholder: 'e.g. Amy',
      link: 'Copy result link', image: 'Save as image', line: 'Send to Saori on LINE',
      did: (tool, result) => `I took the ${tool}. My result: ${result}`,
      who: (n) => `Name: ${n}`, when: (t) => `Completed: ${t}`,
      linkOk: 'Copied. Open the link to see this result again', linkFail: 'Couldn\'t copy. Please copy the URL from the address bar',
      lineMobile: 'Your message is ready to send. If it\'s blank, just paste',
      lineOk: 'Copied. Paste it into your LINE chat with Saori', lineFail: 'Please copy the URL from the address bar and paste it into LINE',
      making: 'Creating your image', hold: 'Press and hold the image below to save it', saved: 'Image downloaded',
      imageFail: 'Couldn\'t create the image. A screenshot works too', alt: (tool, result) => `${tool} result: ${result}`, file: 'result'
    }
  };

  // ─── 畫面 ──────────────────────────────────────────────────────────────────
  function mount(root, opt) {
    const T = TEXT[opt.lang === 'en' ? 'en' : 'zh'];
    const link = () => location.href;
    const message = () => {
      const r = read() || {};
      return [
        T.did(opt.name, opt.summary()),
        r.name && T.who(r.name),
        r.time && T.when(formatTime(r.time)),
        link()
      ].filter(Boolean).join('\n');
    };
    root.innerHTML = `
      <label class="rs-name">${T.name}
        <input type="text" maxlength="${NAME_MAX}" autocomplete="off" placeholder="${T.placeholder}">
      </label>
      <div class="rs-actions">
        <button type="button" class="rs-btn" data-rs="link">${T.link}</button>
        <button type="button" class="rs-btn" data-rs="image">${T.image}</button>
        <a class="rs-btn rs-btn-line" data-rs="line" target="_blank" rel="noopener">${T.line}</a>
      </div>
      <p class="rs-status" role="status" aria-live="polite"></p>
      <div class="rs-preview" hidden></div>
      <p class="rs-note">${opt.note}</p>`;
    const status = root.querySelector('.rs-status');
    const preview = root.querySelector('.rs-preview');
    const say = (t) => { status.textContent = t; };
    const showMeta = () => { if (opt.meta) opt.meta.textContent = metaText(opt.lang); };
    const nameInput = root.querySelector('.rs-name input');
    nameInput.value = (read() || {}).name || '';
    nameInput.addEventListener('input', () => {
      const r = read();
      if (!r) return;
      write({ ...r, name: nameInput.value });
      showMeta();
      preview.hidden = true; // 舊圖片上的名字已經不對了
      say('');
    });
    showMeta();
    const line = root.querySelector('[data-rs="line"]');
    line.href = LINE_PAGE; // GA 會記錄外部連結的網址，所以帶著結果的網址等點下去才組

    root.querySelector('[data-rs="link"]').addEventListener('click', async () => {
      track('result_share', { tool: opt.tool, method: 'link' });
      say(await copy(link()) ? T.linkOk : T.linkFail);
    });

    line.addEventListener('click', async (e) => {
      track('result_share', { tool: opt.tool, method: 'line' });
      const copied = copy(message());
      if (isMobile()) {
        e.preventDefault();
        openLine(LINE_CHAT + encodeURIComponent(message()));
        say(T.lineMobile);
        return;
      }
      say(await copied ? T.lineOk : T.lineFail);
    });

    const imageBtn = root.querySelector('[data-rs="image"]');
    imageBtn.addEventListener('click', async () => {
      track('result_share', { tool: opt.tool, method: 'image' });
      imageBtn.disabled = true;
      say(T.making);
      try {
        const canvas = await draw({ ...opt.image(), meta: metaText(opt.lang) });
        const img = new Image();
        img.alt = T.alt(opt.name, opt.summary());
        img.src = canvas.toDataURL('image/png');
        preview.replaceChildren(img);
        preview.hidden = false;
        if (isMobile()) {
          // IG、LINE 的內建瀏覽器常擋下載，長按存圖最穩定
          say(T.hold);
        } else {
          const a = document.createElement('a');
          a.href = img.src;
          a.download = `${opt.name}_${T.file}.png`;
          a.click();
          say(T.saved);
        }
      } catch (e) {
        say(T.imageFail);
      }
      imageBtn.disabled = false;
    });
  }

  return { read, write, clear, mount, draw };
})();
