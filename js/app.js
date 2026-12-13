/**
 * ConQRiño® - Application Controller
 * Pure Vanilla JavaScript (ES6+)
 * Handles state management, dynamic DOM rendering, and full interactions
 */

(function () {
  'use strict';

  // Reference to AppData store
  const store = (typeof window !== 'undefined' && window.AppData)
    ? window.AppData
    : (typeof AppData !== 'undefined' ? AppData : (typeof global !== 'undefined' && global.AppData ? global.AppData : {}));

  // Application State
  const state = {
    stage: 'gift',  // Step 1: "Tienes un regalo"
    loadProgress: 0,
    isPlaying: false,
    activeGalleryFilter: 'all',
    activeTimelineFilter: 'all',
    lightboxIndex: 0,
    filteredGalleryItems: [],
    audioContext: null,
    audioInterval: null,
    audioElement: null,     // HTML5 Audio instance for the song player
    fadeInterval: null,     // interval handle for volume fade-in
    timelineAudio: null,    // HTML5 Audio instance for timeline event discs
    activeTimelineAudioId: null,
    revealedTimelineSongs: new Set(),
    letterAudio: null,      // HTML5 Audio instance for final letter message
    isLetterPlaying: false
  };

  // Cached DOM elements
  const elements = {};

  function cacheElements() {
    elements.appRoot = document.getElementById('app-root');
    elements.lightboxModal = document.getElementById('lightbox-modal');
    elements.lightboxImg = document.getElementById('lightbox-img');
    elements.lightboxCounter = document.getElementById('lightbox-counter');
    elements.lightboxCaption = document.getElementById('lightbox-caption');
    elements.lightboxClose = document.getElementById('lightbox-close');
    elements.lightboxPrev = document.getElementById('lightbox-prev');
    elements.lightboxNext = document.getElementById('lightbox-next');
    elements.memoryModal = document.getElementById('memory-modal');
    elements.memoryModalBody = document.getElementById('memory-modal-body');
    elements.memoryModalClose = document.getElementById('memory-modal-close');
    elements.toastContainer = document.getElementById('toast-container');
    elements.particlesCanvas = document.getElementById('particles-canvas');
  }

  /**
   * Helper to retrieve Spanish dataset
   */
  function t() {
    return store.translations.es;
  }

  /**
   * Calculates days elapsed since start date
   */
  function calculateDaysTogether() {
    const start = new Date(store.meta.startDate);
    const now = new Date();
    const diffTime = Math.abs(now - start);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Toast notification helper
   */
  function showToast(message, duration = 3000) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  /* ==========================================================================
     Romantic Ambient Synthesizer (Web Audio API)
     Plays sweet mellow chord progression without requiring external MP3s
     ========================================================================== */
  function getAudioContext() {
    if (!state.audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        state.audioContext = new AudioCtx();
      }
    }
    if (state.audioContext && state.audioContext.state === 'suspended') {
      state.audioContext.resume();
    }
    return state.audioContext;
  }

  function playTone(freq, type = 'sine', duration = 0.8, gainVal = 0.08) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio note error:', e);
    }
  }

  /* ==========================================================================
     Audio helpers – HTML5 Audio with fade-in
     ========================================================================== */

  /** Lazy-create the audio element, attach error/ended handlers once */
  function _ensureAudio() {
    if (state.audioElement) return;
    const src = (store.nuestraCancion && store.nuestraCancion.archivoAudio)
      ? store.nuestraCancion.archivoAudio
      : 'assets/audio/song.mp3';
    state.audioElement = new Audio(src);
    state.audioElement.preload = 'metadata';
    state.audioElement.volume = 0;

    state.audioElement.addEventListener('error', () => {
      console.warn('⚠️ Archivo de audio no encontrado:', src);
      showToast('⚠️ No se encontró el archivo de audio.');
      state.isPlaying = false;
      _cancelFade();
      _updateDiscUI();
    });

    state.audioElement.addEventListener('ended', () => {
      state.isPlaying = false;
      _cancelFade();
      _updateDiscUI();
    });
  }

  /** Start volume fade-in from current → 1 over ~3.5 s */
  function _startFadeIn() {
    _cancelFade();
    const stepMs = 50;
    const totalMs = 3500;
    const stepSize = 1 / (totalMs / stepMs);

    state.fadeInterval = setInterval(() => {
      if (!state.isPlaying || !state.audioElement) { _cancelFade(); return; }
      const next = Math.min(1, (state.audioElement.volume || 0) + stepSize);
      state.audioElement.volume = next;
      if (next >= 1) _cancelFade();
    }, stepMs);
  }

  function _cancelFade() {
    if (state.fadeInterval) { clearInterval(state.fadeInterval); state.fadeInterval = null; }
  }

  /** Begin playback with fade-in – called on first user interaction */
  function startAudioWithFade() {
    _ensureAudio();
    if (state.isPlaying) return;   // already running
    state.isPlaying = true;
    state.audioElement.volume = 0;
    state.audioElement.play().catch(err => {
      console.warn('❗ No se pudo reproducir el audio:', err);
      state.isPlaying = false;
    });
    _startFadeIn();
    _updateDiscUI();
  }

  /** Toggle play / pause from the disc button */
  function toggleAudio() {
    _ensureAudio();
    state.isPlaying = !state.isPlaying;

    if (state.isPlaying) {
      _stopTimelineAudio();
      _stopLetterAudio();
      state.audioElement.play().catch(err => {
        console.warn('❗ No se pudo reproducir el audio:', err);
        showToast('⚠️ No se encontró el archivo de audio.');
        state.isPlaying = false;
      });
      if ((state.audioElement.volume || 0) < 1) _startFadeIn();
    } else {
      state.audioElement.pause();
      _cancelFade();
    }

    _updateDiscUI();
  }

  function toggleMusic() { toggleAudio(); }

  /** Stop any currently playing timeline disc audio and reset its UI */
  function _stopTimelineAudio() {
    if (state.timelineAudio) {
      state.timelineAudio.pause();
      state.timelineAudio = null;
    }
    state.activeTimelineAudioId = null;
    _updateTimelineDiscsUI();
  }

  /** Toggle play / pause for a specific timeline event disc */
  function toggleTimelineAudio(eventId) {
    const ev = t().timeline.events.find(item => item.id === eventId);
    if (!ev) return;

    // Reveal song name & author on first disc click with left-to-right fade
    if (!state.revealedTimelineSongs.has(eventId)) {
      state.revealedTimelineSongs.add(eventId);
      const subtitleEl = document.querySelector(`[data-song-subtitle-id="${eventId}"]`);
      if (subtitleEl) {
        subtitleEl.classList.add('is-revealed', 'is-animating');
      }
    }

    // Clicking the same playing disc pauses it
    if (state.activeTimelineAudioId === eventId && state.timelineAudio) {
      if (!state.timelineAudio.paused) {
        state.timelineAudio.pause();
        state.activeTimelineAudioId = null;
        _updateTimelineDiscsUI();
        return;
      }
    }

    // Pause main song if playing so only one track plays at a time
    if (state.isPlaying && state.audioElement) {
      state.audioElement.pause();
      _cancelFade();
      state.isPlaying = false;
      _updateDiscUI();
    }
    _stopLetterAudio();

    // Stop previous timeline track
    if (state.timelineAudio) {
      state.timelineAudio.pause();
      state.timelineAudio = null;
    }

    const src = ev.audioSrc || (store.nuestraCancion && store.nuestraCancion.archivoAudio) || 'assets/audio/song.mp3';
    const audio = new Audio(src);
    audio.preload = 'metadata';

    audio.addEventListener('error', () => {
      console.warn('⚠️ Archivo de audio no encontrado:', src);
      showToast('⚠️ No se encontró el archivo de audio.');
      state.activeTimelineAudioId = null;
      state.timelineAudio = null;
      _updateTimelineDiscsUI();
    });

    audio.addEventListener('ended', () => {
      state.activeTimelineAudioId = null;
      state.timelineAudio = null;
      _updateTimelineDiscsUI();
    });

    state.timelineAudio = audio;
    state.activeTimelineAudioId = eventId;
    audio.play().catch(err => {
      console.warn('❗ No se pudo reproducir el audio del recuerdo:', err);
      showToast('⚠️ No se encontró el archivo de audio.');
      state.activeTimelineAudioId = null;
      state.timelineAudio = null;
      _updateTimelineDiscsUI();
    });

    _updateTimelineDiscsUI();
  }

  /** Sync all timeline disc buttons with current activeTimelineAudioId */
  function _updateTimelineDiscsUI() {
    const playSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
    const pauseSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`;

    document.querySelectorAll('.timeline-disc-btn').forEach(btn => {
      const id = btn.getAttribute('data-event-id');
      const isPlaying = id === state.activeTimelineAudioId;
      btn.classList.toggle('is-playing', isPlaying);
      const iconEl = btn.querySelector('.timeline-disc-play-overlay');
      if (iconEl) iconEl.innerHTML = isPlaying ? pauseSvg : playSvg;
    });
  }

  /** Stop letter audio if playing and sync its button UI */
  function _stopLetterAudio() {
    if (state.letterAudio && !state.letterAudio.paused) {
      state.letterAudio.pause();
    }
    if (state.isLetterPlaying) {
      state.isLetterPlaying = false;
      _updateLetterPlayUI();
    }
  }

  /** Toggle play / pause for the final letter audio (morphs play button into heart) */
  function toggleLetterAudio() {
    if (!state.letterAudio) {
      const src = (t().letter && t().letter.audioSrc) || 'assets/audio/mensaje_final.mp4';
      const audio = new Audio(src);
      audio.preload = 'metadata';

      audio.addEventListener('error', () => {
        console.warn('⚠️ Archivo de audio de la carta no encontrado:', src);
        showToast('⚠️ No se encontró el archivo de audio.');
        state.isLetterPlaying = false;
        _updateLetterPlayUI();
      });

      audio.addEventListener('ended', () => {
        state.isLetterPlaying = false;
        _updateLetterPlayUI();
      });

      state.letterAudio = audio;
    }

    state.isLetterPlaying = !state.isLetterPlaying;

    if (state.isLetterPlaying) {
      // Pause other players so audio tracks never overlap
      if (state.isPlaying && state.audioElement) {
        state.audioElement.pause();
        _cancelFade();
        state.isPlaying = false;
        _updateDiscUI();
      }
      _stopTimelineAudio();

      state.letterAudio.play().catch(err => {
        console.warn('❗ No se pudo reproducir el audio de la carta:', err);
        showToast('⚠️ No se encontró el archivo de audio.');
        state.isLetterPlaying = false;
        _updateLetterPlayUI();
      });
    } else {
      state.letterAudio.pause();
    }

    _updateLetterPlayUI();
  }

  function _updateLetterPlayUI() {
    const btn = document.getElementById('letter-play-btn');
    if (!btn) return;
    btn.classList.toggle('is-playing', state.isLetterPlaying);
    btn.setAttribute('aria-pressed', state.isLetterPlaying ? 'true' : 'false');
    btn.setAttribute('aria-label', state.isLetterPlaying ? 'Pausar mensaje final' : 'Reproducir mensaje final');
  }

  /** Sync disc class and icons with current state.isPlaying */
  function _updateDiscUI() {
    const discWrapper = document.querySelector('.song-disc-wrapper');
    const discBtnSvg = document.getElementById('disc-play-icon');
    const eq = document.querySelector('.song-equalizer');

    if (discWrapper) discWrapper.classList.toggle('is-playing', state.isPlaying);
    if (eq) eq.classList.toggle('is-playing', state.isPlaying);

    const playSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
    const pauseSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`;
    if (discBtnSvg) discBtnSvg.innerHTML = state.isPlaying ? pauseSvg : playSvg;
  }

  /* ==========================================================================
     Dynamic Renderers
     ========================================================================== */

  /**
   * STEP 1: "Tienes un regalo" gift card screen – scroll locked
   */
  function renderGiftScreen() {
    document.body.style.overflow = 'hidden';
    const cardData = t().card;

    elements.appRoot.innerHTML = `
      <section class="screen-card" aria-label="Tienes un regalo">
        <div class="card-container">
          <div class="card-blur-glow" aria-hidden="true"></div>
          <article class="gift-card">
            <p class="card-badge">${cardData.badge}</p>
            <p class="card-to-label">${cardData.toLabel}</p>
            <h1 class="card-recipient-name">${cardData.recipient}</h1>
            <div class="card-red-divider" aria-hidden="true"></div>
            <p class="card-sender">${cardData.fromLabel} <span class="sender-name">${cardData.sender}</span> <span class="sender-heart">❤</span></p>
            <blockquote class="card-quote">${cardData.quote}</blockquote>
          </article>
        </div>
        <div class="card-cta-wrapper">
          <p class="card-cta-prompt">${cardData.ctaPrompt}</p>
          <button type="button" id="gift-open-btn" class="card-heart-btn" aria-label="${cardData.ctaAria}">
            <svg viewBox="0 0 24 24" class="card-heart-svg" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                    fill="none" stroke="#D7264E" stroke-width="1.7" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </section>
    `;

    document.getElementById('gift-open-btn').addEventListener('click', () => {
      // Start audio on first user interaction (browser autoplay policy satisfied)
      startAudioWithFade();
      state.stage = 'loader';
      state.loadProgress = 0;
      renderStage();
    });
  }

  /**
   * STEP 2: Loader / Heart Filling Screen
   */
  function renderLoaderScreen() {
    const trans = t().loader;
    // Heart viewBox is 0 0 24 24.
    // Bottom of heart is y=21.5, top is y=3. Height is ~18.5
    // As progress goes from 0 to 100, y decreases from 21.5 to 3, and height increases from 0 to 18.5
    const fillPercent = Math.min(100, Math.max(0, state.loadProgress));
    const maxHeight = 18.5;
    const currentH = (fillPercent / 100) * maxHeight;
    const currentY = 21.5 - currentH;

    elements.appRoot.innerHTML = `
      <section class="screen-loader" aria-label="Pantalla de carga interactiva">
        <div class="loader-heart-wrapper" id="loader-heart-btn" role="button" tabindex="0" title="${trans.tapHint}">
          <svg viewBox="0 0 24 24" class="loader-svg" aria-hidden="true">
            <defs>
              <clipPath id="heart-clip">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </clipPath>
              <linearGradient id="heart-fill-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#D7264E"></stop>
                <stop offset="100%" stop-color="#B01D40"></stop>
              </linearGradient>
            </defs>
            <!-- Filled liquid clipped to heart silhouette -->
            <g clip-path="url(#heart-clip)">
              <rect class="loader-heart-fill-rect" x="0" y="${currentY}" width="24" height="${currentH}" fill="url(#heart-fill-grad)"/>
            </g>
            <!-- Heart outline border -->
            <path class="loader-heart-outline" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>

        <p class="loader-text font-serif">${trans.instruction}</p>
        <div class="loader-progress-pill">
          <span>${fillPercent}%</span>
        </div>
      </section>
    `;

    // Event listener for tapping the heart
    const heartBtn = document.getElementById('loader-heart-btn');
    if (heartBtn) {
      heartBtn.addEventListener('click', onLoaderHeartTap);
      heartBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onLoaderHeartTap();
        }
      });
    }
  }

  function onLoaderHeartTap() {
    state.loadProgress += 25;
    if (state.loadProgress >= 100) {
      state.loadProgress = 100;
      renderLoaderScreen();
      setTimeout(() => {
        // Step 3: show "Abriste tu regalo"
        state.stage = 'welcome';
        renderStage();
      }, 500);
    } else {
      renderLoaderScreen();
    }
  }

  /**
   * STEP 3: "Abriste tu regalo" – welcome celebration screen
   */
  function renderWelcomeScreen() {
    const wel = t().welcome;

    elements.appRoot.innerHTML = `
      <section class="screen-welcome" aria-label="Mensaje de bienvenida">
        <h1 class="welcome-title font-serif">
          ${wel.title} <span class="welcome-heart">❤</span>
        </h1>
        <p class="welcome-subtitle font-sans">${wel.subtitle}</p>
        <button type="button" id="welcome-continue-btn" class="welcome-continue-btn">
          ${wel.continueText}
        </button>
      </section>
    `;

    function goToExperience() {
      if (state.stage !== 'welcome') return;
      state.stage = 'experience';
      // Step 4: unlock scroll and render experience starting from Section 1 (hero)
      document.body.style.overflow = 'auto';
      renderStage();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    const continueBtn = document.getElementById('welcome-continue-btn');
    if (continueBtn) continueBtn.addEventListener('click', goToExperience);

    // Auto-transition after 2.5 s if untouched
    setTimeout(goToExperience, 2500);
  }

  /**
   * SCREEN 4: Main Memories Experience (All 6 sections)
   */
  function renderExperienceScreen() {
    const data = t();
    const daysTogether = calculateDaysTogether();

    // Filter gallery items
    const galleryItems = data.gallery.items.filter(item => {
      if (state.activeGalleryFilter === 'all') return true;
      return item.category === state.activeGalleryFilter;
    });
    state.filteredGalleryItems = galleryItems;

    // Filter timeline events
    const timelineEvents = data.timeline.events.filter(ev => {
      if (state.activeTimelineFilter === 'all') return true;
      return ev.year === state.activeTimelineFilter;
    });

    // Dynamic year list for scalable timeline filters
    const timelineYears = [...new Set(data.timeline.events.map(ev => ev.year).filter(Boolean))];
    const smallPlaySvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
    const smallPauseSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`;

    elements.appRoot.innerHTML = `
      <main class="main-experience">
        <!-- Section 1: Hero Banner -->
        <section class="section-hero" id="section-hero">
          <img src="assets/img/banner_inicial.jpg" alt="${data.hero.title}" class="hero-background-img">
          <div class="hero-gradient-overlay" aria-hidden="true"></div>
          <div class="hero-content">
            <p class="hero-to-label">${data.hero.toLabel}</p>
            <h1 class="hero-recipient">${data.hero.recipient}</h1>
            <p class="hero-title">${data.hero.title}</p>
            <p class="hero-meta">${data.hero.meta}</p>
          </div>
        </section>

        <!-- Section 2: Song Player – disc only -->
        <section class="section-song" id="section-song">
          <p class="section-overtitle">${data.song.overtitle}</p>

          <div class="song-disc-wrapper ${state.isPlaying ? 'is-playing' : ''}" id="song-disc-toggle" role="button" tabindex="0" title="${state.isPlaying ? data.song.pauseAria : data.song.playAria}">
            <img src="${data.song.imagenDisco}" alt="Portada de la canción" class="song-disc-img">
            <div class="song-disc-play-btn" id="disc-play-icon">
              ${state.isPlaying
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`}
            </div>
          </div>

          <div class="song-equalizer ${state.isPlaying ? 'is-playing' : ''}" aria-hidden="true">
            <span class="eq-bar"></span><span class="eq-bar"></span>
            <span class="eq-bar"></span><span class="eq-bar"></span>
          </div>

          <h2 class="song-title-main">${(store.nuestraCancion && store.nuestraCancion.titulo) || data.song.trackTitle}</h2>
          <p class="song-artist-name">${(store.nuestraCancion && store.nuestraCancion.artista) || data.song.artist}</p>
        </section>

        <!-- Section 3: Photo Gallery Carousel -->
        <section class="section-gallery" id="section-gallery">
          <p class="section-overtitle">${data.gallery.overtitle}</p>
          <h2 class="gallery-title">${data.gallery.title}</h2>

          <!-- Filters -->
          <div class="gallery-filters" role="tablist">
            <button type="button" class="filter-pill ${state.activeGalleryFilter === 'all' ? 'active' : ''}" data-filter="all">${data.gallery.filters.all}</button>
            <button type="button" class="filter-pill ${state.activeGalleryFilter === 'trips' ? 'active' : ''}" data-filter="trips">${data.gallery.filters.trips}</button>
            <button type="button" class="filter-pill ${state.activeGalleryFilter === 'daily' ? 'active' : ''}" data-filter="daily">${data.gallery.filters.daily}</button>
            <button type="button" class="filter-pill ${state.activeGalleryFilter === 'special' ? 'active' : ''}" data-filter="special">${data.gallery.filters.special}</button>
          </div>

          <!-- Carousel Container -->
          <div class="carousel-wrapper">
            <div class="carousel-viewport" id="gallery-carousel-viewport">
              <div class="carousel-track" id="gallery-carousel-track">
                ${galleryItems.map((item, idx) => `
                  <article class="gallery-card" data-idx="${idx}" tabindex="0">
                    <img src="${item.image}" alt="${item.title}" class="gallery-card-img" loading="lazy">
                    <span class="gallery-card-badge">${item.number}</span>
                    <div class="gallery-card-overlay">
                      <p class="gallery-card-caption">${item.caption}</p>
                    </div>
                  </article>
                `).join('')}
              </div>
            </div>

            <!-- Carousel Controls -->
            <div class="carousel-controls">
              <button type="button" id="carousel-prev" class="carousel-nav-btn" aria-label="Anterior">&#10094;</button>
              <div class="carousel-dots" id="carousel-dots">
                ${galleryItems.map((_, idx) => `
                  <button type="button" class="carousel-dot ${idx === 0 ? 'active' : ''}" data-idx="${idx}" aria-label="Ir a diapositiva ${idx + 1}"></button>
                `).join('')}
              </div>
              <button type="button" id="carousel-next" class="carousel-nav-btn" aria-label="Siguiente">&#10095;</button>
            </div>
          </div>
        </section>

        <!-- Section 4: Timeline (Nuestra línea del tiempo) -->
        <section class="section-timeline" id="section-timeline">
          <p class="section-overtitle">${data.timeline.overtitle}</p>
          <h2 class="timeline-title">${data.timeline.title}</h2>

          <!-- Days Counter Card -->
          <div class="days-counter-card">
            <p class="days-counter-number" id="days-counter">${daysTogether}</p>
            <p class="days-counter-label">${data.timeline.counterLabel}</p>
            <p class="days-counter-since">${data.timeline.counterSince}</p>
          </div>

          <p class="timeline-intro-note">${data.timeline.introNote}</p>

          <!-- Timeline Filters (scalable from data.timeline.events) -->
          <div class="timeline-filters">
            <button type="button" class="filter-pill ${state.activeTimelineFilter === 'all' ? 'active' : ''}" data-year="all">${data.timeline.filterAll}</button>
            ${timelineYears.map(yr => `
              <button type="button" class="filter-pill ${state.activeTimelineFilter === yr ? 'active' : ''}" data-year="${yr}">${yr}</button>
            `).join('')}
          </div>

          <!-- Timeline Vertical Tree -->
          <div class="timeline-tree">
            <div class="timeline-vertical-line" aria-hidden="true"></div>
            ${timelineEvents.map(ev => {
          const isDiscPlaying = state.activeTimelineAudioId === ev.id;
          const isRevealed = state.revealedTimelineSongs.has(ev.id);
          const songSubtitle = [ev.songTitle, ev.songArtist].filter(Boolean).join(' · ');
          const descText = ev.description || '';
          const descHtml = descText.length > 65
            ? `${descText.slice(0, 65).trimEnd()}... <span class="timeline-see-more">Ver más</span>`
            : descText;
          return `
                <div class="timeline-item">
                  <div class="timeline-node-dot" aria-hidden="true"></div>
                  <article class="timeline-card" data-event-id="${ev.id}">
                    <button type="button"
                            class="timeline-disc-btn ${isDiscPlaying ? 'is-playing' : ''}"
                            data-event-id="${ev.id}"
                            aria-label="${isDiscPlaying ? 'Pausar' : 'Reproducir'} ${ev.songTitle || ev.title}">
                      <img src="${ev.discImage || 'assets/img/disc.jpg'}"
                           alt="${ev.songTitle || ev.title}"
                           class="timeline-card-thumb">
                      <span class="timeline-disc-play-overlay" aria-hidden="true">
                        ${isDiscPlaying ? smallPauseSvg : smallPlaySvg}
                      </span>
                    </button>
                    <div class="timeline-card-body">
                      <span class="timeline-date-badge">📅 ${ev.date}</span>
                      <h3 class="timeline-event-title">${ev.title}</h3>
                      <p class="timeline-event-desc">${descHtml}</p>
                      ${songSubtitle ? `<p class="timeline-song-subtitle ${isRevealed ? 'is-revealed' : ''}" data-song-subtitle-id="${ev.id}">🎵 ${songSubtitle}</p>` : ''}
                    </div>
                  </article>
                </div>
              `;
        }).join('')}
          </div>
        </section>

        <!-- Section 5: Love Letter (Carta) -->
        <section class="section-letter" id="section-letter">
          <div class="letter-wrapper">
            <div class="letter-header-row">
              <p class="section-overtitle" style="text-align: left; margin-bottom: 0;">${data.letter.overtitle}</p>
              <button type="button"
                      id="letter-play-btn"
                      class="letter-play-btn ${state.isLetterPlaying ? 'is-playing' : ''}"
                      aria-pressed="${state.isLetterPlaying ? 'true' : 'false'}"
                      aria-label="${state.isLetterPlaying ? 'Pausar mensaje final' : 'Reproducir mensaje final'}"
                      title="Escuchar mensaje">
                <svg class="letter-icon-play" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <polygon points="7 4 20 12 7 20 7 4"></polygon>
                </svg>
                <svg class="letter-icon-heart" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>
                </svg>
              </button>
            </div>
            <p class="letter-salutation">${data.letter.salutation}</p>
            ${data.letter.paragraphs.map(p => `
              <p class="letter-paragraph">${p}</p>
            `).join('')}
            <p class="letter-signoff">${data.letter.signoff}</p>
            <p class="letter-sender">${data.letter.sender}</p>
          </div>
        </section>

        <!-- Section 6: Closing Banner & Footer -->
        <section class="section-closing" id="section-closing">
          <img src="assets/img/banner_final.jpg" alt="Recuerdo final" class="closing-background-img">
          <div class="closing-gradient-overlay" aria-hidden="true"></div>
          
          <div class="closing-content">
            <span class="closing-heart-icon" aria-hidden="true">♥</span>
            <h2 class="closing-title">${data.closing.title}</h2>
            <p class="closing-subtitle">${data.closing.subtitle}</p>
            <p class="closing-author">${data.closing.author}</p>

            <div class="closing-actions">
              <button type="button" id="replay-btn" class="btn-secondary">${data.closing.replayBtn}</button>
            </div>
          </div>

          <footer class="site-footer">
            ${data.closing.footer}
          </footer>
        </section>
      </main>
    `;

    bindExperienceEvents();
  }

  /**
   * Bind events on Main Experience elements
   */
  function bindExperienceEvents() {
    // Music Controls (Circular Disc only)
    const songDisc = document.getElementById('song-disc-toggle');
    if (songDisc) {
      songDisc.addEventListener('click', toggleAudio);
      songDisc.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleAudio();
        }
      });
    }

    const letterPlayBtn = document.getElementById('letter-play-btn');
    if (letterPlayBtn) {
      letterPlayBtn.addEventListener('click', toggleLetterAudio);
    }

    // Gallery Filter Tabs
    const filterPills = document.querySelectorAll('.gallery-filters .filter-pill');
    filterPills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        state.activeGalleryFilter = e.target.getAttribute('data-filter');
        renderExperienceScreen();
      });
    });

    // Gallery Carousel Navigation & Pagination Dots Sync
    const viewport = document.getElementById('gallery-carousel-viewport');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dots = Array.from(document.querySelectorAll('.carousel-dot'));
    const cards = Array.from(document.querySelectorAll('.gallery-card'));
    let currentSlideIdx = 0;
    let isProgrammaticScroll = false;
    let scrollLockTimer = null;
    let scrollRaf = null;

    function setActiveDot(idx) {
      currentSlideIdx = idx;
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }

    function scrollToSlide(idx) {
      if (!viewport || !cards.length) return;
      const targetIdx = (idx + cards.length) % cards.length;
      const card = cards[targetIdx];
      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const centeredLeft = card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2;
      const targetLeft = Math.min(maxScroll, Math.max(0, centeredLeft));

      isProgrammaticScroll = true;
      clearTimeout(scrollLockTimer);
      scrollLockTimer = setTimeout(() => { isProgrammaticScroll = false; }, 500);

      setActiveDot(targetIdx);
      viewport.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }

    if (prevBtn && viewport) {
      prevBtn.addEventListener('click', () => scrollToSlide(currentSlideIdx - 1));
    }

    if (nextBtn && viewport) {
      nextBtn.addEventListener('click', () => scrollToSlide(currentSlideIdx + 1));
    }

    dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.getAttribute('data-idx'), 10);
        if (!Number.isNaN(idx)) scrollToSlide(idx);
      });
    });

    if (viewport && cards.length) {
      viewport.addEventListener('scroll', () => {
        if (isProgrammaticScroll || scrollRaf) return;
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = null;
          const viewportCenter = viewport.scrollLeft + viewport.clientWidth / 2;
          let closestIdx = 0;
          let minDist = Infinity;
          cards.forEach((card, idx) => {
            const cardCenter = card.offsetLeft + card.offsetWidth / 2;
            const dist = Math.abs(viewportCenter - cardCenter);
            if (dist < minDist) {
              minDist = dist;
              closestIdx = idx;
            }
          });
          setActiveDot(closestIdx);
        });
      }, { passive: true });
    }

    // Gallery Cards Click -> Open Lightbox
    const galleryCards = document.querySelectorAll('.gallery-card');
    galleryCards.forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-idx'), 10);
        openLightbox(idx);
      });
    });

    // Timeline Year Filters
    const timelinePills = document.querySelectorAll('.timeline-filters .filter-pill');
    timelinePills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        state.activeTimelineFilter = e.target.getAttribute('data-year');
        renderExperienceScreen();
      });
    });

    // Timeline Interactive Discs -> Play/Pause specific song without opening modal
    const timelineDiscs = document.querySelectorAll('.timeline-disc-btn');
    timelineDiscs.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const eventId = btn.getAttribute('data-event-id');
        toggleTimelineAudio(eventId);
      });
    });

    // Timeline Cards Click -> Open Memory Modal
    const timelineCards = document.querySelectorAll('.timeline-card');
    timelineCards.forEach(card => {
      card.addEventListener('click', () => {
        const eventId = card.getAttribute('data-event-id');
        openMemoryModal(eventId);
      });
    });

    // Replay Button
    const replayBtn = document.getElementById('replay-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast("✨ Con todo mi cariño");
      });
    }
  }

  /* ==========================================================================
     Lightbox & Memory Modal Helpers
     ========================================================================== */
  function openLightbox(index) {
    if (!state.filteredGalleryItems.length) return;
    state.lightboxIndex = index;
    updateLightboxContent();
    elements.lightboxModal.hidden = false;
    elements.lightboxModal.style.display = 'flex';
    elements.lightboxModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function updateLightboxContent() {
    const item = state.filteredGalleryItems[state.lightboxIndex];
    if (!item) return;

    elements.lightboxImg.src = item.image;
    elements.lightboxImg.alt = item.title;
    elements.lightboxCounter.textContent = `${state.lightboxIndex + 1} / ${state.filteredGalleryItems.length}`;
    elements.lightboxCaption.textContent = `${item.title}: ${item.caption}`;
  }

  function closeLightbox() {
    elements.lightboxModal.classList.remove('is-open');
    elements.lightboxModal.hidden = true;
    elements.lightboxModal.style.display = 'none';
    document.body.style.overflow = '';
  }

  function openMemoryModal(eventId) {
    const ev = t().timeline.events.find(e => e.id === eventId);
    if (!ev) return;

    const photoHtml = ev.discImage
      ? `<img src="${ev.discImage}" alt="${ev.title}" class="memory-modal-photo">`
      : '';

    elements.memoryModalBody.innerHTML = `
      <span class="timeline-date-badge">📅 ${ev.date}</span>
      <h2 class="timeline-event-title font-serif" style="margin-top: 8px;">${ev.title}</h2>
      <div class="card-red-divider" style="margin: 16px 0;" aria-hidden="true"></div>
      <p class="timeline-event-desc" style="font-size: 15px; line-height: 1.7;">${ev.description}</p>
      ${photoHtml}
    `;
    elements.memoryModal.hidden = false;
    elements.memoryModal.style.display = 'flex';
    elements.memoryModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeMemoryModal() {
    elements.memoryModal.classList.remove('is-open');
    elements.memoryModal.hidden = true;
    elements.memoryModal.style.display = 'none';
    document.body.style.overflow = '';
  }

  // Bind Lightbox and Memory Modal Global Events
  function bindGlobalEvents() {
    if (elements.lightboxClose) elements.lightboxClose.addEventListener('click', closeLightbox);
    if (elements.lightboxPrev) {
      elements.lightboxPrev.addEventListener('click', () => {
        state.lightboxIndex = (state.lightboxIndex - 1 + state.filteredGalleryItems.length) % state.filteredGalleryItems.length;
        updateLightboxContent();
      });
    }
    if (elements.lightboxNext) {
      elements.lightboxNext.addEventListener('click', () => {
        state.lightboxIndex = (state.lightboxIndex + 1) % state.filteredGalleryItems.length;
        updateLightboxContent();
      });
    }
    if (elements.lightboxModal) {
      elements.lightboxModal.addEventListener('click', (e) => {
        if (e.target === elements.lightboxModal) closeLightbox();
      });
    }

    if (elements.memoryModalClose) elements.memoryModalClose.addEventListener('click', closeMemoryModal);
    if (elements.memoryModal) {
      elements.memoryModal.addEventListener('click', (e) => {
        if (e.target === elements.memoryModal) closeMemoryModal();
      });
    }

    // Global ESC key to close any modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
        closeMemoryModal();
      } else if (elements.lightboxModal && elements.lightboxModal.classList.contains('is-open')) {
        if (e.key === 'ArrowLeft' && elements.lightboxPrev) elements.lightboxPrev.click();
        if (e.key === 'ArrowRight' && elements.lightboxNext) elements.lightboxNext.click();
      }
    });
  }

  /* ==========================================================================
     Floating Hearts Ambient Particle Engine (Canvas)
     ========================================================================== */
  function initAmbientParticles() {
    const canvas = elements.particlesCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;
    const particles = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    // Create 18 subtle particles
    for (let i = 0; i < 18; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 8 + 5,
        speedY: Math.random() * 0.4 + 0.2,
        swaySpeed: Math.random() * 0.02 + 0.01,
        swayDist: Math.random() * 20 + 10,
        swayOffset: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.25 + 0.1
      });
    }

    function drawHeart(cx, cy, size, opacity) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      const topCurveHeight = size * 0.3;
      ctx.moveTo(0, topCurveHeight);
      // top left curve
      ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
      // bottom left curve
      ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.4, 0, size);
      // bottom right curve
      ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.4, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
      // top right curve
      ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
      ctx.closePath();
      ctx.fillStyle = `rgba(215, 38, 78, ${opacity})`;
      ctx.fill();
      ctx.restore();
    }

    function loop() {
      ctx.clearRect(0, 0, width, height);

      particles.forEach(p => {
        p.y -= p.speedY;
        p.swayOffset += p.swaySpeed;
        const currentX = p.x + Math.sin(p.swayOffset) * p.swayDist;

        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }

        drawHeart(currentX, p.y, p.size, p.opacity);
      });

      if (typeof window !== 'undefined' && window.requestAnimationFrame) {
        window.requestAnimationFrame(loop);
      }
    }

    loop();
  }

  /**
   * Main Stage Switcher (4-step linear flow)
   */
  function renderStage() {
    switch (state.stage) {
      case 'gift':
        renderGiftScreen();
        break;
      case 'loader':
        renderLoaderScreen();
        break;
      case 'welcome':
        renderWelcomeScreen();
        break;
      case 'experience':
        document.body.style.overflow = '';
        document.body.style.overflowY = 'auto';
        renderExperienceScreen();
        break;
      default:
        renderGiftScreen();
    }
  }

  // Application bootstrap
  function init() {
    cacheElements();
    bindGlobalEvents();
    renderStage();
    initAmbientParticles();
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
