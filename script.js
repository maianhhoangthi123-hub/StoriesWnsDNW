// ===== CẤU HÌNH =====
const STORAGE_KEY = 'archive_data';
const HISTORY_KEY = 'archive_history';
const FILTERS = {
  'Tình trạng': ['Hoàn thành', 'Còn tiếp', 'Tạm ngưng'],
  'Tính chất': ['Nguyên sang', 'Diễn sinh'],
  'Giới tính': ['Ngôn tình', 'Nam sinh', 'Đam mỹ', 'Bách hợp', 'Nữ tôn', 'Không CP', 'Đa nguyên'],
  'Mối quan hệ': ['Cha con', 'Mẹ con', 'Anh em', 'Chị em', 'Ông cháu', 'Họ hàng', 'Gia đình', 'Sư đồ', 'Chủ tớ', 'Thanh mai trúc mã', 'Bạn bè', 'Oan gia', 'Đồng nghiệp', 'Cấp trên cấp dưới', 'Vợ chồng', 'Hôn nhân hợp đồng', 'Hôn ước'],
  'Thời đại': ['Cổ đại', 'Cận đại', 'Hiện đại', 'Tương lai', 'Giả tưởng lịch sử'],
  'Kết thúc': ['HE', 'SE', 'OE'],
  'Loại hình': ['Loạn luân','Tình cảm', 'Làm sự nghiệp', 'Tiên hiệp', 'Huyền huyễn', 'Khoa học viễn tưởng', 'Mạt thế', 'Sinh tồn', 'Tranh bá', 'Võ hiệp', 'Trinh thám', 'Kinh dị', 'Quan trường', 'Kinh thương', 'Quân sự', 'Xây dựng', 'Làm ruộng', 'Huyền học', 'Phim ảnh', 'Manga anime'],
  'Bàn tay vàng': ['Vô hệ thống', 'Vô bàn tay vàng', 'Vô hậu cung', 'Nộp bàn tay vàng', 'Tùy thân gia gia', 'Ma Vương phụ thể', 'Hệ thống', 'Song hệ thống', 'Nhiều hệ thống', 'Thương thành', 'Rút thăm trúng thưởng', 'Tùy thân không gian', 'Linh tuyền', 'Tool mô phỏng', 'Hợp thành', 'App', 'Group chat', 'Cẩm lý thể chất', 'Thấu thị', 'Thôi miên', 'Đọc tâm', 'Ngôn linh', 'Đánh dấu', 'Đọc đương', 'Hồi đương', 'Vô hiệu hóa', 'Kịch thấu', 'Tiên tri', 'Ngộ tính', 'Làn đạn', 'Nghe hiểu động vật', 'Nghe hiểu thực vật', 'Duy ngã độc pháp', 'Hệ thống điểm danh', 'Hệ thống nhiệm vụ', 'Hệ thống chế tạo', 'Hệ thống nuôi dưỡng'],
  'Đồng nhân tác phẩm Nhật': ['Saki','Naruto', 'One Piece', 'Dragon Ball', 'Bleach', 'Pokemon', 'Conan', 'Hunter x Hunter', 'Attack on Titan', 'Kimetsu no Yaiba', 'Jujutsu Kaisen', 'My Hero Academia', 'Tokyo Revengers', 'Haikyuu!!', 'Kuroko no basket', 'Hoàng tử Tennis', 'SLAM DUNK', 'Blue Lock', 'Fairy Tail', 'Gintama', 'Bungo Stray Dogs', 'Death Note', 'Fate', 'JOJO', 'Hitman Reborn', 'Kamen Rider', 'Ultraman', 'Doraemon', 'Touken Ranbu', 'Tokyo Ghoul', 'Fullmetal Alchemist', 'Kuroshitsuji', 'Chainsaw Man', 'One-Punch Man', 'Sword Art Online', 'Inuyasha'],
  'Đồng nhân phương Tây': ['Harry Potter', 'Marvel', 'DC', 'Star Wars', 'Game of Thrones', 'Supernatural', 'Sherlock'],
  'Đồng nhân Hoa ngữ': ['Tam Quốc', 'Tây Du Ký', 'Hồng Lâu Mộng', 'Xạ Điêu', 'Thiên Long Bát Bộ', 'Đấu La Đại Lục', 'Đạo Mộ Bút Ký'],
  'Đồng nhân game': ['Genshin Impact', 'Honkai Star Rail', 'Liên Minh Huyền Thoại', 'Minecraft']
};

// ===== STATE =====
const $ = id => document.getElementById(id);
let data = { stories: [] };
let historyData = [];
let currentTab = 'dashboard';
let currentMode = 'h';   // 'clean' = Thanh thủy văn · 'h' = Văn H
let moveMode = false;    // đang chọn truyện để chuyển sang mục kia
const moveSel = new Set();
let shownIds = [];       // id các truyện đang hiện trong danh sách (để "Chọn hết")
let editingId = null;
let searchQuery = '';
let activeFilters = {};
let sortBy = 'newest';
let filterFavorites = false;
let uploadedImage = '';
let activeStoryId = null;
let activeChapterIndex = 0;
let chapterEditingIndex = -1;
let chapterSortMode = false;
let editingCharId = null;
let charImage = '';

// ===== HELPERS =====
function generateId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
const same = (a, b) => String(a) === String(b);
const getList = () => data.stories;
const MODE_LABEL = { clean: 'Thanh thủy văn', h: 'Văn H' };
const modeOf = s => (s && s.mode === 'clean' ? 'clean' : 'h');   // truyện cũ chưa gắn mục -> Văn H
const inMode = s => modeOf(s) === currentMode;
const getStory = id => data.stories.find(s => same(s.id, id !== undefined ? id : activeStoryId));
const normalizeStories = arr => (arr || []).map(s => ({ ...s, chapters: s.chapters || [], characters: s.characters || [], mode: modeOf(s) }));

function showView(name) {
  document.body.dataset.view = name;
  closeNameFix();
  hideNameFixToast();
  ['Home', 'Detail', 'Reader'].forEach(v => { $('view' + v).style.display = name === v.toLowerCase() ? 'block' : 'none'; });
  if (name === 'home' && currentTab !== 'history') render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'reader') wakeOn(); else wakeOff();
}

// Ảnh lỗi -> thay bằng khung biểu tượng
document.addEventListener('error', e => {
  const t = e.target;
  if (t.tagName === 'IMG' && t.dataset.ph) {
    const d = document.createElement('div');
    d.className = 'item-image-placeholder';
    d.textContent = t.dataset.ph;
    if (t.dataset.action) { d.dataset.action = t.dataset.action; d.dataset.id = t.dataset.id; }
    t.replaceWith(d);
  }
}, true);

// ===== GHI NHỚ GIAO DIỆN (nhẹ, tách riêng khỏi dữ liệu truyện) =====
const UI_PREFS_KEY = 'archive_ui_prefs';
const uiPrefs = {
  all() { try { return JSON.parse(localStorage.getItem(UI_PREFS_KEY)) || {}; } catch (e) { return {}; } },
  get(k) { return this.all()[k]; },
  set(k, v) {
    try { const p = this.all(); if (v == null) delete p[k]; else p[k] = v; localStorage.setItem(UI_PREFS_KEY, JSON.stringify(p)); } catch (e) { /* bỏ qua */ }
  }
};

function renderStats() {
  const el = $('homeStats');
  if (!el) return;
  const mine = data.stories.filter(inMode);
  const chapters = mine.reduce((n, s) => n + (s.chapters || []).length, 0);
  el.innerHTML = [[mine.length, 'truyện'], [chapters, 'chương'], [mine.filter(i => i.isFavorite).length, 'yêu thích']]
    .map(([n, label]) => `<span class="stat"><b>${n}</b> ${label}</span>`).join('');
}

// Chế độ Thanh thủy văn / Văn H (công tắc tròn ở đầu trang)
function applyMode() {
  const root = document.documentElement;
  root.dataset.mode = currentMode;
  root.style.colorScheme = currentMode === 'clean' ? 'light' : 'dark';
  const t = $('modeToggle');
  if (t) { t.setAttribute('aria-checked', String(currentMode === 'h')); }
  document.querySelectorAll('.mode-label').forEach(l => l.classList.toggle('active', l.dataset.mode === currentMode));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = currentMode === 'clean' ? '#d3e8f7' : '#12121e';
  updateTitles();
  updateMoveUI();
  applyReaderPrefs();
}

function setMode(mode) {
  if (mode === currentMode) return;
  if (!leaveReaderEdit()) return;      // đang sửa chương dở thì hỏi trước
  currentMode = mode;
  uiPrefs.set('mode', mode);
  setMoveMode(false, false);
  resetForm();
  applyMode();
  showView('home');
  render();
  renderHistory();
}

// ===== CHUYỂN NHIỀU TRUYỆN SANG MỤC KIA =====
const otherMode = () => (currentMode === 'h' ? 'clean' : 'h');

function setMoveMode(on, redraw = true) {
  moveMode = on;
  if (!on) moveSel.clear();
  $('moveBar').style.display = on ? 'flex' : 'none';
  $('itemsList').classList.toggle('select-mode', on);
  $('moveModeBtn').classList.toggle('is-active', on);
  updateMoveUI();
  if (redraw) render();
}

function updateMoveUI() {
  const n = moveSel.size, t = MODE_LABEL[otherMode()];
  $('moveModeBtn').textContent = `🔀 Sang ${t.toLowerCase().replace('văn h', 'văn H')}`;
  $('moveInfo').textContent = n ? `Đã chọn ${n} truyện.` : 'Bấm vào truyện để chọn.';
  $('moveGoBtn').textContent = `➡️ Chuyển${n ? ` ${n} truyện` : ''} sang ${t}`;
  $('moveGoBtn').disabled = !n;
}

function toggleMoveSel(card) {
  const id = card.dataset.id;
  const on = !moveSel.has(id);
  if (on) moveSel.add(id); else moveSel.delete(id);
  card.classList.toggle('is-selected', on);
  const c = card.querySelector('.select-check');
  if (c) c.classList.toggle('on', on);
  updateMoveUI();
}

function moveSelected() {
  const n = moveSel.size;
  if (!n) return;
  const target = otherMode();
  data.stories.forEach(s => { if (moveSel.has(String(s.id))) s.mode = target; });
  saveData();
  setMoveMode(false);
  renderHistory();
  alert(`Đã chuyển ${n} truyện sang mục ${MODE_LABEL[target]}.`);
}

// Mở / đóng bảng thêm-sửa (mặc định đóng để danh sách lên trước)
function setAddPanel(open) {
  $('addSection').classList.toggle('open', open);
  $('toggleAddBtn').textContent = open ? '✖ Đóng form' : '➕ Thêm truyện';
}

// Kéo thanh dưới ô nội dung chương để đổi chiều cao; nhớ lại cho lần mở sau (chuột, cảm ứng, bàn phím)
function initChapterBoxResize() {
  const ta = $('chapterContentInput'), grip = $('chapterResizeGrip');
  const KEY = 'chapterBoxHeight', MIN = 120, MAX = 4000;
  const clamp = h => Math.max(MIN, Math.min(MAX, Math.round(h)));
  const curH = () => ta.getBoundingClientRect().height || parseFloat(ta.style.height) || 220;
  const apply = h => { ta.style.height = `${clamp(h)}px`; };
  const save = () => uiPrefs.set(KEY, clamp(curH()));

  const saved = Number(uiPrefs.get(KEY));
  if (saved) apply(Math.min(saved, Math.max(MIN, window.innerHeight * 0.9))); // màn hình nhỏ hơn thì không vượt quá màn hình

  let id = null, startY = 0, startH = 0;
  grip.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    id = e.pointerId; startY = e.clientY; startH = curH();
    grip.setPointerCapture(id);
    grip.classList.add('is-dragging');
    document.body.classList.add('is-resizing');
  });
  grip.addEventListener('pointermove', e => { if (e.pointerId === id) apply(startH + e.clientY - startY); });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null;
    grip.classList.remove('is-dragging');
    document.body.classList.remove('is-resizing');
    save();
  };
  grip.addEventListener('pointerup', end);
  grip.addEventListener('pointercancel', end);
  grip.addEventListener('keydown', e => {
    const d = e.key === 'ArrowUp' ? -30 : e.key === 'ArrowDown' ? 30 : 0;
    if (!d) return;
    e.preventDefault();
    apply(curH() + d);
    save();
  });
  const reset = () => { ta.style.height = ''; uiPrefs.set(KEY, null); };
  grip.addEventListener('dblclick', reset);
  $('chapterResizeResetBtn').addEventListener('click', reset);
}

// ===== LƯU / TẢI / SAO LƯU =====
// Dữ liệu được lưu trong IndexedDB (dung lượng lớn hơn localStorage rất nhiều).
// Lần đầu mở bản này, nếu còn dữ liệu cũ trong localStorage thì tự chuyển sang IndexedDB
// và GIỮ NGUYÊN bản cũ làm dự phòng. Nếu trình duyệt không dùng được IndexedDB thì
// tự quay về localStorage như trước.
const DB_NAME = 'archive_db', DB_STORE = 'kv';
let db = null;            // null = đang dùng localStorage (dự phòng)
let startupNotice = '';   // thông báo hiện một lần sau khi mở trang (chuyển dữ liệu / IndexedDB lỗi)
let dbError = '';         // lý do không dùng được IndexedDB (nếu có)
let lastSaveAlert = 0;
let storageTimer = 0;

const describeError = e => (e ? `${e.name || 'Error'}${e.message ? ': ' + e.message : ''}` : 'không rõ');

function openDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error('Trình duyệt không hỗ trợ IndexedDB')); return; }
    let req;
    try { req = indexedDB.open(DB_NAME, 1); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(DB_STORE)) req.result.createObjectStore(DB_STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('IndexedDB đang bị chặn bởi tab khác'));
  });
}

function idbRead(keys) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, 'readonly'), st = tx.objectStore(DB_STORE), out = {};
    keys.forEach(k => { const r = st.get(k); r.onsuccess = () => { out[k] = r.result; }; });
    tx.oncomplete = () => resolve(out);
    tx.onerror = tx.onabort = () => reject(tx.error || new Error('Lỗi đọc IndexedDB'));
  });
}

function idbWrite(entries) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, 'readwrite'), st = tx.objectStore(DB_STORE);
    Object.entries(entries).forEach(([k, v]) => st.put(v, k));
    tx.oncomplete = () => resolve();
    tx.onerror = tx.onabort = () => reject(tx.error || new Error('Lỗi ghi IndexedDB'));
  });
}

function readLegacy() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const h = localStorage.getItem(HISTORY_KEY);
    return { data: JSON.parse(raw), history: h ? JSON.parse(h) : [] };
  } catch (e) { console.error('Lỗi đọc dữ liệu cũ:', e); return null; }
}

