/**
 * CyberVigil AI - Enterprise Multi-Page Command Architecture
 * Handles Scanner Console, PDF/JPG Report Exporter, Session Storage History,
 * URL Query Parameter Auto-Scanning, and Security Academy Modules.
 */

// Global State with Persistent Audio Preference
const state = {
  activeTab: 'url',
  selectedFile: null,
  audioEnabled: typeof localStorage !== 'undefined' && localStorage.getItem('cybervigil_audio_enabled') === 'true',
  lastScanResult: null
};

// Web Audio API Sci-Fi Sound Synthesizer
const AudioFX = {
  ctx: null,
  init() {
    if (!this.ctx && typeof AudioContext !== 'undefined') {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },
  playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.1) {
    if (!state.audioEnabled) return;
    try {
      this.init();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio synthesis bypassed:', e);
    }
  },
  click() {
    this.playTone(880, 'sine', 0.05, 0.05);
  },
  scanChirp() {
    if (!state.audioEnabled) return;
    try {
      this.init();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) {}
  },
  alertMalicious() {
    if (!state.audioEnabled) return;
    this.playTone(420, 'square', 0.2, 0.15);
    setTimeout(() => this.playTone(320, 'square', 0.3, 0.15), 180);
  },
  cleanChime() {
    if (!state.audioEnabled) return;
    this.playTone(523.25, 'triangle', 0.15, 0.1);
    setTimeout(() => this.playTone(659.25, 'triangle', 0.25, 0.1), 120);
  }
};

// HTML Escaping Utility to prevent broken DOM or XSS when rendering user inputs
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Cached page fragments & telemetry status for instant multi-page switching
const VIEW_ROUTES = ['/', '/dashboard', '/official-links', '/session-history', '/security-academy'];
const pageViewCache = new Map();
const inflightViewPrefetches = new Map();
let cachedTelemetryBadgeHtml = null;
let globalListenersAttached = false;
let isNavigatingView = false;

function normalizeViewPath(pathname) {
  if (!pathname || pathname === '/index.html') return '/';
  if (pathname === '/scanner') return '/dashboard';
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.slice(0, -1);
  return pathname;
}

function cacheCurrentDocumentView(pathname) {
  const norm = normalizeViewPath(pathname || window.location.pathname);
  const header = document.querySelector('header');
  const main = document.querySelector('main');
  const footer = document.querySelector('footer');
  if (!header || !main || !footer) return;
  pageViewCache.set(norm, {
    title: document.title,
    bodyClass: document.body.className,
    headerHtml: header.outerHTML,
    mainHtml: main.outerHTML,
    footerHtml: footer.outerHTML
  });
}

function parseViewDocument(htmlText) {
  const doc = new DOMParser().parseFromString(htmlText, 'text/html');
  const header = doc.querySelector('header');
  const main = doc.querySelector('main');
  const footer = doc.querySelector('footer');
  if (!header || !main || !footer) return null;
  return {
    title: doc.title || 'CyberVigil AI',
    bodyClass: doc.body?.className || document.body.className,
    headerHtml: header.outerHTML,
    mainHtml: main.outerHTML,
    footerHtml: footer.outerHTML
  };
}

function prefetchView(pathname) {
  const norm = normalizeViewPath(pathname);
  if (!VIEW_ROUTES.includes(norm)) return Promise.resolve(null);
  if (pageViewCache.has(norm)) return Promise.resolve(pageViewCache.get(norm));
  if (inflightViewPrefetches.has(norm)) return inflightViewPrefetches.get(norm);

  const task = fetch(norm, { credentials: 'same-origin' })
    .then(res => (res.ok ? res.text() : null))
    .then(html => {
      if (!html) return null;
      const parsed = parseViewDocument(html);
      if (parsed) pageViewCache.set(norm, parsed);
      return parsed;
    })
    .catch(() => null)
    .finally(() => {
      inflightViewPrefetches.delete(norm);
    });

  inflightViewPrefetches.set(norm, task);
  return task;
}

function scheduleIdleViewPrefetch() {
  const currentNorm = normalizeViewPath(window.location.pathname);
  const prefetchAll = () => {
    VIEW_ROUTES.forEach(route => {
      if (route !== currentNorm && !pageViewCache.has(route)) {
        prefetchView(route);
      }
    });
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(prefetchAll, { timeout: 1000 });
  } else {
    setTimeout(prefetchAll, 150);
  }
}

function closeMobileDrawerUI() {
  const mobileMenu = document.getElementById('mobile-menu');
  const toggleBtn = document.getElementById('mobile-menu-btn');
  if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
    mobileMenu.classList.add('hidden');
  }
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', 'false');
    const icon = toggleBtn.querySelector('i');
    if (icon) {
      icon.classList.remove('fa-xmark');
      icon.classList.add('fa-bars');
    }
  }
}

function setupGlobalChromeListeners() {
  if (globalListenersAttached) return;
  globalListenersAttached = true;

  // Close mobile drawer when clicking outside
  document.addEventListener('click', (e) => {
    const mobileMenu = document.getElementById('mobile-menu');
    const toggleBtn = document.getElementById('mobile-menu-btn');
    if (!mobileMenu || !toggleBtn || mobileMenu.classList.contains('hidden')) return;
    if (!mobileMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
      closeMobileDrawerUI();
    }
  });

  // Close mobile drawer on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileDrawerUI();
    }
  });

  // Auto-hide mobile drawer when resized to desktop width
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      closeMobileDrawerUI();
    }
  });

  // Clear temporary visit scan history automatically when leaving or closing the page
  window.addEventListener('pagehide', () => {
    clearSessionScanHistory();
  });

  // Prefetch view on link hover or touch
  const handlePrefetchHint = (e) => {
    const link = e.target?.closest?.('a[href]');
    if (!link) return;
    try {
      const urlObj = new URL(link.href, window.location.origin);
      if (urlObj.origin !== window.location.origin) return;
      const norm = normalizeViewPath(urlObj.pathname);
      if (VIEW_ROUTES.includes(norm)) {
        prefetchView(norm);
      }
    } catch (_) {}
  };
  document.addEventListener('pointerenter', handlePrefetchHint, true);
  document.addEventListener('touchstart', handlePrefetchHint, { passive: true, capture: true });

  // Intercept internal multi-page links for zero-reload instant switching
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target?.closest?.('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

    let urlObj;
    try {
      urlObj = new URL(link.href, window.location.origin);
    } catch (_) {
      return;
    }
    if (urlObj.origin !== window.location.origin) return;

    const norm = normalizeViewPath(urlObj.pathname);
    if (!VIEW_ROUTES.includes(norm)) return;

    e.preventDefault();
    const targetFull = `${norm}${urlObj.search}`;
    navigateToView(targetFull, { pushHistory: true });
  });

  // Support browser Back / Forward buttons cleanly
  window.addEventListener('popstate', () => {
    const norm = normalizeViewPath(window.location.pathname);
    if (VIEW_ROUTES.includes(norm)) {
      navigateToView(`${norm}${window.location.search}`, { pushHistory: false });
    }
  });
}

async function navigateToView(targetFullUrl, { pushHistory = true } = {}) {
  if (isNavigatingView) return;
  isNavigatingView = true;

  try {
    closeMobileDrawerUI();
    stopScanningAnimation(true);

    const parsedTarget = new URL(targetFullUrl, window.location.origin);
    const normPath = normalizeViewPath(parsedTarget.pathname);
    const canonicalFull = `${normPath}${parsedTarget.search}`;

    // Push URL state immediately for zero perceived lag
    if (pushHistory && `${window.location.pathname}${window.location.search}` !== canonicalFull) {
      window.history.pushState({ cybervigilUrl: canonicalFull }, '', canonicalFull);
    }

    const view = pageViewCache.get(normPath) || (await prefetchView(normPath));
    if (!view) {
      window.location.href = canonicalFull;
      return;
    }

    const curHeader = document.querySelector('header');
    const curMain = document.querySelector('main');
    const curFooter = document.querySelector('footer');
    if (!curHeader || !curMain || !curFooter) {
      window.location.href = canonicalFull;
      return;
    }

    document.title = view.title;
    document.body.className = view.bodyClass;
    curHeader.outerHTML = view.headerHtml;
    curMain.outerHTML = view.mainHtml;
    curFooter.outerHTML = view.footerHtml;

    window.scrollTo({ top: 0, behavior: 'auto' });
    initCurrentPageView();
  } catch (err) {
    window.location.href = targetFullUrl;
  } finally {
    isNavigatingView = false;
  }
}

function applyCachedTelemetryBadge() {
  if (!cachedTelemetryBadgeHtml) return;
  const badge = document.getElementById('db-status-badge');
  if (badge) {
    badge.innerHTML = cachedTelemetryBadgeHtml;
  }
}

function initCurrentPageView() {
  // Reset transient scanner selections for fresh view state
  state.activeTab = 'url';
  state.selectedFile = null;
  state.lastScanResult = null;

  setupAudioToggle();
  setupMobileMenu();
  applyCachedTelemetryBadge();

  // If on Scanner Page
  if (document.getElementById('url-form')) {
    setupTabs();
    setupUrlScanner();
    setupFileScanner();
    setupReportDownloadButtons();
    checkQueryParamScan();
  }

  // If on Session History Page
  if (document.getElementById('session-history-list')) {
    setupSessionHistory();
  }

  // If on Security Academy Page
  if (document.getElementById('pwd-input')) {
    setupPasswordStrengthTester();
  }

  renderSidebarRecentScans();
}

// DOM Ready Handler - Fast Initial Boot & Instant Navigation Setup
document.addEventListener('DOMContentLoaded', () => {
  cacheCurrentDocumentView(window.location.pathname);
  setupGlobalChromeListeners();
  initCurrentPageView();
  syncBackendTelemetry();
  scheduleIdleViewPrefetch();
});

