/* line-resources.js — 職涯探索工具頁的「加 LINE 免費領取」
 * 手機：打開和 Saori 的 LINE 對話，並先填好關鍵字，送出後由 LINE 後台自動回應。
 * 電腦：複製關鍵字，連結照常打開加好友頁。
 * LINE_CHAT 和 js/result-share.js 相同，官方帳號 ID 有變動時兩邊一起改。
 */
(function () {
  const LINE_CHAT = 'https://line.me/R/oaMessage/%40993toxmz/?';
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); // iPadOS
  const status = document.querySelector('.line-status');
  const say = (text) => { if (status) status.textContent = text; };

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  document.querySelectorAll('.line-item').forEach((item) => {
    const keyword = item.dataset.keyword;
    if (isMobile) {
      item.href = LINE_CHAT + encodeURIComponent(keyword);
      item.removeAttribute('target'); // 同一頁打開，手機才會直接跳到 LINE
    }
    item.addEventListener('click', async () => {
      if (typeof gtag === 'function') gtag('event', 'line_resource_click', { resource: keyword });
      if (isMobile) {
        say(`到 LINE 送出「${keyword}」就會收到`);
        return;
      }
      const copied = await copy(keyword);
      say(copied ? `已複製「${keyword}」，加好友後貼到對話送出就會收到` : `加好友後，在對話輸入「${keyword}」就會收到`);
    });
  });
})();