async function loadData() {
  let stored = {};
  try { db = await openDB(); }
  catch (e) { console.warn('Không dùng được IndexedDB, dùng localStorage dự phòng:', e); db = null; dbError = describeError(e); }

  if (db) {
    try {
      stored = await idbRead([STORAGE_KEY, HISTORY_KEY]);
      if (stored[STORAGE_KEY] === undefined) {
        // IndexedDB còn trống: chuyển dữ liệu cũ từ localStorage sang (nếu có)
        const legacy = readLegacy();
        if (legacy) {
          await idbWrite({ [STORAGE_KEY]: legacy.data, [HISTORY_KEY]: legacy.history });
          const check = await idbRead([STORAGE_KEY, HISTORY_KEY]);
          if (JSON.stringify(check[STORAGE_KEY]) !== JSON.stringify(legacy.data) ||
              JSON.stringify(check[HISTORY_KEY]) !== JSON.stringify(legacy.history)) {
            throw new Error('Dữ liệu sau khi chuyển không khớp bản gốc');
          }
          stored = check;
          startupNotice = '✅ Đã chuyển dữ liệu sang kho lưu trữ mới (IndexedDB) — dung lượng lớn hơn nhiều.\nBản cũ trong localStorage vẫn được giữ lại làm dự phòng.';
        }
      }
    } catch (e) {
      console.error('IndexedDB gặp lỗi, quay về localStorage:', e);
      db = null;
      dbError = describeError(e);
      startupNotice = `Không đọc/ghi được IndexedDB (${dbError}) nên tạm dùng localStorage (giới hạn khoảng 5 MB). Dữ liệu của bạn vẫn còn nguyên.`;
    }
  }

  if (!db) {
    const legacy = readLegacy();
    stored = legacy ? { [STORAGE_KEY]: legacy.data, [HISTORY_KEY]: legacy.history } : {};
  }

  const p = stored[STORAGE_KEY];
  if (p) data.stories = normalizeStories(p.stories);
  if (Array.isArray(stored[HISTORY_KEY])) historyData = stored[HISTORY_KEY].filter(h => h.type !== 'game');
}

function reportSaveError(e) {
  console.error('Lỗi lưu dữ liệu:', e);
  if (Date.now() - lastSaveAlert < 3000) return;
  lastSaveAlert = Date.now();
  const full = e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message || ''));
  const where = db ? 'IndexedDB' : 'localStorage';
  const size = fmtSize(approxChars(data) + approxChars(historyData));
  let msg = full
    ? `Bộ nhớ đầy! (đang lưu bằng ${where}, dữ liệu khoảng ${size})`
    : `Không lưu được dữ liệu! (${where}: ${describeError(e)})`;
  if (!db) msg += `\n\nĐang phải dùng localStorage (giới hạn khoảng 5 MB) vì IndexedDB không dùng được: ${dbError || 'không rõ lý do'}.`;
  else if (full) msg += '\n\nTrình duyệt đang giới hạn dung lượng cho trang này (xem dòng 💾 ở cuối trang).';
  alert(msg + '\n\nHãy bấm 📤 Sao lưu ngay để giữ bản dự phòng.');
}

function persist(keys) {
  const snapshot = {
    [STORAGE_KEY]: () => ({ stories: data.stories }),
    [HISTORY_KEY]: () => historyData
  };
  if (db) {
    const entries = {};
    keys.forEach(k => { entries[k] = snapshot[k](); });
    idbWrite(entries)
      .catch(async e => {
        // Một số trình duyệt (Safari) tự đóng kết nối khi nền: mở lại rồi ghi lại một lần
        if (e && e.name === 'InvalidStateError') {
          try { db = await openDB(); await idbWrite(entries); return; } catch (e2) { e = e2; }
        }
        throw e;
      })
      .then(scheduleStorageInfo)
      .catch(reportSaveError);
  } else {
    try { keys.forEach(k => localStorage.setItem(k, JSON.stringify(snapshot[k]()))); }
    catch (e) { reportSaveError(e); }
  }
}

function saveData() { persist([STORAGE_KEY, HISTORY_KEY]); }   // truyện + lịch sử
function saveHistory() { persist([HISTORY_KEY]); }              // chỉ lịch sử (nhẹ, dùng khi đang đọc)

// Hiển thị dung lượng dữ liệu ở chân trang (tự đo từ dữ liệu, không phụ thuộc số liệu của trình duyệt)
const fmtSize = b => (b >= 1073741824 ? `${(b / 1073741824).toFixed(1)} GB` : b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
function approxChars(v) {
  if (typeof v === 'string') return v.length;
  if (Array.isArray(v)) return v.reduce((n, x) => n + approxChars(x), 0);
  if (v && typeof v === 'object') return Object.values(v).reduce((n, x) => n + approxChars(x), 0);
  return 0;
}
function scheduleStorageInfo() { clearTimeout(storageTimer); storageTimer = setTimeout(updateStorageInfo, 800); }
async function updateStorageInfo() {
  const el = $('storageInfo');
  if (!el) return;
  const used = fmtSize(approxChars(data) + approxChars(historyData));
  if (!db) { el.textContent = `💾 Đang lưu bằng localStorage (dự phòng) — dữ liệu khoảng ${used} / giới hạn khoảng 5 MB` + (dbError ? ` — IndexedDB không dùng được: ${dbError}` : ''); return; }
  let text = `💾 Đang lưu bằng IndexedDB — dữ liệu khoảng ${used}`;
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const { quota } = await navigator.storage.estimate();
      if (quota) text += ` (trình duyệt cho phép khoảng ${fmtSize(quota)})`;
    }
  } catch (e) { /* không lấy được hạn mức thì bỏ qua */ }
  el.textContent = text;
}

