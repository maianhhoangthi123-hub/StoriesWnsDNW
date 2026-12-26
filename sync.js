// ===== THƯ VIỆN CHUNG (Firestore): tài khoản này đăng, tài khoản khác đọc =====
// stories/{id} = {owner, rev, n}; stories/{id}/parts/{rev_i} = nội dung cắt nhỏ (giới hạn 1 MiB/tài liệu).
(() => {
  if (!window.firebase || !firebase.firestore) return console.warn('Chưa tải được Firestore');
  const fs = firebase.firestore(), col = fs.collection('stories');
  const SIZE = 250000, DEL = 'archive_sync_del';
  let uid = null, unsub = null, last = null, timer = 0, asked = false;
  let chain = Promise.resolve(), known = new Map();

  const bar = document.createElement('p');
  bar.className = 'subtitle';
  document.querySelector('.subtitle').after(bar);
  const status = t => { bar.textContent = t; };
  const style = document.head.appendChild(document.createElement('style'));
  const LOCKED = ['editStoryBtn', 'toggleSortChaptersBtn', 'openImportBtn', 'toggleAddChapterBtn', 'editChapterTextBtn', 'toggleAddCharacterBtn', 'nameFixBox']
    .map(i => 'body.foreign #' + i).concat('body.foreign .chapter-drag-handle', 'body.foreign [data-act="edit"]', 'body.foreign [data-act="del"]').join(',');

  const content = ({ isFavorite, _owner, _rev, _hash, _private, chapters, ...s }) =>
    JSON.stringify({ ...s, chapters: (chapters || []).map(({ read, ...c }) => c) });
  const hash = t => { let a = 2166136261; for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); return (a >>> 0).toString(36) + '-' + t.length; };
  const tombs = () => { try { return JSON.parse(localStorage.getItem(DEL)) || {}; } catch (e) { return {}; } };
  const saveTombs = t => { try { localStorage.setItem(DEL, JSON.stringify(t)); } catch (e) {} };
  const find = id => data.stories.find(s => same(s.id, id));
  const track = () => { known = new Map(data.stories.filter(s => s._owner).map(s => [String(s.id), s._owner])); };
  const run = job => { chain = chain.then(job).catch(e => { console.warn(e); status('⚠️ Chưa đồng bộ được: ' + (e.code || e.message)); }); };
  const later = () => { clearTimeout(timer); timer = setTimeout(() => run(push), 3000); };

  const localPersist = persist;
  persist = keys => {
    if (keys.includes(STORAGE_KEY)) {
      const ids = new Set(data.stories.map(s => String(s.id))), t = tombs();
      known.forEach((owner, id) => { if (!ids.has(id) && (!uid || owner === uid)) t[id] = owner; });
      saveTombs(t); track();
      if (uid) later();
    }
    localPersist(keys);
  };

  function lock() {   // truyện của người khác: chỉ đọc
    const cards = data.stories.filter(s => s._owner && s._owner !== uid)
      .map(s => `[data-action="edit"][data-id="${CSS.escape(String(s.id))}"],[data-action="delete"][data-id="${CSS.escape(String(s.id))}"]`);
    style.textContent = [LOCKED, ...cards].join(',') + '{display:none!important}';
    const s = activeStoryId && getStory();
    document.body.classList.toggle('foreign', !!(s && s._owner && s._owner !== uid));
  }
  const view = showView;
  showView = name => { view(name); lock(); };

  async function download(id, h) {
    const docs = await Promise.all(Array.from({ length: h.n }, (_, i) => col.doc(id).collection('parts').doc(`${h.rev}_${i}`).get()));
    return JSON.parse(docs.map(d => d.data().text).join(''));
  }

  async function pull() {
    if (!last) return;
    let changed = false;
    const remote = new Set(), t = tombs();
    for (const doc of last.docs) {
      const id = doc.id, h = doc.data(), mine = h.owner === uid;
      remote.add(id);
      if (!h.n || (mine && t[id])) continue;
      const s = find(id);
      if (s && s._rev === h.rev) { s._owner = h.owner; continue; }
      if (s && mine && (s._hash !== undefined ? hash(content(s)) !== s._hash : (s.updatedAt || 0) > h.time)) {
        Object.assign(s, { _owner: uid, _rev: h.rev, _hash: '' }); continue;   // bản trong máy mới hơn
      }
      const [n] = normalizeStories([await download(id, h)]);
      const read = new Set(((s && s.chapters) || []).map((c, i) => c.read ? String(c.id ?? i) : null));
      n.chapters.forEach((c, i) => { if (read.has(String(c.id ?? i))) c.read = true; });
      Object.assign(n, { isFavorite: !!(s && s.isFavorite), _owner: h.owner, _rev: h.rev });
      n._hash = hash(content(n));
      if (s) data.stories[data.stories.indexOf(s)] = n; else data.stories.unshift(n);
      changed = true;
    }
    if (!last.metadata.fromCache) {
      const before = data.stories.length;
      // Tác giả đã xóa: bỏ bản của người đọc. Truyện của chính mình thì giữ lại trong máy.
      data.stories = data.stories.filter(s => !(s._owner && s._owner !== uid && !remote.has(String(s.id))));
      data.stories.forEach(s => { if (s._owner === uid && s._rev && !remote.has(String(s.id))) { s._private = true; delete s._owner; delete s._rev; } });
      changed = changed || before !== data.stories.length;
    }
    track();
    localPersist([STORAGE_KEY]);
    lock();
    if (changed) { renderFilterRows(); render(); renderHistory(); lock(); }
  }

  async function remove(ref, rev, n) {
    for (let i = 0; i < (n || 0); i++) await ref.collection('parts').doc(`${rev}_${i}`).delete();
  }

  async function push() {
    if (!uid || !last || last.metadata.fromCache) return;
    const heads = new Map(last.docs.map(d => [d.id, d.data()]));
    const t = tombs(), gone = Object.keys(t).filter(id => t[id] === uid && heads.has(id) && !find(id));
    if (gone.length) {
      const ok = confirm(`Xóa ${gone.length} truyện khỏi thư viện chung? Người khác sẽ không đọc được nữa.`);
      for (const id of gone) {
        if (ok) { const h = heads.get(id); await remove(col.doc(id), h.rev, h.n); await col.doc(id).delete(); }
        delete t[id];
      }
      saveTombs(t);
      if (!ok) await pull();
    }
    data.stories.forEach(s => { const h = heads.get(String(s.id)); if (h && !s._owner) s._owner = h.owner; });
    const fresh = data.stories.filter(s => !s._owner && !s._private);
    if (!asked && fresh.length && !confirm(`Đăng ${fresh.length} truyện đang có trong máy này để mọi tài khoản đọc được?`)) fresh.forEach(s => s._private = true);
    asked = true;

    for (const s of data.stories.filter(s => !s._private && (!s._owner || s._owner === uid))) {
      const text = content(s), rev = hash(text);
      if (s._hash === rev && s._owner) continue;
      status(`⏳ Đang đăng “${s.title}”…`);
      const ref = col.doc(String(s.id)), old = heads.get(String(s.id));
      if (!old) await ref.set({ owner: uid, rev: '', n: 0, time: 0 });
      let n = 0;
      for (let at = 0; at < text.length; n++) {
        let end = Math.min(at + SIZE, text.length);
        const code = text.charCodeAt(end - 1);
        if (end < text.length && code >= 0xD800 && code <= 0xDBFF) end--;   // không cắt đôi emoji
        await ref.collection('parts').doc(`${rev}_${n}`).set({ text: text.slice(at, end) });
        at = end;
      }
      await ref.set({ owner: uid, rev, n, time: Date.now() });
      if (old && old.rev !== rev) await remove(ref, old.rev, old.n);
      Object.assign(s, { _owner: uid, _rev: rev, _hash: rev });
    }
    track();
    localPersist([STORAGE_KEY]);
    status('✅ Thư viện chung đã đồng bộ');
  }

  bar.onclick = () => {   // bấm dòng trạng thái để đăng các truyện đang giữ riêng
    if (!uid) return;
    data.stories.forEach(s => delete s._private);
    asked = false; run(push);
  };

  let loaded;
  const ready = new Promise(r => loaded = r);
  const localLoad = loadData;
  loadData = async () => {
    await localLoad();
    const project = firebase.app().options.projectId;
    if (localStorage.getItem('archive_sync_project') !== project) {   // đổi dự án Firebase: bỏ dấu đồng bộ cũ để không mất truyện
      data.stories.forEach(s => { delete s._owner; delete s._rev; delete s._hash; delete s._private; });
      saveTombs({});
      localPersist([STORAGE_KEY]);
      localStorage.setItem('archive_sync_project', project);
    }
    track(); loaded();
  };

  firebase.auth().onAuthStateChanged(async user => {
    if (unsub) unsub();
    unsub = null; last = null; asked = false; uid = user ? user.uid : null;
    await ready;
    lock();
    if (!uid) return status('Đăng nhập để đọc và đăng truyện trong thư viện chung');
    status('⏳ Đang tải thư viện chung…');
    unsub = col.onSnapshot({ includeMetadataChanges: true }, snap => { last = snap; run(pull); run(push); },
      e => status('⚠️ Không đọc được thư viện: ' + e.code));
  });
})();
