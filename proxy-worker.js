// Proxy riêng cho "Kho Lưu Trữ Truyện & Game" — chạy miễn phí trên Cloudflare Workers.
//
// Cách dùng (giữ nguyên như cũ):
//  1. dash.cloudflare.com → Workers & Pages → mở Worker cũ (VD: kho-proxy) → Edit code.
//  2. Xóa code cũ, dán toàn bộ file này vào, bấm Deploy. Địa chỉ Worker không đổi, trong app không cần sửa gì.
//
// Bản này thử lần lượt nhiều cách cho tới khi lấy được trang:
//  1) tải trực tiếp, giả làm Chrome máy tính (có Referer/Sec-Fetch như trình duyệt thật)
//  2) giả làm Safari trên iPhone  3) giả làm Googlebot
//  4) nhờ Jina Reader mở trang bằng trình duyệt thật (qua được trang cần JavaScript và nhiều trang chống bot)
//  5) bản lưu của Wayback Machine (chương cũ, nếu có)
// Header X-Proxy-Via (direct-chrome, direct-iphone, direct-googlebot, jina-reader, wayback) cho biết cách nào đã thành công.
//
// Tùy chọn: thêm biến JINA_KEY (Settings → Variables and Secrets, khóa miễn phí tại jina.ai)
// để cách 4 không bị giới hạn ~20 lượt/phút khi tải hàng loạt.
//
// Giới hạn thật: trang bắt đăng nhập hoặc chống bot thật gắt (captcha/Turnstile) thì không proxy nào qua được.
// Lưu ý: ai biết địa chỉ Worker của bạn cũng dùng được nó, nên đừng chia sẻ công khai.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Expose-Headers': 'X-Proxy-Via, X-Proxy-Tried'
};
const UA_CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const UA_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const UA_BOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const BLOCK_RE = /Just a moment\.\.\.|Attention Required! \| Cloudflare|cf-browser-verification|Checking your browser|Enable JavaScript and cookies to continue|_cf_chl_opt|Access Denied|Request unsuccessful\. Incapsula|captcha-delivery|Verifying you are human/i;
const TIMEOUT = 12000;

function looksBlocked(status, buf) {
  if ([401, 403, 407, 429, 451, 503].includes(status) || status >= 520) return true;
  const head = new TextDecoder('utf-8').decode(buf.slice(0, 30000));
  return buf.byteLength < 80000 && BLOCK_RE.test(head);
}

async function grab(url, init) {
  const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT), ...init });
  const buf = await res.arrayBuffer();
  return { status: res.status, type: res.headers.get('content-type') || 'text/html; charset=utf-8', buf };
}

function attempts(target, env) {
  const u = new URL(target), origin = u.origin + '/';
  const browser = (ua, referer, mobile) => ({
    headers: {
      'User-Agent': ua, Referer: referer,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
      'Upgrade-Insecure-Requests': '1',
      'Sec-Fetch-Dest': 'document', 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Site': referer === origin ? 'same-origin' : 'cross-site', 'Sec-Fetch-User': '?1',
      ...(mobile ? {} : { 'Sec-CH-UA-Platform': '"Windows"', 'Sec-CH-UA-Mobile': '?0' })
    }
  });
  const jina = { headers: { 'Accept': 'text/html', 'X-Return-Format': 'html', 'X-No-Cache': 'true', 'X-Timeout': '20', ...(env.JINA_KEY ? { Authorization: 'Bearer ' + env.JINA_KEY } : {}) } };
  return [
    ['direct-chrome', target, browser(UA_CHROME, origin, false)],
    ['direct-iphone', target, browser(UA_IPHONE, 'https://www.google.com/', true)],
    ['direct-googlebot', target, { headers: { 'User-Agent': UA_BOT, 'Accept': 'text/html,*/*;q=0.8' } }],
    ['jina-reader', 'https://r.jina.ai/' + target, jina],
    ['wayback', 'https://web.archive.org/web/2id_/' + target, { headers: { 'User-Agent': UA_CHROME } }]
  ];
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const self = new URL(request.url);
    let target = self.searchParams.get('url');
    if (!target || !/^https?:\/\//i.test(target)) return new Response('Thiếu tham số ?url=https://...', { status: 400, headers: CORS });
    try { if (new URL(target).host === self.host) throw 0; } catch (e) { return new Response('Địa chỉ không hợp lệ', { status: 400, headers: CORS }); }

    const tried = []; let last = null;
    for (const [name, url, init] of attempts(target, env || {})) {
      try {
        const r = await grab(url, init);
        if (r.buf.byteLength > 300 && !looksBlocked(r.status, r.buf)) {
          return new Response(r.buf, { status: 200, headers: { ...CORS, 'Content-Type': r.type, 'X-Proxy-Via': name, 'X-Proxy-Tried': tried.concat(name).join(' > ') } });
        }
        tried.push(`${name}[${r.status}]`);
        if (!last || last.status !== 404) last = r;   // giữ lại phản hồi 404 nếu có, để app báo "trang không tồn tại"
        if ((r.status === 404 || r.status === 410) && name === 'direct-chrome') break;   // trang thật sự không có, khỏi thử tiếp
      } catch (e) {
        tried.push(`${name}[error]`);
      }
    }
    // Không cách nào lấy được: trả lại phản hồi cuối để app báo đúng lý do (404, chống bot...)
    const body = last ? last.buf : new TextEncoder().encode('Không tải được: ' + tried.join(' > '));
    return new Response(body, { status: last ? (last.status === 200 ? 502 : last.status) : 502, headers: { ...CORS, 'Content-Type': last ? last.type : 'text/plain; charset=utf-8', 'X-Proxy-Tried': tried.join(' > ') } });
  }
};