// Dynamic Backend Telemetry Sync (cached across view switches)
async function syncBackendTelemetry() {
  if (cachedTelemetryBadgeHtml) {
    applyCachedTelemetryBadge();
    return;
  }
  try {
    const res = await fetch('/api/telemetry');
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.telemetry) {
        cachedTelemetryBadgeHtml = `<span class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span> Threat Engine Active • ${data.telemetry.vectorsChecked || 6} Vectors`;
        applyCachedTelemetryBadge();
      }
    }
  } catch (e) {
    // Graceful fallback to default UI state
  }
}

// Mobile Navigation Drawer Toggle (binds strictly to newly mounted header button)
function setupMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    AudioFX.click();
    const isHidden = mobileMenu.classList.contains('hidden');
    if (isHidden) {
      mobileMenu.classList.remove('hidden');
      toggleBtn.setAttribute('aria-expanded', 'true');
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-xmark');
      }
    } else {
      closeMobileDrawerUI();
    }
  });
}

// Check if a ?url=... parameter was passed (e.g. from Official Links page)
function checkQueryParamScan() {
  const params = new URLSearchParams(window.location.search);
  const targetUrl = params.get('url');
  if (targetUrl) {
    const input = document.getElementById('url-input');
    if (input) {
      input.value = targetUrl;
      // Trigger scan immediately without awkward artificial delay
      setTimeout(() => {
        document.getElementById('url-form')?.dispatchEvent(new Event('submit', { cancelable: true }));
      }, 60);
    }
  }
}

// Setup Scanner Tabs (URL vs Payload)
function setupTabs() {
  const tabUrl = document.getElementById('tab-url');
  const tabFile = document.getElementById('tab-file');
  const sectionUrl = document.getElementById('section-url');
  const sectionFile = document.getElementById('section-file');
  if (!tabUrl || !tabFile) return;

  tabUrl.addEventListener('click', () => {
    AudioFX.click();
    state.activeTab = 'url';
    tabUrl.classList.add('bg-cyan-500/20', 'text-cyan-400', 'border-cyan-500');
    tabUrl.classList.remove('text-slate-400', 'border-transparent');
    tabFile.classList.remove('bg-cyan-500/20', 'text-cyan-400', 'border-cyan-500');
    tabFile.classList.add('text-slate-400', 'border-transparent');

    sectionUrl.classList.remove('hidden');
    sectionFile.classList.add('hidden');
  });

  tabFile.addEventListener('click', () => {
    AudioFX.click();
    state.activeTab = 'file';
    tabFile.classList.add('bg-cyan-500/20', 'text-cyan-400', 'border-cyan-500');
    tabFile.classList.remove('text-slate-400', 'border-transparent');
    tabUrl.classList.remove('bg-cyan-500/20', 'text-cyan-400', 'border-cyan-500');
    tabUrl.classList.add('text-slate-400', 'border-transparent');

    sectionFile.classList.remove('hidden');
    sectionUrl.classList.add('hidden');
  });
}

// Render Audio Toggle Button UI State
function renderAudioToggleUI(toggleBtn, enabled) {
  if (!toggleBtn) return;
  if (enabled) {
    toggleBtn.innerHTML = `
      <svg class="w-4 h-4 text-cyan-400" fill="currentColor" viewBox="0 0 24 24">
        <path d="M14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77zm-2.5-1.23L6.5 6.5H2v11h4.5l5 4.5V2zm-2 4.15v11.7L7.15 15.5H4v-7h3.15L9.5 6.15zM16.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
      </svg>
      <span class="hidden sm:inline font-semibold text-cyan-300">Sound On</span>
    `;
    toggleBtn.classList.add('border-cyan-500/50', 'bg-cyan-950/40');
    toggleBtn.classList.remove('border-slate-700', 'bg-slate-900/80');
    toggleBtn.setAttribute('title', 'Audio Alerts: Sound On (Click to Mute)');
  } else {
    toggleBtn.innerHTML = `
      <svg class="w-4 h-4 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
        <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
      </svg>
      <span class="hidden sm:inline text-slate-400">Muted</span>
    `;
    toggleBtn.classList.remove('border-cyan-500/50', 'bg-cyan-950/40');
    toggleBtn.classList.add('border-slate-700', 'bg-slate-900/80');
    toggleBtn.setAttribute('title', 'Audio Alerts: Muted (Click to Unmute)');
  }
}

// Audio Toggle Controller with Persistent localStorage
function setupAudioToggle() {
  const toggleBtn = document.getElementById('audio-toggle');
  if (!toggleBtn) return;

  // Retrieve persistent state from localStorage
  const storedAudio = localStorage.getItem('cybervigil_audio_enabled');
  state.audioEnabled = storedAudio === 'true';

  // Synchronize button UI immediately on page load
  renderAudioToggleUI(toggleBtn, state.audioEnabled);

  toggleBtn.addEventListener('click', () => {
    state.audioEnabled = !state.audioEnabled;
    try {
      localStorage.setItem('cybervigil_audio_enabled', state.audioEnabled ? 'true' : 'false');
    } catch (e) {
      console.warn('localStorage access failed:', e);
    }
    renderAudioToggleUI(toggleBtn, state.audioEnabled);

    if (state.audioEnabled) {
      AudioFX.init();
      AudioFX.cleanChime();
    }
  });
}

// URL Scanner Logic
function setupUrlScanner() {
  const form = document.getElementById('url-form');
  const input = document.getElementById('url-input');
  const clearBtn = document.getElementById('clear-url-btn');
  if (!form || !input) return;

  // Bind Reset & Clear State Buttons
  document.getElementById('reset-scanner-btn')?.addEventListener('click', resetScanState);
  document.getElementById('reset-results-btn')?.addEventListener('click', resetScanState);
  document.getElementById('reset-bottom-btn')?.addEventListener('click', resetScanState);

  clearBtn?.addEventListener('click', () => {
    resetScanState();
  });

  // Default scan depth without separate mode selector cards

  // Preset Quick Test Buttons
  document.querySelectorAll('.preset-url-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      AudioFX.click();
      const testUrl = btn.dataset.url;
      if (testUrl) {
        input.value = testUrl;
        input.focus();
        showToast(`Loaded test preset: ${testUrl}`, 'info');
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = input.value.trim();
    if (!url) {
      showToast('Please enter a target URL or domain to scan.', 'warning');
      return;
    }

    const submitBtn = document.getElementById('submit-url-btn');
    if (submitBtn?.disabled) return;

    const mode = 'complete';
    const scanTitle = 'Checking Website Link';
    const scanSub = `Analyzing domain reputation, links, redirects, and security signals for ${url}`;

    if (submitBtn) submitBtn.disabled = true;
    startScanningAnimation(scanTitle, scanSub);
    AudioFX.scanChirp();

    try {
      const response = await fetch('/api/scan/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, mode })
      });

      const rawText = await response.text();
      let data = null;
      try {
        data = JSON.parse(rawText);
      } catch (_) {
        data = null;
      }

      stopScanningAnimation();

      if (!response.ok || !data || !data.success) {
        showToast((data && data.error) || `Scan error (HTTP ${response.status}).`, 'error');
        return;
      }

      data.scanMode = data.scanMode || mode.toUpperCase();
      state.lastScanResult = data;
      displayScanResults(data);
      addSessionScan(data);
    } catch (err) {
      stopScanningAnimation();
      showToast('Threat Engine connection failed: ' + err.message, 'error');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// Helper to get active Scan Depth Mode
function getSelectedScanMode() {
  return 'complete';
}

// File Scanner Logic
function setupFileScanner() {
  const dropZone = document.getElementById('file-dropzone');
  const fileInput = document.getElementById('file-input');
  const filePreview = document.getElementById('file-preview-card');
  const fileNameEl = document.getElementById('selected-file-name');
  const fileSizeEl = document.getElementById('selected-file-size');
  const removeFileBtn = document.getElementById('remove-file-btn');
  const submitFileBtn = document.getElementById('submit-file-btn');
  if (!dropZone || !fileInput) return;

  const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25MB backend limit

  // Clicking anywhere on the dropzone opens file picker (without double-triggering label)
  dropZone.addEventListener('click', (e) => {
    if (e.target.closest('label') || e.target.id === 'file-input') return;
    fileInput.click();
  });

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add('drag-over');
    });
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('drag-over');
    });
  });

  dropZone.addEventListener('drop', (e) => {
    const droppedFiles = e.dataTransfer?.files;
    if (droppedFiles && droppedFiles[0]) {
      handleSelectedFile(droppedFiles[0]);
    } else {
      showToast('Please drop a valid local file to scan.', 'warning');
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleSelectedFile(e.target.files[0]);
    }
  });

  removeFileBtn?.addEventListener('click', () => {
    AudioFX.click();
    state.selectedFile = null;
    fileInput.value = '';
    filePreview?.classList.add('hidden');
    dropZone.classList.remove('hidden');
  });

  function handleSelectedFile(file) {
    if (file.size > MAX_FILE_BYTES) {
      showToast('File exceeds the 25MB maximum payload inspection limit.', 'error');
      fileInput.value = '';
      return;
    }

    AudioFX.click();
    state.selectedFile = file;
    if (fileNameEl) fileNameEl.textContent = file.name;
    if (fileSizeEl) {
      const kbSize = (file.size / 1024).toFixed(1);
      fileSizeEl.textContent = `${kbSize} KB • ${file.type || 'Binary / Raw'}`;
    }
    dropZone.classList.add('hidden');
    filePreview?.classList.remove('hidden');
  }

  submitFileBtn?.addEventListener('click', async () => {
    if (!state.selectedFile) {
      showToast('Please select or drop a file to inspect.', 'warning');
      return;
    }
    if (submitFileBtn.disabled) return;

    const mode = getSelectedScanMode();
    const formData = new FormData();
    formData.append('mode', mode);
    formData.append('payload', state.selectedFile);

    submitFileBtn.disabled = true;
    const scanTitle = 'Checking Uploaded File';
    startScanningAnimation(scanTitle, `Checking file structure & safety of ${state.selectedFile.name}`);
    AudioFX.scanChirp();

    try {
      const response = await fetch('/api/scan/file', {
        method: 'POST',
        body: formData
      });

      const rawText = await response.text();
      let data = null;
      try {
        data = JSON.parse(rawText);
      } catch (_) {
        data = null;
      }

      stopScanningAnimation();

      if (!response.ok || !data || !data.success) {
        showToast((data && data.error) || `File inspection error (HTTP ${response.status}).`, 'error');
        return;
      }

      data.scanMode = data.scanMode || mode.toUpperCase();
      state.lastScanResult = data;
      displayScanResults(data);
      addSessionScan(data);
    } catch (err) {
      stopScanningAnimation();
      showToast('Payload Analysis Engine error: ' + err.message, 'error');
    } finally {
      submitFileBtn.disabled = false;
    }
  });
}

