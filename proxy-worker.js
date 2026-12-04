// Proxy riêng cho "Kho Lưu Trữ Truyện & Game" — chạy miễn phí trên Cloudflare Workers.
//
// Cách dùng:
//  1. Vào dash.cloudflare.com → Workers & Pages → Create → Create Worker → đặt tên (VD: kho-proxy).
//  2. Bấm Edit code, xóa code mẫu, dán toàn bộ file này vào, bấm Deploy.
//  3. Copy địa chỉ Worker (dạng https://kho-proxy.TEN-BAN.workers.dev) rồi dán vào app,
//     ở 📥 Lấy từ link → ⚙️ Máy chủ trung gian, theo mẫu:
//        https://kho-proxy.TEN-BAN.workers.dev/?url={url}
//
// Lưu ý: ai biết địa chỉ Worker của bạn cũng dùng được nó, nên đừng chia sẻ công khai.
// Trang có chống bot mạnh (Cloudflare "Just a moment...") vẫn có thể chặn.

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': '*'
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    const target = new URL(request.url).searchParams.get('url');
    if (!target || !/^https?:\/\//i.test(target)) {
      return new Response('Thiếu tham số ?url=https://...', { status: 400, headers: cors });
    }

    try {
      const res = await fetch(target, {
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml',
          'Accept-Language': 'vi,en;q=0.8'
        }
      });
      const headers = new Headers(res.headers);
      Object.entries(cors).forEach(([k, v]) => headers.set(k, v));
      return new Response(res.body, { status: res.status, headers });
    } catch (e) {
      return new Response('Không tải được: ' + e.message, { status: 502, headers: cors });
    }
  }
};
