(() => {
  'use strict';

  const STORAGE_THEME_KEY = 'amitsdesign-rqa-theme';
  const DEMO_URL = './demo.html';

  const QA_BREAKPOINTS = [
    1920, 1899, 1799, 1699, 1599,
    1499, 1399, 1299, 1199, 991,
    768, 575, 480, 400, 320
  ];

  const EXTRA_DEVICES = [
    { name: 'Wide Desktop', width: 1920, height: 1080 },
    { name: 'MacBook Pro', width: 1499, height: 940 },
    { name: 'iPad Landscape', width: 1024, height: 768 },
    { name: 'iPad Portrait', width: 768, height: 1024 },
    { name: 'Large Phone', width: 480, height: 860 },
    { name: 'Small Phone', width: 320, height: 640 }
  ];

  const ZOOM_LEVELS = [0.5, 0.6, 0.75, 0.85, 1];

  let nextId = 5;
  let state = {
    url: DEMO_URL,
    selectedId: 1,
    zoomMode: 'fit', // 'fit' | numeric scale
    activeBreakpoint: null,
    frames: [
      { id: 1, name: 'Desktop', width: 1440, height: 900 },
      { id: 2, name: 'Laptop', width: 1299, height: 800 },
      { id: 3, name: 'Tablet', width: 768, height: 1024 },
      { id: 4, name: 'Mobile', width: 390, height: 844 }
    ]
  };

  // DOM refs
  const urlForm = document.getElementById('urlForm');
  const urlInput = document.getElementById('urlInput');
  const demoBtn = document.getElementById('demoBtn');
  const themeBtn = document.getElementById('themeBtn');
  const themeIcon = document.getElementById('themeIcon');
  const reloadAllBtn = document.getElementById('reloadAllBtn');
  const rotateAllBtn = document.getElementById('rotateAllBtn');
  const addDeviceBtn = document.getElementById('addDeviceBtn');
  const presetsStrip = document.getElementById('presetsStrip');
  const customSizeForm = document.getElementById('customSizeForm');
  const customWidthInput = document.getElementById('customWidth');
  const customHeightInput = document.getElementById('customHeight');
  const zoomSelect = document.getElementById('zoomSelect');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const noticeBanner = document.getElementById('noticeBanner');
  const noticeUrlText = document.getElementById('noticeUrlText');
  const noticeOpenLink = document.getElementById('noticeOpenLink');
  const noticeDemoBtn = document.getElementById('noticeDemoBtn');
  const noticeDismissBtn = document.getElementById('noticeDismissBtn');
  const workspace = document.getElementById('workspace');
  const stageRow = document.getElementById('stageRow');
  const targetLabel = document.getElementById('targetLabel');
  const statusLive = document.getElementById('statusLive');
  const frameCountEl = document.getElementById('frameCount');
  const zoomReadout = document.getElementById('zoomReadout');

  // Modal refs
  const addModal = document.getElementById('addModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const cancelModalBtn = document.getElementById('cancelModalBtn');
  const presetDeviceList = document.getElementById('presetDeviceList');
  const addCustomForm = document.getElementById('addCustomForm');
  const newDeviceName = document.getElementById('newDeviceName');
  const newDeviceWidth = document.getElementById('newDeviceWidth');
  const newDeviceHeight = document.getElementById('newDeviceHeight');

  const announce = (msg) => {
    if (statusLive) statusLive.textContent = msg;
  };

  // Theme
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      themeBtn.setAttribute('title', theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode');
    }
    if (themeIcon) {
      themeIcon.innerHTML = theme === 'dark'
        ? '<path d="M12 3a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1Zm0 15a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1ZM4.93 4.93a1 1 0 0 1 1.41 0l.7.7a1 1 0 0 1-1.41 1.42l-.7-.71a1 1 0 0 1 0-1.41Zm12.02 12.02a1 1 0 0 1 1.41 0l.71.7a1 1 0 1 1-1.41 1.42l-.71-.71a1 1 0 0 1 0-1.41ZM3 12a1 1 0 0 1 1-1h1a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1Zm15 0a1 1 0 0 1 1-1h1a1 1 0 1 1 0 2h-1a1 1 0 0 1-1-1ZM4.93 19.07a1 1 0 0 1 0-1.41l.7-.71a1 1 0 0 1 1.42 1.41l-.71.71a1 1 0 0 1-1.41 0Zm12.02-12.02a1 1 0 0 1 0-1.41l.71-.7a1 1 0 1 1 1.41 1.4l-.7.71a1 1 0 0 1-1.42 0ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" fill="currentColor"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" fill="currentColor"/>';
    }
    try { localStorage.setItem(STORAGE_THEME_KEY, theme); } catch {}
  };

  let savedTheme = 'light';
  try {
    const stored = localStorage.getItem(STORAGE_THEME_KEY);
    if (stored === 'dark' || stored === 'light') savedTheme = stored;
  } catch {}
  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // URL normalization
  const normalizeUrl = (raw) => {
    const val = raw.trim();
    if (!val || val.toLowerCase() === 'demo' || val === './demo.html' || val === 'demo.html') {
      return DEMO_URL;
    }
    if (/^https?:\/\//i.test(val)) return val;
    if (/^(localhost|127\.0\.0\.1|\d{1,3}(\.\d{1,3}){3})(:\d+)?(\/.*)?$/i.test(val)) {
      return `http://${val}`;
    }
    return `https://${val}`;
  };

  const isExternalUrl = (url) => /^https?:\/\//i.test(url);

  const updateNoticeBanner = () => {
    if (!noticeBanner) return;
    if (isExternalUrl(state.url)) {
      noticeUrlText.textContent = `Testing ${state.url}`;
      noticeOpenLink.href = state.url;
      noticeBanner.hidden = false;
    } else {
      noticeBanner.hidden = true;
    }
  };

  // Scaling calculation
  const getScale = () => {
    if (state.zoomMode !== 'fit') return Number(state.zoomMode);
    if (!state.frames.length || !workspace) return 0.75;
    const availW = Math.max(320, workspace.clientWidth - 48);
    const totalRawW = state.frames.reduce((sum, f) => sum + f.width, 0);
    const gaps = Math.max(0, state.frames.length - 1) * 24;
    const fitted = (availW - gaps) / Math.max(1, totalRawW);
    return Math.max(0.28, Math.min(1, Number(fitted.toFixed(2))));
  };

  const getSelectedFrame = () => state.frames.find((f) => f.id === state.selectedId) || state.frames[0] || null;

  // Render Breakpoint Presets
  const renderPresets = () => {
    if (!presetsStrip) return;
    presetsStrip.innerHTML = '';
    QA_BREAKPOINTS.forEach((bp) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.textContent = `${bp}`;
      btn.setAttribute('aria-label', `Set active frame width to ${bp} pixels`);
      const sel = getSelectedFrame();
      const isActive = sel && sel.width === bp;
      btn.classList.toggle('is-active', Boolean(isActive));
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      btn.addEventListener('click', () => applyPresetWidth(bp));
      presetsStrip.appendChild(btn);
    });
  };

  const syncStatusBar = () => {
    const sel = getSelectedFrame();
    const scale = getScale();
    if (targetLabel) {
      targetLabel.textContent = sel ? `${sel.name} (${sel.width} × ${sel.height}px)` : 'None';
    }
    if (frameCountEl) {
      const n = state.frames.length;
      frameCountEl.textContent = `${n} ${n === 1 ? 'frame' : 'frames'}`;
    }
    if (zoomReadout) {
      zoomReadout.textContent = `${Math.round(scale * 100)}%${state.zoomMode === 'fit' ? ' (Fit)' : ''}`;
    }
    if (sel && customWidthInput && customHeightInput) {
      customWidthInput.value = sel.width;
      customHeightInput.value = sel.height;
    }
  };

  // Render Frames
  const renderFrames = (forceReload = false) => {
    if (!stageRow) return;
    const scale = getScale();

    if (!state.frames.length) {
      stageRow.classList.add('is-empty');
      stageRow.innerHTML = `
        <div class="empty-state">
          <h2>No active device frames</h2>
          <p>Add a viewport frame to start side-by-side responsive QA testing.</p>
          <button type="button" class="btn btn-primary" id="emptyAddBtn">Add Device Frame</button>
        </div>
      `;
      const emptyBtn = document.getElementById('emptyAddBtn');
      if (emptyBtn) emptyBtn.addEventListener('click', openModal);
      renderPresets();
      syncStatusBar();
      return;
    }

    stageRow.classList.remove('is-empty');
    stageRow.innerHTML = '';

    state.frames.forEach((frame) => {
      const card = document.createElement('section');
      card.className = `device-card${frame.id === state.selectedId ? ' is-selected' : ''}`;
      card.setAttribute('aria-label', `${frame.name} preview at ${frame.width} by ${frame.height} pixels`);
      card.dataset.frameId = String(frame.id);

      const scaledW = Math.round(frame.width * scale);
      const scaledH = Math.round(frame.height * scale);

      const head = document.createElement('div');
      head.className = 'device-head';
      head.addEventListener('click', (e) => {
        if (e.target.closest('button, a')) return;
        state.selectedId = frame.id;
        stageRow.querySelectorAll('.device-card').forEach((el) => {
          el.classList.toggle('is-selected', Number(el.dataset.frameId) === frame.id);
        });
        renderPresets();
        syncStatusBar();
        announce(`Selected ${frame.name} frame (${frame.width} by ${frame.height}px)`);
      });

      const info = document.createElement('div');
      info.className = 'device-info';
      info.innerHTML = `
        <span class="device-dot" aria-hidden="true"></span>
        <span class="device-name">${frame.name}</span>
        <span class="device-dims">${frame.width} × ${frame.height}</span>
      `;

      const actions = document.createElement('div');
      actions.className = 'device-actions';

      const rotateBtn = document.createElement('button');
      rotateBtn.type = 'button';
      rotateBtn.className = 'device-action-btn';
      rotateBtn.title = 'Rotate frame (Portrait / Landscape)';
      rotateBtn.setAttribute('aria-label', `Rotate ${frame.name}`);
      rotateBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';
      rotateBtn.addEventListener('click', () => {
        const tmp = frame.width;
        frame.width = frame.height;
        frame.height = tmp;
        state.selectedId = frame.id;
        renderFrames();
        announce(`Rotated ${frame.name} to ${frame.width} by ${frame.height}px`);
      });

      const reloadBtn = document.createElement('button');
      reloadBtn.type = 'button';
      reloadBtn.className = 'device-action-btn';
      reloadBtn.title = 'Reload frame';
      reloadBtn.setAttribute('aria-label', `Reload ${frame.name}`);
      reloadBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';

      const openLink = document.createElement('a');
      openLink.className = 'device-action-btn';
      openLink.href = state.url;
      openLink.target = '_blank';
      openLink.rel = 'noopener noreferrer';
      openLink.title = 'Open URL in new tab';
      openLink.setAttribute('aria-label', `Open ${frame.name} URL in new tab`);
      openLink.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'device-action-btn btn-remove';
      removeBtn.title = 'Remove frame';
      removeBtn.setAttribute('aria-label', `Remove ${frame.name} frame`);
      removeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      removeBtn.addEventListener('click', () => {
        state.frames = state.frames.filter((f) => f.id !== frame.id);
        if (state.selectedId === frame.id) {
          state.selectedId = state.frames[0] ? state.frames[0].id : null;
        }
        renderFrames();
        announce(`Removed ${frame.name} frame`);
      });

      const outer = document.createElement('div');
      outer.className = 'viewport-outer';
      outer.style.width = `${scaledW}px`;
      outer.style.height = `${scaledH}px`;

      const iframe = document.createElement('iframe');
      iframe.title = `${frame.name} viewport preview`;
      iframe.src = forceReload ? withCacheBust(state.url) : state.url;
      iframe.style.width = `${frame.width}px`;
      iframe.style.height = `${frame.height}px`;
      iframe.style.transform = `scale(${scale})`;
      iframe.setAttribute('loading', 'eager');
      iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');

      reloadBtn.addEventListener('click', () => {
        iframe.src = withCacheBust(state.url);
        announce(`Reloaded ${frame.name}`);
      });

      actions.append(rotateBtn, reloadBtn, openLink, removeBtn);
      head.append(info, actions);
      outer.appendChild(iframe);
      card.append(head, outer);
      stageRow.appendChild(card);
    });

    renderPresets();
    syncStatusBar();
  };

  const withCacheBust = (url) => {
    if (url === DEMO_URL) return `${DEMO_URL}?t=${Date.now()}`;
    return url;
  };

  const updateScaleOnly = () => {
    const scale = getScale();
    stageRow.querySelectorAll('.device-card').forEach((card) => {
      const id = Number(card.dataset.frameId);
      const frame = state.frames.find((f) => f.id === id);
      if (!frame) return;
      const outer = card.querySelector('.viewport-outer');
      const iframe = card.querySelector('iframe');
      if (outer) {
        outer.style.width = `${Math.round(frame.width * scale)}px`;
        outer.style.height = `${Math.round(frame.height * scale)}px`;
      }
      if (iframe) {
        iframe.style.width = `${frame.width}px`;
        iframe.style.height = `${frame.height}px`;
        iframe.style.transform = `scale(${scale})`;
      }
    });
    syncStatusBar();
  };

  const applyPresetWidth = (bp) => {
    let target = getSelectedFrame();
    if (!target) {
      const id = nextId++;
      target = { id, name: 'Custom QA', width: bp, height: bp <= 575 ? 844 : 900 };
      state.frames.push(target);
      state.selectedId = id;
    } else {
      target.width = bp;
    }
    state.activeBreakpoint = bp;
    renderFrames();
    announce(`Applied ${bp}px width to ${target.name}`);
  };

  const loadTargetUrl = (raw) => {
    const normalized = normalizeUrl(raw);
    state.url = normalized;
    if (urlInput) urlInput.value = normalized === DEMO_URL ? '' : normalized;
    updateNoticeBanner();
    renderFrames(false);
    announce(normalized === DEMO_URL ? 'Loaded built-in demo page' : `Loaded ${normalized}`);
  };

  // Event bindings
  if (urlForm) {
    urlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      loadTargetUrl(urlInput.value);
    });
  }

  if (demoBtn) {
    demoBtn.addEventListener('click', () => loadTargetUrl(DEMO_URL));
  }

  if (noticeDemoBtn) {
    noticeDemoBtn.addEventListener('click', () => loadTargetUrl(DEMO_URL));
  }

  if (noticeDismissBtn) {
    noticeDismissBtn.addEventListener('click', () => {
      noticeBanner.hidden = true;
    });
  }

  if (reloadAllBtn) {
    reloadAllBtn.addEventListener('click', () => {
      renderFrames(true);
      announce('Reloaded all device frames');
    });
  }

  if (rotateAllBtn) {
    rotateAllBtn.addEventListener('click', () => {
      state.frames.forEach((f) => {
        const tmp = f.width;
        f.width = f.height;
        f.height = tmp;
      });
      renderFrames();
      announce('Toggled Portrait and Landscape orientation for all frames');
    });
  }

  if (customSizeForm) {
    customSizeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const w = Math.max(240, Math.min(3840, parseInt(customWidthInput.value, 10) || 1280));
      const h = Math.max(240, Math.min(3840, parseInt(customHeightInput.value, 10) || 800));
      let target = getSelectedFrame();
      if (!target) {
        const id = nextId++;
        target = { id, name: 'Custom', width: w, height: h };
        state.frames.push(target);
        state.selectedId = id;
      } else {
        target.width = w;
        target.height = h;
      }
      renderFrames();
      announce(`Updated ${target.name} to ${w} by ${h} pixels`);
    });
  }

  if (zoomSelect) {
    zoomSelect.addEventListener('change', () => {
      state.zoomMode = zoomSelect.value === 'fit' ? 'fit' : Number(zoomSelect.value);
      updateScaleOnly();
    });
  }

  const stepZoom = (dir) => {
    const current = getScale();
    let idx = ZOOM_LEVELS.findIndex((z) => z >= current - 0.01);
    if (idx === -1) idx = ZOOM_LEVELS.length - 1;
    const nextIdx = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, idx + dir));
    state.zoomMode = ZOOM_LEVELS[nextIdx];
    if (zoomSelect) zoomSelect.value = String(state.zoomMode);
    updateScaleOnly();
  };

  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => stepZoom(-1));
  if (zoomInBtn) zoomInBtn.addEventListener('click', () => stepZoom(1));

  // Modal helpers
  const renderPresetDevices = () => {
    if (!presetDeviceList) return;
    presetDeviceList.innerHTML = '';
    EXTRA_DEVICES.forEach((dev) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'device-option';
      btn.innerHTML = `<strong>${dev.name}</strong><span>${dev.width} × ${dev.height}px</span>`;
      btn.addEventListener('click', () => {
        const id = nextId++;
        state.frames.push({ id, name: dev.name, width: dev.width, height: dev.height });
        state.selectedId = id;
        closeModal();
        renderFrames();
        announce(`Added ${dev.name} frame`);
      });
      presetDeviceList.appendChild(btn);
    });
  };

  const openModal = () => {
    if (!addModal) return;
    renderPresetDevices();
    addModal.hidden = false;
    newDeviceName.focus();
  };

  const closeModal = () => {
    if (!addModal) return;
    addModal.hidden = true;
  };

  if (addDeviceBtn) addDeviceBtn.addEventListener('click', openModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (cancelModalBtn) cancelModalBtn.addEventListener('click', closeModal);
  if (addModal) {
    addModal.addEventListener('click', (e) => {
      if (e.target === addModal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && addModal && !addModal.hidden) closeModal();
  });

  if (addCustomForm) {
    addCustomForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (newDeviceName.value || '').trim() || 'Custom';
      const width = Math.max(240, Math.min(3840, parseInt(newDeviceWidth.value, 10) || 1280));
      const height = Math.max(240, Math.min(3840, parseInt(newDeviceHeight.value, 10) || 800));
      const id = nextId++;
      state.frames.push({ id, name, width, height });
      state.selectedId = id;
      newDeviceName.value = '';
      closeModal();
      renderFrames();
      announce(`Added ${name} frame (${width} by ${height}px)`);
    });
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.zoomMode === 'fit') updateScaleOnly();
    }, 120);
  });

  // Init
  updateNoticeBanner();
  renderFrames(false);
})();
