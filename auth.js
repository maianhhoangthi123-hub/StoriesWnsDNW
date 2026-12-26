// ===== TÀI KHOẢN FIREBASE + đồng bộ yêu thích, lịch sử đọc =====
(() => {
  const area = document.createElement('div');
  area.className = 'account-area';
  document.querySelector('.header-top').append(area);

  let fb, user = null, synced = false, timer = 0, done;
  const ready = new Promise(r => done = r);
  const prevLoad = loadData, prevPersist = persist;
  loadData = async () => { await prevLoad(); done(); };
  persist = keys => {
    prevPersist(keys);
    if (synced) { clearTimeout(timer); timer = setTimeout(save, 2000); }
  };

  function button(label, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn-secondary'; b.textContent = label; b.onclick = fn;
    area.append(b);
  }

  async function save() {
    clearTimeout(timer);
    if (!user || !synced) return;
    try {
      await fb.setDoc(fb.doc(fb.db, 'users', user.uid), {
        favs: data.stories.filter(s => s.isFavorite).map(s => String(s.id)),
        history: JSON.stringify(historyData)
      });
    } catch (e) { console.warn('Chưa đồng bộ được', e); }
  }

  async function load() {
    await ready;
    const snap = await fb.getDoc(fb.doc(fb.db, 'users', user.uid));
    if (snap.exists()) {
      const { favs = [], history = '[]' } = snap.data();
      data.stories.forEach(s => s.isFavorite = favs.includes(String(s.id)));
      historyData = JSON.parse(history);
      persist([STORAGE_KEY, HISTORY_KEY]);
      render(); renderHistory();
      synced = true;
    } else { synced = true; await save(); }
  }

  function draw() {
    area.textContent = '';
    if (user) {
      const s = document.createElement('span');
      s.textContent = '👤 ' + user.email;
      area.append(s);
      button('Đăng xuất', async () => { await save(); synced = false; await fb.signOut(fb.auth); });
    } else {
      button('Đăng nhập', () => open(false));
      button('Đăng ký', () => open(true));
    }
  }

  const ERRORS = {
    'auth/email-already-in-use': 'Email này đã được đăng ký.',
    'auth/invalid-credential': 'Sai email hoặc mật khẩu.',
    'auth/invalid-email': 'Email không hợp lệ.',
    'auth/weak-password': 'Mật khẩu quá yếu.',
    'auth/too-many-requests': 'Thử sai quá nhiều lần, hãy đợi một lúc.',
    'auth/network-request-failed': 'Lỗi mạng, hãy thử lại.'
  };

  function open(isNew) {
    const d = document.createElement('dialog');
    d.className = 'login-box';
    d.innerHTML = `<form><h2></h2>
      <label>Email<input name="email" type="email" autocomplete="username" required></label>
      <label>Mật khẩu<input name="pass" type="password" minlength="6" required></label>
      <p class="err" role="alert"></p>
      <button class="go"></button>
      <button type="button" data-switch></button>
      <button type="button" data-reset>Quên mật khẩu?</button>
      <button type="button" data-close>Đóng</button></form>`;
    document.body.append(d);
    const f = d.querySelector('form'), err = d.querySelector('.err');
    const { email, pass } = f.elements;
    const fail = x => err.textContent = ERRORS[x.code] || 'Có lỗi: ' + x.code;
    function mode() {
      d.querySelector('h2').textContent = isNew ? 'Đăng ký tài khoản' : 'Đăng nhập';
      d.querySelector('.go').textContent = isNew ? 'Đăng ký' : 'Đăng nhập';
      d.querySelector('[data-switch]').textContent = isNew ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký';
      pass.autocomplete = isNew ? 'new-password' : 'current-password';
      err.textContent = '';
    }
    d.querySelector('[data-switch]').onclick = () => { isNew = !isNew; mode(); };
    d.querySelector('[data-reset]').onclick = async () => {
      if (!email.reportValidity()) return;
      try { await fb.sendPasswordResetEmail(fb.auth, email.value); err.textContent = 'Nếu email đã đăng ký, hãy kiểm tra hộp thư.'; }
      catch (x) { fail(x); }
    };
    d.querySelector('[data-close]').onclick = () => d.close();
    d.onclose = () => d.remove();
    f.onsubmit = async e => {
      e.preventDefault(); err.textContent = '⏳ Đang xử lý…';
      try {
        await (isNew ? fb.createUserWithEmailAndPassword : fb.signInWithEmailAndPassword)(fb.auth, email.value, pass.value);
        d.close();
      } catch (x) { fail(x); }
    };
    mode();
    d.showModal();
  }

  async function start() {
    const cfg = window.FIREBASE_CONFIG;
    if (!cfg || !cfg.apiKey) return console.warn('Chưa dán cấu hình vào firebase-config.js');
    const url = n => `https://www.gstatic.com/firebasejs/13.4.0/firebase-${n}.js`;
    const [app, auth, store] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(url(n))));
    const a = app.initializeApp(cfg);
    fb = { ...auth, ...store, auth: auth.getAuth(a), db: store.getFirestore(a) };
    fb.onAuthStateChanged(fb.auth, u => {
      user = u; synced = false; draw();
      if (u) load().catch(e => console.warn('Chưa tải được dữ liệu tài khoản', e));
    });
  }
  start().catch(e => console.warn('Không tải được Firebase', e));
})();
