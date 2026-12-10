(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const STORE = {
    photos: 'jy_photos_v1',
    settings: 'jy_settings_v1',
    onboarded: 'jy_onboarded_v1'
  };

  const MODES = [
    { key: 'auto', label: '自动', icon: 'i-sparkle' },
    { key: 'portrait', label: '人像', icon: 'i-people' },
    { key: 'landscape', label: '风景', icon: 'i-mountain' },
    { key: 'night', label: '夜景', icon: 'i-moon' },
    { key: 'food', label: '美食', icon: 'i-food' },
    { key: 'pet', label: '宠物', icon: 'i-paw' },
    { key: 'sport', label: '运动', icon: 'i-run' }
  ];

  const SCENES = {
    food: {
      key: 'food', label: '美食', name: '窗边美食', sub: '暖光 · 主体清晰', confidence: 96,
      iso: '200', shutter: '1/125 s', wb: '5200 K', ev: '+0.7',
      image: 'assets/demo-food.svg', focus: [57, 52],
      filter: 'brightness(1.05) contrast(1.03) saturate(1.1) sepia(0.03)',
      tip: '把杯子放在右侧三分线上，画面会更透气。',
      note: '提亮暗部，保留了食物温暖的色泽。',
      explain: [
        { label: '曝光 +0.7', text: '窗外很亮、食物处在阴影里，所以提亮暗部，同时压住窗外的高光。' },
        { label: '白平衡 5200K', text: '保留一点暖色调，让咖啡和可颂看起来更自然、更有食欲。' },
        { label: '快门 1/125s', text: '手持拍摄也能保持清晰；如果手抖，可以把手肘靠在桌面上。' }
      ]
    },
    portrait: {
      key: 'portrait', label: '人像', name: '日落人像', sub: '逆光 · 轮廓清晰', confidence: 93,
      iso: '100', shutter: '1/250 s', wb: '5600 K', ev: '+0.3',
      image: 'assets/demo-portrait.svg', focus: [50, 44],
      filter: 'brightness(1.04) contrast(1.02) saturate(1.03)',
      tip: '让人物背对夕阳，发丝会出现好看的轮廓光。',
      note: '保住天空高光，同时把人物从逆光里提亮。',
      explain: [
        { label: '曝光 +0.3', text: '夕阳在人物背后，相机会误以为画面很亮。简影把人物面部单独提亮了一点。' },
        { label: '白平衡 5600K', text: '保留落日的金色氛围，不让画面变得过冷。' },
        { label: '快门 1/250s', text: '人物轻微走动也不容易糊，适合抓拍自然的瞬间。' }
      ]
    },
    landscape: {
      key: 'landscape', label: '风景', name: '山谷晨光', sub: '远景 · 层次分明', confidence: 91,
      iso: '100', shutter: '1/320 s', wb: '6000 K', ev: '0.0',
      image: 'assets/demo-landscape.svg', focus: [50, 55],
      filter: 'brightness(1.02) contrast(1.09) saturate(1.1)',
      tip: '保持水平，让天空占画面的三分之一。',
      note: '增强远近层次，让山脊和晨雾更清楚。',
      explain: [
        { label: '对比度 +9%', text: '让远山、晨雾和湖面分出层次，画面不会灰蒙蒙的。' },
        { label: '白平衡 6000K', text: '保留清晨偏冷的气息，同时不让阳光变得发黄。' },
        { label: '曝光 0.0', text: '天空和湖面都保留了细节，没有为了提亮而让高光过曝。' }
      ]
    },
    night: {
      key: 'night', label: '夜景', name: '雨夜街景', sub: '弱光 · 已提升亮度', confidence: 89,
      iso: '1600', shutter: '1/30 s', wb: '4300 K', ev: '+1.0',
      image: 'assets/demo-night.svg', focus: [48, 49],
      filter: 'brightness(1.16) contrast(1.08) saturate(1.12)',
      tip: '手要稳，或把手机靠在栏杆上再按快门。',
      note: '提升暗部亮度，同时压住霓虹灯的高光。',
      explain: [
        { label: '曝光 +1.0', text: '夜景容易拍成一团黑，简影提升了暗部亮度，同时避免路灯完全过曝。' },
        { label: 'ISO 1600', text: '提高感光度让画面更亮；噪点会增加，但比拍糊更好。' },
        { label: '快门 1/30s', text: '这是手持的临界速度。靠稳手机，或把手臂夹紧身体。' }
      ]
    },
    pet: {
      key: 'pet', label: '宠物', name: '午后猫咪', sub: '暖光 · 毛发清晰', confidence: 94,
      iso: '400', shutter: '1/160 s', wb: '5000 K', ev: '+0.5',
      image: 'assets/demo-pet.svg', focus: [75, 61],
      filter: 'brightness(1.05) contrast(1.04) saturate(1.06)',
      tip: '蹲下来，和它保持同一高度会更有亲近感。',
      note: '提高快门速度，减少宠物轻微移动造成的模糊。',
      explain: [
        { label: '快门 1/160s', text: '宠物总会突然动一下，这个速度能减少毛发和胡须的拖影。' },
        { label: '曝光 +0.5', text: '猫在窗边背光处，提亮它身上的暗部，毛发看起来更柔软。' },
        { label: '白平衡 5000K', text: '中和午后偏黄的阳光，让毛色更接近肉眼看到的样子。' }
      ]
    },
    sport: {
      key: 'sport', label: '运动', name: '运动瞬间', sub: '高速 · 主体冻结', confidence: 92,
      iso: '800', shutter: '1/1000 s', wb: '5200 K', ev: '+0.3',
      image: 'assets/demo-sport.svg', focus: [55, 52],
      filter: 'brightness(1.03) contrast(1.1) saturate(1.06)',
      tip: '提前对准跑道，等动作进入画面再按下快门。',
      note: '用更快的快门冻结动作，保留冲刺的力量感。',
      explain: [
        { label: '快门 1/1000s', text: '高速快门把奔跑的动作“冻结”住，不出现拖影。' },
        { label: 'ISO 800', text: '为了支持更快的快门，适当提高感光度来保证画面亮度。' },
        { label: '连续对焦', text: '提前把焦点放在跑道上，等人物进入画面再按快门，比追着对焦更稳。' }
      ]
    },
    daily: {
      key: 'daily', label: '日常', name: '日常场景', sub: '自动测光 · 色彩自然', confidence: 88,
      iso: '320', shutter: '1/160 s', wb: '自动', ev: '+0.2',
      image: null, focus: [50, 50],
      filter: 'brightness(1.03) contrast(1.03) saturate(1.04)',
      tip: '轻点画面可以重新对焦。',
      note: '根据现场光线自动调整曝光和白平衡。',
      explain: [
        { label: '自动测光', text: '简影读取了画面中央和边缘的亮度，把曝光放在一个不容易出错的位置。' },
        { label: '白平衡 自动', text: '现场光线比较中性，自动白平衡能保持真实、自然的颜色。' },
        { label: '快门 1/160s', text: '适合日常手持拍摄，人物和静物都能保持清晰。' }
      ]
    },
    backlit: {
      key: 'backlit', label: '逆光', name: '逆光场景', sub: '高光 · 已提亮主体', confidence: 90,
      iso: '200', shutter: '1/500 s', wb: '自动', ev: '+0.9',
      image: null, focus: [50, 51],
      filter: 'brightness(1.05) contrast(1.06) saturate(1.03)',
      tip: '避开直射强光，稍微侧一点会更容易拍。',
      note: '压住背景高光，把主体从阴影里提亮。',
      explain: [
        { label: '曝光 +0.9', text: '背景太亮时，相机会把主体拍黑。简影优先保住主体的亮度。' },
        { label: '高光保护', text: '压住窗口和天空的亮度，避免照片出现大片死白。' },
        { label: '白平衡 自动', text: '逆光下色温变化很大，自动白平衡更不容易偏色。' }
      ]
    }
  };

  const FALLBACK_IMAGE = 'assets/demo-food.svg';
  const VALID_SCREENS = ['onboarding', 'camera', 'gallery', 'settings', 'preview', 'detail'];
  const FILTERS = ['all', 'portrait', 'landscape', 'night', 'food', 'pet', 'sport'];

  const state = {
    screen: 'onboarding',
    mode: 'auto',
    scene: 'food',
    cameraOn: false,
    requesting: false,
    stream: null,
    facing: 'environment',
    settings: { tips: true, grid: true, sound: true, auto: true },
    liveParams: null,
    liveFilter: null,
    lastFrameSample: null,
    photos: [],
    filter: 'all',
    captured: null,
    saved: false,
    compare: 'optimized',
    selectedPhotoId: null,
    pendingDeleteId: null,
    confirmKind: 'delete',
    tipDismissed: false,
    permission: 'prompt',
    settingsFrom: 'camera',
    detectTimer: null,
    detectionBusy: false,
    capturing: false,
    audioCtx: null,
    toastTimer: null,
    faceUnsupported: false,
    lastRenderedMode: null
  };

  let els = {};
  let lastFocused = null;
  let queryParams = new URLSearchParams(location.search);

  init();

  function init() {
    cacheElements();
    loadSettings();
    loadPhotos();
    readQuery();
    buildModes();
    bindEvents();
    applySettings();
    renderThumb();

    const forced = queryParams.get('screen');
    const fromHash = location.hash.replace(/^#\/?/, '');
    let route = forced || fromHash;
    if (!VALID_SCREENS.includes(route)) {
      route = isOnboarded() ? 'camera' : 'onboarding';
    }

    if (route === 'detail') {
      renderRoute('gallery', { initial: true });
      const first = state.photos[0];
      if (first) openDetail(first.id);
    } else {
      renderRoute(route, { initial: true });
    }

    if (!location.hash) {
      history.replaceState({ screen: route }, '', '#/' + route);
    } else if (forced) {
      history.replaceState({ screen: route }, '', location.pathname + location.search + '#/' + route);
    }

    updatePermission();
    registerServiceWorker();
    exposeForTesting();
  }

  function cacheElements() {
    els = {
      app: $('#app'),
      screens: $$('.screen'),
      screenCamera: $('.screen--camera'),
      screenPreview: $('.screen--preview'),
      feed: $('#camera-feed'),
      video: $('#camera-video'),
      demoImage: $('#demo-image'),
      sceneCard: $('#scene-card'),
      sceneName: $('#scene-name'),
      sceneConf: $('#scene-conf'),
      sceneSub: $('#scene-sub'),
      paramIso: $('#param-iso'),
      paramShutter: $('#param-shutter'),
      paramWb: $('#param-wb'),
      paramEv: $('#param-ev'),
      focus: $('#focus'),
      hint: $('#camera-hint'),
      hintText: $('#hint-text'),
      livePill: $('#live-pill'),
      liveLabel: $('#live-label'),
      modeScroller: $('#mode-scroller'),
      shutter: $('#shutter'),
      galleryThumb: $('#gallery-thumb'),
      thumbImg: $('#thumb-img'),
      flash: $('#flash'),
      toast: $('#toast'),
      toastText: $('#toast-text'),
      srStatus: $('#sr-status'),
      previewStage: $('.preview__stage'),
      previewOpt: $('#preview-opt'),
      previewRaw: $('#preview-raw'),
      previewCompare: $('#compare'),
      previewBadge: $('#preview-badge'),
      previewMeta: $('#preview-meta'),
      previewPill: $('#preview-pill'),
      previewStats: $('#preview-stats'),
      previewNote: $('#preview-note span'),
      saveBtn: $('#save-btn'),
      galleryCount: $('#gallery-count'),
      galleryGroups: $('#gallery-groups'),
      galleryEmpty: $('#gallery-empty'),
      galleryScroll: $('#gallery-scroll'),
      filters: $('#filters'),
      toggleTips: $('#toggle-tips'),
      toggleGrid: $('#toggle-grid'),
      toggleSound: $('#toggle-sound'),
      toggleAuto: $('#toggle-auto'),
      permissionValue: $('#permission-value'),
      permissionSub: $('#permission-sub'),
      explainSub: $('#explain-sub'),
      explainList: $('#explain-list'),
      detail: $('#photo-detail'),
      detailImg: $('#detail-img'),
      detailEyebrow: $('#detail-eyebrow'),
      detailTitle: $('#detail-title'),
      detailPill: $('#detail-pill'),
      detailStats: $('#detail-stats'),
      detailNote: $('#detail-note span'),
      detailBadge: $('#detail-badge'),
      confirmTitle: $('#confirm-title'),
      confirmLede: $('#confirm-sheet .sheet__lede'),
      confirmAction: $('#confirm-sheet [data-action="confirm-delete"]')
    };
  }

  /* ---------- storage ---------- */
  function readStore(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStore(key, value) {
    try { localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }
  function removeStore(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }
  function isOnboarded() { return readStore(STORE.onboarded) === '1'; }
  function markOnboarded() { writeStore(STORE.onboarded, '1'); }

  function loadSettings() {
    const defaults = { tips: true, grid: true, sound: true, auto: true };
    try {
      const saved = JSON.parse(readStore(STORE.settings) || 'null');
      if (saved && typeof saved === 'object') {
        state.settings = Object.assign({}, defaults, {
          tips: saved.tips !== false,
          grid: saved.grid !== false,
          sound: saved.sound !== false,
          auto: saved.auto !== false
        });
      }
    } catch (e) { state.settings = defaults; }
  }
  function persistSettings() {
    writeStore(STORE.settings, JSON.stringify(state.settings));
  }

  function loadPhotos() {
    const raw = readStore(STORE.photos);
    if (raw !== null) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          state.photos = parsed.filter(p => p && p.src);
          return;
        }
      } catch (e) { /* reseed below */ }
    }
    state.photos = seedPhotos();
    persistPhotos();
  }

  function seedPhotos() {
    const now = Date.now();
    const seeds = [
      { scene: 'food', hours: 2, minutes: 8 },
      { scene: 'portrait', hours: 5, minutes: 34 },
      { scene: 'night', hours: 27, minutes: 12 },
      { scene: 'landscape', hours: 32, minutes: 6 },
      { scene: 'pet', hours: 51, minutes: 46 },
      { scene: 'sport', hours: 76, minutes: 18 }
    ];
    return seeds.map((item, index) => {
      const scene = SCENES[item.scene];
      return {
        id: 'seed_' + item.scene + '_' + index,
        src: scene.image,
        raw: null,
        scene: item.scene,
        date: new Date(now - item.hours * 3600000 - item.minutes * 60000).toISOString(),
        params: { iso: scene.iso, shutter: scene.shutter, wb: scene.wb, ev: scene.ev },
        note: scene.note,
        demo: true
      };
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function persistPhotos() {
    try {
      localStorage.setItem(STORE.photos, JSON.stringify(state.photos));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- query / boot ---------- */
  function readQuery() {
    const sceneKey = queryParams.get('scene');
    if (sceneKey && SCENES[sceneKey]) {
      state.scene = sceneKey;
      state.mode = MODES.some(m => m.key === sceneKey) ? sceneKey : 'auto';
    }
    const filter = queryParams.get('filter');
    if (FILTERS.includes(filter)) state.filter = filter;
    if (queryParams.get('blank') === '1') state.photos = [];
    if (queryParams.get('tips') === '0') state.settings.tips = false;
    if (queryParams.get('grid') === '0') state.settings.grid = false;
  }

  function registerServiceWorker() {
    if (window.JianYingApp) return;
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* offline is optional */ });
    });
  }

  /* ---------- routing ---------- */
  function renderRoute(name, opts = {}) {
    if (!VALID_SCREENS.includes(name)) name = 'camera';
    if (name === 'detail') {
      renderRoute('gallery', opts);
      const first = state.photos[0];
      if (first) openDetail(first.id);
      return;
    }

    if (name !== 'settings') state.settingsFrom = 'camera';
    state.screen = name;
    els.app.dataset.screen = name;

    if (name !== 'preview') closeDetail();
    if (name !== 'preview') closeAllSheets();

    if ((name === 'gallery' || name === 'settings' || name === 'onboarding') && state.cameraOn) {
      stopCamera();
    }

    els.screens.forEach(screen => {
      screen.classList.toggle('is-active', screen.dataset.screen === name);
    });

    if (name === 'camera') renderCamera();
    if (name === 'preview') {
      ensurePreview();
      renderPreview();
    }
    if (name === 'gallery') renderGallery();
    if (name === 'settings') renderSettings();
    if (name === 'onboarding') {
      state.tipDismissed = false;
    }

    if (!opts.initial) {
      window.scrollTo(0, 0);
    }
  }

  function navigate(name, opts = {}) {
    if (!VALID_SCREENS.includes(name)) return;
    if (name === 'settings' && state.screen !== 'settings') {
      state.settingsFrom = state.screen === 'gallery' ? 'gallery' : 'camera';
    }
    if (name === 'detail') {
      renderRoute('gallery');
      const first = state.photos[0];
      if (first) openDetail(first.id);
      return;
    }
    renderRoute(name);
    const url = '#/' + name;
    if (opts.replace) {
      history.replaceState({ screen: name }, '', url);
    } else {
      history.pushState({ screen: name }, '', url);
    }
  }

  function openSettings() {
    if (state.screen === 'settings') return;
    state.settingsFrom = state.screen === 'gallery' ? 'gallery' : 'camera';
    navigate('settings');
  }
  function closeSettings() {
    const from = state.settingsFrom === 'gallery' ? 'gallery' : 'camera';
    state.settingsFrom = 'camera';
    navigate(from);
  }

  window.addEventListener('popstate', () => {
    const name = location.hash.replace(/^#\/?/, '');
    if (VALID_SCREENS.includes(name)) {
      if (name === 'detail') {
        const first = state.photos[0];
        if (first) {
          renderRoute('gallery');
          openDetail(first.id);
        } else {
          renderRoute('gallery');
        }
      } else {
        renderRoute(name);
      }
    }
  });

  /* ---------- onboarding ---------- */
  function startExperience(withCamera) {
    markOnboarded();
    state.settingsFrom = 'camera';
    if (!withCamera && state.cameraOn) stopCamera();
    navigate('camera');
    if (withCamera) {
      requestCamera();
    } else {
      state.tipDismissed = false;
      renderCamera();
      setTimeout(() => toast('演示画面已就绪，点顶部“演示模式”可开启相机'), 480);
    }
  }

  /* ---------- camera ---------- */
  function currentScene() {
    return SCENES[state.scene] || SCENES.daily;
  }

  function buildModes() {
    MODES.forEach(mode => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mode';
      button.dataset.mode = mode.key;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', mode.key === state.mode ? 'true' : 'false');
      button.innerHTML = `<svg aria-hidden="true"><use href="#${mode.icon}"/></svg><span>${mode.label}</span>`;
      button.addEventListener('click', () => selectMode(mode.key));
      els.modeScroller.appendChild(button);
    });
  }

  function selectMode(key) {
    if (!MODES.some(m => m.key === key)) return;
    if (state.mode === key) return;
    state.mode = key;
    state.tipDismissed = false;
    if (key === 'auto') {
      state.scene = state.cameraOn ? state.scene : 'food';
    } else {
      state.scene = key;
    }
    renderCamera(true);
    if (key === 'auto' && state.cameraOn && state.settings.auto) {
      setTimeout(() => detectAndApply(true), 320);
    }
  }

  function renderCamera(animate = false) {
    if (!els.screenCamera) return;
    let scene = currentScene();
    if (!state.cameraOn && !scene.image) {
      scene = SCENES.food;
      state.scene = 'food';
    }

    els.screenCamera.classList.toggle('is-grid', !!state.settings.grid);
    els.screenCamera.classList.toggle('is-live', state.cameraOn);
    els.screenCamera.classList.toggle('is-front', state.facing === 'user');
    const params = state.cameraOn && state.settings.auto ? (state.liveParams || scene) : scene;
    els.feed.style.filter = state.cameraOn && state.settings.auto && state.liveFilter ? state.liveFilter : scene.filter;

    if (!state.cameraOn) {
      const src = scene.image || FALLBACK_IMAGE;
      if (els.demoImage.getAttribute('src') !== src) {
        els.feed.classList.add('is-swapping');
        els.demoImage.src = src;
        window.setTimeout(() => els.feed.classList.remove('is-swapping'), 280);
      }
      els.demoImage.alt = `演示画面：${scene.name}`;
    }

    els.sceneName.textContent = scene.name;
    els.sceneConf.textContent = scene.confidence + '%';
    els.sceneSub.textContent = state.cameraOn && state.settings.auto && state.liveParams
      ? `实时测光 · 环境亮度 ${Math.round(state.lastLuminance || 0)}/255`
      : scene.sub;
    els.paramIso.textContent = params.iso;
    els.paramShutter.textContent = params.shutter;
    els.paramWb.textContent = params.wb;
    els.paramEv.textContent = params.ev;
    els.focus.style.setProperty('--fx', scene.focus[0] + '%');
    els.focus.style.setProperty('--fy', scene.focus[1] + '%');
    els.hintText.textContent = scene.tip;
    els.hint.classList.toggle('is-hidden', !state.settings.tips || state.tipDismissed);

    $$('.mode', els.modeScroller).forEach(button => {
      const active = button.dataset.mode === state.mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (state.lastRenderedMode !== state.mode) {
      state.lastRenderedMode = state.mode;
      requestAnimationFrame(scrollActiveModeIntoView);
    }

    renderLivePill();
    renderThumb();

    if (animate) {
      els.screenCamera.classList.add('is-changing');
      window.setTimeout(() => els.screenCamera.classList.remove('is-changing'), 420);
    }
  }

  function scrollActiveModeIntoView() {
    const active = $(`.mode[data-mode="${state.mode}"]`, els.modeScroller);
    if (!active) return;
    const left = active.offsetLeft - (els.modeScroller.clientWidth - active.offsetWidth) / 2;
    els.modeScroller.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }

  function renderLivePill() {
    if (!els.liveLabel) return;
    let label = '演示模式';
    if (state.requesting) label = '正在开启…';
    else if (state.cameraOn) label = state.settings.auto ? '实时分析' : '手动设置';
    els.liveLabel.textContent = label;
    els.livePill.classList.toggle('is-live', state.cameraOn);
    els.livePill.classList.toggle('is-loading', state.requesting);
    els.livePill.setAttribute('aria-label', state.cameraOn ? '查看自动优化说明' : '开启相机');
  }

  async function requestCamera() {
    if (state.requesting) return false;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('当前浏览器不支持相机，已保留演示画面');
      return false;
    }
    if (!window.isSecureContext && !window.JianYingApp) {
      toast('开启相机需要 HTTPS，当前为演示画面');
      return false;
    }

    state.requesting = true;
    renderCamera();

    try {
      stopStream();
      let stream;
      const constraints = {
        audio: false,
        video: {
          facingMode: state.facing === 'user' ? 'user' : { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1440 }
        }
      };
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        if (err && (err.name === 'OverconstrainedError' || err.name === 'NotFoundError')) {
          stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
        } else {
          throw err;
        }
      }

      if (!['camera', 'settings', 'preview'].includes(state.screen)) {
        stream.getTracks().forEach(track => track.stop());
        return false;
      }

      state.stream = stream;
      els.video.srcObject = stream;
      els.video.classList.add('is-ready');
      await els.video.play();

      state.cameraOn = true;
      state.permission = 'granted';
      els.screenCamera.classList.add('is-live');
      renderCamera();
      startDetection();
      updatePermission();
      toast('相机已开启，正在自动分析环境');
      setTimeout(() => {
        if (state.cameraOn && state.mode === 'auto' && state.settings.auto) detectAndApply();
      }, 850);
      return true;
    } catch (err) {
      state.cameraOn = false;
      state.stream = null;
      els.video.srcObject = null;
      els.video.classList.remove('is-ready');
      els.screenCamera.classList.remove('is-live');
      state.permission = err && err.name === 'NotAllowedError' ? 'denied' : 'error';
      renderCamera();
      updatePermission();
      const message = !err
        ? '相机暂时不可用，已进入演示画面'
        : err.name === 'NotAllowedError'
          ? '未获得相机权限，已进入演示画面'
          : err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError'
            ? '没有找到相机，已进入演示画面'
            : '相机暂时不可用，已进入演示画面';
      toast(message);
      return false;
    } finally {
      state.requesting = false;
      renderCamera();
      updatePermission();
    }
  }

  function stopStream() {
    if (state.stream) {
      state.stream.getTracks().forEach(track => track.stop());
      state.stream = null;
    }
    if (els.video) {
      els.video.srcObject = null;
      els.video.classList.remove('is-ready');
    }
    state.cameraOn = false;
    els.screenCamera.classList.remove('is-live');
    stopDetection();
  }

  function stopCamera() {
    stopStream();
    renderCamera();
  }

  async function flipCamera() {
    state.facing = state.facing === 'environment' ? 'user' : 'environment';
    await requestCamera();
  }

  function startDetection() {
    stopDetection();
    state.detectTimer = window.setInterval(() => {
      if (state.cameraOn && state.settings.auto) {
        detectAndApply(false);
      }
    }, 5000);
  }

  function stopDetection() {
    if (state.detectTimer) {
      clearInterval(state.detectTimer);
      state.detectTimer = null;
    }
  }

  async function detectAndApply(fromUser = false) {
    if (!state.cameraOn || !state.settings.auto) return;
    if (state.detectionBusy || !els.video.videoWidth) return;
    state.detectionBusy = true;
    try {
      const analysis = await classifyFrame();
      if (!analysis || !state.cameraOn || !state.settings.auto) return;
      const key = analysis.key;
      let sceneChanged = false;
      if (state.mode === 'auto' && key && state.scene !== key) {
        state.scene = key;
        sceneChanged = true;
      }
      state.liveParams = calculateLiveParams(currentScene(), analysis);
      state.liveFilter = calculateLiveFilter(currentScene(), state.liveParams);
      renderCamera(sceneChanged);
      if (fromUser) toast(`实时测光已更新：ISO ${state.liveParams.iso} · EV ${state.liveParams.ev}`);
    } catch (e) {
      // Keep the previous scene if analysis fails.
    } finally {
      state.detectionBusy = false;
    }
  }

  async function classifyFrame() {
    const video = els.video;
    if (!video || video.readyState < 2 || !video.videoWidth) return null;

    const canvas = document.createElement('canvas');
    canvas.width = 36;
    canvas.height = 36;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let sum = 0, red = 0, green = 0, blue = 0;
    for (let i = 0; i < data.length; i += 4) {
      sum += data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
      red += data[i]; green += data[i + 1]; blue += data[i + 2];
    }
    const pixels = data.length / 4;
    const luminance = sum / pixels;
    const color = { r: red / pixels, g: green / pixels, b: blue / pixels };

    let key = luminance < 47 ? 'night' : luminance > 192 ? 'backlit' : 'daily';

    if (!state.faceUnsupported && 'FaceDetector' in window) {
      try {
        const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
        const faces = await detector.detect(video);
        if (faces && faces.length && state.mode === 'auto') key = 'portrait';
      } catch (e) {
        state.faceUnsupported = true;
      }
    }

    const now = performance.now();
    const sample = new Uint8Array(data.length / 4);
    for (let p = 0, i = 0; i < data.length; i += 4, p++) sample[p] = Math.round(data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722);
    let motion = 0;
    if (state.lastFrameSample && state.lastFrameSample.length === sample.length) {
      for (let i = 0; i < sample.length; i++) motion += Math.abs(sample[i] - state.lastFrameSample[i]);
      motion = motion / sample.length;
    }
    state.lastFrameSample = sample;
    return { key, luminance, color, motion, timestamp: now };
  }

  function calculateLiveParams(scene, analysis) {
    const light = Math.max(8, Math.min(245, analysis.luminance));
    state.lastLuminance = light;
    const evValue = Math.max(-1.7, Math.min(2.0, Math.log2(112 / light)));
    const baseIso = Number(scene.iso) || 200;
    const motionBias = scene.key === 'sport' ? 2.8 : scene.key === 'pet' || scene.key === 'portrait' ? 1.8 : 1;
    const iso = Math.max(50, Math.min(6400, Math.round((baseIso * Math.pow(2, evValue) * motionBias) / 50) * 50));
    const baseDenominator = Number((scene.shutter || '1/125').match(/1\/(\d+)/)?.[1]) || 125;
    const motionFactor = Math.max(1, Math.min(2.2, 1 + analysis.motion / 32));
    const shutterScale = Math.pow(2, Math.min(1.4, Math.max(-1, -evValue)));
    const shutterDenominator = Math.max(15, Math.min(2000, Math.round(baseDenominator * motionFactor * shutterScale)));
    const colorBias = analysis.color.b - analysis.color.r;
    const kelvin = Math.max(3000, Math.min(7500, Math.round((5200 + colorBias * 14) / 100) * 100));
    return { iso: String(iso), shutter: `1/${shutterDenominator} s`, wb: `${kelvin} K`, ev: `${evValue > 0 ? '+' : ''}${evValue.toFixed(1)}`, evValue };
  }

  function calculateLiveFilter(scene, params) {
    const brightness = Math.max(.82, Math.min(1.28, 1 + params.evValue * .12));
    return scene.filter.replace(/brightness\([^)]*\)/, `brightness(${brightness.toFixed(2)})`);
  }

  /* ---------- capture ---------- */
  function playShutter() {
    if (!state.settings.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!state.audioCtx) state.audioCtx = new AudioCtx();
      const ctx = state.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + .075);
      gain.gain.setValueAtTime(.09, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + .1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + .11);
    } catch (e) { /* sound is optional */ }
  }

  function vibrate(ms) {
    if (navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (e) { /* ignore */ }
    }
  }

  async function capturePhoto() {
    if (state.capturing) return;
    state.capturing = true;
    playShutter();
    vibrate(12);
    els.flash.classList.remove('fire');
    void els.flash.offsetWidth;
    els.flash.classList.add('fire');

    try {
      const scene = currentScene();
      const captured = await renderCapture(scene);
      state.captured = {
        src: captured.optimized,
        raw: captured.raw,
        scene: scene.key,
        date: new Date().toISOString(),
        params: { ...(state.liveParams || scene) },
        note: scene.note,
        saved: false
      };
      state.saved = false;
      state.compare = 'optimized';
      window.setTimeout(() => navigate('preview'), 130);
    } catch (err) {
      toast('拍摄没有完成，请再试一次');
    } finally {
      window.setTimeout(() => { state.capturing = false; }, 500);
    }
  }

  async function renderCapture(scene) {
    const W = 1080;
    const H = 1440;
    let source;
    let sourceWidth;
    let sourceHeight;

    if (state.cameraOn && els.video && els.video.videoWidth) {
      source = els.video;
      sourceWidth = els.video.videoWidth;
      sourceHeight = els.video.videoHeight;
    } else {
      const src = scene.image || FALLBACK_IMAGE;
      const image = await loadImage(src);
      source = image;
      sourceWidth = image.naturalWidth || 900;
      sourceHeight = image.naturalHeight || 1600;
    }

    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = W;
    rawCanvas.height = H;
    const rawCtx = rawCanvas.getContext('2d');
    drawCover(rawCtx, source, sourceWidth, sourceHeight, W, H, state.cameraOn && state.facing === 'user');

    const optCanvas = document.createElement('canvas');
    optCanvas.width = W;
    optCanvas.height = H;
    const optCtx = optCanvas.getContext('2d');
    if ('filter' in optCtx) optCtx.filter = state.liveFilter || scene.filter;
    drawCover(optCtx, source, sourceWidth, sourceHeight, W, H, state.cameraOn && state.facing === 'user');

    return {
      raw: rawCanvas.toDataURL('image/jpeg', .84),
      optimized: optCanvas.toDataURL('image/jpeg', .86)
    };
  }

  function drawCover(ctx, source, sw, sh, dw, dh, mirror) {
    const scale = Math.max(dw / sw, dh / sh);
    const width = sw * scale;
    const height = sh * scale;
    const x = (dw - width) / 2;
    const y = (dh - height) / 2;
    ctx.save();
    if (mirror) {
      ctx.translate(dw, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, x, y, width, height);
    ctx.restore();
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('image load failed'));
      image.src = src;
    });
  }

  /* ---------- preview ---------- */
  function ensurePreview() {
    if (state.captured) return;
    const scene = currentScene();
    const photo = state.photos.find(p => p.scene === state.scene) || state.photos[0];
    if (photo) {
      state.captured = {
        src: photo.src,
        raw: photo.raw || null,
        scene: photo.scene,
        date: photo.date,
        params: photo.params || {},
        note: photo.note || SCENES[photo.scene]?.note || scene.note,
        saved: false
      };
    } else {
      state.captured = {
        src: scene.image || FALLBACK_IMAGE,
        raw: null,
        scene: scene.key,
        date: new Date().toISOString(),
        params: { iso: scene.iso, shutter: scene.shutter, wb: scene.wb, ev: scene.ev },
        note: scene.note,
        saved: false
      };
    }
    state.saved = false;
    state.compare = 'optimized';
  }

  function renderPreview() {
    const captured = state.captured;
    if (!captured) return;
    const scene = SCENES[captured.scene] || SCENES.food;

    els.previewOpt.src = captured.src;
    if (captured.raw) {
      els.previewRaw.src = captured.raw;
      els.previewRaw.style.display = '';
      els.previewCompare.style.display = '';
    } else {
      els.previewRaw.removeAttribute('src');
      els.previewRaw.style.display = 'none';
      els.previewCompare.style.display = 'none';
    }
    els.previewStage.classList.remove('show-raw');
    state.compare = 'optimized';
    $$('button', els.previewCompare).forEach(button => {
      button.classList.toggle('is-active', button.dataset.compare === 'optimized');
    });
    els.previewStage.classList.remove('show-raw');
    setPreviewBadge(false);

    els.previewPill.textContent = scene.label;
    els.previewMeta.textContent = `${scene.name} · ${formatDayTime(captured.date)}`;
    els.previewNote.textContent = captured.note || scene.note;
    const previewTip = $('#preview-tip-text');
    if (previewTip) previewTip.textContent = scene.tip;
    renderStats(els.previewStats, scene, captured.params || {});
    setSaveButton(!!captured.saved);
    els.saveBtn.disabled = !!captured.saved;
  }

  function setPreviewBadge(isRaw) {
    els.previewBadge.innerHTML = `<svg aria-hidden="true"><use href="#${isRaw ? 'i-image' : 'i-sparkle'}"/></svg>${isRaw ? '原始照片' : '已自动优化'}`;
  }

  function setSaveButton(saved) {
    const label = els.saveBtn.querySelector('span');
    els.saveBtn.classList.toggle('is-saved', saved);
    if (label) label.textContent = saved ? '已保存' : '保存到相册';
    els.saveBtn.disabled = saved;
    els.saveBtn.setAttribute('aria-label', saved ? '已保存到相册' : '保存到相册');
  }

  function renderStats(container, scene, params = {}) {
    const values = {
      iso: params.iso || scene.iso,
      shutter: params.shutter || scene.shutter,
      wb: params.wb || scene.wb,
      ev: params.ev || scene.ev
    };
    container.innerHTML = `
      <div class="stat"><span>ISO</span><b>${values.iso}</b></div>
      <div class="stat"><span>快门</span><b>${values.shutter}</b></div>
      <div class="stat"><span>白平衡</span><b>${values.wb}</b></div>
      <div class="stat"><span>曝光</span><b>${values.ev}</b></div>`;
  }

  function saveCaptured() {
    if (!state.captured || state.captured.saved) return;
    const captured = state.captured;
    const photo = {
      id: 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
      src: captured.src,
      raw: captured.raw || null,
      scene: captured.scene,
      date: new Date().toISOString(),
      params: captured.params,
      note: captured.note,
      demo: false
    };
    state.photos.unshift(photo);
    state.photos = state.photos.slice(0, 30);
    const persisted = persistPhotos();
    captured.saved = true;
    captured.id = photo.id;
    state.saved = true;
    setSaveButton(true);
    renderThumb();
    saveToDeviceGallery(captured.src);
    toast(persisted ? '已保存到简影相册' : '已保存到本次会话（存储空间不足）');
    announce('照片已保存到相册');
  }

  function saveToDeviceGallery(src) {
    try {
      if (window.JianYingApp && typeof window.JianYingApp.saveImage === 'function' && /^data:image\//.test(src)) {
        window.JianYingApp.saveImage(src, `jianying-${dateFileStamp()}.jpg`);
      }
    } catch (e) { /* browser / PWA mode */ }
  }

  function sharePreview() {
    if (!state.captured) return;
    shareImage(state.captured.src);
  }

  function shareDetail() {
    const photo = state.photos.find(p => p.id === state.selectedPhotoId);
    if (photo) shareImage(photo.src);
  }

  async function shareImage(src) {
    try {
      if (window.JianYingApp && typeof window.JianYingApp.shareImage === 'function') {
        const dataUrl = /^data:image\//.test(src) ? src : await toJpegDataUrl(src);
        if (dataUrl) {
          window.JianYingApp.shareImage(dataUrl, `jianying-${dateFileStamp()}.jpg`);
          return;
        }
      }
      const blob = await imageToJpegBlob(src);
      if (!blob) throw new Error('no blob');
      const file = new File([blob], `jianying-${dateFileStamp()}.jpg`, { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], title: '简影照片', text: '用简影拍的照片' });
        return;
      }
      downloadBlob(blob, file.name);
      toast('照片已开始下载');
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      try {
        const blob = await imageToJpegBlob(src);
        if (blob) {
          downloadBlob(blob, `jianying-${dateFileStamp()}.jpg`);
          toast('照片已开始下载');
          return;
        }
      } catch (e) { /* ignore */ }
      toast('分享暂时不可用');
    }
  }

  async function toJpegDataUrl(src) {
    const image = await loadImage(src);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');
    drawCover(ctx, image, image.naturalWidth, image.naturalHeight, 1080, 1440, false);
    return canvas.toDataURL('image/jpeg', .9);
  }

  async function imageToJpegBlob(src) {
    const image = await loadImage(src);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');
    drawCover(ctx, image, image.naturalWidth, image.naturalHeight, 1080, 1440, false);
    return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .9));
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  /* ---------- gallery ---------- */
  function renderThumb() {
    const latest = state.photos.slice().sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    if (latest) {
      if (els.thumbImg.getAttribute('src') !== latest.src) els.thumbImg.src = latest.src;
      els.galleryThumb.classList.add('has-photo');
      els.galleryThumb.setAttribute('aria-label', '打开相册，最新照片');
    } else {
      els.thumbImg.removeAttribute('src');
      els.galleryThumb.classList.remove('has-photo');
      els.galleryThumb.setAttribute('aria-label', '打开相册');
    }
  }

  function renderGallery() {
    const sorted = state.photos.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    const filtered = sorted.filter(photo => state.filter === 'all' || photo.scene === state.filter);

    els.galleryCount.textContent = state.photos.length;

    $$('.filter', els.filters).forEach(button => {
      const active = button.dataset.filter === state.filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    els.galleryGroups.innerHTML = '';

    if (!filtered.length) {
      els.galleryEmpty.hidden = false;
      const title = els.galleryEmpty.querySelector('h2');
      const copy = els.galleryEmpty.querySelector('p');
      if (!state.photos.length) {
        title.textContent = '还没有照片';
        copy.textContent = '拍下的第一张照片，会出现在这里。';
      } else {
        title.textContent = '这个场景还没有照片';
        copy.textContent = '切换到“全部”看看，或去拍一张。';
      }
      return;
    }
    els.galleryEmpty.hidden = true;

    const groups = [];
    const groupMap = new Map();
    filtered.forEach(photo => {
      const date = new Date(photo.date);
      const key = dayKey(date);
      if (!groupMap.has(key)) {
        const group = { key, label: dayLabel(date), photos: [] };
        groupMap.set(key, group);
        groups.push(group);
      }
      groupMap.get(key).photos.push(photo);
    });

    let index = 0;
    groups.forEach(group => {
      const section = document.createElement('section');
      section.className = 'day-group';
      const head = document.createElement('div');
      head.className = 'day-head';
      head.innerHTML = `<h2>${group.label}</h2><span>${group.photos.length} 张</span><i></i>`;
      const grid = document.createElement('div');
      grid.className = 'photo-grid';

      group.photos.forEach(photo => {
        const scene = SCENES[photo.scene] || SCENES.food;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'photo-card';
        card.style.setProperty('--i', index++);
        card.setAttribute('aria-label', `${scene.name}，${formatDayTime(photo.date)}`);
        const icon = MODES.find(m => m.key === photo.scene)?.icon || 'i-image';
        card.innerHTML = `
          <img src="${photo.src}" alt="${scene.name}" loading="lazy">
          ${photo.demo ? '<span class="photo-demo">示例</span>' : ''}
          <span class="photo-tag"><svg aria-hidden="true"><use href="#${icon}"/></svg>${scene.label}</span>`;
        card.addEventListener('click', () => openDetail(photo.id));
        grid.appendChild(card);
      });

      section.appendChild(head);
      section.appendChild(grid);
      els.galleryGroups.appendChild(section);
    });
  }

  function openDetail(id) {
    const photo = state.photos.find(p => p.id === id);
    if (!photo) return;
    const scene = SCENES[photo.scene] || SCENES.food;
    state.selectedPhotoId = id;
    els.detailImg.src = photo.src;
    els.detailEyebrow.textContent = formatFullDate(photo.date);
    els.detailTitle.textContent = scene.name;
    els.detailPill.textContent = scene.label;
    renderStats(els.detailStats, scene, photo.params || {});
    els.detailNote.textContent = photo.note || scene.note;
    const detailTip = $('#detail-tip-text');
    if (detailTip) detailTip.textContent = scene.tip;
    els.detail.setAttribute('aria-hidden', 'false');
    els.detail.classList.add('is-open');
    setTimeout(() => {
      try { els.detail.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }, 160);
  }

  function closeDetail() {
    if (!els.detail || !els.detail.classList.contains('is-open')) return;
    els.detail.classList.remove('is-open');
    els.detail.setAttribute('aria-hidden', 'true');
    state.selectedPhotoId = null;
  }

  function openConfirm(kind, id) {
    state.confirmKind = kind;
    if (kind === 'reset') {
      els.confirmTitle.textContent = '重置所有演示数据？';
      els.confirmLede.textContent = '相册、引导状态和设置都会恢复初始状态。这个操作无法撤销。';
      els.confirmAction.textContent = '重置';
    } else {
      els.confirmTitle.textContent = '删除这张照片？';
      els.confirmLede.textContent = '删除后无法恢复。照片只保存在本机，不会有云端副本。';
      els.confirmAction.textContent = '删除';
    }
    openSheet('confirm');
    state.pendingDeleteId = kind === 'delete' ? id : null;
  }

  function confirmAction() {
    if (state.confirmKind === 'reset') {
      resetDemoData();
      return;
    }
    const id = state.pendingDeleteId || state.selectedPhotoId;
    if (!id) return;
    state.photos = state.photos.filter(photo => photo.id !== id);
    persistPhotos();
    state.pendingDeleteId = null;
    closeSheet('confirm');
    closeDetail();
    renderThumb();
    if (state.screen === 'gallery') renderGallery();
    else renderGallery();
    toast('照片已删除');
    announce('照片已删除');
  }

  function resetDemoData() {
    removeStore(STORE.photos);
    removeStore(STORE.settings);
    removeStore(STORE.onboarded);
    state.photos = seedPhotos();
    persistPhotos();
    state.settings = { tips: true, grid: true, sound: true, auto: true };
    state.filter = 'all';
    state.captured = null;
    state.selectedPhotoId = null;
    applySettings();
    closeSheet('confirm');
    closeSheet('about');
    closeDetail();
    renderThumb();
    navigate('onboarding');
    toast('演示数据已重置');
  }

  /* ---------- explain / sheets ---------- */
  function openExplain() {
    const scene = currentScene();
    els.explainSub.textContent = `${scene.name} · 简影替你调整了这些设置`;
    const explain = state.cameraOn && state.settings.auto && state.liveParams
      ? [
          { label: `当前曝光建议 ${state.liveParams.ev} EV`, text: `根据取景画面的实时平均亮度（${Math.round(state.lastLuminance || 0)}/255）计算，并对画面亮度做相应补偿。` },
          { label: `感光度建议 ISO ${state.liveParams.iso}`, text: `结合当前光线和${scene.label}拍摄需求动态估算；光线变暗时提高，变亮时降低。` },
          { label: `白平衡建议 ${state.liveParams.wb} · 快门建议 ${state.liveParams.shutter}`, text: `根据画面颜色偏向与主体运动变化实时更新。手机相机硬件仍使用系统自动曝光。` }
        ]
      : scene.explain;
    els.explainList.innerHTML = explain.map((item, index) => `
      <div class="explain-item">
        <span>${String(index + 1).padStart(2, '0')}</span>
        <div><b>${item.label}</b><p>${item.text}</p></div>
      </div>`).join('');
    openSheet('explain');
  }

  function openSheet(name) {
    closeAllSheets();
    const sheet = document.getElementById(name + '-sheet');
    if (!sheet) return;
    lastFocused = document.activeElement;
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    const panel = $('.sheet__panel', sheet);
    if (panel) {
      panel.setAttribute('tabindex', '-1');
      setTimeout(() => panel.focus({ preventScroll: true }), 60);
    }
  }

  function closeSheet(name) {
    const sheet = document.getElementById(name + '-sheet');
    if (!sheet) return;
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    if (name === 'confirm') {
      state.pendingDeleteId = null;
    }
    if (lastFocused && typeof lastFocused.focus === 'function') {
      try { lastFocused.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  function closeAllSheets() {
    $$('.sheet.is-open').forEach(sheet => {
      sheet.classList.remove('is-open');
      sheet.setAttribute('aria-hidden', 'true');
    });
    state.pendingDeleteId = null;
  }

  /* ---------- settings ---------- */
  function applySettings() {
    els.screenCamera.classList.toggle('is-grid', !!state.settings.grid);
    els.hint.classList.toggle('is-hidden', !state.settings.tips || state.tipDismissed);
  }

  function renderSettings() {
    els.toggleTips.checked = !!state.settings.tips;
    els.toggleGrid.checked = !!state.settings.grid;
    els.toggleSound.checked = !!state.settings.sound;
    els.toggleAuto.checked = !!state.settings.auto;

    const value = els.permissionValue;
    value.classList.remove('is-on', 'is-demo');
    if (state.cameraOn) {
      value.classList.add('is-on');
      value.innerHTML = '<i></i>使用中';
      els.permissionSub.textContent = '相机已开启，返回拍摄即可查看';
    } else if (state.permission === 'granted') {
      value.classList.add('is-on');
      value.innerHTML = '<i></i>已允许';
      els.permissionSub.textContent = '点按可开启实时画面';
    } else if (state.permission === 'denied') {
      value.classList.add('is-demo');
      value.innerHTML = '<i></i>未开启';
      els.permissionSub.textContent = '浏览器已拒绝，可在设置中重新允许';
    } else {
      value.classList.add('is-demo');
      value.innerHTML = '<i></i>未开启';
      els.permissionSub.textContent = '演示画面，点按开启相机';
    }
  }

  async function updatePermission() {
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const status = await navigator.permissions.query({ name: 'camera' });
        if (state.permission !== 'granted' && state.permission !== 'denied') {
          state.permission = status.state;
        }
        status.onchange = () => {
          state.permission = status.state;
          if (state.screen === 'settings') renderSettings();
        };
      } catch (e) { /* Safari / Firefox */ }
    }
    if (state.screen === 'settings') renderSettings();
  }

  async function requestPermissionFromSettings() {
    if (state.cameraOn) {
      navigate('camera');
      toast('相机已开启');
      return;
    }
    const ok = await requestCamera();
    if (state.screen === 'settings') renderSettings();
    if (ok) toast('相机已开启，返回拍摄即可看到实时画面');
  }

  /* ---------- toast / a11y ---------- */
  function toast(message) {
    if (!els.toast) return;
    els.toastText.textContent = message;
    els.toast.classList.add('is-visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 2600);
    announce(message);
  }

  function announce(message) {
    if (els.srStatus) els.srStatus.textContent = message;
  }

  /* ---------- date helpers ---------- */
  function pad(value) { return String(value).padStart(2, '0'); }
  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }
  function dayKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
  function dayLabel(date) {
    const today = startOfDay(new Date());
    const target = startOfDay(date);
    const diff = Math.round((today - target) / 86400000);
    if (diff === 0) return '今天';
    if (diff === 1) return '昨天';
    if (date.getFullYear() === today.getFullYear()) {
      return `${date.getMonth() + 1}月${date.getDate()}日`;
    }
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  }
  function timeString(date) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  function formatDayTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return `${dayLabel(date)} ${timeString(date)}`;
  }
  function formatFullDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 · ${timeString(date)}`;
  }
  function dateFileStamp() {
    const date = new Date();
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  }

  /* ---------- events ---------- */
  function bindEvents() {
    els.app.addEventListener('click', event => {
      const compare = event.target.closest('[data-compare]');
      if (compare) {
        const raw = compare.dataset.compare === 'raw';
        state.compare = raw ? 'raw' : 'optimized';
        els.previewStage.classList.toggle('show-raw', raw);
        $$('button', els.previewCompare).forEach(button => {
          button.classList.toggle('is-active', button === compare);
        });
        setPreviewBadge(raw);
        return;
      }

      const filter = event.target.closest('[data-filter]');
      if (filter) {
        const value = filter.dataset.filter;
        if (FILTERS.includes(value) && state.filter !== value) {
          state.filter = value;
          els.galleryScroll.scrollTop = 0;
          renderGallery();
        }
        return;
      }

      const close = event.target.closest('[data-close-sheet]');
      if (close) {
        closeSheet(close.dataset.closeSheet);
        return;
      }

      const actionEl = event.target.closest('[data-action]');
      if (!actionEl) return;
      handleAction(actionEl.dataset.action, actionEl);
    });

    els.toggleTips.addEventListener('change', () => {
      state.settings.tips = els.toggleTips.checked;
      if (state.settings.tips) state.tipDismissed = false;
      persistSettings();
      renderCamera();
    });
    els.toggleGrid.addEventListener('change', () => {
      state.settings.grid = els.toggleGrid.checked;
      persistSettings();
      applySettings();
    });
    els.toggleSound.addEventListener('change', () => {
      state.settings.sound = els.toggleSound.checked;
      persistSettings();
    });
    els.toggleAuto.addEventListener('change', () => {
      state.settings.auto = els.toggleAuto.checked;
      persistSettings();
      renderCamera();
      if (state.settings.auto && state.cameraOn && state.mode === 'auto') {
        setTimeout(() => detectAndApply(true), 300);
      }
    });

    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const openSheetEl = $('.sheet.is-open');
      if (openSheetEl) {
        const close = openSheetEl.querySelector('[data-close-sheet]');
        if (close) closeSheet(close.dataset.closeSheet);
        return;
      }
      if (els.detail.classList.contains('is-open')) {
        closeDetail();
        return;
      }
      if (state.screen === 'settings') {
        closeSettings();
      } else if (state.screen === 'preview') {
        navigate('camera');
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.cameraOn) stopCamera();
    });
    window.addEventListener('pagehide', () => {
      if (state.cameraOn) stopCamera();
    });
  }

  function handleAction(action, element) {
    switch (action) {
      case 'start-camera':
        startExperience(true);
        break;
      case 'start-demo':
        startExperience(false);
        break;
      case 'open-about':
        openSheet('about');
        break;
      case 'open-settings':
        openSettings();
        break;
      case 'close-settings':
        closeSettings();
        break;
      case 'open-gallery':
        navigate('gallery');
        break;
      case 'open-camera':
        navigate('camera');
        break;
      case 'enable-camera':
        if (state.cameraOn) openExplain();
        else requestCamera();
        break;
      case 'explain':
        openExplain();
        break;
      case 'dismiss-tip':
        state.tipDismissed = true;
        els.hint.classList.add('is-hidden');
        break;
      case 'capture':
        capturePhoto();
        break;
      case 'flip-camera':
        flipCamera();
        break;
      case 'close-preview':
        navigate('camera');
        break;
      case 'save':
        saveCaptured();
        break;
      case 'share':
        sharePreview();
        break;
      case 'retake':
        state.captured = null;
        state.saved = false;
        navigate('camera');
        break;
      case 'close-detail':
        closeDetail();
        break;
      case 'delete-photo':
        if (state.selectedPhotoId) openConfirm('delete', state.selectedPhotoId);
        break;
      case 'confirm-delete':
        confirmAction();
        break;
      case 'share-detail':
        shareDetail();
        break;
      case 'request-permission':
        requestPermissionFromSettings();
        break;
      case 'replay-onboarding':
        state.captured = null;
        navigate('onboarding');
        break;
      case 'reset-demo':
        openConfirm('reset');
        break;
      default:
        break;
    }
  }

  /* ---------- native back hook ---------- */
  window.JianYingBack = function () {
    const openSheetEl = $('.sheet.is-open');
    if (openSheetEl) {
      closeSheet(openSheetEl.id.replace(/-sheet$/, ''));
      return true;
    }
    if (els.detail && els.detail.classList.contains('is-open')) {
      closeDetail();
      return true;
    }
    if (state.screen === 'settings') {
      closeSettings();
      return true;
    }
    if (state.screen === 'gallery' || state.screen === 'preview') {
      navigate('camera');
      return true;
    }
    return false;
  };

  /* ---------- test hook ---------- */
  function exposeForTesting() {
    window.JY = {
      state,
      scenes: SCENES,
      navigate,
      selectMode,
      capture: capturePhoto,
      save: saveCaptured,
      renderGallery,
      openDetail,
      closeDetail,
      openSheet,
      closeSheet,
      get photoCount() { return state.photos.length; }
    };
  }
})();

