(() => {
  'use strict';

  const STORAGE_THEME_KEY = 'amitsdesign-rqa-theme';

  const QA_BREAKPOINTS = [
    1920, 1899, 1799, 1699, 1599,
    1499, 1399, 1299, 1199, 991,
    768, 575, 480, 400, 320
  ];

  const DEVICE_PRESETS = {
    desktop: { name: 'Desktop', width: 1440, height: 900, defaultBrowser: 'chrome', mobile: false },
    laptop: { name: 'Laptop', width: 1299, height: 800, defaultBrowser: 'chrome', mobile: false },
    tablet: { name: 'Tablet', width: 768, height: 1024, defaultBrowser: 'safari', mobile: false },
    android: { name: 'Android', width: 412, height: 915, defaultBrowser: 'android-chrome', mobile: true },
    ios: { name: 'iOS / iPhone', width: 390, height: 844, defaultBrowser: 'ios-safari', mobile: true }
  };

  const BROWSER_LABELS = {
    chrome: 'Chrome',
    safari: 'Safari',
    firefox: 'Firefox',
    edge: 'Edge',
    'ios-safari': 'iOS Safari',
    'android-chrome': 'Android Chrome'
  };

  const ZOOM_LEVELS = [0.5, 0.6, 0.75, 0.85, 1];

  const state = {
    url: '',
    device: 'desktop',
    browser: 'chrome',
    width: 1440,
    height: 900,
    zoomMode: 'fit'
  };

  // DOM refs
  const urlForm = document.getElementById('urlForm');
  const urlInput = document.getElementById('urlInput');
  const themeBtn = document.getElementById('themeBtn');
  const themeIcon = document.getElementById('themeIcon');
  const rotateBtn = document.getElementById('rotateBtn');
  const reloadBtn = document.getElementById('reloadBtn');
  const deviceSelect = document.getElementById('deviceSelect');
  const browserSelect = document.getElementById('browserSelect');
  const customSizeForm = document.getElementById('customSizeForm');
  const customWidthInput = document.getElementById('customWidth');
  const customHeightInput = document.getElementById('customHeight');
  const zoomSelect = document.getElementById('zoomSelect');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const presetsStrip = document.getElementById('presetsStrip');
  const noticeBanner = document.getElementById('noticeBanner');
  const noticeUrlText = document.getElementById('noticeUrlText');
  const noticeOpenLink = document.getElementById('noticeOpenLink');
  const noticeDismissBtn = document.getElementById('noticeDismissBtn');
  const workspace = document.getElementById('workspace');
  const singleStage = document.getElementById('singleStage');
  const targetLabel = document.getElementById('targetLabel');
  const orientationLabel = document.getElementById('orientationLabel');
  const zoomReadout = document.getElementById('zoomReadout');
  const statusLive = document.getElementById('statusLive');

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

  // URL normalize
  const normalizeUrl = (raw) => {
    const val = (raw || '').trim();
    if (!val) return '';
    if (/^https?:\/\//i.test(val)) return val;
    if (/^(localhost|127\.0\.0\.1|\d{1,3}(\.\d{1,3}){3})(:\d+)?(\/.*)?$/i.test(val)) {
      return `http://${val}`;
    }
    return `https://${val}`;
  };

  const getScale = () => {
    if (state.zoomMode !== 'fit') return Number(state.zoomMode);
    if (!workspace) return 1;
    const isMobileBezel = state.browser === 'ios-safari' || state.browser === 'android-chrome' || state.device === 'android' || state.device === 'ios';
    const padX = isMobileBezel ? 64 : 48;
    const padY = isMobileBezel ? 120 : 100;
    const availW = Math.max(280, workspace.clientWidth - padX);
    const availH = Math.max(300, workspace.clientHeight - padY);
    const fitW = availW / state.width;
    const fitH = availH / state.height;
    return Math.max(0.28, Math.min(1, Number(Math.min(fitW, fitH).toFixed(2))));
  };

  const renderPresets = () => {
    if (!presetsStrip) return;
    presetsStrip.innerHTML = '';
    QA_BREAKPOINTS.forEach((bp) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.textContent = `${bp}`;
      const isActive = state.width === bp;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      btn.setAttribute('aria-label', `Set viewport width to ${bp} pixels`);
      btn.addEventListener('click', () => {
        state.width = bp;
        if (bp <= 412) state.device = 'android';
        else if (bp <= 575) state.device = 'ios';
        else if (bp <= 768) state.device = 'tablet';
        else if (bp <= 1299) state.device = 'laptop';
        else state.device = 'desktop';
        if (deviceSelect) deviceSelect.value = state.device;
        renderPreview(false);
        announce(`Viewport width set to ${bp} pixels`);
      });
      presetsStrip.appendChild(btn);
    });
  };

  const syncMeta = () => {
    const devLabel = state.device === 'custom' ? 'Custom' : (DEVICE_PRESETS[state.device]?.name || 'Custom');
    const brLabel = BROWSER_LABELS[state.browser] || 'Chrome';
    const scale = getScale();
    if (targetLabel) {
      targetLabel.textContent = `${devLabel} · ${brLabel} · ${state.width} × ${state.height}px`;
    }
    if (orientationLabel) {
      orientationLabel.textContent = state.width >= state.height ? 'Landscape' : 'Portrait';
    }
    if (zoomReadout) {
      zoomReadout.textContent = `${Math.round(scale * 100)}%${state.zoomMode === 'fit' ? ' (Fit)' : ''}`;
    }
    if (customWidthInput) customWidthInput.value = state.width;
    if (customHeightInput) customHeightInput.value = state.height;
    if (browserSelect) browserSelect.value = state.browser;
    if (deviceSelect) deviceSelect.value = state.device;
  };

  const updateNotice = () => {
    if (!noticeBanner) return;
    if (state.url) {
      noticeUrlText.textContent = `Previewing ${state.url}`;
      noticeOpenLink.href = state.url;
      noticeBanner.hidden = false;
    } else {
      noticeBanner.hidden = true;
    }
  };

  const renderPreview = (reloadFrame = false) => {
    if (!singleStage) return;
    const scale = getScale();
    const scaledW = Math.round(state.width * scale);
    const scaledH = Math.round(state.height * scale);
    const isMobileFrame =
      state.device === 'android' ||
      state.device === 'ios' ||
      state.browser === 'ios-safari' ||
      state.browser === 'android-chrome';
    const brLabel = BROWSER_LABELS[state.browser] || 'Chrome';
    const addressDisplay = state.url || 'Ready — enter a URL above';

    const showDots = state.browser === 'chrome' || state.browser === 'safari' || state.browser === 'firefox' || state.browser === 'edge';
    const showNotch = state.browser === 'ios-safari';

    const openBtnHtml = state.url
      ? `<a class="chrome-open-link" href="${state.url}" target="_blank" rel="noopener noreferrer" title="Open in new tab" aria-label="Open URL in new tab">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </a>`
      : '';

    const shell = document.createElement('section');
    shell.className = `preview-shell${isMobileFrame ? ' is-mobile-device' : ''}`;
    shell.dataset.browser = state.browser;
    shell.setAttribute('aria-label', `${brLabel} viewport preview at ${state.width} by ${state.height} pixels`);

    const chrome = document.createElement('div');
    chrome.className = 'preview-chrome';
    chrome.innerHTML = `
      ${showNotch ? '<div class="ios-notch" aria-hidden="true"></div>' : ''}
      ${showDots ? '<div class="chrome-dots" aria-hidden="true"><span></span><span></span><span></span></div>' : ''}
      <div class="chrome-address" title="${addressDisplay}">${addressDisplay}</div>
      <span class="chrome-badge">${brLabel} · ${state.width}×${state.height}</span>
      ${openBtnHtml}
    `;

    const outer = document.createElement('div');
    outer.className = 'viewport-outer';
    outer.style.width = `${scaledW}px`;
    outer.style.height = `${scaledH}px`;

    if (state.url) {
      const iframe = document.createElement('iframe');
      iframe.title = `${brLabel} preview of ${state.url}`;
      iframe.src = reloadFrame ? `${state.url}` : state.url;
      iframe.style.width = `${state.width}px`;
      iframe.style.height = `${state.height}px`;
      iframe.style.transform = `scale(${scale})`;
      iframe.setAttribute('loading', 'eager');
      iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      outer.appendChild(iframe);
    } else {
      outer.innerHTML = `
        <div class="empty-preview">
          <span class="empty-preview-badge">${brLabel} · ${state.width} × ${state.height}px</span>
          <h2>Single-Viewport QA Preview</h2>
          <p>Paste any live website URL or <code>localhost:3000</code> in the bar above and click <strong>Load</strong> to inspect it inside this screen.</p>
        </div>
      `;
    }

    shell.append(chrome, outer);
    singleStage.innerHTML = '';
    singleStage.appendChild(shell);

    renderPresets();
    syncMeta();
  };

  const updateScaleOnly = () => {
    const scale = getScale();
    const outer = singleStage.querySelector('.viewport-outer');
    const iframe = singleStage.querySelector('iframe');
    if (outer) {
      outer.style.width = `${Math.round(state.width * scale)}px`;
      outer.style.height = `${Math.round(state.height * scale)}px`;
    }
    if (iframe) {
      iframe.style.width = `${state.width}px`;
      iframe.style.height = `${state.height}px`;
      iframe.style.transform = `scale(${scale})`;
    }
    syncMeta();
  };

  // Events
  if (urlForm) {
    urlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.url = normalizeUrl(urlInput.value);
      urlInput.value = state.url;
      updateNotice();
      renderPreview(true);
      announce(state.url ? `Loaded ${state.url}` : 'Cleared preview URL');
    });
  }

  if (deviceSelect) {
    deviceSelect.addEventListener('change', () => {
      const key = deviceSelect.value;
      state.device = key;
      const preset = DEVICE_PRESETS[key];
      if (preset) {
        state.width = preset.width;
        state.height = preset.height;
        state.browser = preset.defaultBrowser;
      }
      renderPreview(false);
      announce(`Switched device to ${preset ? preset.name : 'Custom'}`);
    });
  }

  if (browserSelect) {
    browserSelect.addEventListener('change', () => {
      state.browser = browserSelect.value;
      renderPreview(false);
      announce(`Switched browser frame to ${BROWSER_LABELS[state.browser] || state.browser}`);
    });
  }

  if (customSizeForm) {
    customSizeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.width = Math.max(240, Math.min(3840, parseInt(customWidthInput.value, 10) || 1440));
      state.height = Math.max(240, Math.min(3840, parseInt(customHeightInput.value, 10) || 900));
      state.device = 'custom';
      renderPreview(false);
      announce(`Viewport set to ${state.width} by ${state.height} pixels`);
    });
  }

  if (rotateBtn) {
    rotateBtn.addEventListener('click', () => {
      const tmp = state.width;
      state.width = state.height;
      state.height = tmp;
      renderPreview(false);
      announce(`Rotated viewport to ${state.width} by ${state.height} pixels`);
    });
  }

  if (reloadBtn) {
    reloadBtn.addEventListener('click', () => {
      if (!state.url) return;
      const iframe = singleStage.querySelector('iframe');
      if (iframe) iframe.src = state.url;
      announce('Reloaded preview');
    });
  }

  if (noticeDismissBtn) {
    noticeDismissBtn.addEventListener('click', () => {
      noticeBanner.hidden = true;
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

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.zoomMode === 'fit') updateScaleOnly();
    }, 120);
  });

  // Init
  updateNotice();
  renderPreview(false);
})();