// Reset / Clear Entire Scanner State
function resetScanState() {
  AudioFX.click();
  state.lastScanResult = null;
  state.selectedFile = null;

  // Clear URL input field and focus when on URL tab
  const urlInput = document.getElementById('url-input');
  if (urlInput) {
    urlInput.value = '';
    if (state.activeTab === 'url') {
      urlInput.focus();
    }
  }

  // Clear File payload input and preview card
  const fileInput = document.getElementById('file-input');
  const filePreview = document.getElementById('file-preview-card');
  const dropZone = document.getElementById('file-dropzone');
  if (fileInput) fileInput.value = '';
  if (filePreview) filePreview.classList.add('hidden');
  if (dropZone) dropZone.classList.remove('hidden');

  // Smoothly hide the dynamic results card
  const resultsCard = document.getElementById('scan-results-card');
  if (resultsCard) {
    resultsCard.classList.add('hidden');
    resultsCard.classList.remove('border-glow-green', 'border-glow-crimson', 'border-glow-amber');
  }

  // Reset scores, gauges, verdicts, checklist, reasons, and telemetry containers
  const threatScoreEl = document.getElementById('result-threat-score');
  const riskLevelEl = document.getElementById('result-risk-level');
  const gaugeCircle = document.getElementById('score-gauge-circle');
  const verdictBadge = document.getElementById('result-verdict-badge');
  const typeBadge = document.getElementById('result-target-type-badge');
  const targetTitle = document.getElementById('result-target-title');
  const summaryText = document.getElementById('result-summary-text');
  const cleanList = document.getElementById('indicators-clean-list');
  const threatList = document.getElementById('indicators-threat-list');
  const checklistContainer = document.getElementById('step-checklist-container');
  const matchedReasonsContainer = document.getElementById('matched-reasons-container');
  const matchedReasonsCounter = document.getElementById('matched-reasons-counter');
  const metaChips = document.getElementById('metadata-chips');
  const hashesContainer = document.getElementById('hashes-container');
  const heuristicsBody = document.getElementById('heuristics-table-body');
  const mitreContainer = document.getElementById('mitre-container');
  const actionPlan = document.getElementById('action-plan-content');

  if (threatScoreEl) threatScoreEl.textContent = '0';
  if (riskLevelEl) riskLevelEl.textContent = 'LOW RISK';
  if (gaugeCircle) gaugeCircle.style.strokeDashoffset = 283;
  if (verdictBadge) verdictBadge.innerHTML = '';
  if (typeBadge) typeBadge.textContent = 'URL SCAN';
  if (targetTitle) targetTitle.textContent = '';
  if (summaryText) summaryText.textContent = '';
  if (cleanList) cleanList.innerHTML = '';
  if (threatList) threatList.innerHTML = '';
  if (checklistContainer) checklistContainer.innerHTML = '';
  if (matchedReasonsContainer) matchedReasonsContainer.innerHTML = '';
  if (matchedReasonsCounter) matchedReasonsCounter.textContent = 'Findings (0)';
  if (metaChips) metaChips.innerHTML = '';
  if (hashesContainer) hashesContainer.innerHTML = '';
  if (heuristicsBody) heuristicsBody.innerHTML = '';
  if (mitreContainer) mitreContainer.innerHTML = '';
  if (actionPlan) actionPlan.innerHTML = '';

  // Clean URL search query parameter from browser address bar without reload
  if (window.location.search) {
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  // Smooth scroll back up to the scanner section
  const scannerSection = document.getElementById('scanner-section');
  if (scannerSection) {
    scannerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  showToast('Scanner state reset. Ready for new target.', 'info');
}

// Scanning HUD Animation
let scanInterval = null;
let scanHideTimeout = null;
function startScanningAnimation(title, subtitle) {
  if (scanInterval) clearInterval(scanInterval);
  if (scanHideTimeout) clearTimeout(scanHideTimeout);

  const modal = document.getElementById('scanning-modal');
  const stepText = document.getElementById('scanning-step-text');
  const bar = document.getElementById('scanning-bar');
  const modalTitle = document.getElementById('scanning-modal-title');
  const modalSub = document.getElementById('scanning-modal-sub');
  if (!modal) return;

  modalTitle.textContent = title;
  modalSub.textContent = subtitle;
  modal.classList.remove('hidden');

  const steps = [
    'Parsing Raw Target Stream...',
    'Evaluating Shannon Byte Entropy...',
    'Performing Static Regex & Signature Matching...',
    'Auditing Known Phishing & Brand Databases...',
    'Synthesizing Cryptographic Hashes (SHA-256)...',
    'Compiling MITRE ATT&CK Threat Mapping...'
  ];

  let currentStep = 0;
  let progress = 10;
  bar.style.width = '10%';
  stepText.textContent = steps[0];

  scanInterval = setInterval(() => {
    currentStep++;
    progress += 16;
    if (currentStep < steps.length) {
      stepText.textContent = steps[currentStep];
      bar.style.width = `${Math.min(progress, 95)}%`;
    }
  }, 220);
}

function stopScanningAnimation(immediate = false) {
  if (scanInterval) {
    clearInterval(scanInterval);
    scanInterval = null;
  }
  if (scanHideTimeout) {
    clearTimeout(scanHideTimeout);
    scanHideTimeout = null;
  }
  const modal = document.getElementById('scanning-modal');
  const bar = document.getElementById('scanning-bar');
  if (!modal || !bar) return;
  if (immediate) {
    modal.classList.add('hidden');
    bar.style.width = '0%';
    return;
  }
  bar.style.width = '100%';
  scanHideTimeout = setTimeout(() => {
    modal.classList.add('hidden');
  }, 180);
}

// Display Scan Results in Visual Dashboard
function displayScanResults(data) {
  const resultsCard = document.getElementById('scan-results-card');
  if (!resultsCard) return;

  resultsCard.classList.remove('hidden');
  resultsCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Play audio verdict
  if (data.status === 'MALICIOUS') {
    AudioFX.alertMalicious();
  } else if (data.status === 'CLEAN') {
    AudioFX.cleanChime();
  } else {
    AudioFX.playTone(480, 'sine', 0.2, 0.1);
  }

  // Target and Status Banner
  document.getElementById('result-target-title').textContent = data.target;
  const modeSuffix = data.scanMode ? ` • ${data.scanMode}` : '';
  document.getElementById('result-target-type-badge').textContent = (data.targetType || 'URL').toUpperCase() + ' SCAN' + modeSuffix;
  document.getElementById('result-summary-text').textContent = data.summary;

  // Verdict Badge Styling
  const verdictBadge = document.getElementById('result-verdict-badge');
  const threatScoreEl = document.getElementById('result-threat-score');
  const riskLevelEl = document.getElementById('result-risk-level');
  const gaugeCircle = document.getElementById('score-gauge-circle');

  threatScoreEl.textContent = data.threatScore;
  riskLevelEl.textContent = data.riskLevel && data.riskLevel.includes('RISK') ? data.riskLevel : `${data.riskLevel} RISK`;

  // Animate Circular Gauge
  const circumference = 283;
  const offset = circumference - (data.threatScore / 100) * circumference;
  if (gaugeCircle) {
    gaugeCircle.style.strokeDashoffset = offset;
  }

  verdictBadge.className = 'px-4 py-1.5 rounded-full text-xs font-cyber font-bold tracking-wider inline-flex items-center gap-2';
  resultsCard.classList.remove('border-glow-green', 'border-glow-crimson', 'border-glow-amber');

  if (data.status === 'MALICIOUS') {
    verdictBadge.classList.add('bg-red-500/20', 'text-red-400', 'border', 'border-red-500');
    verdictBadge.innerHTML = `<i class="fa-solid fa-triangle-exclamation animate-bounce"></i> VERDICT: ${data.verdict || 'MALICIOUS'}`;
    threatScoreEl.className = 'text-2xl sm:text-3xl font-cyber font-black text-red-500 text-glow-crimson leading-none';
    riskLevelEl.className = 'text-xs font-bold tracking-widest uppercase text-red-400';
    resultsCard.classList.add('border-glow-crimson');
    if (gaugeCircle) gaugeCircle.style.stroke = '#ff0055';
  } else if (data.status === 'SUSPICIOUS') {
    verdictBadge.classList.add('bg-amber-500/20', 'text-amber-400', 'border', 'border-amber-500');
    verdictBadge.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> VERDICT: ${data.verdict || 'SUSPICIOUS'}`;
    threatScoreEl.className = 'text-2xl sm:text-3xl font-cyber font-black text-amber-400 leading-none';
    riskLevelEl.className = 'text-xs font-bold tracking-widest uppercase text-amber-400';
    resultsCard.classList.add('border-glow-amber');
    if (gaugeCircle) gaugeCircle.style.stroke = '#ffb700';
  } else {
    verdictBadge.classList.add('bg-emerald-500/20', 'text-emerald-400', 'border', 'border-emerald-500');
    verdictBadge.innerHTML = `<i class="fa-solid fa-shield-check"></i> VERDICT: ${data.verdict || 'CLEAN / SAFE'}`;
    threatScoreEl.className = 'text-2xl sm:text-3xl font-cyber font-black text-emerald-400 text-glow-green leading-none';
    riskLevelEl.className = 'text-xs font-bold tracking-widest uppercase text-emerald-400';
    resultsCard.classList.add('border-glow-green');
    if (gaugeCircle) gaugeCircle.style.stroke = '#00ff9d';
  }

  // Render Indicators (batched DOM update for smooth mobile performance)
  const indicatorsCleanContainer = document.getElementById('indicators-clean-list');
  const indicatorsThreatContainer = document.getElementById('indicators-threat-list');
  const indicators = data.indicators || { clean: [], suspicious: [], malicious: [] };

  indicatorsCleanContainer.innerHTML = (indicators.clean && indicators.clean.length > 0)
    ? indicators.clean.map(ind => `
        <li class="flex items-start gap-2 text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-1.5 rounded break-words">
          <i class="fa-solid fa-circle-check text-emerald-400 mt-0.5 flex-shrink-0"></i>
          <span class="min-w-0">${escapeHtml(ind)}</span>
        </li>
      `).join('')
    : '<li class="text-xs text-slate-500 italic">No safe markers verified.</li>';

  const maliciousSet = new Set(indicators.malicious || []);
  const threatItems = [...(indicators.malicious || []), ...(indicators.suspicious || [])];
  indicatorsThreatContainer.innerHTML = threatItems.length > 0
    ? threatItems.map(ind => {
        const isMalicious = maliciousSet.has(ind);
        return `
          <li class="flex items-start gap-2 text-xs ${isMalicious ? 'text-red-300 bg-red-950/40 border-red-500/30' : 'text-amber-300 bg-amber-950/40 border-amber-500/30'} border px-2.5 py-1.5 rounded break-words">
            <i class="fa-solid ${isMalicious ? 'fa-skull-crossbones text-red-400' : 'fa-triangle-exclamation text-amber-400'} mt-0.5 flex-shrink-0"></i>
            <span class="min-w-0">${escapeHtml(ind)}</span>
          </li>
        `;
      }).join('')
    : '<li class="text-xs text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 px-2.5 py-1.5 rounded">Zero malicious or suspicious anomalies detected.</li>';

  // Step-by-Step Security Check List (8 Systematic Inspection Steps)
  renderStepChecklist(data);

  // Matched Risk Reasons & Root-Cause Explanations
  renderMatchedReasons(data);

  // Hashes (batched DOM write)
  const hashContainer = document.getElementById('hashes-container');
  const hashEntries = data.hashes ? Object.entries(data.hashes) : [];
  hashContainer.innerHTML = hashEntries.map(([algo, hashVal]) => {
    const safeHash = escapeHtml(hashVal);
    const safeAlgo = escapeHtml(algo);
    return `
      <div class="bg-slate-900/90 border border-slate-800 p-2.5 sm:p-3 rounded-xl flex items-center justify-between group overflow-hidden">
        <div class="overflow-hidden min-w-0 flex-1 pr-2">
          <span class="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">${safeAlgo}</span>
          <p class="font-mono-code text-xs text-slate-300 truncate" title="${safeHash}">${safeHash}</p>
        </div>
        <button onclick="copyToClipboard('${safeHash}')" class="text-slate-400 hover:text-cyan-400 p-2 text-xs transition flex-shrink-0 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-slate-800/80 hover:bg-cyan-950 border border-slate-700/60 cursor-pointer" title="Copy hash">
          <i class="fa-regular fa-copy"></i>
        </button>
      </div>
    `;
  }).join('');

  // Metadata chips (batched DOM write)
  const metaContainer = document.getElementById('metadata-chips');
  const metaChips = [];
  if (data.metadata) {
    if (data.metadata.entropy !== undefined) {
      metaChips.push(`<span class="bg-cyan-950/50 text-cyan-300 border border-cyan-800/60 px-2 py-1 rounded text-xs">Shannon Entropy: <b>${escapeHtml(data.metadata.entropy)}</b></span>`);
    }
    if (data.metadata.fileSizeFormatted) {
      metaChips.push(`<span class="bg-slate-800/80 text-slate-300 border border-slate-700 px-2 py-1 rounded text-xs">Size: <b>${escapeHtml(data.metadata.fileSizeFormatted)}</b></span>`);
    }
    if (data.metadata.mimeType) {
      metaChips.push(`<span class="bg-slate-800/80 text-slate-300 border border-slate-700 px-2 py-1 rounded text-xs">MIME: <b>${escapeHtml(data.metadata.mimeType)}</b></span>`);
    }
    if (data.metadata.magicType) {
      metaChips.push(`<span class="bg-slate-800/80 text-slate-300 border border-slate-700 px-2 py-1 rounded text-xs">Signature: <b>${escapeHtml(data.metadata.magicType)}</b></span>`);
    }
    if (data.metadata.domain) {
      metaChips.push(`<span class="bg-slate-800/80 text-slate-300 border border-slate-700 px-2 py-1 rounded text-xs break-all">Host: <b>${escapeHtml(data.metadata.domain)}</b></span>`);
    }
  }
  metaContainer.innerHTML = metaChips.join('');

  // Heuristics Table (batched DOM write)
  const heuristicsTbody = document.getElementById('heuristics-table-body');
  if (data.heuristics && data.heuristics.length > 0) {
    heuristicsTbody.innerHTML = data.heuristics.map(h => {
      let badgeClass = 'text-emerald-400 bg-emerald-950/50 border-emerald-500/30';
      let icon = 'fa-check';
      if (h.status === 'FAIL') {
        badgeClass = 'text-red-400 bg-red-950/50 border-red-500/30';
        icon = 'fa-xmark';
      } else if (h.status === 'WARN') {
        badgeClass = 'text-amber-400 bg-amber-950/50 border-amber-500/30';
        icon = 'fa-triangle-exclamation';
      }

      return `
        <tr class="border-b border-slate-800/60 hover:bg-slate-800/30 transition text-xs">
          <td class="py-2.5 px-2.5 sm:px-3 font-semibold text-cyan-300 whitespace-nowrap">${escapeHtml(h.category)}</td>
          <td class="py-2.5 px-2.5 sm:px-3 font-mono-code text-slate-200 whitespace-nowrap">${escapeHtml(h.name)}</td>
          <td class="py-2.5 px-2.5 sm:px-3 whitespace-nowrap">
            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-bold border ${badgeClass}">
              <i class="fa-solid ${icon}"></i> ${escapeHtml(h.status)}
            </span>
          </td>
          <td class="py-2.5 px-2.5 sm:px-3 text-slate-400 min-w-[200px] break-words">${escapeHtml(h.description)}</td>
        </tr>
      `;
    }).join('');
  } else {
    heuristicsTbody.innerHTML = `
      <tr>
        <td colspan="4" class="py-4 px-3 text-center text-xs text-slate-500 italic">No detailed rule telemetry generated for this target.</td>
      </tr>
    `;
  }

  // MITRE ATT&CK Pills (batched DOM write)
  const mitreContainer = document.getElementById('mitre-container');
  mitreContainer.innerHTML = (data.mitreAttack && data.mitreAttack.length > 0)
    ? data.mitreAttack.map(m => `
        <span class="bg-red-950/50 text-red-300 border border-red-500/40 px-2.5 py-1 rounded-md text-xs font-mono-code flex items-center gap-1.5">
          <i class="fa-solid fa-crosshairs text-red-400"></i> ${escapeHtml(m)}
        </span>
      `).join('')
    : '<span class="text-xs text-slate-500 italic">No adversary techniques mapped. Clean profile.</span>';

  // Security Action Plan
  const actionPlanEl = document.getElementById('action-plan-content');
  if (data.status === 'MALICIOUS') {
    actionPlanEl.innerHTML = `
      <div class="p-3 bg-red-950/30 border border-red-500/30 rounded text-xs space-y-1.5">
        <p class="font-bold text-red-400 flex items-center gap-1.5">
          <i class="fa-solid fa-triangle-exclamation"></i> Immediate SOC Mitigation Protocol:
        </p>
        <p class="text-slate-300">1. <b>Isolate & Block:</b> Blacklist the domain or payload hash in your firewall/EDR immediately.</p>
        <p class="text-slate-300">2. <b>Credential Revocation:</b> If any user submitted credentials to this target, immediately rotate passwords and terminate active SSO sessions.</p>
        <p class="text-slate-300">3. <b>Endpoint Triage:</b> For file payloads, inspect execution persistence in registry run-keys and scheduled tasks.</p>
      </div>
    `;
  } else if (data.status === 'SUSPICIOUS') {
    actionPlanEl.innerHTML = `
      <div class="p-3 bg-amber-950/30 border border-amber-500/30 rounded text-xs space-y-1.5">
        <p class="font-bold text-amber-400 flex items-center gap-1.5">
          <i class="fa-solid fa-circle-exclamation"></i> Precautionary Defense Steps:
        </p>
        <p class="text-slate-300">1. Verify the sender/source out-of-band via trusted phone or known email before opening.</p>
        <p class="text-slate-300">2. Do not enter sensitive credentials, 2FA codes, or payment data into this page.</p>
        <p class="text-slate-300">3. Execute in an isolated sandbox or burner virtual machine if inspection is required.</p>
      </div>
    `;
  } else {
    actionPlanEl.innerHTML = `
      <div class="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded text-xs space-y-1.5">
        <p class="font-bold text-emerald-400 flex items-center gap-1.5">
          <i class="fa-solid fa-shield-halved"></i> Threat Clearance Confirmed:
        </p>
        <p class="text-slate-300">Target passed all cryptographic integrity checks, entropy evaluations, and reputation baselines. Standard cybersecurity hygiene is always recommended.</p>
      </div>
    `;
  }
}

// Render Step-by-Step Security Check List (8 Systematic Security Vectors tailored to URL or File)
function renderStepChecklist(data) {
  const container = document.getElementById('step-checklist-container');
  if (!container) return;
  container.innerHTML = '';

  const heuristics = data.heuristics || [];
  const findAnyRule = (...patterns) => heuristics.find(h => {
    const n = (h.name || '').toLowerCase();
    const c = (h.category || '').toLowerCase();
    return patterns.some(p => n.includes(p.toLowerCase()) || c.includes(p.toLowerCase()));
  });

  const isFileScan = data.targetType === 'file';
  const stepsDef = isFileScan
    ? [
        {
          num: '01',
          name: 'Binary Magic Byte Signature',
          rule: findAnyRule('header inspection', 'magic bytes', 'binary header', 'masquerade detected'),
          defaultPassed: data.metadata?.magicType
            ? `Header checked cleanly (${data.metadata.magicType}).`
            : 'No hidden executable magic bytes detected.'
        },
        {
          num: '02',
          name: 'Extension & Format Integrity',
          rule: findAnyRule('static extension', 'unrestricted executable', 'script-enabled', 'whitelisted safe'),
          defaultPassed: 'File extension conforms to non-executable data formats.'
        },
        {
          num: '03',
          name: 'Double Extension Masquerade',
          rule: findAnyRule('double file extension', 'masquerading'),
          defaultPassed: 'Single extension suffix verified; no disguised multi-extension traps.'
        },
        {
          num: '04',
          name: 'Unicode RLO Filename Check',
          rule: findAnyRule('right-to-left override', 'filename defense evasion'),
          defaultPassed: 'Clean filename encoding with zero RLO inversion characters.'
        },
        {
          num: '05',
          name: 'MIME Header Alignment',
          rule: findAnyRule('mime', 'mismatch', 'masquerade detected'),
          defaultPassed: 'Content type and declared extension align properly.'
        },
        {
          num: '06',
          name: 'Shannon Byte Entropy',
          rule: findAnyRule('entropy'),
          defaultPassed: data.metadata?.entropy !== undefined
            ? `Byte entropy index: ${data.metadata.entropy} / 8.0 (expected structure).`
            : 'Healthy byte distribution with zero packed shellcode markers.'
        },
        {
          num: '07',
          name: 'Exploit & Script Signatures',
          rule: findAnyRule('powershell', 'command shell', 'ransomware', 'exfiltration', 'macro', 'web shell', 'base64 executable'),
          defaultPassed: 'Zero active C2 cradles, macro autoruns, or ransomware commands found.'
        },
        {
          num: '08',
          name: 'MITRE ATT&CK Correlation',
          rule: (data.mitreAttack && data.mitreAttack.length > 0)
            ? { status: 'WARN', description: data.mitreAttack.join(', ') }
            : null,
          defaultPassed: 'Clean payload profile; no adversary ATT&CK techniques mapped.'
        }
      ]
    : [
        {
          num: '01',
          name: 'Transport & SSL Protocol',
          rule: findAnyRule('transport security', 'tls/ssl', 'cleartext', 'uri scheme', 'non-standard port'),
          defaultPassed: 'Encrypted HTTPS protocol enforced with standard TLS port.'
        },
        {
          num: '02',
          name: 'Canonical Host Routing',
          rule: findAnyRule('subdomain', 'reputation', 'certified authentic', 'credential separator'),
          defaultPassed: 'Hierarchical host labels conform to standard DNS naming.'
        },
        {
          num: '03',
          name: 'Typosquatting & Homoglyphs',
          rule: findAnyRule('typosquat', 'homoglyph', 'punycode', 'levenshtein', 'repeated character'),
          defaultPassed: 'No brand impersonation or confusable homoglyph glyphs found.'
        },
        {
          num: '04',
          name: 'TLD Namespace Reputation',
          rule: findAnyRule('top level domain', 'top-level domain', 'domain reputation'),
          defaultPassed: 'Reputable, non-disposable top-level domain namespace.'
        },
        {
          num: '05',
          name: 'IP Host Concealment',
          rule: findAnyRule('raw ip hostname', 'network protocol', 'ip-based'),
          defaultPassed: 'Named domain host resolution; no direct raw IP camouflage.'
        },
        {
          num: '06',
          name: 'Shannon Entropy Randomness',
          rule: findAnyRule('entropy', 'randomness'),
          defaultPassed: data.metadata?.entropy !== undefined
            ? `Character entropy index: ${data.metadata.entropy} (normal distribution).`
            : 'Predictable lexical variance consistent with legitimate domains.'
        },
        {
          num: '07',
          name: 'Deceptive Query & Traps',
          rule: findAnyRule('redirect', 'path traversal', 'double url encoding', 'executable binary path', 'social engineering'),
          defaultPassed: 'Clean path and query parameters without deceptive redirect chains.'
        },
        {
          num: '08',
          name: 'Threat Taxonomy Mapping',
          rule: (data.mitreAttack && data.mitreAttack.length > 0)
            ? { status: 'WARN', description: data.mitreAttack.join(', ') }
            : null,
          defaultPassed: 'Clean IoC profile; no adversary ATT&CK techniques mapped.'
        }
      ];

  container.innerHTML = stepsDef.map(s => {
    let status = 'PASS';
    let detail = s.defaultPassed;
    let badgeClass = 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30';
    let icon = 'fa-circle-check text-emerald-400';
    let borderClass = 'border-slate-800/80 hover:border-emerald-500/40';

    if (s.rule) {
      if (s.rule.status === 'FAIL') {
        status = 'FLAGGED';
        detail = s.rule.description || 'Integrity violation detected in this vector.';
        badgeClass = 'text-red-400 bg-red-950/50 border-red-500/40';
        icon = 'fa-circle-xmark text-red-400';
        borderClass = 'border-red-900/40 bg-red-950/10 hover:border-red-500/50';
      } else if (s.rule.status === 'WARN') {
        status = 'WARNING';
        detail = s.rule.description || 'Suspicious risk variance flagged.';
        badgeClass = 'text-amber-400 bg-amber-950/50 border-amber-500/40';
        icon = 'fa-triangle-exclamation text-amber-400';
        borderClass = 'border-amber-900/40 bg-amber-950/10 hover:border-amber-500/50';
      } else if (s.rule.description) {
        detail = s.rule.description;
      }
    }

    return `
      <div class="p-2.5 sm:p-3 rounded-xl bg-slate-900/70 border ${borderClass} transition space-y-1.5 flex flex-col justify-between min-w-0">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-[10px] font-bold text-slate-500 font-cyber flex-shrink-0">STEP ${s.num}</span>
            <span class="font-bold text-slate-200 text-xs truncate">${escapeHtml(s.name)}</span>
          </div>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${badgeClass} flex-shrink-0">
            <i class="fa-solid ${icon} text-[9px]"></i>
            <span>${status}</span>
          </span>
        </div>
        <p class="text-[11px] text-slate-400 leading-relaxed break-words">${escapeHtml(detail)}</p>
      </div>
    `;
  }).join('');
}

// Render Matched Risk Reasons & Explainable Root Cause Findings
function renderMatchedReasons(data) {
  const container = document.getElementById('matched-reasons-container');
  const counter = document.getElementById('matched-reasons-counter');
  if (!container) return;

  const heuristics = data.heuristics || [];
  const flagged = heuristics.filter(h => h.status === 'FAIL' || h.status === 'WARN');
  const isFileScan = data.targetType === 'file';
  
  if (counter) {
    if (flagged.length > 0) {
      counter.textContent = `Findings (${flagged.length})`;
      counter.className = 'text-[10px] font-mono-code text-red-400 bg-red-950/60 border border-red-800/80 px-2.5 py-0.5 rounded-full font-bold';
    } else {
      counter.textContent = 'Verified Clean (0)';
      counter.className = 'text-[10px] font-mono-code text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2.5 py-0.5 rounded-full font-bold';
    }
  }

  if (flagged.length > 0) {
    container.innerHTML = flagged.map(f => {
      const isCritical = f.status === 'FAIL';
      const severityLabel = isCritical ? 'CRITICAL RISK' : 'SUSPICIOUS WARNING';
      const badgeStyle = isCritical 
        ? 'bg-red-500/20 text-red-300 border-red-500/50' 
        : 'bg-amber-500/20 text-amber-300 border-amber-500/50';
      const borderCard = isCritical
        ? 'border-red-500/40 bg-red-950/20'
        : 'border-amber-500/40 bg-amber-950/20';
      const icon = isCritical ? 'fa-skull-crossbones text-red-400' : 'fa-triangle-exclamation text-amber-400';
      const mitigation = isFileScan
        ? (isCritical ? 'Do NOT execute this file. Quarantine and delete payload immediately.' : 'Inspect inside an isolated sandbox VM before trusting or opening.')
        : (isCritical ? 'Block host immediately, prevent user navigation, and avoid entering credentials.' : 'Verify domain authenticity out-of-band before interacting.');

      return `
        <div class="p-3 sm:p-3.5 rounded-xl border ${borderCard} space-y-2 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0 flex-wrap">
              <i class="fa-solid ${icon} flex-shrink-0"></i>
              <span class="font-bold text-xs text-slate-100 break-words">${escapeHtml(f.name)}</span>
              <span class="text-[10px] text-slate-500 font-mono-code">(${escapeHtml(f.category)})</span>
            </div>
            <span class="px-2 py-0.5 rounded text-[10px] font-bold border ${badgeStyle} flex-shrink-0">
              ${severityLabel}
            </span>
          </div>
          <div class="text-[11px] text-slate-300 space-y-1 break-words">
            <p><span class="text-slate-400 font-bold">Root Cause Rationale:</span> ${escapeHtml(f.description)}</p>
            <p><span class="text-cyan-400 font-bold">Recommended Mitigation:</span> ${mitigation}</p>
          </div>
        </div>
      `;
    }).join('');
  } else {
    container.innerHTML = `
      <div class="p-3.5 sm:p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/40 text-emerald-300 flex items-start gap-3">
        <div class="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0 mt-0.5">
          <i class="fa-solid fa-shield-check text-base"></i>
        </div>
        <div class="space-y-0.5">
          <p class="font-bold text-xs text-emerald-400 uppercase tracking-wide">All 8 Heuristic Defense Layers Cleared</p>
          <p class="text-[11px] text-slate-300">
            Target conformed strictly to official reputation baselines with zero malicious or disguised indicators detected.
          </p>
        </div>
      </div>
    `;
  }
}

// Report Export Handlers: JSON Audit, Printable Summary, PDF & JPG
function setupReportDownloadButtons() {
  const jsonBtn = document.getElementById('download-json-btn');
  const printBtn = document.getElementById('print-report-btn');
  const pdfBtn = document.getElementById('download-pdf-btn');
  const jpgBtn = document.getElementById('download-jpg-btn');

  // Helper to toggle action buttons visibility during report rendering
  const setActionButtonsVisible = (visible) => {
    const resultsCard = document.getElementById('scan-results-card');
    if (resultsCard) {
      if (visible) {
        resultsCard.classList.remove('exporting-report');
      } else {
        resultsCard.classList.add('exporting-report');
      }
    }

    const topBar = document.getElementById('results-top-action-bar');
    const bottomBar = document.getElementById('results-bottom-action-bar');
    const resetTopBtn = document.getElementById('reset-results-btn');
    const resetBottomBtn = document.getElementById('reset-bottom-btn');
    const copyBtns = document.querySelectorAll('#hashes-container button');

    if (resetTopBtn) resetTopBtn.style.display = visible ? '' : 'none';
    if (bottomBar) bottomBar.style.display = visible ? '' : 'none';
    copyBtns.forEach(btn => {
      btn.style.display = visible ? '' : 'none';
    });
  };

  // 1. One-Click Download JSON Security Audit Report
  jsonBtn?.addEventListener('click', () => {
    AudioFX.click();
    if (!state.lastScanResult) {
      showToast('Please execute a scan first to download the JSON report.', 'warning');
      return;
    }
    const r = state.lastScanResult;
    const auditData = {
      reportHeader: {
        engine: "CyberVigil AI - Enterprise Threat Intelligence Network",
        version: "2.4-Enterprise",
        generatedAt: new Date().toISOString(),
        reportId: `CV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
      },
      targetAssessment: {
        target: r.target,
        targetType: r.targetType,
        threatScore: r.threatScore,
        riskLevel: r.riskLevel,
        verdict: r.verdict || r.status,
        status: r.status,
        summary: r.summary
      },
      indicators: r.indicators || {},
      heuristics: r.heuristics || [],
      cryptographicHashes: r.hashes || {},
      metadata: r.metadata || {},
      mitreAttackMatrix: r.mitreAttack || [],
      remediationPlan: r.status === 'MALICIOUS'
        ? [
            "Blacklist domain/hash immediately across DNS, Firewall, and EDR perimeter.",
            "Rotate compromised session credentials and revoke active SSO tokens.",
            "Isolate affected endpoints and perform forensic triage on persistence keys."
          ]
        : r.status === 'SUSPICIOUS'
        ? [
            "Verify source identity via out-of-band communication.",
            "Do not input corporate credentials or payment information.",
            "Detonate payload in isolated sandbox prior to distribution."
          ]
        : [
            "Target passed all static heuristic and signature risk baselines.",
            "Maintain continuous zero-trust monitoring."
          ]
    };

    const sanitized = (r.target || 'target').replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 30);
    const blob = new Blob([JSON.stringify(auditData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CyberVigil_Audit_${sanitized}_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('JSON Security Audit Report downloaded successfully!', 'success');
  });

  // 2. Printable / PDF-Ready Executive Security Report
  printBtn?.addEventListener('click', () => {
    AudioFX.click();
    if (!state.lastScanResult) {
      showToast('Please execute a scan first to generate a report.', 'warning');
      return;
    }

    const r = state.lastScanResult;
    const reportDate = new Date().toLocaleString();
    const printWindow = window.open('', '_blank', 'width=900,height=850');
    if (!printWindow) {
      window.print();
      return;
    }

    const verdictColor = r.status === 'MALICIOUS' ? '#ef4444' : r.status === 'SUSPICIOUS' ? '#f59e0b' : '#10b981';
    const verdictBg = r.status === 'MALICIOUS' ? 'rgba(239, 68, 68, 0.08)' : r.status === 'SUSPICIOUS' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(16, 185, 129, 0.08)';

    const heuristicsRows = (r.heuristics || []).map(h => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 8px 12px; font-weight: 600; color: #0284c7;">${h.category || 'General'}</td>
        <td style="padding: 8px 12px; font-family: monospace;">${h.name}</td>
        <td style="padding: 8px 12px;">
          <span style="display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; background: ${h.status === 'FAIL' ? '#fee2e2; color: #b91c1c;' : h.status === 'WARN' ? '#fef3c7; color: #b45309;' : '#dcfce7; color: #15803d;'}">
            ${h.status}
          </span>
        </td>
        <td style="padding: 8px 12px; color: #475569; font-size: 12px;">${h.description}</td>
      </tr>
    `).join('');

    const mitrePills = (r.mitreAttack && r.mitreAttack.length > 0)
      ? r.mitreAttack.map(m => `<span style="display: inline-block; background: #fee2e2; color: #991b1b; border: 1px solid #f87171; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-family: monospace; margin: 3px;">${m}</span>`).join(' ')
      : '<span style="color: #64748b; font-style: italic; font-size: 12px;">Zero adversary techniques mapped. Clean profile.</span>';

    const hashesBlocks = r.hashes ? Object.entries(r.hashes).map(([k, v]) => `
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 6px 10px; margin-bottom: 6px;">
        <span style="font-size: 10px; font-weight: bold; color: #0284c7; text-transform: uppercase;">${k}</span>
        <div style="font-family: monospace; font-size: 11px; word-break: break-all; color: #1e293b;">${v}</div>
      </div>
    `).join('') : '<p style="color: #64748b;">N/A</p>';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>CyberVigil AI - Security Audit Report</title>
        <style>
          @page { size: A4; margin: 15mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0f172a; margin: 0; padding: 24px; background: #fff; line-height: 1.5; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0284c7; padding-bottom: 14px; margin-bottom: 18px; }
          .logo { font-size: 20px; font-weight: 900; letter-spacing: 1px; color: #0f172a; }
          .logo span { color: #0284c7; }
          .meta { font-size: 11px; color: #64748b; text-align: right; font-family: monospace; }
          .banner { display: flex; justify-content: space-between; align-items: center; background: ${verdictBg}; border: 1px solid ${verdictColor}; border-radius: 8px; padding: 14px 18px; margin-bottom: 18px; }
          .score-box { text-align: right; flex-shrink: 0; }
          .score-val { font-size: 32px; font-weight: 900; color: ${verdictColor}; line-height: 1; }
          .section { margin-bottom: 20px; }
          .section-title { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th { text-align: left; padding: 8px 12px; background: #f1f5f9; font-size: 11px; text-transform: uppercase; color: #475569; }
          .footer { margin-top: 28px; padding-top: 14px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
          @media print {
            body { padding: 0; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 16px; display: flex; justify-content: flex-end; gap: 8px;">
          <button onclick="window.print()" style="padding: 8px 16px; background: #0284c7; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">Print / Save as PDF</button>
          <button onclick="window.close()" style="padding: 8px 16px; background: #e2e8f0; color: #334155; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">Close</button>
        </div>
        <div class="header">
          <div>
            <div class="logo">CYBER<span>VIGIL</span> AI</div>
            <div style="font-size: 11px; color: #64748b; font-weight: 600;">Enterprise Threat Intelligence & SOC Audit Engine</div>
          </div>
          <div class="meta">
            <div>REPORT ID: CV-${Date.now().toString(36).toUpperCase()}</div>
            <div>DATE: ${reportDate}</div>
            <div>SECURITY CLASSIFICATION: OFFICIAL</div>
          </div>
        </div>

        <div class="banner">
          <div style="padding-right: 16px;">
            <span style="font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #64748b;">TARGET ASSET</span>
            <div style="font-size: 14px; font-weight: 700; word-break: break-all; margin: 4px 0 6px 0; font-family: monospace;">${r.target}</div>
            <div style="font-size: 12px; color: #334155;">${r.summary || 'Static and behavioral heuristic evaluation complete.'}</div>
          </div>
          <div class="score-box">
            <span style="font-size: 11px; font-weight: bold; color: ${verdictColor}; text-transform: uppercase;">${r.riskLevel || 'ASSESSED'} RISK</span>
            <div class="score-val">${r.threatScore}<span style="font-size: 14px; font-weight: normal; color: #64748b;">/100</span></div>
            <span style="font-size: 11px; font-weight: 700; color: ${verdictColor};">${r.verdict || r.status}</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Cryptographic Integrity Signatures</div>
          ${hashesBlocks}
        </div>

        <div class="section">
          <div class="section-title">Heuristic Risk Inspection Matrix</div>
          <table>
            <thead>
              <tr>
                <th>Vector</th>
                <th>Check Rule</th>
                <th>Verdict</th>
                <th>Findings Description</th>
              </tr>
            </thead>
            <tbody>
              ${heuristicsRows}
            </tbody>
          </table>
        </div>

        <div class="section">
          <div class="section-title">MITRE ATT&CK Framework Mapping</div>
          <div>${mitrePills}</div>
        </div>

        <div class="footer">
          CyberVigil AI Enterprise Threat Defense System • Generated autonomously via Zero-Friction Telemetry Engine.
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 400);
    showToast('Printable Security Audit Report opened!', 'success');
  });

  const loadedExportScripts = new Map();
  const loadScriptOnce = (src) => {
    if (loadedExportScripts.has(src)) return loadedExportScripts.get(src);
    const promise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
    loadedExportScripts.set(src, promise);
    return promise;
  };

  const ensureReportLibraries = async (needPdf = false) => {
    const tasks = [];
    if (typeof html2canvas === 'undefined') {
      tasks.push(loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'));
    }
    if (needPdf && typeof window.jspdf === 'undefined') {
      tasks.push(loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'));
    }
    if (tasks.length > 0) {
      await Promise.all(tasks);
    }
  };

  // 3. Download PDF via lazy-loaded html2canvas & jsPDF with fallback
  pdfBtn?.addEventListener('click', async () => {
    AudioFX.click();
    const resultsCard = document.getElementById('scan-results-card');
    if (!resultsCard) return;

    showToast('Compiling official PDF Threat Report...', 'info');
    try {
      await ensureReportLibraries(true);
    } catch (_) {
      // Fallback handled below
    }

    if (typeof html2canvas === 'undefined' || typeof window.jspdf === 'undefined') {
      showToast('Rendering PDF printable report...', 'info');
      printBtn?.click();
      return;
    }

    try {
      setActionButtonsVisible(false);

      const canvas = await html2canvas(resultsCard, {
        backgroundColor: '#070d1d',
        scale: 2,
        useCORS: true,
        logging: false,
        ignoreElements: (element) => {
          return element.id === 'results-bottom-action-bar' ||
                 element.id === 'reset-results-btn' ||
                 element.id === 'reset-bottom-btn' ||
                 (element.tagName === 'BUTTON' && element.closest('#hashes-container'));
        }
      });

      setActionButtonsVisible(true);

      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 5, pdfWidth, pdfHeight);
      const fileName = `CyberVigil_Threat_Report_${Date.now()}.pdf`;
      pdf.save(fileName);

      showToast('PDF Threat Report downloaded successfully!', 'success');
    } catch (err) {
      setActionButtonsVisible(true);
      console.error('PDF export error:', err);
      showToast('Failed to export PDF: ' + err.message, 'error');
    }
  });

  // 4. Download JPG (lazy-loads html2canvas on first click)
  jpgBtn?.addEventListener('click', async () => {
    AudioFX.click();
    const resultsCard = document.getElementById('scan-results-card');
    if (!resultsCard) return;

    showToast('Rendering high-res JPG Threat Report...', 'info');
    try {
      await ensureReportLibraries(false);
    } catch (_) {
      // Handled below
    }

    if (typeof html2canvas === 'undefined') {
      showToast('Image generator library unavailable. Use Print Report.', 'warning');
      return;
    }

    try {
      setActionButtonsVisible(false);

      const canvas = await html2canvas(resultsCard, {
        backgroundColor: '#070d1d',
        scale: 2,
        useCORS: true,
        logging: false,
        ignoreElements: (element) => {
          return element.id === 'results-bottom-action-bar' ||
                 element.id === 'reset-results-btn' ||
                 element.id === 'reset-bottom-btn' ||
                 (element.tagName === 'BUTTON' && element.closest('#hashes-container'));
        }
      });

      setActionButtonsVisible(true);

      const jpgData = canvas.toDataURL('image/jpeg', 0.95);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jpgData);
      downloadAnchor.setAttribute('download', `CyberVigil_Threat_Report_${Date.now()}.jpg`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      showToast('JPG Threat Report downloaded successfully!', 'success');
    } catch (err) {
      setActionButtonsVisible(true);
      console.error('JPG export error:', err);
      showToast('Failed to export JPG: ' + err.message, 'error');
    }
  });
}

// Temporary In-Memory / Session Scan History Management (never persisted in localStorage)
const LEGACY_LOCAL_STORAGE_KEY = 'cybervigil_scan_history_v2';
const SESSION_HISTORY_KEY = 'cybervigil_session_history';
let sessionScansMemory = [];

// Ensure legacy localStorage scan records are purged on load
try {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(LEGACY_LOCAL_STORAGE_KEY);
  }
} catch (_) {
  // Ignore storage restrictions
}

function getSessionScanHistory() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = sessionStorage.getItem(SESSION_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          sessionScansMemory = parsed;
          return parsed;
        }
      }
    }
  } catch (_) {
    // Fallback to in-memory cache
  }
  return Array.isArray(sessionScansMemory) ? sessionScansMemory : [];
}

function saveSessionScanHistory(scans) {
  sessionScansMemory = Array.isArray(scans) ? scans.slice(0, 50) : [];
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(sessionScansMemory));
    }
  } catch (e) {
    console.warn('Temporary sessionStorage save failed:', e);
  }
}

function clearSessionScanHistory() {
  sessionScansMemory = [];
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(SESSION_HISTORY_KEY);
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(LEGACY_LOCAL_STORAGE_KEY);
    }
  } catch (_) {
    // Ignore storage cleanup errors
  }
}

function addSessionScan(data) {
  try {
    const scans = getSessionScanHistory().slice();
    const record = {
      id: `CV-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      targetType: data.targetType || 'url',
      target: data.target,
      threatScore: data.threatScore || 0,
      riskLevel: data.riskLevel || 'LOW',
      status: data.status || 'CLEAN',
      verdict: data.verdict || data.status || 'CLEAN',
      summary: data.summary || '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
      iso: new Date().toISOString()
    };
    scans.unshift(record);
    saveSessionScanHistory(scans);
    renderSidebarRecentScans();
  } catch (e) {
    console.warn('Add session scan error:', e);
  }
}

// Render Sidebar Recent Scans Mini-Feed
function renderSidebarRecentScans() {
  const container = document.getElementById('sidebar-recent-scans');
  if (!container) return;
  const scans = getSessionScanHistory().slice(0, 3);
  if (scans.length === 0) {
    container.innerHTML = '<p class="text-slate-500 text-[11px] italic text-center py-3">No scans recorded yet in this session.</p>';
    return;
  }
  container.innerHTML = scans.map(s => {
    const isMal = s.status === 'MALICIOUS';
    const isSusp = s.status === 'SUSPICIOUS';
    const badgeColor = isMal ? 'text-red-400 bg-red-950/50 border-red-500/30' : isSusp ? 'text-amber-400 bg-amber-950/50 border-amber-500/30' : 'text-emerald-400 bg-emerald-950/50 border-emerald-500/30';
    const link = s.targetType === 'url' ? `/dashboard?url=${encodeURIComponent(s.target)}` : '/dashboard';
    return `
      <div class="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between gap-2 hover:border-cyan-500/40 transition">
        <div class="overflow-hidden min-w-0 flex-1">
          <p class="font-bold text-slate-200 truncate text-[11px]" title="${escapeHtml(s.target)}">${escapeHtml(s.target)}</p>
          <p class="text-[10px] text-slate-500">${escapeHtml(s.timestamp)} • Score: <b class="text-slate-300">${s.threatScore}/100</b></p>
        </div>
        <a href="${link}" class="px-2 py-0.5 rounded text-[10px] font-bold border ${badgeColor} flex-shrink-0 hover:scale-105 transition-transform" title="Re-scan target">
          ${escapeHtml(s.status)}
        </a>
      </div>
    `;
  }).join('');
}

function setupSessionHistory() {
  const container = document.getElementById('session-history-list');
  const clearBtn = document.getElementById('clear-session-btn');

  function renderSessionHistoryList() {
    if (!container) return;
    const scans = getSessionScanHistory();

    if (scans.length === 0) {
      container.innerHTML = `
        <div class="p-8 sm:p-10 text-center text-xs text-slate-400 space-y-2">
          <div class="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500 text-lg">
            <i class="fa-solid fa-clock-rotate-left"></i>
          </div>
          <p class="text-slate-300 font-semibold">No scans recorded during this visit yet.</p>
          <p class="text-slate-500 max-w-md mx-auto leading-relaxed">
            Links and files you check in the <a href="/dashboard" class="text-cyan-400 hover:underline">Scanner</a> appear here temporarily until you clear them or leave the page.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = scans.map(item => {
      let statusClass = 'text-emerald-400 bg-emerald-950/50 border-emerald-500/30';
      let icon = 'fa-shield-check';
      if (item.status === 'MALICIOUS') {
        statusClass = 'text-red-400 bg-red-950/50 border-red-500/30';
        icon = 'fa-triangle-exclamation';
      } else if (item.status === 'SUSPICIOUS') {
        statusClass = 'text-amber-400 bg-amber-950/50 border-amber-500/30';
        icon = 'fa-circle-exclamation';
      }

      const typeIcon = item.targetType === 'url' ? 'fa-globe' : 'fa-file-shield';
      const reScanLink = item.targetType === 'url' ? `/dashboard?url=${encodeURIComponent(item.target)}` : '/dashboard';

      return `
        <div class="p-3 sm:p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl hover:border-cyan-500/40 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs min-w-0">
          <div class="flex items-center gap-2.5 sm:gap-3 overflow-hidden min-w-0">
            <span class="p-2 sm:p-2.5 rounded-lg bg-slate-800 text-cyan-400 flex-shrink-0">
              <i class="fa-solid ${typeIcon}"></i>
            </span>
            <div class="overflow-hidden min-w-0 flex-1">
              <p class="font-mono-code font-bold text-slate-100 truncate break-all max-w-full sm:max-w-md" title="${escapeHtml(item.target)}">${escapeHtml(item.target)}</p>
              <p class="text-[10px] sm:text-[11px] text-slate-500 truncate">${escapeHtml(item.timestamp)} • Score: <span class="font-bold text-slate-300">${item.threatScore}/100</span></p>
            </div>
          </div>
          <div class="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t border-slate-800/50 sm:border-0 flex-shrink-0">
            <span class="px-2.5 py-1 rounded text-[10px] sm:text-[11px] font-bold border ${statusClass} flex items-center gap-1">
              <i class="fa-solid ${icon}"></i> <span>${escapeHtml(item.status)}</span>
            </span>
            <a href="${reScanLink}" class="px-3 sm:px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-cyan-950 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 text-xs transition flex items-center gap-1.5 min-h-[38px]" title="Scan again">
              <i class="fa-solid fa-arrows-rotate text-[11px]"></i>
              <span>Re-Scan</span>
            </a>
          </div>
        </div>
      `;
    }).join('');
  }

  clearBtn?.addEventListener('click', () => {
    AudioFX.click();
    clearSessionScanHistory();
    renderSessionHistoryList();
    showToast('Temporary scan history cleared.', 'info');
  });

  renderSessionHistoryList();
}

// User-Friendly Password Strength Checker
function setupPasswordStrengthTester() {
  const input = document.getElementById('pwd-input');
  const bar = document.getElementById('pwd-strength-bar');
  const text = document.getElementById('pwd-strength-text');
  const toggleBtn = document.getElementById('pwd-toggle-visibility');
  const entropyEl = document.getElementById('pwd-entropy-bits');
  const crackTimeEl = document.getElementById('pwd-crack-time');

  // One-Click Generator Elements
  const genBtn = document.getElementById('btn-generate-password');
  const genType = document.getElementById('pwd-gen-type');
  const genDisplay = document.getElementById('generated-pwd-display');
  const copyGenBtn = document.getElementById('btn-copy-generated-pwd');

  // Requirement indicators
  const chkLen = document.getElementById('chk-len');
  const chkMix = document.getElementById('chk-mix');
  const chkNum = document.getElementById('chk-num');
  const chkSym = document.getElementById('chk-sym');

  if (!input) return;

  // Generator Helper
  function generatePassword(type = 'complex') {
    const lowers = 'abcdefghijkmnopqrstuvwxyz';
    const uppers = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const numbers = '23456789';
    const symbols = '!@#$%^&*()_+~|}{[]:;?><,.-=';
    const allChars = lowers + uppers + numbers + symbols;

    const words = [
      'cryptic', 'sentinel', 'falcon', 'nebula', 'quantum', 'cipher', 'pulsar',
      'vector', 'shield', 'vortex', 'matrix', 'beacon', 'bastion', 'zenith',
      'vertex', 'aurora', 'citadel', 'chronos', 'apex', 'solaris', 'phantom',
      'horizon', 'glacier', 'valiant', 'spectrum', 'cobalt', 'obsidian', 'dynamo'
    ];

    if (type === 'passphrase') {
      const selected = [];
      const cryptoArray = new Uint32Array(4);
      (window.crypto || window.msCrypto).getRandomValues(cryptoArray);
      for (let i = 0; i < 4; i++) {
        selected.push(words[cryptoArray[i] % words.length]);
      }
      const num = Math.floor(10 + Math.random() * 90);
      return `${selected.join('-')}-${num}`;
    }

    const length = type === 'ultra' ? 20 : 16;
    let pwd = '';
    // Ensure representation from each character class
    pwd += lowers[Math.floor(Math.random() * lowers.length)];
    pwd += uppers[Math.floor(Math.random() * uppers.length)];
    pwd += numbers[Math.floor(Math.random() * numbers.length)];
    pwd += symbols[Math.floor(Math.random() * symbols.length)];

    const randomValues = new Uint32Array(length - 4);
    (window.crypto || window.msCrypto).getRandomValues(randomValues);
    for (let i = 0; i < length - 4; i++) {
      pwd += allChars[randomValues[i] % allChars.length];
    }

    // Shuffle characters
    return pwd.split('').sort(() => 0.5 - Math.random()).join('');
  }

  // Hook One-Click Generator Button (Connected to Backend Generator API with client fallback)
  if (genBtn) {
    genBtn.addEventListener('click', async () => {
      AudioFX.click();
      const type = genType ? genType.value : 'complex';
      let newPwd = '';

      // Try Backend Generator API
      try {
        const res = await fetch(`/api/password/generate?type=${encodeURIComponent(type)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.password) {
            newPwd = data.password;
          }
        }
      } catch (err) {
        // Fallback to client-side generation
      }

      if (!newPwd) {
        newPwd = generatePassword(type);
      }

      if (genDisplay) {
        genDisplay.textContent = newPwd;
      }
      input.value = newPwd;
      input.dispatchEvent(new Event('input'));
      showToast('Strong password generated & evaluated!', 'success');
    });
  }

  // Hook Copy Generated Password Button
  if (copyGenBtn) {
    copyGenBtn.addEventListener('click', () => {
      const pwdText = genDisplay ? genDisplay.textContent.trim() : '';
      if (!pwdText || pwdText.startsWith('Click "Generate"')) {
        showToast('Generate a password first to copy.', 'warning');
        return;
      }
      navigator.clipboard.writeText(pwdText).then(() => {
        AudioFX.click();
        showToast('Generated password copied to clipboard!', 'success');
      }).catch(() => {
        // Fallback copy
        const temp = document.createElement('textarea');
        temp.value = pwdText;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        AudioFX.click();
        showToast('Generated password copied to clipboard!', 'success');
      });
    });
  }

  // Password visibility toggle
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        icon.className = isPassword ? 'fa-solid fa-eye-slash text-cyan-400' : 'fa-solid fa-eye';
      }
    });
  }

  let pwdBackendTimer = null;
  input.addEventListener('input', () => {
    const pwd = input.value;

    const hasLen = pwd.length >= 10;
    const hasMix = /[a-z]/.test(pwd) && /[A-Z]/.test(pwd);
    const hasNum = /[0-9]/.test(pwd);
    const hasSym = /[^a-zA-Z0-9]/.test(pwd);

    // Update requirement badges if present
    const updateChip = (el, valid) => {
      if (!el) return;
      if (valid) {
        el.className = 'px-2.5 py-1 rounded text-emerald-400 bg-emerald-950/40 border border-emerald-500/40 transition-colors';
        el.innerHTML = '<i class="fa-solid fa-check mr-1 text-[10px]"></i>' + el.textContent.trim().replace(/^.*?\s/, '');
      } else {
        el.className = 'px-2.5 py-1 rounded text-slate-500 bg-slate-800/40 border border-slate-700/50 transition-colors';
        el.innerHTML = '<i class="fa-solid fa-circle-dot mr-1 text-[10px]"></i>' + el.textContent.trim().replace(/^.*?\s/, '');
      }
    };

    updateChip(chkLen, hasLen);
    updateChip(chkMix, hasMix);
    updateChip(chkNum, hasNum);
    updateChip(chkSym, hasSym);

    if (!pwd) {
      if (bar) {
        bar.style.width = '0%';
        bar.className = 'h-full bg-slate-700 transition-all duration-300';
      }
      if (text) {
        text.textContent = 'Awaiting your password...';
        text.className = 'text-xs text-slate-400 font-medium';
      }
      if (entropyEl) entropyEl.textContent = '0 bits';
      if (crackTimeEl) crackTimeEl.textContent = 'Instant';
      return;
    }

    // Calculate score (0 to 4)
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (hasMix) score++;
    if (hasNum || hasSym) score++;
    if (pwd.length >= 14 && (hasNum && hasSym)) score++;

    // Fallback client entropy
    let pool = 0;
    if (/[a-z]/.test(pwd)) pool += 26;
    if (/[A-Z]/.test(pwd)) pool += 26;
    if (/[0-9]/.test(pwd)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) pool += 33;
    const entropy = Math.round(pwd.length * (pool > 0 ? Math.log2(pool) : 0));
    if (entropyEl) entropyEl.textContent = `${entropy} bits`;
    if (crackTimeEl) {
      const combinations = Math.pow(pool, pwd.length);
      const seconds = combinations / (1e11 * 2);
      crackTimeEl.textContent = formatCrackTime(seconds);
    }

    if (pwd.length < 6 || score <= 1) {
      if (bar) {
        bar.style.width = '25%';
        bar.className = 'h-full bg-red-500 transition-all duration-300';
      }
      if (text) {
        text.textContent = 'Weak (Easy to guess or too short)';
        text.className = 'text-xs text-red-400 font-bold';
      }
    } else if (score === 2 || (pwd.length < 10 && !hasSym)) {
      if (bar) {
        bar.style.width = '55%';
        bar.className = 'h-full bg-amber-400 transition-all duration-300';
      }
      if (text) {
        text.textContent = 'Medium (Acceptable, can be improved)';
        text.className = 'text-xs text-amber-400 font-bold';
      }
    } else if (score === 3 || (score === 4 && pwd.length < 12)) {
      if (bar) {
        bar.style.width = '80%';
        bar.className = 'h-full bg-cyan-400 transition-all duration-300';
      }
      if (text) {
        text.textContent = 'Strong (Safe & resilient against attacks)';
        text.className = 'text-xs text-cyan-400 font-bold';
      }
    } else {
      if (bar) {
        bar.style.width = '100%';
        bar.className = 'h-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)] transition-all duration-300';
      }
      if (text) {
        text.textContent = 'Top-Class / Excellent (Super Secure & Impenetrable)';
        text.className = 'text-xs text-emerald-400 font-bold';
      }
    }

    // Deep Backend Password Analysis Sync (Debounced 300ms)
    clearTimeout(pwdBackendTimer);
    if (pwd.length > 0) {
      pwdBackendTimer = setTimeout(async () => {
        try {
          const res = await fetch('/api/password/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: pwd })
          });
          if (res.ok) {
            const data = await res.json();
            if (data.success && data.analysis) {
              if (entropyEl && data.analysis.entropy !== undefined) {
                entropyEl.textContent = `${data.analysis.entropy} bits`;
              }
              if (crackTimeEl && data.analysis.crackTimeDisplay) {
                crackTimeEl.textContent = data.analysis.crackTimeDisplay;
              }
            }
          }
        } catch (err) {
          // Silent fallback to client-side
        }
      }, 300);
    }
  });
}

