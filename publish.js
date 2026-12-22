// ===== ĐĂNG CÔNG KHAI LÊN GITHUB PAGES =====
// Người đọc: xem truyện trong data.json (chỉ đọc). Chủ trang: có token, sửa xong trang tự đăng.
// Token chỉ nằm trong trình duyệt của chủ trang, không vào data.json hay file sao lưu.
(() => {
  const CFG = 'archive_publish', SHA = 'archive_publish_sha', DIRTY = 'archive_publish_dirty';
  const FAV = 'archive_reader_favs', FILE = 'data.json', DELAY = 90000;
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { alert('Trình duyệt không cho lưu cài đặt.'); } };
  let cfg = get(CFG), reader = false, timer = 0, busy = false, again = false, note = '';

  const status = t => { note = t; const el = $('pubStatus'); if (el) el.textContent = t; };
  const payload = () => JSON.stringify({ stories: data.stories.map(({ isFavorite, chapters, ...s }) =>
    ({ ...s, chapters: (chapters || []).map(({ read, ...c }) => c) })) });

  async function api(path, opt = {}, raw) {
    const r = await fetch(`https://api.github.com/repos/${cfg.repo}${path}`, { cache: 'no-store', ...opt,
      headers: { Authorization: 'Bearer ' + cfg.token, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(r.status === 401 ? 'Token sai hoặc đã hết hạn'
      : `GitHub báo lỗi ${r.status} (kiểm tra tên kho và quyền Contents: Read and write của token)`);
    return r.json();
  }
  const send = (path, body, method = 'POST') => api(path, { method, body: JSON.stringify(body) });

  async function remote() {
    const br = (await api('')).default_branch;
    const commit = (await api(`/git/ref/heads/${br}`)).object.sha;
    const tree = (await api(`/git/commits/${commit}`)).tree.sha;
    const file = (await api(`/git/trees/${tree}`)).tree.find(f => f.path === FILE);
    return { br, commit, tree, sha: file ? file.sha : null };
  }

  async function publish(manual) {
    if (busy) { again = true; return; }
    busy = true; clearTimeout(timer); status('⏳ Đang đăng…');
    try {
      const r = await remote();
      const { sha } = await send('/git/blobs', { content: payload(), encoding: 'utf-8' });
      if (sha !== r.sha) {
        if (r.sha && r.sha !== get(SHA)) {   // bản trên mạng được đăng từ nơi khác
          if (!manual) return status('⚠️ Bản trên mạng khác máy này. Bấm "Đăng ngay" để ghi đè, hoặc "Tải bản đã đăng".');
          if (!confirm('Bản trên mạng khác với máy này. GHI ĐÈ bản trên mạng bằng truyện trong máy này?')) return status('Đã hủy đăng.');
        }
        const t = await send('/git/trees', { base_tree: r.tree, tree: [{ path: FILE, mode: '100644', type: 'blob', sha }] });
        const c = await send('/git/commits', { message: 'Cập nhật truyện', tree: t.sha, parents: [r.commit] });
        await send(`/git/refs/heads/${r.br}`, { sha: c.sha }, 'PATCH');
      }
      set(SHA, sha);
      if (!again) set(DIRTY, null);
      status(`✅ Đã đăng (${new Date().toLocaleTimeString('vi-VN')}). Người đọc sẽ thấy sau vài phút.`);
    } catch (e) { status('❌ Chưa đăng được: ' + e.message); }
    finally { busy = false; if (again) { again = false; schedule(); } }
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => publish(false), DELAY);
    status('📝 Có thay đổi, trang sẽ tự đăng sau khoảng 90 giây (đừng đóng vội).');
  }

  const savePersist = persist;
  persist = keys => {
    if (reader) {   // người đọc: chỉ lưu lịch sử đọc và yêu thích của riêng họ
      savePersist([HISTORY_KEY]);
      if (keys.includes(STORAGE_KEY)) set(FAV, data.stories.filter(s => s.isFavorite).map(s => String(s.id)));
      return;
    }
    savePersist(keys);
    if (cfg && keys.includes(STORAGE_KEY)) { set(DIRTY, 1); schedule(); }
  };

  async function pull() {
    const r = await remote();
    if (!r.sha) return status('Chưa có bản nào được đăng.');
    const p = await api(`/git/blobs/${r.sha}`, {}, true);
    data.stories = normalizeStories(p.stories);
    savePersist([STORAGE_KEY]);
    set(SHA, r.sha); set(DIRTY, null);
    status('⬇️ Đã tải bản đã đăng về máy này.');
  }

  function setup() {
    const guess = location.hostname.endsWith('.github.io')
      ? `${location.hostname.split('.')[0]}/${location.pathname.split('/')[1] || location.hostname}` : '';
    const d = document.createElement('dialog');
    d.className = 'login-box';
    d.innerHTML = `<form><h2>Đăng nhập chủ trang</h2>
      <label>Kho GitHub<input name="repo" placeholder="ten-tai-khoan/ten-kho" autocomplete="username" required></label>
      <label>Token<span class="pw"><input name="token" type="password" placeholder="GitHub token" autocomplete="current-password" required>
        <button type="button" data-eye aria-label="Hiện hoặc ẩn token">👁</button></span></label>
      <p class="err" role="alert"></p>
      <button class="go">ĐĂNG NHẬP</button>
      <button type="button" data-close>Đóng</button></form>`;
    document.body.append(d);
    const f = d.querySelector('form'), err = d.querySelector('.err');
    f.elements.repo.value = guess;
    d.querySelector('[data-eye]').onclick = () => { const t = f.elements.token; t.type = t.type === 'password' ? 'text' : 'password'; };
    d.querySelector('[data-close]').onclick = () => d.close();
    d.onclose = () => d.remove();
    f.onsubmit = async e => {
      e.preventDefault(); err.textContent = '⏳ Đang kiểm tra…';
      cfg = { repo: f.elements.repo.value.trim(), token: f.elements.token.value.trim() };
      try { await api(''); set(CFG, cfg); location.reload(); }
      catch (x) { cfg = null; err.textContent = x.message; }
    };
    d.showModal();
  }

  function buildBar() {
    const bar = document.createElement('p');
    bar.className = 'storage-info';
    const button = (label, fn) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn-secondary'; b.textContent = label; b.style.margin = '4px';
      b.onclick = fn; bar.append(b);
    };
    if (cfg) {
      button('🚀 Đăng ngay', () => publish(true));
      button('⬇️ Tải bản đã đăng', () => { if (confirm('Thay truyện trong máy này bằng bản đã đăng?')) pull().then(() => { render(); renderHistory(); showView('home'); }).catch(e => alert(e.message)); });
      button('🔒 Thoát chủ trang', () => { if (confirm('Xóa token khỏi trình duyệt này?')) { set(CFG, null); location.reload(); } });
    } else button(reader ? '🔑 Chủ trang' : '🌐 Bật đăng công khai', setup);
    const s = document.createElement('span');
    s.id = 'pubStatus'; s.style.display = 'block'; s.textContent = note;
    bar.append(s);
    $('storageInfo').after(bar);
    if (reader) {
      document.head.insertAdjacentHTML('beforeend', `<style>#exportBtn,#importBtn,#toggleAddBtn,#addForm,#moveModeBtn,#editStoryBtn,
        #toggleSortChaptersBtn,#openImportBtn,#toggleAddChapterBtn,#editChapterTextBtn,#toggleAddCharacterBtn,#storageInfo,#nameFixBox,
        .chapter-drag-handle,[data-act="edit"],[data-act="del"],[data-act="move"],[data-action="edit"],[data-action="delete"]
        {display:none!important}</style>`);
    }
  }

  const loadLocal = loadData;
  loadData = async () => {
    await loadLocal();
    if (cfg) {
      try { if (!data.stories.length) await pull(); } catch (e) { status('❌ ' + e.message); }
      if (data.stories.length && (get(DIRTY) || !get(SHA))) schedule();
    } else {
      try {
        const res = await fetch(FILE, { cache: 'no-cache' });
        if (res.ok) {
          const p = await res.json(), favs = new Set(get(FAV) || []);
          data.stories = normalizeStories(p.stories).map(s => ({ ...s, isFavorite: favs.has(String(s.id)) }));
          reader = true; startupNotice = '';
        }
      } catch (e) { console.warn('Chưa đọc được data.json', e); }
    }
    buildBar();
  };
})();