function exportData() {
  const blob = new Blob([JSON.stringify({ stories: data.stories, history: historyData }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup_archive_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (!confirm('CẢNH BÁO: Phục hồi sẽ GHI ĐÈ toàn bộ dữ liệu hiện tại. Bạn có chắc chắn?')) { e.target.value = ''; return; }
  const reader = new FileReader();
  reader.onload = evt => {
    try {
      const p = JSON.parse(evt.target.result);
      if (Array.isArray(p.stories)) {
        data.stories = normalizeStories(p.stories);
        if (Array.isArray(p.history)) historyData = p.history.filter(h => h.type !== 'game');
        saveData();
        render();
        renderHistory();
        showView('home');
        alert('Phục hồi dữ liệu thành công!');
      } else alert('File không đúng định dạng!');
    } catch (err) { alert('Lỗi đọc file JSON!'); }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// ===== TRANG CHỦ DẠNG BẢNG TIN (banner, gợi ý, vừa đọc, yêu thích, thể loại, mới cập nhật) =====
const bgOf = it => (it.image ? ` style="background-image:url('${escapeHtml(it.image)}')"` : '');
const dayHash = s => { let h = 0; for (const c of s + new Date().toDateString()) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const ago = ts => { if (!ts) return ''; const m = Math.max(1, Math.round((Date.now() - ts) / 60000)); return m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.round(m / 60)} giờ trước` : `${Math.round(m / 1440)} ngày trước`; };
const progOf = it => { const n = (it.chapters || []).length, h = historyData.find(x => x.type === 'story' && same(x.itemId, it.id)); return { n, at: h && n ? Math.min(n, (h.chapterIndex || 0) + 1) : 0 }; };

function renderDash() {
  const el = $('dashSection'), E = escapeHtml;
  const pool = data.stories.filter(inMode);
  if (!pool.length) { el.innerHTML = `<div class="d-empty">📚 Mục ${MODE_LABEL[currentMode]} chưa có truyện.<br><button class="btn-primary" data-act="tab" data-v="stories">➕ Vào mục Truyện để thêm</button></div>`; return; }
  const recent = historyData.map(h => ({ h, s: findItem(h) })).filter(x => x.s && inMode(x.s)).sort((a, b) => b.h.lastReadAt - a.h.lastReadAt).slice(0, 4);
  const byNew = [...pool].sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
  const hero = (recent[0] && recent[0].s) || pool.find(s => s.isFavorite) || byNew[0];
  const picks = pool.filter(s => s !== hero).sort((a, b) => dayHash(String(a.id)) - dayHash(String(b.id))).slice(0, 3);
  const favs = pool.filter(s => s.isFavorite).slice(0, 6);
  const genres = [];
  ['Loại hình', 'Giới tính', 'Mối quan hệ', 'Thời đại'].forEach(cat => FILTERS[cat].forEach(t => {
    const m = pool.filter(s => (s.tags || []).some(x => x.toLowerCase() === t.toLowerCase()));
    if (m.length) genres.push([t, m]);
  }));
  genres.sort((a, b) => b[1].length - a[1].length);
  const p = progOf(hero), go = p.at ? p.at - 1 : 0;
  const mini = it => `<div class="d-mini" data-act="detail" data-id="${it.id}"><div class="dimg"${bgOf(it)}></div><div class="d-info"><b>${E(it.title)}</b><small>${(it.chapters || []).length} chương</small></div></div>`;
  const row = (it, extra, act = 'detail', ch = 0) => `<div class="d-card" data-act="${act}" data-id="${it.id}" data-ch="${ch}"><div class="dimg"${bgOf(it)}></div><div class="d-info"><b>${E(it.title)}</b>${extra}</div></div>`;
  el.innerHTML = `
    <div class="d-top"><input id="dashSearch" type="search" placeholder="🔍 Tìm truyện, tác giả, thẻ... rồi nhấn Enter"></div>
    <div class="d-hero"${hero.image ? ` style="--img:url('${E(hero.image)}')"` : ''}>
      <div>
        <div class="d-badges"><span>📖 ${p.n} chương</span>${p.at ? `<span>▶ Đã đọc ${p.at}/${p.n}</span>` : ''}${hero.isFavorite ? '<span>⭐ Yêu thích</span>' : ''}${(hero.tags || []).slice(0, 3).map(t => `<span>${E(t)}</span>`).join('')}</div>
        <h2>${E(hero.title)}</h2>
        ${hero.author ? `<small>${E(hero.author)}</small>` : ''}
        <p class="d-desc">${E(hero.description || 'Chưa có mô tả.')}</p>
        <div class="d-btns">
          <button class="btn-primary" data-act="read" data-id="${hero.id}" data-ch="${go}">${p.at ? `▶ Đọc tiếp (Ch. ${p.at})` : '📖 Đọc ngay'}</button>
          <button class="btn-secondary" data-act="detail" data-id="${hero.id}">📜 Chi tiết</button>
          <button class="btn-secondary" data-act="fav" data-id="${hero.id}">${hero.isFavorite ? '★ Bỏ yêu thích' : '☆ Yêu thích'}</button>
        </div>
      </div>
      ${picks.length ? `<div class="d-side"><h3>✨ Gợi ý hôm nay</h3>${picks.map(mini).join('')}</div>` : ''}
    </div>
    ${recent.length ? `<h3 class="d-h">🕘 Vừa đọc gần đây</h3><div class="d-row">${recent.map(({ h, s }) => { const q = progOf(s); return row(s, `<small>Ch. ${q.at}/${q.n}</small><div class="d-bar"><i style="width:${q.n ? Math.round(q.at / q.n * 100) : 0}%"></i></div>`, 'read', q.at ? q.at - 1 : 0).replace('</div></div>', '</div><span class="d-chip">Đọc tiếp</span></div>'); }).join('')}</div>` : ''}
    ${favs.length ? `<h3 class="d-h">⭐ Truyện yêu thích</h3><div class="d-posters">${favs.map(s => `<div class="d-poster" data-act="detail" data-id="${s.id}"${bgOf(s)}><div class="d-pinfo"><b>${E(s.title)}</b><small>${(s.chapters || []).length} chương</small></div></div>`).join('')}</div>` : ''}
    ${genres.length ? `<h3 class="d-h">🧭 Khám phá theo thể loại</h3><div class="d-genres">${genres.slice(0, 6).map(([t, m]) => { const im = m.find(s => s.image); return `<div class="d-genre" data-act="genre" data-v="${E(t)}"${im ? bgOf(im) : ''}><b>${E(t)}</b><small>${m.length} truyện</small></div>`; }).join('')}</div>` : ''}
    <h3 class="d-h">🔄 Mới cập nhật</h3>
    <div class="d-row">${byNew.slice(0, 6).map(s => { const t = s.updatedAt || s.createdAt, fresh = Date.now() - t < 3 * 864e5; return row(s, `<small>Ch. ${(s.chapters || []).length}${t ? ` · ${ago(t)}` : ''}</small>`).replace('</div></div>', `</div>${fresh ? '<span class="d-chip">Mới</span>' : ''}</div>`); }).join('')}</div>`;
}

// ===== TRANG CHỦ: DANH SÁCH =====
function render() {
  renderDash();
  renderStats();
  const pool = data.stories.filter(inMode);   // chỉ hiện truyện thuộc mục đang chọn
  const filtered = pool.filter(item => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const ok = (item.title || '').toLowerCase().includes(q) || (item.author || '').toLowerCase().includes(q)
        || (item.description || '').toLowerCase().includes(q) || (item.tags || []).some(t => t.toLowerCase().includes(q));
      if (!ok) return false;
    }
    if (filterFavorites && !item.isFavorite) return false;
    const tags = (item.tags || []).map(t => t.toLowerCase());
    for (const cat in activeFilters) {
      if (activeFilters[cat].length && !activeFilters[cat].some(v => tags.includes(v.toLowerCase()))) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
    if (sortBy === 'name') return a.title.localeCompare(b.title, 'vi');
    if (sortBy === 'updated') return (b.updatedAt || 0) - (a.updatedAt || 0);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  shownIds = filtered.map(i => String(i.id));
  if (moveMode) {   // truyện bị ẩn bởi tìm kiếm/bộ lọc thì bỏ khỏi phần đã chọn, số đếm luôn khớp với cái đang thấy
    [...moveSel].forEach(id => { if (!shownIds.includes(id)) moveSel.delete(id); });
    updateMoveUI();
  }
  const container = $('itemsList'), emptyMsg = $('emptyMessage');
  if (!filtered.length) {
    container.innerHTML = '';
    emptyMsg.style.display = 'block';
    emptyMsg.textContent = pool.length ? 'Không tìm thấy kết quả phù hợp.' : 'Mục này chưa có truyện nào. Bấm nút “➕ Thêm truyện” ở trên để bắt đầu!';
    return;
  }
  emptyMsg.style.display = 'none';

  container.innerHTML = filtered.map(item => {
    const tags = item.tags || [];
    const tagHtml = tags.slice(0, 4).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')
      + (tags.length > 4 ? `<span class="tag tag-more">+${tags.length - 4}</span>` : '');
    const img = item.image
      ? `<img src="${escapeHtml(item.image)}" class="item-image" data-ph="📖" data-action="view-detail" data-id="${item.id}">`
      : `<div class="item-image-placeholder" data-action="view-detail" data-id="${item.id}">📖</div>`;
    const n = (item.chapters || []).length;
    const h = historyData.find(x => x.type === 'story' && same(x.itemId, item.id));
    const at = h && n ? Math.min(n, (h.chapterIndex || 0) + 1) : 0;
    const progress = at
      ? `<div class="card-progress"><div class="bar"><i style="width:${Math.round(at / n * 100)}%"></i></div><span>Đọc đến chương ${at}/${n}</span></div>` : '';
    const linkBtn = item.link ? `<button class="btn-open" data-action="open" data-id="${item.id}" title="Mở link" aria-label="Mở link">🔗</button>` : '';
    const primary = `<button class="btn-primary" data-action="read" data-id="${item.id}" data-chapter="${at ? at - 1 : 0}">${at ? '▶ Đọc tiếp' : '📖 Đọc ngay'}</button>`;
    const tools = `<button class="btn-secondary grow" data-action="view-detail" data-id="${item.id}" title="Danh sách chương">📜 ${n}</button>${linkBtn}
          <button class="btn-edit" data-action="edit" data-id="${item.id}" title="Sửa" aria-label="Sửa">✏️</button>
          <button class="btn-delete" data-action="delete" data-id="${item.id}" title="Xóa" aria-label="Xóa">🗑️</button>`;
    return `
      <article class="item-card${moveSel.has(String(item.id)) ? ' is-selected' : ''}" data-id="${item.id}">
        <span class="select-check${moveSel.has(String(item.id)) ? ' on' : ''}" aria-hidden="true">✓</span>
        <button class="btn-fav ${item.isFavorite ? 'active' : ''}" data-action="fav" data-id="${item.id}" title="Yêu thích">⭐</button>
        <div class="item-cover">
          ${img}
          <span class="chapter-badge">${n} chương</span>
          <div class="cover-info">
            <div class="item-title">${escapeHtml(item.title)}</div>
            ${item.author ? `<div class="item-author">${escapeHtml(item.author)}</div>` : ''}
          </div>
        </div>
        <div class="item-body">
          ${item.description ? `<div class="item-desc">${escapeHtml(item.description)}</div>` : ''}
          ${tagHtml ? `<div class="item-tags">${tagHtml}</div>` : ''}
          ${progress}
          ${n ? `<div class="read-bar"><i style="width:${Math.round(readCount(item) / n * 100)}%"></i></div><div class="read-text">Đã đọc ${readCount(item)}/${n} chương</div>` : ''}
        </div>
        <div class="item-actions">
          <div class="item-primary">${primary}</div>
          <div class="item-tools">${tools}</div>
        </div>
      </article>`;
  }).join('');
}

// ===== LỊCH SỬ (chỉ lưu tiến trình, ảnh/tiêu đề lấy từ truyện gốc) =====
const findItem = h => data.stories.find(i => same(i.id, h.itemId));

function renderHistory() {
  const container = $('historyList'), emptyMsg = $('emptyHistoryMsg');
  const rows = historyData.filter(h => { const it = findItem(h); return it && inMode(it); });   // chỉ lịch sử của mục đang chọn
  if (!rows.length) { container.innerHTML = ''; emptyMsg.style.display = 'block'; return; }
  emptyMsg.style.display = 'none';

  container.innerHTML = rows.sort((a, b) => b.lastReadAt - a.lastReadAt).map(h => {
    const item = findItem(h);
    const img = item.image
      ? `<img src="${escapeHtml(item.image)}" class="item-image" data-ph="📖">`
      : `<div class="item-image-placeholder">📖</div>`;
    return `
      <div class="item-card">
        ${img}
        <div class="item-body">
          <div class="item-title">${escapeHtml(item.title)}</div>
          <div class="item-author">📖 Truyện</div>
          <div class="progress-badge">Đang ở: ${escapeHtml(h.progress)}</div>
          <div class="history-time">Lưu lúc: ${new Date(h.lastReadAt).toLocaleString('vi-VN')}</div>
        </div>
        <div class="item-actions">
          <button type="button" class="btn-continue" data-action="continue-story" data-id="${h.itemId}" data-chapter="${h.chapterIndex || 0}">▶ Đọc tiếp</button>
          <button class="btn-delete" data-action="delete-hist" data-id="${h.id}">🗑️</button>
        </div>
      </div>`;
  }).join('');
}

function upsertHistory(entry) {
  const idx = historyData.findIndex(h => same(h.itemId, entry.itemId));
  if (idx !== -1) historyData[idx] = { ...historyData[idx], ...entry, id: historyData[idx].id };
  else historyData.push({ id: generateId(), ...entry });
  saveHistory();
  renderHistory();
}

// ===== CHI TIẾT TRUYỆN =====
function openStoryDetail(id) {
  const story = getStory(id);
  if (!story) return;
  activeStoryId = story.id;

  $('detailCoverContainer').innerHTML = story.image
    ? `<img src="${escapeHtml(story.image)}" data-ph="📖">`
    : '<div class="item-image-placeholder">📖</div>';
  $('detailTitle').textContent = story.title;
  $('detailAuthor').textContent = story.author ? `✍️ Tác giả: ${story.author}` : '';
  $('detailDesc').textContent = story.description || 'Chưa có mô tả.';
  $('detailTags').innerHTML = (story.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');

  const ext = $('openExternalLinkBtn');
  ext.style.display = story.link ? 'inline-block' : 'none';
  ext.onclick = () => window.open(story.link, '_blank');

  $('startReadingBtn').onclick = () => {
    if (story.chapters.length) openReader(story.id, 0);
    else { alert('Truyện này chưa có chương nào! Hãy bấm "➕ Thêm chương mới" để bổ sung.'); toggleChapterForm(true); }
  };
  $('editStoryBtn').onclick = () => {
    if (currentTab !== 'stories') switchTab('stories');
    showView('home');
    editItem(story.id);
  };

  chapterSortMode = false;
  resetChapterForm();
  renderChapterGrid();
  closeCharModal();
  showView('detail');
}

// ===== CHƯƠNG =====
function renderChapterGrid() {
  const story = getStory();
  const container = $('detailChapterList'), emptyMsg = $('emptyChapterMsg');
  const n = story ? story.chapters.length : 0;
  if (n < 2) chapterSortMode = false; // ít hơn 2 chương thì không cần sắp xếp

  const sortBtn = $('toggleSortChaptersBtn');
  sortBtn.disabled = n < 2;
  sortBtn.classList.toggle('is-active', chapterSortMode);
  sortBtn.textContent = chapterSortMode ? '✅ Xong sắp xếp' : '↕️ Sắp xếp chương';
  $('chapterDragHint').style.display = chapterSortMode ? 'block' : 'none';
  container.classList.toggle('sort-mode', chapterSortMode);

  if (!n) { container.innerHTML = ''; emptyMsg.style.display = 'block'; return; }
  emptyMsg.style.display = 'none';

  container.innerHTML = (chapterSortMode ? '' : `<div class="read-sum">Đã đọc ${readCount(story)}/${n} chương</div>`) + story.chapters.map((ch, i) => chapterSortMode
    ? `
    <div class="chapter-item-card" data-i="${i}">
      <span class="chapter-drag-handle" role="button" tabindex="0" title="Kéo để đổi vị trí" aria-label="Kéo để đổi vị trí chương"></span>
      <span class="chapter-name-btn chapter-name-static">#${i + 1}. ${escapeHtml(ch.title)}</span>
      <div class="chapter-actions">
        <button type="button" class="btn-secondary" data-act="move" data-i="${i}" title="Nhập số vị trí mới cho chương này">🔢 Vị trí</button>
      </div>
    </div>`
    : `
    <div class="chapter-item-card${isRead(story, i) ? ' is-read' : ''}" data-i="${i}">
      <button type="button" class="chapter-name-btn" data-act="read" data-i="${i}" title="Bấm để đọc chương này">${isRead(story, i) ? '✅' : '📖'} #${i + 1}. ${escapeHtml(ch.title)}</button>
      <div class="chapter-actions">
        <button type="button" class="btn-secondary" data-act="edit" data-i="${i}">✏️ Sửa</button>
        <button type="button" class="btn-delete" data-act="del" data-i="${i}">🗑️</button>
      </div>
    </div>`).join('');
}

function toggleChapterForm(forceShow = false) {
  const f = $('chapterForm');
  f.style.display = (forceShow || f.style.display === 'none') ? 'block' : 'none';
  if (f.style.display === 'block') $('chapterTitleInput').focus();
}

function resetChapterForm() {
  $('chapterForm').reset();
  setFetchStatus('');
  chapterEditingIndex = -1;
  $('chapterFormTitle').textContent = '➕ Thêm chương mới';
  $('saveChapterBtn').textContent = '💾 Lưu chương';
  $('chapterForm').style.display = 'none';
}

function handleChapterSubmit(e) {
  e.preventDefault();
  const story = getStory();
  if (!story) return;
  const title = $('chapterTitleInput').value.trim();
  if (!title) { alert('Vui lòng nhập tên chương!'); return; }
  const ch = { title, link: $('chapterLinkInput').value.trim(), content: $('chapterContentInput').value.trim() };
  const prevCh = chapterEditingIndex >= 0 && story.chapters[chapterEditingIndex];
  if (prevCh && prevCh.read) ch.read = true; // sửa chương không làm mất dấu đã đọc
  if (chapterEditingIndex >= 0 && story.chapters[chapterEditingIndex]) story.chapters[chapterEditingIndex] = ch;
  else story.chapters.push(ch);
  saveData();
  resetChapterForm();
  renderChapterGrid();
  render();
}

function editChapter(i) {
  const ch = (getStory() || { chapters: [] }).chapters[i];
  if (!ch) return;
  chapterEditingIndex = i;
  $('chapterTitleInput').value = ch.title || '';
  $('chapterLinkInput').value = ch.link || '';
  $('chapterContentInput').value = ch.content || '';
  setFetchStatus('');
  $('chapterFormTitle').textContent = `✏️ Chỉnh sửa: ${ch.title}`;
  $('saveChapterBtn').textContent = '💾 Cập nhật';
  toggleChapterForm(true);
}

function deleteChapter(i) {
  const story = getStory();
  if (!story || !story.chapters[i] || !confirm(`Xóa chương "${story.chapters[i].title}"?`)) return;
  story.chapters.splice(i, 1);
  saveData();
  resetChapterForm();
  renderChapterGrid();
  render();
}

// Chuyển chương từ vị trí `from` sang vị trí `to` (chỉ số bắt đầu từ 0)
function moveChapter(from, to, keepFocus = false) {
  const story = getStory();
  if (!story) return;
  const n = story.chapters.length;
  if (from === to || from < 0 || to < 0 || from >= n || to >= n) return;

  // Chỉ số cũ -> chỉ số mới sau khi di chuyển (dùng để giữ đúng tiến trình đọc & form đang sửa)
  const remap = i => {
    if (i === from) return to;
    if (from < to && i > from && i <= to) return i - 1;
    if (from > to && i >= to && i < from) return i + 1;
    return i;
  };

  const [ch] = story.chapters.splice(from, 1);
  story.chapters.splice(to, 0, ch);
  if (chapterEditingIndex >= 0) chapterEditingIndex = remap(chapterEditingIndex);
  const h = historyData.find(x => x.type === 'story' && same(x.itemId, story.id));
  if (h) h.chapterIndex = remap(h.chapterIndex || 0);

  saveData();
  renderChapterGrid();
  renderHistory();
  if (keepFocus) {
    const hd = $('detailChapterList').querySelector(`.chapter-item-card[data-i="${to}"] .chapter-drag-handle`);
    if (hd) hd.focus();
  }
}

// Nhập số vị trí mới (tính từ 1) cho một chương, VD: chương #7 -> nhập 4 để thành 1,2,3,7,4,5,6
function promptMoveChapter(i) {
  const story = getStory();
  if (!story || !story.chapters[i]) return;
  const n = story.chapters.length;
  const input = prompt(`Chuyển "${story.chapters[i].title}" (đang ở vị trí ${i + 1}) đến vị trí số mấy? (1 - ${n})`, String(i + 1));
  if (input === null) return;
  const pos = parseInt(input, 10);
  if (!Number.isInteger(pos) || pos < 1 || pos > n) { alert(`Vui lòng nhập số từ 1 đến ${n}.`); return; }
  moveChapter(i, pos - 1);
}

// Kéo thả bằng Pointer Events: chạy được cả chuột lẫn cảm ứng (điện thoại)
function initChapterDrag() {
  const list = $('detailChapterList');
  let drag = null;

  function clearMark() {
    if (drag && drag.marked) { drag.marked.classList.remove('drop-before', 'drop-after'); drag.marked = null; }
  }

  function updateTarget() {
    drag.ghost.style.transform = `translate(${drag.x - drag.offX}px, ${drag.y - drag.offY}px) rotate(1.5deg)`;
    const el = document.elementFromPoint(drag.x, drag.y);
    const card = el && el.closest('.chapter-item-card');
    if (!card || !list.contains(card)) return; // đang ở khoảng trống: giữ nguyên vị trí thả gần nhất
    clearMark();
    if (card === drag.card) { drag.target = null; return; }
    const r = card.getBoundingClientRect();
    const multi = getComputedStyle(list).gridTemplateColumns.trim().split(/\s+/).length > 1;
    list.classList.toggle('multi-col', multi);
    const after = multi ? drag.x > r.left + r.width / 2 : drag.y > r.top + r.height / 2;
    drag.target = { index: parseInt(card.dataset.i, 10), after };
    card.classList.add(after ? 'drop-after' : 'drop-before');
    drag.marked = card;
  }

  // Tự cuộn trang khi kéo sát mép trên/dưới màn hình
  function tick() {
    if (!drag) return;
    const edge = 80, maxSpeed = 20, vh = window.innerHeight;
    let dy = 0;
    if (drag.y < edge) dy = -Math.ceil(Math.min(1, (edge - drag.y) / edge) * maxSpeed);
    else if (drag.y > vh - edge) dy = Math.ceil(Math.min(1, (drag.y - (vh - edge)) / edge) * maxSpeed);
    if (dy) { window.scrollBy(0, dy); updateTarget(); }
    drag.raf = requestAnimationFrame(tick);
  }

  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    updateTarget();
  }
  const onUp = e => { if (drag && e.pointerId === drag.id) finish(true); };
  const onCancel = e => { if (drag && e.pointerId === drag.id) finish(false); };
  const onKey = e => { if (e.key === 'Escape') finish(false); };

  function finish(commit) {
    if (!drag) return;
    const d = drag;
    drag = null;
    cancelAnimationFrame(d.raf);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('keydown', onKey);
    d.ghost.remove();
    d.card.classList.remove('is-drag-source');
    if (d.marked) d.marked.classList.remove('drop-before', 'drop-after');
    list.classList.remove('is-dragging', 'multi-col');
    document.body.classList.remove('chapter-dragging');
    if (!commit || !d.target) return;
    let to = d.target.after ? d.target.index + 1 : d.target.index;
    if (d.from < to) to -= 1;
    moveChapter(d.from, to);
  }

  list.addEventListener('pointerdown', e => {
    const handle = e.target.closest('.chapter-drag-handle');
    if (!handle || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const card = handle.closest('.chapter-item-card');
    if (!card) return;
    e.preventDefault();
    const rect = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ghost.classList.add('chapter-ghost');
    ghost.style.width = `${rect.width}px`;
    document.body.appendChild(ghost);
    card.classList.add('is-drag-source');
    list.classList.add('is-dragging');
    document.body.classList.add('chapter-dragging');
    drag = {
      id: e.pointerId, card, ghost, from: parseInt(card.dataset.i, 10),
      target: null, marked: null, x: e.clientX, y: e.clientY,
      offX: e.clientX - rect.left, offY: e.clientY - rect.top, raf: 0
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('keydown', onKey);
    updateTarget();
    drag.raf = requestAnimationFrame(tick);
  });

  // Bàn phím: bấm vào biểu tượng kéo rồi dùng phím mũi tên để dịch chương lên/xuống 1 vị trí
  list.addEventListener('keydown', e => {
    const handle = e.target.closest('.chapter-drag-handle');
    if (!handle) return;
    const delta = (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : 0;
    if (!delta) return;
    e.preventDefault();
    const i = parseInt(handle.closest('.chapter-item-card').dataset.i, 10);
    moveChapter(i, i + delta, true);
  });
}

// ===== LẤY CHƯƠNG TỪ LINK =====
// Trang này chạy trong trình duyệt nên KHÔNG được tự tải trang web khác (bị chặn CORS).
// Thứ tự thử: tải trực tiếp -> proxy riêng (nếu bạn đặt trong ⚙️) hoặc vài proxy công cộng.
// Proxy công cộng hay đổi/chập chờn, nên khuyên dùng proxy riêng (xem file proxy-worker.js).
const PUBLIC_PROXIES = [
  { name: 'allorigins', make: u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u) },
  { name: 'codetabs', make: u => 'https://api.codetabs.com/v1/proxy/?quest=' + encodeURIComponent(u) },
  { name: 'corsproxy', make: u => 'https://corsproxy.io/?url=' + encodeURIComponent(u) }
];
const FETCH_TIMEOUT = 20000;   // chờ tối đa mỗi lần tải
const FETCH_GAP = 700;         // nghỉ giữa các chương khi tải hàng loạt (đỡ bị chặn)
const MIN_CONTENT = 80;        // ít hơn số ký tự này coi như không lấy được nội dung
const BLOCKED_RE = /Just a moment\.\.\.|Attention Required! \| Cloudflare|cf-browser-verification|Checking your browser before accessing|Enable JavaScript and cookies to continue/i;
const CHAPTER_RE = /(?:^|\s)(?:ch[uư]ơng|chapter|chap|hồi|quyển|tập|phần)\s*\d+|^\s*\d+\s*[.:\-–]/i;
const NEXT_TXT = /^(?:ch[uư]ơng|chap(?:ter)?)?\s*(?:sau|tiếp theo|tiếp|kế tiếp|kế|next)\s*(?:ch[uư]ơng|chap(?:ter)?)?$/i;
const JUNK_SEL = 'script, style, noscript, iframe, svg, button, select, nav, header, footer, aside, ins, .adsbygoogle, [class*="advert"], [id*="advert"], [class~="ads"], [class~="ad"], [id~="ads"]';
const CONTENT_SELECTORS = ['#chapter-c', '.chapter-c', '#chapter-content', '.chapter-content', '#chapter_content', '.chapter_content', '#chr-content', '#content-chap', '.content-chap', '.reading-content', '#noidung', '.noidung', '#divContent', '.text-chapter', '.box-chap', '#bookContent', '[itemprop="articleBody"]', '.entry-content', '.post-content', 'article'];

const sleep = ms => new Promise(r => setTimeout(r, ms));
const clean = s => String(s || '').normalize('NFC').replace(/[\s\u00A0]+/g, ' ').trim();
const stripHash = u => String(u || '').split('#')[0];

function normUrl(v) {
  v = String(v || '').trim();
  if (!v) return '';
  if (!/^https?:\/\//i.test(v)) v = 'https://' + v;   // lỡ dán thiếu https://
  try { const u = new URL(v); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch (e) { return ''; }
}

// --- Tải trang ---
async function fetchText(target, outer) {
  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  if (outer) { if (outer.aborted) ctrl.abort(); else outer.addEventListener('abort', onAbort, { once: true }); }
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT);
  try {
    const res = await fetch(target, { signal: ctrl.signal, credentials: 'omit' });
    if (!res.ok) { const err = new Error('HTTP ' + res.status); err.status = res.status; throw err; }
    const buf = await res.arrayBuffer();
    let enc = /charset=([\w-]+)/i.exec(res.headers.get('content-type') || '');
    enc = enc ? enc[1] : '';
    if (!enc) {
      const m = /<meta[^>]+charset=["']?([\w-]+)/i.exec(new TextDecoder('utf-8').decode(buf.slice(0, 4000)));
      enc = m ? m[1] : '';
    }
    try { return new TextDecoder(enc || 'utf-8').decode(buf); } catch (e) { return new TextDecoder('utf-8').decode(buf); }
  } catch (e) {
    if (outer && outer.aborted) throw e;
    if (e && e.name === 'AbortError') throw new Error('quá thời gian chờ');
    throw e;
  } finally {
    clearTimeout(timer);
    if (outer) outer.removeEventListener('abort', onAbort);
  }
}

let goodRoute = '';   // đường đi vừa thành công -> lần sau thử trước
async function fetchPage(url, outer) {
  const custom = String(uiPrefs.get('proxyUrl') || '').trim();
  let routes = custom
    ? [{ name: 'proxy riêng', make: u => (custom.includes('{url}') ? custom.replace('{url}', encodeURIComponent(u)) : custom + encodeURIComponent(u)) }]
    : [{ name: 'trực tiếp', make: u => u }, ...PUBLIC_PROXIES];
  routes = [...routes.filter(r => r.name === goodRoute), ...routes.filter(r => r.name !== goodRoute)];
  const errs = [];
  for (const r of routes) {
    try {
      const html = await fetchText(r.make(url), outer);
      if (BLOCKED_RE.test(html.slice(0, 30000)) && html.length < 80000) throw new Error('trang bật chế độ chống bot');
      if (html.length < 300) throw new Error('trang trả về quá ngắn');
      goodRoute = r.name;
      return { html, via: r.name };
    } catch (e) {
      if (outer && outer.aborted) throw e;
      if (e && (e.status === 404 || e.status === 410)) throw new Error(`trang không tồn tại (HTTP ${e.status})`);
      const net = !!e && e.name === 'TypeError';
      errs.push({ net, text: `${r.name}: ${net ? 'không kết nối được / bị chặn CORS' : e.message}` });
    }
  }
  if (errs.every(x => x.net)) throw new Error('không kết nối được — trang chặn truy cập trực tiếp từ trình duyệt và proxy cũng không lấy được. Thử đặt hoặc đổi proxy riêng trong ⚙️.');
  throw new Error(errs.map(x => x.text).join(' · '));
}

// --- Tách nội dung chương từ HTML ---
function nodeToText(root) {
  const BLOCK = /^(P|DIV|LI|UL|OL|H[1-6]|BLOCKQUOTE|TR|SECTION|ARTICLE|PRE|TABLE)$/;
  let out = '';
  (function walk(n) {
    if (n.nodeType === 3) { out += n.nodeValue.replace(/[\s\u00A0]+/g, ' '); return; }
    if (n.nodeType !== 1) return;
    if (n.tagName === 'BR') { out += '\n'; return; }
    const block = BLOCK.test(n.tagName);
    if (block) out += '\n\n';
    n.childNodes.forEach(walk);
    if (block) out += '\n\n';
  })(root);
  return out.normalize('NFC').split('\n').map(l => l.trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function linkDensity(el) {
  const total = (el.textContent || '').length;
  if (!total) return 1;
  let links = 0;
  el.querySelectorAll('a').forEach(a => { links += (a.textContent || '').length; });
  return Math.min(1, links / total);
}

// Chọn khối chứa chữ truyện: thử các selector quen thuộc, không có thì chấm điểm theo lượng chữ (bỏ khối toàn link)
function findContentNode(doc) {
  for (const sel of CONTENT_SELECTORS) {
    const el = doc.querySelector(sel);
    if (el && (el.textContent || '').trim().length >= 200) return el;
  }
  const scores = new Map();
  const bump = (el, v) => { if (el && el.nodeType === 1 && el !== doc.documentElement) scores.set(el, (scores.get(el) || 0) + v); };
  const INLINE = /^(B|I|EM|STRONG|SPAN|FONT|U|SMALL|MARK)$/;
  doc.body.querySelectorAll('p, div, pre, td').forEach(el => {
    let own = 0;
    el.childNodes.forEach(n => {
      if (n.nodeType === 3) own += n.nodeValue.trim().length;
      else if (n.nodeType === 1 && INLINE.test(n.tagName)) own += (n.textContent || '').trim().length;
    });
    if (own < 20) return;
    if (el.tagName === 'P') { bump(el.parentElement, own); bump(el.parentElement && el.parentElement.parentElement, own / 2); }
    else { bump(el, own); bump(el.parentElement, own / 2); }
  });
  let best = null, bestV = 0;
  scores.forEach((v, el) => { const adj = v * (1 - linkDensity(el)); if (adj > bestV) { best = el; bestV = adj; } });
  return best || doc.body;
}

function guessTitle(doc) {
  const sels = ['.chapter-title', '.chapter-name', '#chapter-title', '[class*="chapter-title"]', '[class*="chapter_title"]', '[class*="chap-title"]', '.title-chapter', '.chapter-header h1', '.chapter-header h2'];
  for (const s of sels) {
    const el = doc.querySelector(s);
    const t = el ? clean(el.textContent) : '';
    if (t && t.length <= 200) return t;
  }
  const heads = [...doc.querySelectorAll('h1, h2, h3')].map(h => clean(h.textContent)).filter(t => t && t.length <= 200);
  const og = doc.querySelector('meta[property="og:title"]');
  const parts = clean((og && og.getAttribute('content')) || (doc.title || '')).split(/\s[-|–—]\s/).map(clean).filter(Boolean);
  const hit = [...heads, ...parts].find(t => CHAPTER_RE.test(t));
  return hit || heads[0] || parts[0] || '';
}

// Nhiều trang để dòng đầu của nội dung chính là tên chương -> bỏ đi cho khỏi lặp
function dropTitleLine(text, title) {
  if (!title) return text;
  const norm = s => clean(s).toLowerCase().replace(/[.:\-–—|]/g, '').replace(/\s+/g, ' ').trim();
  const lines = text.split('\n');
  const i = lines.findIndex(l => l.trim());
  if (i < 0) return text;
  const a = norm(lines[i]), b = norm(title);
  if (a && b && lines[i].length <= 200 && (a === b || (b.includes(a) && a.length >= 4) || (a.includes(b) && a.length <= b.length + 15))) lines.splice(i, 1);
  return lines.join('\n').trim();
}

// Tìm link "Chương sau" (rel=next, chữ "Chương sau/tiếp theo/Next", hoặc id/class có "next")
function guessNextUrl(doc, pageUrl) {
  const ok = a => {
    const href = (a.getAttribute('href') || '').trim();
    if (!href || href[0] === '#' || /^(javascript|mailto|tel):/i.test(href)) return '';
    if (/\bdisabled\b/i.test(a.className || '') || a.getAttribute('aria-disabled') === 'true') return '';
    try {
      const u = new URL(href, pageUrl);
      if (!/^https?:$/.test(u.protocol)) return '';
      u.hash = '';
      return u.href === stripHash(pageUrl) ? '' : u.href;
    } catch (e) { return ''; }
  };
  const cands = [...doc.querySelectorAll('a[rel~="next"]')];
  doc.querySelectorAll('a[href]').forEach(a => {
    const t = clean(a.textContent).replace(/[»›→>‣▶►⏭\uFE0F]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    const ti = clean(a.getAttribute('title')).toLowerCase();
    if (NEXT_TXT.test(t) || NEXT_TXT.test(ti)) cands.push(a);
  });
  const rel = doc.querySelector('link[rel="next"][href]');
  if (rel) cands.push(rel);
  try { doc.querySelectorAll('a[id*="next" i], a[class*="next" i]').forEach(a => cands.push(a)); } catch (e) { /* selector cũ -> bỏ qua */ }
  for (const a of cands) { const r = ok(a); if (r) return r; }
  return '';
}

function extractChapter(html, pageUrl) {
  const doc = new DOMParser().parseFromString(html, 'text/html'); // trang "chết": không chạy script, không tải ảnh
  const title = guessTitle(doc);
  const nextUrl = guessNextUrl(doc, pageUrl);       // lấy trước khi xóa nav/footer
  doc.querySelectorAll(JUNK_SEL).forEach(n => n.remove());
  const node = findContentNode(doc);
  let content = node ? nodeToText(node) : '';
  content = dropTitleLine(content, title);
  if (!/\n\n/.test(content) && content.split('\n').length > 5) content = content.replace(/\n/g, '\n\n'); // truyện ngắt dòng bằng 1 <br> -> giãn đoạn cho dễ đọc
  return { title, content, nextUrl };
}

// --- Tách danh sách chương từ trang mục lục ---
function chapterNo(t) {
  const m = /(?:ch[uư]ơng|chapter|chap|hồi)\s*(\d+)/i.exec(t) || /\d+/.exec(t);
  return m ? parseInt(m[1] !== undefined ? m[1] : m[0], 10) : NaN;
}

function looksDescending(items) {
  let asc = 0, desc = 0;
  for (let i = 1; i < items.length; i++) {
    const a = chapterNo(items[i - 1].title), b = chapterNo(items[i].title);
    if (isNaN(a) || isNaN(b) || a === b) continue;
    if (b > a) asc++; else desc++;
  }
  return desc > asc;
}

function extractChapterLinks(html, pageUrl) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const self = stripHash(pageUrl), host = new URL(pageUrl).host;
  const all = [];
  doc.querySelectorAll('a[href]').forEach(a => {
    const href = (a.getAttribute('href') || '').trim();
    if (!href || href[0] === '#' || /^(javascript|mailto|tel):/i.test(href)) return;
    let u;
    try { u = new URL(href, pageUrl); } catch (e) { return; }
    if (!/^https?:$/.test(u.protocol) || u.host !== host) return;   // chỉ lấy link cùng trang web
    u.hash = '';
    const title = clean(a.textContent).slice(0, 200) || clean(a.getAttribute('title')).slice(0, 200);
    if (!title || u.href === self) return;
    all.push({ title, url: u.href, group: a.closest('ul, ol, table') || (a.parentElement && a.parentElement.parentElement) || a.parentElement });
  });
  const biggest = list => {
    const groups = new Map();
    list.forEach(x => groups.set(x.group, (groups.get(x.group) || []).concat(x)));
    let best = [];
    groups.forEach(g => { if (g.length > best.length) best = g; });
    return best;
  };
  let items = all.filter(x => CHAPTER_RE.test(x.title));
  if (items.length >= 3) {
    const best = biggest(items);
    if (best.length >= items.length * 0.6) items = best;   // bỏ khung "chương mới nhất" ở đầu/cuối trang, chỉ giữ danh sách chính
  } else {                                                  // tên chương không có chữ "Chương": lấy nhóm link đông nhất
    const best = biggest(all);
    items = best.length >= 5 ? best : [];
  }
  const seen = new Set(), out = [];
  items.forEach(x => { if (!seen.has(x.url)) { seen.add(x.url); out.push({ title: x.title, url: x.url }); } });
  return out;
}

// --- Điền nội dung vào form chương (nút "Lấy nội dung" cạnh ô link) ---
function setFetchStatus(msg, cls, withSettings) {
  const el = $('chapterFetchStatus');
  el.className = 'fetch-status' + (cls ? ' ' + cls : '');
  el.textContent = msg || '';
  el.style.display = msg ? 'block' : 'none';
  if (withSettings && msg) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'link-btn';
    b.textContent = '⚙️ Cài proxy riêng';
    b.addEventListener('click', () => openImportModal(true));
    el.append(' ', b);
  }
}

async function fetchIntoChapterForm() {
  const url = normUrl($('chapterLinkInput').value);
  if (!url) { setFetchStatus('Hãy dán link chương vào ô bên cạnh trước (bắt đầu bằng http hoặc https).', 'err'); $('chapterLinkInput').focus(); return; }
  if ($('chapterContentInput').value.trim() && !confirm('Ô nội dung đang có chữ. Thay bằng nội dung lấy từ link?')) return;
  const sid = activeStoryId, btn = $('fetchChapterBtn');
  btn.disabled = true;
  setFetchStatus('Đang tải trang...');
  try {
    const page = await fetchPage(url);
    if (!same(sid, activeStoryId)) return;   // đã chuyển sang truyện khác trong lúc chờ
    const r = extractChapter(page.html, url);
    if (r.content.length < MIN_CONTENT) throw new Error('Tải được trang nhưng không nhận ra phần nội dung truyện (có thể trang nạp chữ bằng JavaScript).');
    if (!$('chapterTitleInput').value.trim() && r.title) $('chapterTitleInput').value = r.title;
    $('chapterContentInput').value = r.content;
    $('chapterLinkInput').value = url;
    setFetchStatus(`✅ Đã lấy ${r.content.length.toLocaleString('vi-VN')} ký tự (qua ${page.via}) — xem lại rồi bấm "Lưu chương".`, 'ok');
  } catch (e) {
    if (same(sid, activeStoryId)) setFetchStatus('❌ Không lấy được: ' + e.message, 'err', true);
  } finally { btn.disabled = false; }
}

// --- Cửa sổ lấy nhiều chương ---
const imp = { mode: 'toc', items: [], running: false, stop: false, ctrl: null };

function importLog(msg, cls) {
  const el = $('importLog'), p = document.createElement('div');
  p.className = 'import-log-line' + (cls ? ' ' + cls : '');
  p.textContent = msg;
  el.appendChild(p);
  el.scrollTop = el.scrollHeight;
}

function setImportProgress(done, total, text) {
  $('importProgress').style.display = text ? 'block' : 'none';
  $('importBar').style.width = `${total ? Math.round(done / total * 100) : 0}%`;
  $('importProgressText').textContent = text || '';
}

function updateImportCount() {
  const n = imp.items.filter(x => x.checked).length;
  $('importFound').textContent = `Tìm thấy ${imp.items.length} chương · đã chọn ${n}`;
  $('importStartBtn').textContent = `⬇️ Thêm ${n} chương vào truyện`;
  $('importStartBtn').disabled = imp.running || !n;
}

function renderImportList() {
  const show = imp.mode === 'toc' && imp.items.length > 0;
  $('importPreview').style.display = show ? 'block' : 'none';
  $('importStartBtn').style.display = show ? '' : 'none';
  if (!show) { $('importList').innerHTML = ''; return; }
  $('importList').innerHTML = imp.items.map((it, i) => `
    <label class="import-item ${it.exists ? 'is-exists' : ''}" title="${escapeHtml(it.url)}">
      <input type="checkbox" data-i="${i}" ${it.checked ? 'checked' : ''}>
      <span class="import-num">${i + 1}</span>
      <span class="import-title">${escapeHtml(it.title)}</span>
      ${it.exists ? '<em>đã có</em>' : ''}
    </label>`).join('');
  updateImportCount();
}

function beginRun() {
  imp.running = true;
  imp.stop = false;
  imp.ctrl = new AbortController();
  $('importLog').innerHTML = '';
  ['importGoBtn', 'importUrl', 'importCount', 'importWithContent'].forEach(id => { $(id).disabled = true; });
  $('importStopBtn').style.display = '';
  updateImportCount();
}

function endRun() {
  imp.running = false;
  ['importGoBtn', 'importUrl', 'importCount', 'importWithContent'].forEach(id => { $(id).disabled = false; });
  $('importStopBtn').style.display = 'none';
  setImportProgress(0, 0, '');
  updateImportCount();
}

function setImportMode(mode) {
  imp.mode = mode;
  const toc = mode === 'toc';
  document.querySelectorAll('#importModal .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  $('importModeHint').textContent = toc
    ? 'Dán link trang mục lục (trang liệt kê các chương của truyện). App tìm các link chương để bạn tick chọn.'
    : 'Dán link chương đầu tiên muốn lấy. App tải chương đó rồi tự đi theo nút “Chương sau” cho tới khi đủ số lượng hoặc hết chương. Dùng cách này nếu mục lục chia nhiều trang.';
  $('importCount').style.display = toc ? 'none' : '';
  $('importContentOpt').style.display = toc ? '' : 'none';
  $('importGoBtn').textContent = toc ? '🔍 Quét' : '⬇️ Bắt đầu lấy';
  if (toc && !$('importUrl').value) { const s = getStory(); if (s && s.link) $('importUrl').value = s.link; }
  renderImportList();
}

function refreshProxyStatus(warn) {
  const custom = String(uiPrefs.get('proxyUrl') || '').trim();
  const el = $('proxyStatus');
  el.className = 'import-hint' + (warn ? ' err' : '');
  el.textContent = warn || (custom ? '✅ Đang dùng proxy riêng của bạn.' : 'Chưa đặt: app thử tải trực tiếp, rồi tới vài proxy công cộng (các proxy này sẽ thấy link bạn tải).');
}

function openImportModal(showSettings) {
  if (!getStory()) return;
  if (!imp.running) {
    imp.items = [];
    $('importLog').innerHTML = '';
    setImportProgress(0, 0, '');
    setImportMode('toc');
  }
  $('proxyInput').value = uiPrefs.get('proxyUrl') || '';
  refreshProxyStatus();
  $('importSettings').open = !!showSettings;
  $('importModal').style.display = 'flex';
  if (!showSettings) $('importUrl').focus();
}

function closeImportModal() {
  if (imp.running) {
    if (!confirm('Đang tải chương. Dừng lại và đóng cửa sổ?')) return;
    imp.stop = true;
    if (imp.ctrl) imp.ctrl.abort();
  }
  $('importModal').style.display = 'none';
}

function finishImport(added, fails, extra) {
  saveData();
  renderChapterGrid();
  render();
  renderImportList();
  importLog(added ? `${imp.stop ? '⏹ Đã dừng. ' : '✅ '}Đã thêm ${added} chương vào truyện.` : `${imp.stop ? '⏹ Đã dừng. ' : ''}Chưa thêm chương nào.`, added && !imp.stop ? 'ok' : '');
  if (extra) importLog(extra);
  if (fails.length) {
    importLog(`⚠️ ${fails.length} chương chưa tải được nội dung (vẫn lưu kèm link để mở bài gốc). Mở ✏️ Sửa chương đó rồi bấm “⬇️ Lấy nội dung” để thử lại:\n• ${fails.slice(0, 8).join('\n• ')}${fails.length > 8 ? `\n… và ${fails.length - 8} chương nữa` : ''}`, 'err');
  }
  endRun();
}

async function importScan() {
  const url = normUrl($('importUrl').value), story = getStory();
  if (!story) return;
  if (!url) { $('importLog').innerHTML = ''; importLog('Hãy dán link hợp lệ (bắt đầu bằng http hoặc https).', 'err'); return; }
  beginRun();
  importLog('Đang tải trang mục lục...');
  try {
    const page = await fetchPage(url, imp.ctrl.signal);
    let items = extractChapterLinks(page.html, url);
    if (!items.length) {
      imp.items = [];
      importLog('Không nhận ra danh sách chương trong trang này. Thử link khác (trang liệt kê chương), hoặc dùng cách “Theo nút Chương sau”.', 'err');
    } else {
      const rev = looksDescending(items);
      if (rev) items = items.reverse();
      const have = new Set(story.chapters.map(c => stripHash(c.link)).filter(Boolean));
      imp.items = items.map(it => ({ ...it, exists: have.has(it.url), checked: !have.has(it.url) }));
      importLog(`Tìm thấy ${items.length} link chương (qua ${page.via})${rev ? ' — đã tự đảo cho chương 1 lên đầu' : ''}. Kiểm tra thứ tự, tick chọn rồi bấm nút “Thêm”.`, 'ok');
      importLog('Nếu mục lục chia nhiều trang hoặc thiếu chương, dùng cách “Theo nút Chương sau”.');
    }
  } catch (e) {
    if (!imp.stop) importLog('❌ Không tải được trang: ' + e.message, 'err');
  }
  endRun();
  renderImportList();
}

async function importStart() {
  const story = getStory();
  const picked = imp.items.filter(x => x.checked);
  if (!story || !picked.length) { importLog('Chưa chọn chương nào.', 'err'); return; }
  const withContent = $('importWithContent').checked;
  if (withContent && picked.length > 30 && !confirm(`Sắp tải nội dung ${picked.length} chương, mỗi chương cách nhau khoảng 1 giây (cỡ ${Math.ceil(picked.length * 1.6 / 60)} phút). Tiếp tục?`)) return;
  beginRun();
  const fails = [];
  let added = 0, streak = 0, extra = '';
  for (let i = 0; i < picked.length && !imp.stop; i++) {
    const it = picked[i];
    setImportProgress(i, picked.length, `Đang xử lý ${i + 1}/${picked.length}: ${it.title}`);
    const ch = { title: it.title, link: it.url, content: '' };
    if (withContent) {
      try {
        const page = await fetchPage(it.url, imp.ctrl.signal);
        const r = extractChapter(page.html, it.url);
        if (r.content.length < MIN_CONTENT) throw new Error('không nhận ra nội dung chương');
        ch.content = r.content;
        streak = 0;
      } catch (e) {
        if (imp.stop) break;
        fails.push(`${it.title} — ${e.message}`);
        if (++streak >= 5) { extra = '⏹ Lỗi liên tiếp 5 chương nên app tự dừng (có thể đang bị chặn hoặc proxy quá tải). Đợi một lúc rồi chọn tiếp các chương còn lại.'; imp.stop = true; }
      }
    }
    story.chapters.push(ch);
    added++;
    it.checked = false;
    it.exists = true;
    if (added % 10 === 0) saveData();
    if (withContent && i < picked.length - 1 && !imp.stop) await sleep(FETCH_GAP);
  }
  finishImport(added, fails, extra);
}

async function importFollow() {
  const start = normUrl($('importUrl').value), story = getStory();
  if (!story) return;
  if (!start) { $('importLog').innerHTML = ''; importLog('Hãy dán link chương đầu tiên (bắt đầu bằng http hoặc https).', 'err'); return; }
  const max = Math.max(1, Math.min(300, parseInt($('importCount').value, 10) || 10));
  const host = new URL(start).host;
  const have = new Set(story.chapters.map(c => stripHash(c.link)).filter(Boolean));
  const seen = new Set();
  beginRun();
  let url = start, added = 0, skipped = 0, extra = '';
  for (let n = 0; n < max && url && !imp.stop; n++) {
    seen.add(url);
    setImportProgress(n, max, `Đang lấy ${n + 1}/${max}: ${url}`);
    let r;
    try {
      const page = await fetchPage(url, imp.ctrl.signal);
      r = extractChapter(page.html, url);
      if (r.content.length < MIN_CONTENT) throw new Error('không nhận ra nội dung chương');
    } catch (e) {
      if (!imp.stop) extra = `❌ Dừng ở ${url}\n${e.message}`;
      break;
    }
    if (have.has(url)) skipped++;
    else {
      story.chapters.push({ title: r.title || `Chương ${story.chapters.length + 1}`, link: url, content: r.content });
      have.add(url);
      added++;
      if (added % 10 === 0) saveData();
    }
    let next = r.nextUrl;
    if (next) { try { if (new URL(next).host !== host) next = ''; } catch (e) { next = ''; } }
    if (!next) { extra = 'Không còn nút “Chương sau” — có thể đây là chương mới nhất.'; break; }
    if (seen.has(next)) { extra = 'Link “Chương sau” quay lại chương đã tải nên dừng.'; break; }
    url = next;
    if (n < max - 1 && !imp.stop) await sleep(FETCH_GAP);
  }
  if (skipped) extra = (extra ? extra + '\n' : '') + `Bỏ qua ${skipped} chương đã có sẵn trong truyện.`;
  finishImport(added, [], extra);
}

function initImport() {
  $('fetchChapterBtn').addEventListener('click', fetchIntoChapterForm);
  $('openImportBtn').addEventListener('click', () => openImportModal());
  $('closeImportBtn').addEventListener('click', closeImportModal);
  $('importModal').addEventListener('click', e => { if (e.target === $('importModal')) closeImportModal(); });
  document.querySelectorAll('#importModal .seg-btn').forEach(b => b.addEventListener('click', () => { if (!imp.running) setImportMode(b.dataset.mode); }));
  $('importGoBtn').addEventListener('click', () => (imp.mode === 'toc' ? importScan() : importFollow()));
  $('importUrl').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!imp.running) $('importGoBtn').click(); } });
  $('importStartBtn').addEventListener('click', importStart);
  $('importStopBtn').addEventListener('click', () => { imp.stop = true; if (imp.ctrl) imp.ctrl.abort(); });
  $('importList').addEventListener('change', e => {
    const i = parseInt(e.target.dataset.i, 10);
    if (imp.items[i]) { imp.items[i].checked = e.target.checked; updateImportCount(); }
  });
  $('importAllBtn').addEventListener('click', () => { imp.items.forEach(x => { x.checked = true; }); renderImportList(); });
  $('importNoneBtn').addEventListener('click', () => { imp.items.forEach(x => { x.checked = false; }); renderImportList(); });
  $('importReverseBtn').addEventListener('click', () => { imp.items.reverse(); renderImportList(); });
  $('proxyInput').addEventListener('change', e => {
    const v = e.target.value.trim();
    if (v && !/^https?:\/\//i.test(v)) { refreshProxyStatus('Địa chỉ proxy phải bắt đầu bằng http:// hoặc https:// — chưa lưu.'); return; }
    uiPrefs.set('proxyUrl', v || null);
    goodRoute = '';
    refreshProxyStatus();
  });
}

// ===== NHÂN VẬT & ẢNH =====
function resizeImage(file, max = 300) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        if (!img.width || !img.height) return resolve(r.result);
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * k);
        cv.height = Math.round(img.height * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.85));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

function setCharPreview(src) {
  const p = $('characterPreview');
  p.src = src || '';
  p.style.display = src ? 'block' : 'none';
}

function toggleCharForm(show = false) {
  const f = $('characterForm');
  f.style.display = (show || f.style.display === 'none') ? 'block' : 'none';
  if (f.style.display === 'block') $('characterNameInput').focus();
}

function resetCharForm() {
  $('characterForm').reset();
  editingCharId = null;
  charImage = '';
  setCharPreview('');
  $('characterFormTitle').textContent = '➕ Thêm nhân vật mới';
  $('characterForm').style.display = 'none';
}

function openCharModal() {
  renderCharGrid();
  $('characterModal').style.display = 'flex';
}

function closeCharModal() {
  resetCharForm();
  $('characterModal').style.display = 'none';
}

function renderCharGrid() {
  const chars = (getStory() || {}).characters || [];
  $('emptyCharacterMsg').style.display = chars.length ? 'none' : 'block';
  $('characterList').innerHTML = chars.map(c => `
    <div class="character-card">
      <img src="${escapeHtml(c.image)}" class="character-thumb" alt="" data-ph="🧑" loading="lazy">
      <div class="character-card-name">${escapeHtml(c.name)}</div>
      <div class="character-actions">
        <button type="button" class="btn-secondary" data-act="edit" data-id="${escapeHtml(c.id)}">✏️</button>
        <button type="button" class="btn-delete" data-act="del" data-id="${escapeHtml(c.id)}">🗑️</button>
      </div>
    </div>`).join('');
}

function handleCharSubmit(e) {
  e.preventDefault();
  const story = getStory();
  if (!story) return;
  const name = $('characterNameInput').value.trim();
  const image = charImage || $('characterImageUrl').value.trim();
  if (!name) { alert('Vui lòng nhập tên nhân vật!'); return; }
  if (!image) { alert('Vui lòng thêm ảnh (dán URL hoặc chọn file)!'); return; }
  const idx = editingCharId ? story.characters.findIndex(c => c.id === editingCharId) : -1;
  if (idx !== -1) story.characters[idx] = { ...story.characters[idx], name, image };
  else story.characters.push({ id: generateId(), name, image });
  saveData();
  resetCharForm();
  renderCharGrid();
}

// Bọc tên nhân vật trong nội dung chương (khớp đúng chữ hoa/thường, nguyên từ)
function withChars(text, chars) {
  text = String(text || '').normalize('NFC'); // chữ có dấu gõ kiểu khác nhau vẫn khớp
  const map = new Map();
  (chars || []).forEach(c => {
    if (!c.image) return;
    (c.name || '').split(',').map(n => n.trim().normalize('NFC')).filter(Boolean).forEach(n => { if (!map.has(n)) map.set(n, c); });
  });
  if (!map.size) return escapeHtml(text);
  const alts = [...map.keys()].sort((a, b) => b.length - a.length)
    .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  let re;
  try { re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${alts})(?![\\p{L}\\p{N}])`, 'gu'); }
  catch (err) { re = new RegExp(`(?:${alts})`, 'g'); }
  let html = '', last = 0, m;
  while ((m = re.exec(text)) !== null) {
    html += escapeHtml(text.slice(last, m.index));
    html += `<span class="char-name" data-char-id="${escapeHtml(map.get(m[0]).id)}">${escapeHtml(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escapeHtml(text.slice(last));
}

function toggleCharPopup(el) {
  const old = el.querySelector('.char-pop');
  if (old) { old.remove(); return; }
  const c = ((getStory() || {}).characters || []).find(x => same(x.id, el.dataset.charId));
  if (!c) return;
  const img = document.createElement('img');
  img.className = 'char-pop';
  img.alt = c.name;
  img.onerror = () => img.remove();
  img.src = c.image;
  el.appendChild(img);
  if (img.getBoundingClientRect().right > window.innerWidth - 8) { img.style.left = 'auto'; img.style.right = '0'; }
}

// ===== SỬA CHỮ NGAY TRONG TRANG ĐỌC =====
let readerEditing = false, readerEditOrig = '';
const readerDirty = () => readerEditing && $('readerEditArea').value !== readerEditOrig;

function fitEditArea() {
  const ta = $('readerEditArea');
  ta.style.height = 'auto';
  ta.style.height = `${Math.max(450, ta.scrollHeight + 4)}px`;
}

function startReaderEdit() {
  const story = getStory(), ch = story && story.chapters[activeChapterIndex];
  if (!ch || readerEditing) return;
  closeNameFix(true);
  hideNameFixToast();
  const sel = window.getSelection();
  const picked = sel && !sel.isCollapsed && $('readerBody').contains(sel.anchorNode) ? sel.toString().trim().normalize('NFC') : '';
  const ta = $('readerEditArea');
  readerEditing = true;
  readerEditOrig = (ch.content || '').normalize('NFC');
  ta.value = readerEditOrig;
  $('readerBody').style.display = 'none';
  $('readerEditor').style.display = 'block';
  $('editChapterTextBtn').style.display = 'none';
  fitEditArea();
  // Đang bôi chọn chữ nào thì đưa con trỏ tới đúng chỗ đó
  const i = picked ? ta.value.indexOf(picked) : -1;
  ta.focus({ preventScroll: true });
  ta.setSelectionRange(Math.max(i, 0), i >= 0 ? i + picked.length : 0);
  const top = ta.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: Math.max(0, top + (i >= 0 ? i / Math.max(1, ta.value.length) * ta.offsetHeight : 0) - window.innerHeight / 3), behavior: 'smooth' });
}

function stopReaderEdit() {
  readerEditing = false;
  $('readerEditor').style.display = 'none';
  $('readerBody').style.display = '';
  $('editChapterTextBtn').style.display = '';
}

function saveReaderEdit() {
  const story = getStory(), ch = story && story.chapters[activeChapterIndex];
  if (!ch || !readerEditing) return;
  ch.content = $('readerEditArea').value;
  saveData();
  stopReaderEdit();
  renderReaderContent();
}

function cancelReaderEdit() {
  if (readerDirty() && !confirm('Bỏ các thay đổi chưa lưu?')) return;
  stopReaderEdit();
}

// Rời chương/trang khi đang sửa dở: hỏi trước để khỏi mất chữ
function leaveReaderEdit() {
  if (!readerEditing) return true;
  if (readerDirty() && !confirm('Chương đang sửa chưa lưu. Bỏ thay đổi và rời đi?')) return false;
  stopReaderEdit();
  return true;
}

// ===== TRANG ĐỌC =====
function openReader(storyId, chapterIndex = 0) {
  const story = getStory(storyId);
  if (!story) return;
  if (!story.chapters.length) {
    alert(`Truyện "${story.title}" chưa có chương nào. Đang mở trang chi tiết để bạn thêm chương...`);
    openStoryDetail(storyId);
    toggleChapterForm(true);
    return;
  }
  activeStoryId = story.id;
  activeChapterIndex = Math.max(0, Math.min(chapterIndex, story.chapters.length - 1));
  const saved = readSavedPos(story.id);
  renderReaderContent();
  showView('reader');
  if (saved && saved.ch === activeChapterIndex && saved.r > 0.01) setTimeout(() => scrollToRatio(saved.r), 80); // về đúng đoạn đang đọc dở
}

function goToChapter(i) {
  if (!leaveReaderEdit()) return;
  const story = getStory();
  if (!story || i < 0 || i >= story.chapters.length) return;
  activeChapterIndex = i;
  renderReaderContent();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderReaderContent() {
  stopReaderEdit();
  const story = getStory();
  const ch = story && story.chapters[activeChapterIndex];
  if (!ch) return;
  const chapters = story.chapters;

  $('readerStoryTitle').textContent = story.title;
  $('readerChapterTitle').textContent = ch.title;
  $('nameFixList').innerHTML = [...new Set((story.characters || []).flatMap(c => (c.name || '').split(',')).map(n => n.trim()).filter(Boolean))].map(n => `<option value="${escapeHtml(n)}">`).join('');
  $('readerChapterSelect').innerHTML = chapters.map((c, i) =>
    `<option value="${i}" ${i === activeChapterIndex ? 'selected' : ''}>${i + 1}. ${escapeHtml(c.title)}</option>`).join('');

  const body = $('readerBody');
  if (ch.content) body.innerHTML = withChars(ch.content, story.characters);
  else if (ch.link) body.innerHTML = `<div class="reader-note">Chương này được lưu dưới dạng liên kết web:<br><a href="${escapeHtml(ch.link)}" target="_blank" rel="noopener" class="btn-primary">🔗 Mở bài đọc gốc "${escapeHtml(ch.title)}"</a></div>`;
  else body.innerHTML = '<div class="reader-note">Chương này chưa có nội dung văn bản.</div>';

  const hasPrev = activeChapterIndex > 0, hasNext = activeChapterIndex < chapters.length - 1;
  $('prevChapterBtn').disabled = $('prevChapterBtnBottom').disabled = !hasPrev;
  $('nextChapterBtn').disabled = $('nextChapterBtnBottom').disabled = !hasNext;

  upsertHistory({ itemId: story.id, type: 'story', progress: ch.title, chapterIndex: activeChapterIndex, lastReadAt: Date.now() });
  const at = activeChapterIndex;
  setTimeout(() => { if (at === activeChapterIndex) markReadIfDone(); }, 1500); // chương ngắn: mở ra là đã thấy hết
}

// ===== KÉO LÊN Ở CUỐI CHƯƠNG ĐỂ SANG CHƯƠNG SAU (điện thoại) =====
// Đọc tới cuối trang rồi kéo ngón tay lên thêm một đoạn -> hiện gợi ý -> thả tay là qua chương sau.
// Chỉ tính từ lúc trang đã chạm đáy, nên lướt nhanh tới cuối sẽ không bị nhảy chương nhầm.
const PULL_NEXT_DIST = 90; // px phải kéo thêm sau khi chạm đáy
function initPullNext() {
  const hint = document.createElement('div');
  hint.id = 'pullNextHint';
  hint.setAttribute('aria-hidden', 'true');
  document.body.appendChild(hint);

  let startY = null, pull = 0, ignore = false;

  const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const readerOpen = () => $('viewReader').style.display !== 'none' && !readerEditing;
  const hasNext = () => { const s = getStory(); return !!s && activeChapterIndex < s.chapters.length - 1; };
  const reset = () => {
    startY = null; pull = 0;
    hint.classList.remove('show', 'ready');
    hint.style.transform = '';
  };

  document.addEventListener('touchstart', e => {
    reset();
    ignore = e.touches.length !== 1 || !!e.target.closest('input, textarea, select');
  }, { passive: true });

  document.addEventListener('touchmove', e => {
    if (ignore || !readerOpen() || e.touches.length !== 1) { reset(); return; }
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) { reset(); return; }   // đang bôi chọn chữ -> không tính
    if (!atBottom()) { reset(); return; }
    const y = e.touches[0].clientY;
    if (startY === null) startY = y;                     // bắt đầu tính từ lúc chạm đáy
    pull = Math.max(0, startY - y);
    if (pull < 12) { hint.classList.remove('show', 'ready'); return; }
    const next = hasNext();
    const ready = next && pull >= PULL_NEXT_DIST;
    hint.textContent = !next ? '🎉 Đây là chương cuối' : ready ? '⬆️ Thả tay để sang chương sau' : '⬆️ Kéo thêm để sang chương sau';
    hint.classList.toggle('ready', ready);
    hint.classList.add('show');
    hint.style.transform = `translate(-50%, ${-Math.min(pull, PULL_NEXT_DIST) * 0.4}px)`;
  }, { passive: true });

  document.addEventListener('touchend', () => {
    const go = !ignore && readerOpen() && hasNext() && pull >= PULL_NEXT_DIST;
    reset();
    if (go) goToChapter(activeChapterIndex + 1);
  }, { passive: true });
  document.addEventListener('touchcancel', reset, { passive: true });
}

// ===== SỬA TÊN NHANH TRONG TRANG ĐỌC =====
// Bôi chọn (hoặc bấm vào) một chữ trong chương -> hiện khung nhỏ -> nhập tên đúng -> bấm Apply
// = thay ở TẤT CẢ các chương của truyện đang đọc (nội dung + tên chương). Có nút Hoàn tác sau khi sửa.
const NAME_FIX_MAX = 120; // chỉ nhận đoạn chọn ngắn (tên người/địa danh), tránh lỡ bôi cả đoạn văn
const WORD_CLASS = (() => {
  try { new RegExp('[\\p{L}]', 'u'); return '\\p{L}\\p{N}\\p{M}'; }
  catch (e) { return 'A-Za-z0-9\\u00C0-\\u1EF9\\u0300-\\u036F'; } // trình duyệt cũ
})();
const RE_UNI = WORD_CLASS.startsWith('\\p') ? 'u' : '';
const WORD_RE = new RegExp(`[${WORD_CLASS}]`, RE_UNI);
const isWordCh = ch => !!ch && WORD_RE.test(ch);
const nameFix = { text: '', timer: 0, held: false, engaged: false, undo: null, undoTimer: 0 };

// Tạo regex tìm chữ cần sửa. Nhóm 1 = ký tự đứng trước (để không cần lookbehind), nhóm "post" = không dính chữ phía sau.
// whole = true: chỉ khớp nguyên từ (chọn "An" sẽ không đụng tới "Anh"). Phân biệt hoa/thường.
function buildNameRegex(text, whole) {
  text = String(text).normalize('NFC');
  const esc = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const chars = [...text];
  const pre = whole && isWordCh(chars[0]) ? `(^|[^${WORD_CLASS}])` : '()';
  const post = whole && isWordCh(chars[chars.length - 1]) ? `(?![${WORD_CLASS}])` : '';
  return new RegExp(`${pre}(?:${esc})${post}`, 'g' + RE_UNI);
}

// Bấm vào một chữ (không kéo) -> tự bôi chọn nguyên chữ đó
function pickWordAt(x, y) {
  let node = null, offset = 0;
  if (document.caretPositionFromPoint) {
    const p = document.caretPositionFromPoint(x, y);
    if (p) { node = p.offsetNode; offset = p.offset; }
  } else if (document.caretRangeFromPoint) {
    const r = document.caretRangeFromPoint(x, y);
    if (r) { node = r.startContainer; offset = r.startOffset; }
  }
  if (!node || node.nodeType !== 3 || !$('readerBody').contains(node)) return;
  const s = node.nodeValue;
  let a = offset, b = offset;
  while (a > 0 && isWordCh(s[a - 1])) a--;
  while (b < s.length && isWordCh(s[b])) b++;
  if (a === b) return;
  const range = document.createRange();
  range.setStart(node, a);
  range.setEnd(node, b);
  // chỉ nhận khi bấm trúng chữ (không phải chỗ trống gần đó)
  const hit = [...range.getClientRects()].some(r => x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2);
  if (!hit) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

// Lấy đoạn chữ đang bôi chọn trong trang đọc (nếu hợp lệ)
function getReaderSelection() {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
  const body = $('readerBody');
  if (!body.contains(sel.anchorNode) || !body.contains(sel.focusNode)) return null;
  const text = sel.toString().trim();
  if (!text || text.length > NAME_FIX_MAX) return null;
  const range = sel.getRangeAt(0);
  const rects = range.getClientRects();
  const rect = rects.length ? rects[rects.length - 1] : range.getBoundingClientRect();
  return { text, rect, range: range.cloneRange() };
}

// Giữ chữ đang sửa được tô sáng dù ô nhập đã chiếm focus (trình duyệt không hỗ trợ thì bỏ qua)
function setNameFixHighlight(range) {
  try {
    if (!(window.CSS && CSS.highlights && window.Highlight)) return;
    if (range) CSS.highlights.set('name-fix', new Highlight(range));
    else CSS.highlights.delete('name-fix');
  } catch (e) { /* bỏ qua */ }
}

function placeNameFixBox(rect) {
  const box = $('nameFixBox');
  box.style.display = 'block';
  const bw = box.offsetWidth, bh = box.offsetHeight;
  const gap = window.matchMedia('(pointer: coarse)').matches ? 30 : 8; // trên điện thoại chừa chỗ cho tay cầm chọn chữ
  const vw = document.documentElement.clientWidth;
  const left = Math.max(8, Math.min(rect.left, vw - bw - 8)) + window.scrollX;
  let top = rect.bottom + gap;
  if (top + bh > window.innerHeight && rect.top - gap - bh > 0) top = rect.top - gap - bh; // hết chỗ phía dưới -> hiện phía trên
  box.style.left = `${left}px`;
  box.style.top = `${top + window.scrollY}px`;
}

function findCharByName(name) {
  const key = String(name || '').trim().normalize('NFC');
  if (!key) return null;
  return ((getStory() || {}).characters || []).find(c => c.image && (c.name || '').split(',').some(n => n.trim().normalize('NFC') === key)) || null;
}

function updateNameFixChar() {
  const c = findCharByName($('nameFixInput').value);
  $('nameFixChar').style.display = c ? 'flex' : 'none';
  if (!c) return;
  $('nameFixCharImg').src = c.image;
  $('nameFixCharName').textContent = `Khớp nhân vật: ${c.name.split(',')[0].trim()}`;
}

// Sau khi sửa đúng tên nhân vật: nháy sáng các chỗ vừa sửa và hiện ảnh ở chỗ đầu tiên
function revealFixedName(name) {
  const key = name.normalize('NFC');
  const els = [...$('readerBody').querySelectorAll('.char-name')].filter(el => el.textContent.normalize('NFC') === key);
  if (!els.length) return;
  els.forEach(el => { el.classList.add('char-flash'); setTimeout(() => el.classList.remove('char-flash'), 1900); });
  $('readerBody').querySelectorAll('.char-pop').forEach(p => p.remove());
  toggleCharPopup(els[0]);
  els[0].scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function updateNameFixApply(hits) {
  updateNameFixChar();
  if (hits !== undefined) nameFix.hits = hits;
  const to = $('nameFixInput').value.trim();
  $('nameFixApply').disabled = !nameFix.hits || !to || to === nameFix.text;
}

// Đếm sẽ sửa bao nhiêu chỗ / bao nhiêu chương
function refreshNameFixCount() {
  const story = getStory();
  if (!story || !nameFix.text) return;
  const whole = $('nameFixWhole').checked;
  const re = buildNameRegex(nameFix.text, whole);
  let hits = 0, chs = 0;
  story.chapters.forEach(ch => {
    const n = (String(ch.title || '').normalize('NFC').match(re) || []).length + (String(ch.content || '').normalize('NFC').match(re) || []).length;
    if (n) { hits += n; chs++; }
  });
  $('nameFixCount').textContent = hits
    ? `Sẽ sửa ${hits} chỗ · ${chs} chương`
    : (whole ? 'Không có chỗ nào khớp — thử bỏ tick "nguyên từ"' : 'Không có chỗ nào khớp');
  updateNameFixApply(hits);
}

function openNameFix(picked) {
  const box = $('nameFixBox');
  const already = nameFix.text === picked.text && box.style.display !== 'none';
  nameFix.text = picked.text;
  if (!already) {
    $('nameFixOld').textContent = picked.text;
    $('nameFixInput').value = picked.text;
    refreshNameFixCount();
  }
  setNameFixHighlight(picked.range);
  placeNameFixBox(picked.rect);
}

function closeNameFix(clearSelection) {
  const box = $('nameFixBox');
  if (!box) return;
  setNameFixHighlight(null);
  nameFix.text = '';
  nameFix.engaged = false;
  box.style.display = 'none';
  if (clearSelection) { const s = window.getSelection(); if (s) s.removeAllRanges(); }
}

function checkNameFixSelection() {
  if (nameFix.held) return;                                              // đang kéo chuột
  if ($('viewReader').style.display === 'none') { closeNameFix(); return; }
  if (nameFix.engaged || $('nameFixBox').contains(document.activeElement)) return; // đang thao tác trong khung
  const picked = getReaderSelection();
  if (picked) openNameFix(picked); else closeNameFix();
}

// Thay thế trong toàn bộ chương của truyện
function applyNameFix() {
  const story = getStory();
  const from = nameFix.text, to = $('nameFixInput').value.trim().normalize('NFC');
  if (!story || !from || !to || to === from) return;
  const re = buildNameRegex(from, $('nameFixWhole').checked);
  const changes = [];
  let hits = 0;
  story.chapters.forEach(ch => {
    const old = {};
    ['title', 'content'].forEach(k => {
      const raw = ch[k];
      if (typeof raw !== 'string' || !raw) return;
      const s = raw.normalize('NFC');
      let n = 0;
      const out = s.replace(re, (m, p) => { n++; return p + to; }); // dùng hàm để "$&" trong tên mới không bị hiểu nhầm
      if (n) { old[k] = raw; ch[k] = out; hits += n; }
    });
    if (Object.keys(old).length) changes.push({ ch, old });
  });
  if (!hits) return;
  saveData();
  renderReaderContent();
  closeNameFix(true);
  showNameFixToast(`Đã sửa "${from}" → "${to}": ${hits} chỗ ở ${changes.length} chương`, changes);
  if (findCharByName(to)) revealFixedName(to); // đúng tên nhân vật -> hiện ảnh ngay
}

function showNameFixToast(msg, changes) {
  nameFix.undo = changes;
  $('nameFixToastMsg').textContent = msg;
  $('nameFixToast').style.display = 'flex';
  clearTimeout(nameFix.undoTimer);
  nameFix.undoTimer = setTimeout(hideNameFixToast, 15000);
}

function hideNameFixToast() {
  clearTimeout(nameFix.undoTimer);
  nameFix.undo = null;
  const t = $('nameFixToast');
  if (t) t.style.display = 'none';
}

function undoNameFix() {
  const list = nameFix.undo;
  if (!list) return;
  list.forEach(({ ch, old }) => Object.assign(ch, old));
  hideNameFixToast();
  saveData();
  if ($('viewReader').style.display !== 'none') renderReaderContent();
}

function initNameFix() {
  const box = $('nameFixBox');

  // Chọn chữ xong (chờ một chút cho ổn định) -> hiện khung
  document.addEventListener('selectionchange', () => {
    clearTimeout(nameFix.timer);
    nameFix.timer = setTimeout(checkNameFixSelection, 300);
  });
  document.addEventListener('pointerdown', e => {
    const inBox = !!e.target.closest('#nameFixBox');
    nameFix.engaged = inBox;                                                    // bấm trong khung -> đừng tự đóng
    nameFix.held = !inBox && e.pointerType === 'mouse' && !!e.target.closest('#readerBody'); // đang kéo chọn bằng chuột
  });
  const release = () => {
    if (!nameFix.held) return;
    nameFix.held = false;
    clearTimeout(nameFix.timer);
    nameFix.timer = setTimeout(checkNameFixSelection, 60);
  };
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);

  // Bấm nút/ô tick trong khung không được làm mất ô nhập hay vùng chọn
  box.addEventListener('mousedown', e => { if (!e.target.closest('input[type="text"]')) e.preventDefault(); });

  $('nameFixInput').addEventListener('input', () => updateNameFixApply());
  $('nameFixInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyNameFix(); } });
  $('nameFixWhole').addEventListener('change', refreshNameFixCount);
  $('nameFixApply').addEventListener('click', applyNameFix);
  $('nameFixClose').addEventListener('click', () => closeNameFix(true));
  $('nameFixUndo').addEventListener('click', undoNameFix);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && box.style.display !== 'none') closeNameFix(true);
  });
}

// ===== YÊU THÍCH, MỞ LINK =====
function toggleFavorite(id) {
  const item = getList().find(i => same(i.id, id));
  if (item) { item.isFavorite = !item.isFavorite; saveData(); render(); }
}

function openItemLink(id) {
  const item = getList().find(i => same(i.id, id));
  if (item && item.link) window.open(item.link, '_blank', 'noopener');
}

// ===== FORM THÊM / SỬA =====
function updateTitles() {
  $('formTitle').textContent = editingId ? '✏️ Sửa truyện' : '➕ Thêm truyện mới';
  $('listTitle').textContent = currentMode === 'clean' ? '📖 Truyện thanh thủy văn' : '📖 Truyện văn H';
}

function resetForm() {
  $('addForm').reset();
  $('storyMode').value = currentMode;
  editingId = null;
  uploadedImage = '';
  $('submitBtn').textContent = 'Thêm mới';
  $('cancelBtn').style.display = 'none';
  updateTitles();
  setAddPanel(false);
}

function handleSubmit(e) {
  e.preventDefault();
  const title = $('title').value.trim();
  if (!title) { alert('Vui lòng nhập tiêu đề!'); return; }
  const list = getList();
  const old = editingId ? list.find(i => same(i.id, editingId)) : null;

  const item = {
    ...(old || {}),
    id: editingId || generateId(),
    title,
    author: $('author').value.trim(),
    description: $('description').value.trim(),
    link: $('link').value.trim(),
    image: uploadedImage || $('image').value.trim(),
    tags: $('tags').value.split(',').map(t => t.trim()).filter(Boolean),
    chapters: old ? (old.chapters || []) : [],
    characters: old ? (old.characters || []) : [],
    mode: $('storyMode').value === 'clean' ? 'clean' : 'h',
    isFavorite: old ? !!old.isFavorite : false,
    createdAt: old ? (old.createdAt || Date.now()) : Date.now(),
    updatedAt: Date.now()
  };

  if (old) list[list.findIndex(i => same(i.id, editingId))] = item;
  else list.unshift(item);
  saveData();
  resetForm();
  render();
  if (item.mode !== currentMode) alert(`Đã lưu “${item.title}” vào mục ${MODE_LABEL[item.mode]}. Gạt công tắc ở đầu trang để xem.`);
}

function editItem(id) {
  const item = getList().find(i => same(i.id, id));
  if (!item) return;
  editingId = id;
  $('title').value = item.title || '';
  $('author').value = item.author || '';
  $('description').value = item.description || '';
  $('link').value = item.link || '';
  const isData = (item.image || '').startsWith('data:');
  $('image').value = isData ? '' : (item.image || '');
  uploadedImage = isData ? item.image : '';
  $('tags').value = (item.tags || []).join(', ');
  $('storyMode').value = modeOf(item);
  $('submitBtn').textContent = '💾 Lưu thay đổi';
  $('cancelBtn').style.display = 'inline-block';
  updateTitles();
  setAddPanel(true);
  $('addForm').scrollIntoView({ behavior: 'smooth' });
}

function deleteItem(id) {
  const list = getList();
  const idx = list.findIndex(i => same(i.id, id));
  if (idx === -1 || !confirm(`Bạn có chắc muốn xóa "${list[idx].title}"?`)) return;
  list.splice(idx, 1);
  historyData = historyData.filter(h => !same(h.itemId, id));
  saveData();
  render();
  renderHistory();
}

// ===== TAB & BỘ LỌC =====
function switchTab(tab) {
  currentTab = tab;
  setMoveMode(false, false);
  const isHistory = tab === 'history', isDash = tab === 'dashboard';
  $('dashSection').style.display = isDash ? 'block' : 'none';
  $('historySection').style.display = isHistory ? 'block' : 'none';
  $('addSection').style.display = isHistory || isDash ? 'none' : '';
  $('listSection').style.display = isHistory || isDash ? 'none' : 'block';
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  if (isDash) { renderDash(); return; }
  if (isHistory) { renderHistory(); return; }
  resetForm();
  searchQuery = '';
  $('searchInput').value = '';
  clearFilters();
}

function renderFilterRows() {
  $('filterRows').innerHTML = Object.entries(FILTERS).map(([cat, vals]) => `
    <div class="filter-row ${vals.length > 8 ? 'collapsible' : ''}" data-category="${cat}">
      <div class="filter-label"><span>${cat}:</span><span class="filter-count"></span></div>
      <div class="filter-options ${vals.length > 8 ? 'grid-options' : ''}">
        ${vals.map(v => `<label><input type="checkbox" data-category="${cat}" value="${v}"> ${v}</label>`).join('')}
      </div>
    </div>`).join('');
  if (!renderFilterRows.bound) {   // trên điện thoại: bấm tên nhóm để mở/đóng danh sách thẻ
    renderFilterRows.bound = true;
    $('filterRows').addEventListener('click', e => {
      const l = e.target.closest('.filter-row.collapsible .filter-label');
      if (l) l.parentElement.classList.toggle('open');
    });
  }
}

function updateFilterCounts() {
  document.querySelectorAll('#filterRows .filter-row').forEach(r => {
    const n = (activeFilters[r.dataset.category] || []).length;
    r.querySelector('.filter-count').textContent = n || '';
  });
}

function handleFilterChange(e) {
  if (e.target.type !== 'checkbox') return;
  const cat = e.target.dataset.category, val = e.target.value;
  const arr = activeFilters[cat] || (activeFilters[cat] = []);
  if (e.target.checked) arr.push(val);
  else {
    activeFilters[cat] = arr.filter(v => v !== val);
    if (!activeFilters[cat].length) delete activeFilters[cat];
  }
  updateFilterCounts();
  render();
}

function clearFilters() {
  activeFilters = {};
  document.querySelectorAll('#advancedFilter input[type="checkbox"]').forEach(cb => { cb.checked = false; });
  updateFilterCounts();
  updateTitles();
  render();
}

// ===== RIPPLE =====
function initRipple() {
  document.addEventListener('click', e => {
    const t = e.target.closest('button, .btn-open, .btn-continue');
    if (!t) return;
    const r = t.getBoundingClientRect();
    const rp = document.createElement('span');
    rp.className = 'ripple';
    rp.style.left = `${e.clientX - r.left}px`;
    rp.style.top = `${e.clientY - r.top}px`;
    rp.style.width = rp.style.height = `${Math.max(r.width, r.height)}px`;
    t.appendChild(rp);
    setTimeout(() => rp.remove(), 600);
  });
}

// ===== KHỞI TẠO =====
async function init() {
  await loadData();
  currentMode = uiPrefs.get('mode') === 'clean' ? 'clean' : 'h';
  applyMode();
  renderFilterRows();
  updateTitles();
  render();
  renderHistory();
  initRipple();
  initChapterDrag();
  initNameFix();
  initChapterBoxResize();
  initPullNext();
  initReaderPrefs();
  initReaderExtras();
  initImport();
  updateStorageInfo();
  if (db && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // xin trình duyệt đừng tự xóa dữ liệu
  let notice = startupNotice;
  if (!db && !notice && approxChars(data) + approxChars(historyData) > 3 * 1048576) {
    notice = `Trang đang lưu bằng localStorage (giới hạn khoảng 5 MB) vì IndexedDB không dùng được: ${dbError || 'không rõ lý do'}.\nDữ liệu hiện khoảng ${fmtSize(approxChars(data) + approxChars(historyData))}, sắp đầy. Hãy bấm 📤 Sao lưu, rồi thử mở trang bằng trình duyệt khác (Chrome, Edge, Firefox bản mới) hoặc đặt trang lên một địa chỉ web (http/https).`;
  }
  if (notice) setTimeout(() => alert(notice), 300);

  $('siteBrand').addEventListener('click', () => { if (leaveReaderEdit()) showView('home'); });
  $('addForm').addEventListener('submit', handleSubmit);
  $('cancelBtn').addEventListener('click', resetForm);
  $('modeToggle').addEventListener('click', () => setMode(currentMode === 'h' ? 'clean' : 'h'));
  document.querySelectorAll('.mode-label').forEach(l => l.addEventListener('click', () => setMode(l.dataset.mode)));
  $('exportBtn').addEventListener('click', exportData);
  $('importBtn').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', importData);

  $('imageFile').addEventListener('change', function () {
    const file = this.files[0];
    if (!file) return;
    if (file.size > 800 * 1024) { alert('Ảnh quá lớn (Vui lòng chọn ảnh dưới 800KB)!'); this.value = ''; return; }
    const r = new FileReader();
    r.onload = evt => { uploadedImage = evt.target.result; alert('Đã tải ảnh lên thành công!'); };
    r.readAsDataURL(file);
  });
  $('image').addEventListener('input', () => { uploadedImage = ''; });

  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
  $('toggleAddBtn').addEventListener('click', () => {
    if ($('addSection').classList.contains('open')) { resetForm(); return; }
    setAddPanel(true);
    $('title').focus();
    $('addSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('searchInput').addEventListener('input', e => { searchQuery = e.target.value.trim(); render(); });
  $('sortSelect').addEventListener('change', e => { sortBy = e.target.value; render(); });
  $('filterFavorites').addEventListener('change', e => { filterFavorites = e.target.checked; render(); });
  $('toggleFilterBtn').addEventListener('click', () => {
    const f = $('advancedFilter');
    f.style.display = f.style.display === 'none' ? 'block' : 'none';
  });
  $('advancedFilter').addEventListener('change', handleFilterChange);
  $('clearFilterBtn').addEventListener('click', clearFilters);
  $('moveModeBtn').addEventListener('click', () => setMoveMode(!moveMode));
  $('moveCancelBtn').addEventListener('click', () => setMoveMode(false));
  $('moveAllBtn').addEventListener('click', () => { shownIds.forEach(id => moveSel.add(id)); render(); });
  $('moveNoneBtn').addEventListener('click', () => { moveSel.clear(); render(); });
  $('moveGoBtn').addEventListener('click', moveSelected);
  $('dashSection').addEventListener('click', e => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const a = t.dataset.act, id = t.dataset.id;
    if (a === 'read') openReader(id, parseInt(t.dataset.ch, 10) || 0);
    else if (a === 'detail') openStoryDetail(id);
    else if (a === 'fav') toggleFavorite(id);
    else if (a === 'tab') switchTab(t.dataset.v);
    else if (a === 'genre') { switchTab('stories'); $('searchInput').value = searchQuery = t.dataset.v; render(); }
  });
  $('dashSection').addEventListener('keydown', e => {
    if (e.target.id === 'dashSearch' && e.key === 'Enter') { const q = e.target.value.trim(); switchTab('stories'); $('searchInput').value = searchQuery = q; render(); }
  });
  $('siteBrand').addEventListener('click', () => switchTab('dashboard'));

  $('itemsList').addEventListener('click', e => {
    if (moveMode) {   // đang chọn truyện: bấm vào thẻ chỉ để chọn / bỏ chọn
      const card = e.target.closest('.item-card');
      if (card && card.dataset.id) toggleMoveSel(card);
      return;
    }
    const t = e.target.closest('[data-action]');
    if (!t) return;
    const { action, id } = t.dataset;
    if (action === 'edit') editItem(id);
    else if (action === 'delete') deleteItem(id);
    else if (action === 'open') openItemLink(id);
    else if (action === 'fav') toggleFavorite(id);
    else if (action === 'read') openReader(id, parseInt(t.dataset.chapter, 10) || 0);
    else if (action === 'view-detail') openStoryDetail(id);
  });

  // Chi tiết truyện
  $('backToHomeBtn').addEventListener('click', () => showView('home'));
  $('toggleAddChapterBtn').addEventListener('click', () => {
    if (chapterSortMode) { chapterSortMode = false; renderChapterGrid(); }
    toggleChapterForm();
  });
  $('toggleSortChaptersBtn').addEventListener('click', () => {
    chapterSortMode = !chapterSortMode;
    if (chapterSortMode) resetChapterForm(); // đóng form thêm/sửa chương để khỏi lệch vị trí
    renderChapterGrid();
  });
  $('chapterForm').addEventListener('submit', handleChapterSubmit);
  $('cancelChapterEditBtn').addEventListener('click', resetChapterForm);
  $('detailChapterList').addEventListener('click', e => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const i = parseInt(b.dataset.i, 10);
    if (b.dataset.act === 'read') openReader(activeStoryId, i);
    else if (b.dataset.act === 'move') promptMoveChapter(i);
    else if (b.dataset.act === 'edit') editChapter(i);
    else if (b.dataset.act === 'del') deleteChapter(i);
  });

  // Nhân vật
  $('openCharacterBtn').addEventListener('click', openCharModal);
  $('closeCharacterBtn').addEventListener('click', closeCharModal);
  $('characterModal').addEventListener('click', e => { if (e.target === $('characterModal')) closeCharModal(); });
  $('toggleAddCharacterBtn').addEventListener('click', () => toggleCharForm());
  $('characterForm').addEventListener('submit', handleCharSubmit);
  $('cancelCharacterBtn').addEventListener('click', resetCharForm);
  $('characterImageUrl').addEventListener('input', e => { charImage = ''; setCharPreview(e.target.value.trim()); });
  $('characterImageFile').addEventListener('change', async function () {
    const file = this.files[0];
    if (!file) return;
    try {
      charImage = await resizeImage(file);
      $('characterImageUrl').value = '';
      setCharPreview(charImage);
    } catch (err) { alert('Không đọc được ảnh này, hãy thử ảnh khác.'); this.value = ''; }
  });
  $('characterList').addEventListener('click', e => {
    const b = e.target.closest('button[data-act]');
    const story = getStory();
    const c = b && story && story.characters.find(x => x.id === b.dataset.id);
    if (!c) return;
    if (b.dataset.act === 'edit') {
      const isData = c.image.startsWith('data:');
      editingCharId = c.id;
      charImage = isData ? c.image : '';
      $('characterNameInput').value = c.name;
      $('characterImageUrl').value = isData ? '' : c.image;
      setCharPreview(c.image);
      $('characterFormTitle').textContent = `✏️ Sửa nhân vật: ${c.name}`;
      toggleCharForm(true);
    } else if (confirm(`Xóa nhân vật "${c.name}"?`)) {
      story.characters = story.characters.filter(x => x.id !== c.id);
      saveData();
      resetCharForm();
      renderCharGrid();
    }
  });

  // Trang đọc
  $('readerBackBtn').addEventListener('click', () => { if (leaveReaderEdit()) openStoryDetail(activeStoryId); });
  $('editChapterTextBtn').addEventListener('click', startReaderEdit);
  $('readerEditSave').addEventListener('click', saveReaderEdit);
  $('readerEditCancel').addEventListener('click', cancelReaderEdit);
  $('readerEditArea').addEventListener('input', fitEditArea);
  $('readerEditArea').addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveReaderEdit(); }
    else if (e.key === 'Escape') { e.preventDefault(); cancelReaderEdit(); }
  });
  window.addEventListener('beforeunload', e => { if (readerDirty()) { e.preventDefault(); e.returnValue = ''; } });
  $('prevChapterBtn').addEventListener('click', () => goToChapter(activeChapterIndex - 1));
  $('nextChapterBtn').addEventListener('click', () => goToChapter(activeChapterIndex + 1));
  $('prevChapterBtnBottom').addEventListener('click', () => goToChapter(activeChapterIndex - 1));
  $('nextChapterBtnBottom').addEventListener('click', () => goToChapter(activeChapterIndex + 1));
  $('readerChapterSelect').addEventListener('change', e => goToChapter(parseInt(e.target.value, 10)));
  $('readerBody').addEventListener('click', e => {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;                 // đang bôi chọn chữ -> để khung sửa tên xử lý
    if (e.target.closest('a, button')) return;
    const el = e.target.closest('.char-name');
    $('readerBody').querySelectorAll('.char-pop').forEach(p => { if (!el || !el.contains(p)) p.remove(); }); // bấm chỗ khác -> đóng ảnh đang mở
    if (el) { toggleCharPopup(el); return; }             // tên nhân vật: hiện ảnh như cũ
    pickWordAt(e.clientX, e.clientY);                    // bấm vào một chữ -> chọn chữ đó để sửa
  });

  // Lịch sử
  $('clearHistoryBtn').addEventListener('click', () => {
    if (confirm(`Xóa TOÀN BỘ lịch sử của mục ${MODE_LABEL[currentMode]}?`)) {
      historyData = historyData.filter(h => { const it = findItem(h); return it && !inMode(it); });   // giữ nguyên lịch sử của mục kia
      saveHistory();
      renderHistory();
    }
  });
  $('historyList').addEventListener('click', e => {
    const b = e.target.closest('button[data-action]');
    if (!b) return;
    if (b.dataset.action === 'continue-story') openReader(b.dataset.id, parseInt(b.dataset.chapter, 10) || 0);
    else if (b.dataset.action === 'delete-hist' && confirm('Xóa lịch sử của bộ này?')) {
      historyData = historyData.filter(h => !same(h.id, b.dataset.id));
      saveHistory();
      renderHistory();
    }
  });
}

// ===== TÙY CHỈNH ĐỌC & NHỚ VỊ TRÍ TRONG CHƯƠNG =====
const RD_KEY = 'reader_prefs', POS_KEY = 'reader_pos';
const RD_FONTS = { sans: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", serif: "Georgia, 'Times New Roman', serif" };
const rdDefault = () => { const m = window.innerWidth <= 600; return { fs: m ? 1.05 : 1.18, lh: m ? 1.85 : 2.1, ff: 'sans', th: 'dark' }; };
let rd = rdDefault();
try { rd = { ...rd, ...(JSON.parse(localStorage.getItem(RD_KEY)) || {}) }; } catch (e) { /* dùng mặc định */ }

function readRatio() {   // đang ở đâu trong chương (0..1) — tính theo tỉ lệ nên đổi cỡ chữ vẫn đúng chỗ
  const b = $('readerBody'), top = b.getBoundingClientRect().top + window.scrollY;
  return Math.max(0, Math.min(1, (window.scrollY - top) / Math.max(1, b.offsetHeight)));
}
function scrollToRatio(r) {
  const b = $('readerBody'), top = b.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: r > 0 ? top + r * b.offsetHeight : window.scrollY, behavior: 'instant' });
}
function readSavedPos(id) { try { return (JSON.parse(localStorage.getItem(POS_KEY)) || {})[id] || null; } catch (e) { return null; } }
function saveReadPos() {
  if ($('viewReader').style.display !== 'block' || readerEditing || activeStoryId == null) return;
  try {
    const p = JSON.parse(localStorage.getItem(POS_KEY)) || {};
    p[activeStoryId] = { ch: activeChapterIndex, r: +readRatio().toFixed(4) };
    localStorage.setItem(POS_KEY, JSON.stringify(p));
  } catch (e) { /* bỏ qua */ }
}
function applyReaderPrefs(save) {
  const st = document.documentElement.style;
  st.setProperty('--rfs', rd.fs + 'rem'); st.setProperty('--rlh', rd.lh); st.setProperty('--rff', RD_FONTS[rd.ff] || RD_FONTS.sans);
  document.body.dataset.rt = rd.th;
  document.querySelectorAll('#readerPrefs [data-rd]').forEach(b => {
    const [k, v] = b.dataset.rd.split(':');
    b.classList.toggle('active', (k === 'ff' || k === 'th') && rd[k] === v);
  });
  const dk = document.querySelector('#readerPrefs [data-rd="th:dark"]');   // nền mặc định của từng chế độ
  if (dk) dk.textContent = currentMode === 'clean' ? '🌊 Xanh nhạt' : '🌙 Tối';
  if (save) try { localStorage.setItem(RD_KEY, JSON.stringify(rd)); } catch (e) { /* bỏ qua */ }
}
function initReaderPrefs() {
  applyReaderPrefs();
  $('readerPrefsBtn').addEventListener('click', () => { $('readerPrefs').hidden = !$('readerPrefs').hidden; });
  $('readerPrefs').addEventListener('click', e => {
    const b = e.target.closest('[data-rd]');
    if (!b) return;
    const [k, v] = b.dataset.rd.split(':'), r = readRatio();
    if (k === 'fs') rd.fs = Math.min(2, Math.max(0.8, +(rd.fs + +v).toFixed(2)));
    else if (k === 'lh') rd.lh = Math.min(3, Math.max(1.4, +(rd.lh + +v).toFixed(2)));
    else if (k === 'reset') rd = rdDefault();
    else rd[k] = v;
    applyReaderPrefs(true);
    scrollToRatio(r);
  });
  let t = 0;
  window.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(saveReadPos, 500); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveReadPos(); });
  window.addEventListener('pagehide', saveReadPos);
}

// ===== TIẾN ĐỘ ĐỌC · GIỮ MÀN HÌNH SÁNG · VUỐT & PHÍM TẮT =====
const readIdx = s => { const h = historyData.find(x => x.type === 'story' && same(x.itemId, s.id)); return h ? h.chapterIndex || 0 : 0; };
const isRead = (s, i) => !!(s.chapters[i].read || i < readIdx(s));   // chương trước chỗ đang đọc dở cũng tính là đã đọc
const readCount = s => { const r = readIdx(s); return s.chapters.reduce((n, ch, i) => n + (ch.read || i < r ? 1 : 0), 0); };
function markReadIfDone() {
  const story = getStory(), ch = story && story.chapters[activeChapterIndex];
  if (!ch || ch.read || readerEditing || $('viewReader').style.display !== 'block') return;
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 450) { ch.read = true; saveData(); }
}
let wakeLock = null;
async function wakeOn() {
  try {
    if (!navigator.wakeLock || document.hidden || wakeLock) return;
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } catch (e) { /* trình duyệt không cho thì thôi */ }
}
function wakeOff() { if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } }
function initReaderExtras() {
  const inReader = () => $('viewReader').style.display === 'block';
  let t = 0;
  window.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(markReadIfDone, 600); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && inReader()) wakeOn(); });
  // Vuốt ngang để đổi chương (vuốt trái = chương sau)
  let sx = 0, sy = 0, ok = false;
  $('viewReader').addEventListener('touchstart', e => {
    const p = e.touches[0];
    sx = p.clientX; sy = p.clientY;
    ok = e.touches.length === 1 && !readerEditing && sx > 28 && sx < window.innerWidth - 28 && !e.target.closest('select, input, textarea, button, a, #readerPrefs, #nameFixBox');
  }, { passive: true });
  $('viewReader').addEventListener('touchend', e => {
    if (!ok) return;
    ok = false;
    const p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy;
    if (Math.abs(dx) < 90 || Math.abs(dx) < Math.abs(dy) * 2 || String(window.getSelection()).length) return;
    goToChapter(activeChapterIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });
  // Phím tắt trên máy tính
  document.addEventListener('keydown', e => {
    if (!inReader() || readerEditing || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
    const click = sel => { e.preventDefault(); $('readerPrefs').querySelector(sel).click(); };
    if (e.key === 'ArrowRight') { e.preventDefault(); goToChapter(activeChapterIndex + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goToChapter(activeChapterIndex - 1); }
    else if (e.key === '+' || e.key === '=') click('[data-rd="fs:0.08"]');
    else if (e.key === '-') click('[data-rd="fs:-0.08"]');
  });
}

document.addEventListener('DOMContentLoaded', init);