function formatCrackTime(seconds) {
  if (seconds < 1) return '< 1 millisecond';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 31536000 * 1000) return `${Math.round(seconds / 31536000)} years`;
  return 'Centuries+';
}

// Copy to Clipboard Utility (with fallback for non-HTTPS local preview contexts)
function copyToClipboard(text) {
  const onCopied = () => {
    AudioFX.click();
    showToast('Hash copied to clipboard!', 'success');
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onCopied).catch(() => {
      try {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        onCopied();
      } catch (_) {
        showToast('Failed to copy to clipboard.', 'error');
      }
    });
  } else {
    try {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      onCopied();
    } catch (_) {
      showToast('Failed to copy to clipboard.', 'error');
    }
  }
}

// Toast Notification
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  let borderClass = 'border-cyan-500 bg-slate-900/95 text-cyan-300';
  let icon = 'fa-info-circle text-cyan-400';

  if (type === 'success') {
    borderClass = 'border-emerald-500 bg-slate-900/95 text-emerald-300';
    icon = 'fa-check-circle text-emerald-400';
  } else if (type === 'warning') {
    borderClass = 'border-amber-500 bg-slate-900/95 text-amber-300';
    icon = 'fa-triangle-exclamation text-amber-400';
  } else if (type === 'error') {
    borderClass = 'border-red-500 bg-slate-900/95 text-red-300';
    icon = 'fa-skull-crossbones text-red-400';
  }

  toast.className = `border px-4 py-3 rounded shadow-2xl flex items-center gap-3 text-xs font-semibold backdrop-blur-md transition-all duration-300 transform translate-y-2 opacity-0 ${borderClass}`;
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;

  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

