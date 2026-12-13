(function () {
  "use strict";

  const STORAGE_KEY = "misaruuh_birthday_config";

  function loadConfig() {
    const base = window.BIRTHDAY_CONFIG || {};
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...base,
          ...parsed,
          song: { ...(base.song || {}), ...(parsed.song || {}) },
          envelope: { ...(base.envelope || {}), ...(parsed.envelope || {}) },
          letter: { ...(base.letter || {}), ...(parsed.letter || {}) },
          toast: { ...(base.toast || {}), ...(parsed.toast || {}) },
          finalSection: { ...(base.finalSection || {}), ...(parsed.finalSection || {}) }
        };
      }
    } catch (_err) {
      // Ignorar si localStorage no está disponible
    }
    return base;
  }

  const config = loadConfig();

  // ==================== INICIALIZACIÓN DE TEXTOS ====================
  function hydrateContent() {
    document.getElementById("intro-recipient").textContent = config.recipientName || "saruuuh";

    const senderEl = document.getElementById("intro-sender");
    const senderText = (config.senderName || "").trim();
    if (senderText) {
      senderEl.textContent = `de ${senderText}`;
      senderEl.classList.remove("hidden");
    } else {
      senderEl.textContent = "";
      senderEl.classList.add("hidden");
    }

    document.getElementById("hero-headline").textContent = config.headline || "";
    document.getElementById("hero-date").textContent = config.eventDate || "";

    const coupleEl = document.getElementById("couple-title");
    const coupleText = (config.coupleTitle || "").trim();
    if (coupleText) {
      coupleEl.textContent = coupleText;
      coupleEl.classList.remove("hidden");
    } else {
      coupleEl.textContent = "";
      coupleEl.classList.add("hidden");
    }

    document.getElementById("cassette-title").textContent = config.song?.cassetteLabel || "Nuestra canción";
    document.getElementById("cassette-hint").textContent = config.song?.cassetteHint || "Toca para ponerla";
    document.getElementById("play-hint").textContent = config.song?.playHint || "Dale al play antes de abrir la carta";
    document.getElementById("scroll-hint").textContent = config.song?.scrollHint || "Ahora sigue bajando";

    document.getElementById("seal-text").textContent = config.envelope?.sealText || "PARA TI";
    document.getElementById("envelope-prompt").textContent = config.envelope?.promptText || "Hay algo dentro para ti";
    document.getElementById("envelope-footer").textContent = config.envelope?.footerTag || "HECHO CON AMOR";

    const letterBody = document.getElementById("letter-body");
    letterBody.innerHTML = "";
    (config.letter?.paragraphs || []).forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });
    document.getElementById("letter-closing").textContent = config.letter?.closing || "";
    document.getElementById("toast-text").textContent = config.toast?.text || "";

    const finalImg = document.getElementById("final-photo");
    if (config.finalSection?.photo) {
      finalImg.src = config.finalSection.photo;
    }
    document.getElementById("final-phrase").textContent = config.finalSection?.phrase || "";
  }

  // ==================== CONFETI EN CANVAS ====================
  function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#a35638", "#c9973e", "#e8b4a0", "#f4d58d", "#8e2424", "#ffffff"];
    const pieces = Array.from({ length: 110 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 140,
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 13,
      vy: -(Math.random() * 10 + 4),
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      alpha: 1
    }));

    let frame = 0;
    function tick() {
      frame += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.26;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        if (frame > 55) {
          p.alpha = Math.max(0, p.alpha - 0.02);
        }
        if (p.alpha > 0 && p.y < canvas.height + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.6);
          ctx.restore();
        }
      });

      if (alive) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    requestAnimationFrame(tick);
  }

  // ==================== EFECTOS DE SONIDO (WEB AUDIO) ====================
  let sharedAudioCtx = null;

  function getAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  function playNoiseBurst(ctx, duration, filterFreq, gainPeak, startOffset = 0) {
    const sampleRate = ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (frameCount * 0.35));
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + startOffset);
    filter.Q.setValueAtTime(1.2, ctx.currentTime + startOffset);

    const gain = ctx.createGain();
    const startTime = ctx.currentTime + startOffset;
    gain.gain.setValueAtTime(gainPeak, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
  }

  function playCandleSound(candleIndex) {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      // Chispa suave de encendido + nota ascendente cálida
      playNoiseBurst(ctx, 0.08, 2200, 0.07);

      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const freq = scale[candleIndex % scale.length];
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (_err) {
      // Ignorar si el navegador bloquea audio
    }
  }

  function playConfettiSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;

      // Estallido de confeti ("pop!")
      playNoiseBurst(ctx, 0.16, 1400, 0.22);

      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = "sine";
      popOsc.frequency.setValueAtTime(190, now);
      popOsc.frequency.exponentialRampToValueAtTime(55, now + 0.11);
      popGain.gain.setValueAtTime(0.24, now);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      popOsc.connect(popGain);
      popGain.connect(ctx.destination);
      popOsc.start(now);
      popOsc.stop(now + 0.13);

      // Arpegio festivo brillante
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      fanfare.forEach((freq, idx) => {
        const start = now + 0.04 + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    } catch (_err) {
      // Ignorar si el navegador bloquea audio
    }
  }

  // ==================== PANTALLA 1: 6 VELAS Y CORAZÓN ====================
  function initCandlesIntro() {
    const TOTAL_CANDLES = 6;
    const candlesRow = document.getElementById("candles-row");
    const promptEl = document.getElementById("candle-prompt");
    const heartBtn = document.getElementById("heart-btn");
    const introScreen = document.getElementById("intro-screen");
    const experienceScreen = document.getElementById("experience-screen");

    const prompts = config.candlePrompts || [
      "Toca el corazón",
      "Otra vez",
      "Algo se está encendiendo...",
      "Sigue, que esto se calienta",
      "Un poquito más",
      "No pares ahora",
      "¡La última vez!"
    ];

    candlesRow.innerHTML = "";
    const candleEls = [];
    for (let i = 0; i < TOTAL_CANDLES; i += 1) {
      const candle = document.createElement("div");
      candle.className = "candle";
      candle.innerHTML = `
        <div class="candle-flame"></div>
        <div class="candle-wick"></div>
        <div class="candle-body"></div>
      `;
      candlesRow.appendChild(candle);
      candleEls.push(candle);
    }

    let litCount = 0;
    promptEl.textContent = prompts[0] || "Toca el corazón";

    heartBtn.addEventListener("click", () => {
      heartBtn.classList.add("pulse");
      setTimeout(() => heartBtn.classList.remove("pulse"), 180);

      if (litCount < TOTAL_CANDLES) {
        candleEls[litCount].classList.add("lit");
        playCandleSound(litCount);
        litCount += 1;
        promptEl.textContent = prompts[litCount] || prompts[prompts.length - 1];
        return;
      }

      // 7.º toque: explosión de confeti con sonido y transición a la experiencia
      heartBtn.disabled = true;
      playConfettiSound();
      launchConfetti();
      introScreen.classList.add("fade-out");

      setTimeout(() => {
        introScreen.classList.add("hidden");
        experienceScreen.classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "instant" });
        initRevealObserver();
      }, 550);
    });
  }

  // ==================== CARRUSEL DE 3 FOTOS ====================
  function initPhotoCarousel() {
    const slidesContainer = document.getElementById("photo-slides");
    const dotsContainer = document.getElementById("photo-dots");
    const prevBtn = document.getElementById("photo-prev");
    const nextBtn = document.getElementById("photo-next");

    const photos = (config.photos && config.photos.length > 0)
      ? config.photos
      : ["assets/photo-1.jpg", "assets/photo-2.jpg", "assets/photo-3.jpg"];

    slidesContainer.innerHTML = "";
    dotsContainer.innerHTML = "";

    const slides = [];
    const dots = [];
    let current = 0;
    let timer = null;

    photos.forEach((src, index) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = `Recuerdo ${index + 1}`;
      img.className = index === 0 ? "photo-slide active" : "photo-slide";
      slidesContainer.appendChild(img);
      slides.push(img);

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = index === 0 ? "photo-dot active" : "photo-dot";
      dot.setAttribute("aria-label", `Ver foto ${index + 1}`);
      dot.addEventListener("click", () => {
        goTo(index);
        resetTimer();
      });
      dotsContainer.appendChild(dot);
      dots.push(dot);
    });

    function goTo(index) {
      slides[current].classList.remove("active");
      dots[current].classList.remove("active");
      current = (index + slides.length) % slides.length;
      slides[current].classList.add("active");
      dots[current].classList.add("active");
    }

    function resetTimer() {
      if (timer) clearInterval(timer);
      if (slides.length > 1) {
        timer = setInterval(() => goTo(current + 1), 4500);
      }
    }

    prevBtn.addEventListener("click", () => {
      goTo(current - 1);
      resetTimer();
    });

    nextBtn.addEventListener("click", () => {
      goTo(current + 1);
      resetTimer();
    });

    resetTimer();
  }

  // ==================== CASETE Y REPRODUCTOR DE CANCIÓN ====================
  function playBirthdayMelody(onStateChange) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const notes = [
      [261.63, 0.32], [261.63, 0.22], [293.66, 0.45], [261.63, 0.45], [349.23, 0.45], [329.63, 0.8],
      [261.63, 0.32], [261.63, 0.22], [293.66, 0.45], [261.63, 0.45], [392.0, 0.45], [349.23, 0.8],
      [261.63, 0.32], [261.63, 0.22], [523.25, 0.45], [440.0, 0.45], [349.23, 0.45], [329.63, 0.45], [293.66, 0.8],
      [466.16, 0.32], [466.16, 0.22], [440.0, 0.45], [349.23, 0.45], [392.0, 0.45], [349.23, 0.9]
    ];

    let stopped = false;
    let time = ctx.currentTime + 0.05;

    notes.forEach(([freq, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.exponentialRampToValueAtTime(0.14, time + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + dur + 0.02);
      time += dur + 0.04;
    });

    const totalMs = (time - ctx.currentTime) * 1000;
    const endTimer = setTimeout(() => {
      if (!stopped && onStateChange) onStateChange(false);
    }, totalMs);

    return () => {
      stopped = true;
      clearTimeout(endTimer);
      ctx.close().catch(() => {});
    };
  }

  function initCassettePlayer() {
    const cassetteBtn = document.getElementById("cassette-btn");
    const playerBox = document.getElementById("music-player-box");
    const embedContainer = document.getElementById("music-embed-container");
    let initialized = false;
    let stopMelody = null;

    cassetteBtn.addEventListener("click", () => {
      const isHidden = playerBox.classList.contains("hidden");
      if (isHidden) {
        playerBox.classList.remove("hidden");
        cassetteBtn.setAttribute("aria-expanded", "true");
        cassetteBtn.classList.add("playing");
      } else {
        playerBox.classList.add("hidden");
        cassetteBtn.setAttribute("aria-expanded", "false");
        cassetteBtn.classList.remove("playing");
        if (stopMelody) {
          stopMelody();
          stopMelody = null;
        }
        return;
      }

      if (initialized) return;
      initialized = true;

      const song = config.song || {};
      if (song.type === "audio" && song.audioUrl) {
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = song.audioUrl;
        embedContainer.appendChild(audio);
      } else if (song.type === "youtube" && song.youtubeId) {
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(song.youtubeId)}?rel=0`;
        iframe.title = song.cassetteLabel || "Nuestra canción";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        embedContainer.appendChild(iframe);
      } else {
        const box = document.createElement("div");
        box.className = "melody-box";
        const label = document.createElement("span");
        label.textContent = "Melodía de cumpleaños";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "melody-toggle";
        btn.textContent = "Reproducir";
        btn.addEventListener("click", () => {
          if (stopMelody) {
            stopMelody();
            stopMelody = null;
            btn.textContent = "Reproducir";
          } else {
            btn.textContent = "Detener";
            stopMelody = playBirthdayMelody((playing) => {
              if (!playing) {
                stopMelody = null;
                btn.textContent = "Reproducir";
              }
            });
          }
        });
        box.appendChild(label);
        box.appendChild(btn);
        embedContainer.appendChild(box);
      }
    });
  }

  // ==================== SOBRE CON SELLO DE LACRE Y CARTA ====================
  function initEnvelopeLetter() {
    const sealBtn = document.getElementById("wax-seal-btn");
    const envelopeWrapper = document.getElementById("envelope-wrapper");
    const letterPaper = document.getElementById("letter-paper");

    sealBtn.addEventListener("click", () => {
      envelopeWrapper.classList.add("opening");
      setTimeout(() => {
        envelopeWrapper.classList.add("hidden");
        letterPaper.classList.remove("hidden");
      }, 360);
    });
  }

  // ==================== NOTA DE VOZ OPCIONAL ====================
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  function initVoiceNote() {
    const box = document.getElementById("voice-note-box");
    const voiceUrl = config.finalSection?.voiceNoteUrl;
    if (!voiceUrl) {
      box.classList.add("hidden");
      return;
    }

    const barsEl = document.getElementById("voice-bars");
    const playBtn = document.getElementById("voice-play-btn");
    const playIcon = document.getElementById("voice-play-icon");
    const timeEl = document.getElementById("voice-time");

    const barHeights = [28, 45, 72, 55, 88, 60, 40, 82, 95, 65, 48, 76, 90, 52, 38, 70, 85, 58, 42, 74, 62, 46, 80, 50, 36, 66, 44, 30];
    barsEl.innerHTML = "";
    const barEls = barHeights.map((h) => {
      const bar = document.createElement("span");
      bar.className = "voice-bar";
      bar.style.height = `${h}%`;
      barsEl.appendChild(bar);
      return bar;
    });

    function updateProgress(ratio) {
      const activeCount = Math.round(ratio * barEls.length);
      barEls.forEach((bar, idx) => {
        bar.classList.toggle("active", idx < activeCount);
      });
    }

    if (voiceUrl === "demo") {
      let playing = false;
      let elapsed = 0;
      const duration = 12;
      let interval = null;

      timeEl.textContent = formatTime(duration);

      playBtn.addEventListener("click", () => {
        playing = !playing;
        playIcon.textContent = playing ? "❚❚" : "▶";

        if (playing) {
          interval = setInterval(() => {
            elapsed += 0.2;
            if (elapsed >= duration) {
              elapsed = 0;
              playing = false;
              clearInterval(interval);
              playIcon.textContent = "▶";
              timeEl.textContent = formatTime(duration);
              updateProgress(0);
              return;
            }
            timeEl.textContent = formatTime(Math.ceil(duration - elapsed));
            updateProgress(elapsed / duration);
          }, 200);
        } else {
          clearInterval(interval);
        }
      });
      return;
    }

    // Audio real (.mp3 / .wav / dataURL)
    const audio = new Audio(voiceUrl);
    audio.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(audio.duration)) {
        timeEl.textContent = formatTime(audio.duration);
      }
    });

    audio.addEventListener("timeupdate", () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        updateProgress(audio.currentTime / audio.duration);
        timeEl.textContent = formatTime(Math.max(0, audio.duration - audio.currentTime));
      }
    });

    audio.addEventListener("ended", () => {
      playIcon.textContent = "▶";
      updateProgress(0);
      if (Number.isFinite(audio.duration)) {
        timeEl.textContent = formatTime(audio.duration);
      }
    });

    playBtn.addEventListener("click", () => {
      if (audio.paused) {
        audio.play().catch(() => {});
        playIcon.textContent = "❚❚";
      } else {
        audio.pause();
        playIcon.textContent = "▶";
      }
    });
  }

  // ==================== ÁLBUM DE MOMENTOS & LIGHTBOX ====================
  function initAlbum() {
    const section = document.getElementById("album-section");
    const grid = document.getElementById("album-grid");
    const filtersEl = document.getElementById("album-filters");
    const items = Array.isArray(config.album) ? config.album : [];

    if (!section || !grid || items.length === 0) {
      if (section) section.classList.add("hidden");
      return;
    }

    document.getElementById("album-title").textContent = config.albumTitle || "Álbum de Momentos";
    document.getElementById("album-subtitle").textContent =
      config.albumSubtitle || "Explora tus recuerdos a tu ritmo";

    const imageCount = items.filter((i) => i.type === "image").length;
    const videoCount = items.filter((i) => i.type === "video").length;
    const filterButtons = filtersEl.querySelectorAll(".album-filter-btn");
    filterButtons.forEach((btn) => {
      if (btn.dataset.filter === "all") btn.textContent = `Todos (${items.length})`;
      if (btn.dataset.filter === "image") btn.textContent = `Fotos (${imageCount})`;
      if (btn.dataset.filter === "video") btn.textContent = `Videos (${videoCount})`;
    });

    // Progreso de recuerdos descubiertos
    const discovered = new Set([0]);
    const progressTextEl = document.getElementById("album-progress-text");
    const progressPctEl = document.getElementById("album-progress-pct");
    const progressFillEl = document.getElementById("album-progress-fill");

    function markDiscovered(globalIndex) {
      if (globalIndex < 0 || globalIndex >= items.length) return;
      discovered.add(globalIndex);
      const count = discovered.size;
      const pct = Math.round((count / items.length) * 100);
      progressTextEl.textContent = `Has descubierto ${count} de ${items.length} recuerdos`;
      progressPctEl.textContent = `${pct}%`;
      progressFillEl.style.width = `${pct}%`;
    }

    // Lightbox compartido
    const lightbox = document.getElementById("media-lightbox");
    const stage = document.getElementById("lightbox-stage");
    const counterEl = document.getElementById("lightbox-counter");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");

    let lightboxList = items;
    let activeIdx = 0;

    function clearStageVideo() {
      const vid = stage.querySelector("video");
      if (vid) {
        vid.pause();
        vid.removeAttribute("src");
        vid.load();
      }
      stage.innerHTML = "";
    }

    function renderLightbox() {
      clearStageVideo();
      const item = lightboxList[activeIdx];
      if (!item) return;

      const globalIdx = items.indexOf(item);
      if (globalIdx !== -1) markDiscovered(globalIdx);

      if (item.type === "video") {
        const video = document.createElement("video");
        video.src = item.src;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        stage.appendChild(video);
      } else {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = `Recuerdo ${activeIdx + 1}`;
        stage.appendChild(img);
      }

      counterEl.textContent = `${activeIdx + 1} / ${lightboxList.length}`;
    }

    function openLightbox(list, index) {
      lightboxList = list;
      activeIdx = index;
      renderLightbox();
      lightbox.classList.remove("hidden");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      clearStageVideo();
      lightbox.classList.add("hidden");
      document.body.style.overflow = "";
    }

    function stepLightbox(delta) {
      if (lightboxList.length === 0) return;
      activeIdx = (activeIdx + delta + lightboxList.length) % lightboxList.length;
      renderLightbox();
    }

    closeBtn.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", () => stepLightbox(-1));
    nextBtn.addEventListener("click", () => stepLightbox(1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (lightbox.classList.contains("hidden")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    // Helper para crear tarjeta Polaroid reutilizable
    function createPolaroidThumb(item, labelText, onClick) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "album-card";
      card.setAttribute("aria-label", labelText);

      const thumbWrap = document.createElement("div");
      thumbWrap.className = "album-thumb-wrap";

      if (item.type === "video") {
        const video = document.createElement("video");
        video.src = item.src;
        video.muted = true;
        video.playsInline = true;
        video.preload = "metadata";
        thumbWrap.appendChild(video);

        const badge = document.createElement("span");
        badge.className = "album-video-badge";
        badge.textContent = "▶ Video";
        thumbWrap.appendChild(badge);
      } else {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = labelText;
        img.loading = "lazy";
        thumbWrap.appendChild(img);
      }

      const caption = document.createElement("span");
      caption.className = "album-card-label";
      caption.textContent = labelText;

      card.appendChild(thumbWrap);
      card.appendChild(caption);
      card.addEventListener("click", onClick);
      return card;
    }

    // ==================== MODO 1: BARAJA POLAROID ====================
    const stackEl = document.getElementById("polaroid-stack");
    const deckPrevBtn = document.getElementById("deck-prev-btn");
    const deckNextBtn = document.getElementById("deck-next-btn");
    const deckSurpriseBtn = document.getElementById("deck-surprise-btn");
    let deckIndex = 0;

    function buildDeckCard(item, index, roleClass) {
      const card = document.createElement("div");
      card.className = `polaroid-deck-card ${roleClass}`;

      const media = document.createElement("div");
      media.className = "polaroid-deck-media";

      if (item.type === "video") {
        const video = document.createElement("video");
        video.src = item.src;
        video.muted = true;
        video.playsInline = true;
        video.preload = "metadata";
        media.appendChild(video);

        const badge = document.createElement("span");
        badge.className = "album-video-badge";
        badge.textContent = "▶ Video";
        media.appendChild(badge);
      } else {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = `Recuerdo ${index + 1}`;
        media.appendChild(img);
      }

      const caption = document.createElement("div");
      caption.className = "polaroid-deck-caption";
      const title = document.createElement("span");
      title.className = "polaroid-caption-title";
      title.textContent = `Recuerdo #${String(index + 1).padStart(2, "0")}`;

      const pill = document.createElement("span");
      pill.className = "polaroid-caption-pill";
      pill.textContent = item.type === "video" ? "Ver video" : `${index + 1} / ${items.length}`;

      caption.appendChild(title);
      caption.appendChild(pill);
      card.appendChild(media);
      card.appendChild(caption);

      if (roleClass === "is-front") {
        let startX = 0;
        let currentX = 0;
        let isDragging = false;

        card.addEventListener("pointerdown", (e) => {
          startX = e.clientX;
          currentX = 0;
          isDragging = true;
          card.classList.add("dragging");
          card.setPointerCapture(e.pointerId);
        });

        card.addEventListener("pointermove", (e) => {
          if (!isDragging) return;
          currentX = e.clientX - startX;
          card.style.transform = `translateX(${currentX}px) rotate(${currentX * 0.04}deg)`;
        });

        card.addEventListener("pointerup", () => {
          if (!isDragging) return;
          isDragging = false;
          card.classList.remove("dragging");
          card.style.transform = "";

          if (Math.abs(currentX) > 65) {
            stepDeck(currentX < 0 ? 1 : -1);
          } else if (Math.abs(currentX) < 10) {
            openLightbox(items, index);
          }
        });

        card.addEventListener("pointercancel", () => {
          isDragging = false;
          card.classList.remove("dragging");
          card.style.transform = "";
        });
      }

      return card;
    }

    function renderDeck() {
      stackEl.innerHTML = "";
      markDiscovered(deckIndex);
      const back2Idx = (deckIndex + 2) % items.length;
      const back1Idx = (deckIndex + 1) % items.length;

      if (items.length > 2) stackEl.appendChild(buildDeckCard(items[back2Idx], back2Idx, "is-back-2"));
      if (items.length > 1) stackEl.appendChild(buildDeckCard(items[back1Idx], back1Idx, "is-back-1"));
      stackEl.appendChild(buildDeckCard(items[deckIndex], deckIndex, "is-front"));
    }

    function stepDeck(delta) {
      deckIndex = (deckIndex + delta + items.length) % items.length;
      renderDeck();
    }

    deckPrevBtn.addEventListener("click", () => stepDeck(-1));
    deckNextBtn.addEventListener("click", () => stepDeck(1));
    deckSurpriseBtn.addEventListener("click", () => {
      if (items.length <= 1) return;
      let rand = deckIndex;
      while (rand === deckIndex) {
        rand = Math.floor(Math.random() * items.length);
      }
      deckIndex = rand;
      renderDeck();
    });

    // ==================== MODO 2: CAPÍTULOS TEMÁTICOS ====================
    const chaptersEl = document.getElementById("album-view-chapters");
    function renderChapters() {
      const photosOnly = items.filter((i) => i.type === "image");
      const videosOnly = items.filter((i) => i.type === "video");
      const third = Math.ceil(photosOnly.length / 3);

      const chapters = [
        { title: "Capítulo I · Primeros Momentos", list: photosOnly.slice(0, third) },
        { title: "Capítulo II · Risas & Complicidad", list: photosOnly.slice(third, third * 2) },
        { title: "Capítulo III · Videos Inolvidables", list: videosOnly },
        { title: "Capítulo IV · Instantes que Atesoro", list: photosOnly.slice(third * 2) }
      ].filter((c) => c.list.length > 0);

      chaptersEl.innerHTML = "";
      chapters.forEach((chap, cIdx) => {
        const card = document.createElement("div");
        card.className = cIdx === 0 ? "chapter-card open" : "chapter-card";

        const headerBtn = document.createElement("button");
        headerBtn.type = "button";
        headerBtn.className = "chapter-header-btn";

        const thumb = document.createElement("div");
        thumb.className = "chapter-thumb";
        const firstItem = chap.list[0];
        if (firstItem.type === "video") {
          const v = document.createElement("video");
          v.src = firstItem.src;
          v.muted = true;
          v.preload = "metadata";
          thumb.appendChild(v);
        } else {
          const im = document.createElement("img");
          im.src = firstItem.src;
          im.alt = chap.title;
          thumb.appendChild(im);
        }

        const info = document.createElement("div");
        info.className = "chapter-info";
        info.innerHTML = `
          <h4 class="chapter-title">${chap.title}</h4>
          <p class="chapter-meta">${chap.list.length} recuerdos en este capítulo</p>
        `;

        const chevron = document.createElement("span");
        chevron.className = "chapter-chevron";
        chevron.textContent = "⌄";

        headerBtn.appendChild(thumb);
        headerBtn.appendChild(info);
        headerBtn.appendChild(chevron);

        const body = document.createElement("div");
        body.className = cIdx === 0 ? "chapter-body" : "chapter-body hidden";

        chap.list.forEach((item, idx) => {
          const label = item.type === "video" ? `Video #${idx + 1}` : `Momento #${idx + 1}`;
          body.appendChild(createPolaroidThumb(item, label, () => openLightbox(chap.list, idx)));
        });

        headerBtn.addEventListener("click", () => {
          const willOpen = body.classList.contains("hidden");
          body.classList.toggle("hidden", !willOpen);
          card.classList.toggle("open", willOpen);
        });

        card.appendChild(headerBtn);
        card.appendChild(body);
        chaptersEl.appendChild(card);
      });
    }

    // ==================== MODO 3: MOSAICO POLAROID ====================
    function renderGrid(filter) {
      const filtered = filter === "all" ? items : items.filter((item) => item.type === filter);
      grid.innerHTML = "";

      filtered.forEach((item, idx) => {
        const label = item.type === "video" ? `Video #${idx + 1}` : `Momento #${idx + 1}`;
        grid.appendChild(createPolaroidThumb(item, label, () => openLightbox(filtered, idx)));
      });
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderGrid(btn.dataset.filter);
      });
    });

    // Selector de modo (Baraja / Capítulos / Mosaico)
    const modeBtns = document.querySelectorAll(".album-mode-btn");
    const views = {
      deck: document.getElementById("album-view-deck"),
      chapters: document.getElementById("album-view-chapters"),
      grid: document.getElementById("album-view-grid")
    };

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode;
        modeBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        Object.keys(views).forEach((k) => views[k].classList.toggle("hidden", k !== mode));
      });
    });

    renderDeck();
    renderChapters();
    renderGrid("all");
  }

  // ==================== ANIMACIONES DE ENTRADA AL HACER SCROLL ====================
  function initRevealObserver() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02 }
    );

    items.forEach((el) => observer.observe(el));
  }

  // ==================== PANTALLA 0: ANILLO DE SEGURIDAD ====================
  function playUnlockSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [659.25, 987.77].forEach((freq, idx) => {
        const start = now + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.15, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.38);
      });
    } catch (_err) {}
  }

  function initSecurityGate() {
    const gate = document.getElementById("security-gate");
    const slotsWrap = document.getElementById("security-slots");
    const slots = Array.from(document.querySelectorAll("#security-slots .letter-slot"));
    const feedback = document.getElementById("security-feedback");
    const foreverScreen = document.getElementById("forever-transition");
    const introScreen = document.getElementById("intro-screen");

    if (!gate || slots.length === 0) return;

    const ANSWER = "NEGRO";
    let locked = false;

    function checkWord() {
      const word = slots.map((s) => s.value.trim().toUpperCase()).join("");
      if (word.length < ANSWER.length || locked) return;

      if (word === ANSWER) {
        locked = true;
        slots.forEach((s) => {
          s.classList.remove("invalid");
          s.classList.add("valid");
          s.disabled = true;
        });
        feedback.textContent = "✓ ¡Correcto!";
        feedback.className = "security-feedback is-valid";
        playUnlockSound();

        // 1. Mostrar pantalla negra con "Por siempreee"
        setTimeout(() => {
          gate.classList.add("fade-out");
          foreverScreen.classList.remove("hidden");
          requestAnimationFrame(() => {
            foreverScreen.classList.add("is-visible");
          });
        }, 700);

        // 2. Transición suave hacia las velitas
        setTimeout(() => {
          gate.classList.add("hidden");
          introScreen.classList.add("fade-in-start");
          introScreen.classList.remove("hidden");
          foreverScreen.classList.remove("is-visible");

          requestAnimationFrame(() => {
            introScreen.classList.remove("fade-in-start");
          });

          setTimeout(() => {
            foreverScreen.classList.add("hidden");
          }, 800);
        }, 2800);
      } else {
        slots.forEach((s) => s.classList.add("invalid"));
        slotsWrap.classList.add("shake");
        feedback.textContent = "Mmm... intenta de nuevo";
        feedback.className = "security-feedback is-error";

        setTimeout(() => {
          slotsWrap.classList.remove("shake");
          slots.forEach((s) => {
            s.value = "";
            s.classList.remove("filled", "invalid");
          });
          feedback.textContent = "";
          feedback.className = "security-feedback";
          slots[0].focus();
        }, 850);
      }
    }

    slots.forEach((slot, idx) => {
      slot.addEventListener("input", (e) => {
        if (locked) return;
        const clean = e.target.value.replace(/[^a-zA-ZñÑ]/g, "").toUpperCase();
        e.target.value = clean.slice(0, 1);
        e.target.classList.toggle("filled", Boolean(e.target.value));

        if (e.target.value && idx < slots.length - 1) {
          slots[idx + 1].focus();
        }
        checkWord();
      });

      slot.addEventListener("keydown", (e) => {
        if (locked) return;
        if (e.key === "Backspace" && !slot.value && idx > 0) {
          slots[idx - 1].focus();
          slots[idx - 1].value = "";
          slots[idx - 1].classList.remove("filled");
        }
      });

      slot.addEventListener("paste", (e) => {
        if (locked) return;
        const pasted = (e.clipboardData?.getData("text") || "")
          .replace(/[^a-zA-ZñÑ]/g, "")
          .toUpperCase()
          .slice(0, slots.length);
        if (pasted.length > 1) {
          e.preventDefault();
          pasted.split("").forEach((ch, i) => {
            if (slots[i]) {
              slots[i].value = ch;
              slots[i].classList.add("filled");
            }
          });
          const nextIdx = Math.min(pasted.length, slots.length - 1);
          slots[nextIdx].focus();
          checkWord();
        }
      });
    });

    setTimeout(() => {
      if (!gate.classList.contains("hidden")) slots[0].focus();
    }, 200);
  }

  // ==================== PANTALLA -1: REGALO DE BIENVENIDA ====================
  function initWelcomeGift() {
    const welcome = document.getElementById("welcome-gift-screen");
    const openBtn = document.getElementById("open-gift-btn");
    const msgEl = document.getElementById("welcome-gift-msg");
    const gate = document.getElementById("security-gate");
    const firstSlot = document.querySelector("#security-slots .letter-slot");

    if (!welcome || !openBtn || !gate) return;

    openBtn.addEventListener("click", () => {
      openBtn.disabled = true;
      playUnlockSound();
      msgEl.textContent = "No te apresures, primero te pondremos a prueba";

      setTimeout(() => {
        welcome.classList.add("fade-out");
        setTimeout(() => {
          welcome.classList.add("hidden");
          gate.classList.remove("hidden");
          firstSlot?.focus();
        }, 480);
      }, 1650);
    });
  }

  // ==================== BÚSQUEDA DE LOS 2 REGALOS ====================
  function normalizeLetters(str) {
    return (str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-ZñÑ]/g, "")
      .toUpperCase();
  }

  function initGiftsHunt() {
    const statusTitle = document.getElementById("gifts-status-title");
    const btn1 = document.getElementById("gift-btn-1");
    const btn2 = document.getElementById("gift-btn-2");
    const hint1 = document.getElementById("gift-hint-1");
    const hint2 = document.getElementById("gift-hint-2");
    const notesBox = document.getElementById("gift-unlocked-notes");

    const modal = document.getElementById("gift-modal");
    const closeBtn = document.getElementById("gift-modal-close");
    const badgeEl = document.getElementById("gift-modal-badge");
    const questionEl = document.getElementById("gift-modal-question");
    const clueEl = document.getElementById("gift-modal-clue");
    const inputsContainer = document.getElementById("gift-modal-inputs");
    const feedbackEl = document.getElementById("gift-modal-feedback");
    const rewardEl = document.getElementById("gift-modal-reward");

    if (!modal || !btn1 || !btn2) return;

    const gifts = {
      1: {
        badge: "Regalo 1 · Anillo de seguridad",
        question: "¿Cuál es el apodo que solo me dices tú a mí?",
        clue: "",
        parts: [{ type: "slots", answer: "TITO" }],
        reward: "¡Felicidades! Tu regalo se encuentra en el bifét de la sala, en la parte de abajo.",
        unlocked: false
      },
      2: {
        badge: "Regalo 2 · Último anillo de seguridad",
        question: "¿Cuál fue la melodía que aprendimos a tocar en piano jajajaj?",
        clue: "Pista: completa el nombre de la melodía",
        parts: [
          { type: "slots", answer: "HIMNO" },
          { type: "fixed", text: "DE LA" },
          { type: "slots", answer: "ALEGRIA" }
        ],
        reward: "¡Felicidades! Tu último regalo está en el arbolito de Navidad.",
        unlocked: false
      }
    };

    function updateSummary() {
      const done1 = gifts[1].unlocked;
      const done2 = gifts[2].unlocked;

      if (done1) {
        btn1.classList.add("unlocked");
        hint1.textContent = "✓ Descubierto";
      }
      if (done2) {
        btn2.classList.add("unlocked");
        hint2.textContent = "✓ Descubierto";
      }

      if (done1 && done2) {
        statusTitle.textContent = "¡Descubriste todos tus regalos!";
      } else if (done1 || done2) {
        statusTitle.textContent = "¡Vamos, el último regalo!";
      } else {
        statusTitle.textContent = "Aún faltan 2 regalos más por descubrir";
      }

      notesBox.innerHTML = "";
      [1, 2].forEach((id) => {
        if (gifts[id].unlocked) {
          const pill = document.createElement("div");
          pill.className = "gift-note-pill";
          pill.textContent = `Regalo ${id}: ${gifts[id].reward}`;
          notesBox.appendChild(pill);
        }
      });
      notesBox.classList.toggle("hidden", !done1 && !done2);
    }

    function closeModal() {
      modal.classList.add("hidden");
      document.body.style.overflow = "";
    }

    function openGiftModal(giftId) {
      const gift = gifts[giftId];
      if (!gift) return;

      badgeEl.textContent = gift.badge;
      questionEl.textContent = gift.question;
      if (gift.clue) {
        clueEl.textContent = gift.clue;
        clueEl.classList.remove("hidden");
      } else {
        clueEl.classList.add("hidden");
      }

      inputsContainer.innerHTML = "";
      feedbackEl.textContent = "";
      feedbackEl.className = "security-feedback";
      rewardEl.textContent = "";
      rewardEl.classList.add("hidden");

      const allSlots = [];
      const rowEls = [];
      const expectedFull = gift.parts
        .filter((p) => p.type === "slots")
        .map((p) => p.answer)
        .join("");

      gift.parts.forEach((part) => {
        if (part.type === "fixed") {
          const span = document.createElement("span");
          span.className = "gift-fixed-connector";
          span.textContent = part.text;
          inputsContainer.appendChild(span);
          return;
        }

        const row = document.createElement("div");
        row.className = "gift-slots-row";
        rowEls.push(row);

        part.answer.split("").forEach((ch, letterIdx) => {
          const input = document.createElement("input");
          input.type = "text";
          input.maxLength = 1;
          input.className = "letter-slot";
          input.autocomplete = "off";
          input.autocapitalize = "characters";
          input.setAttribute("aria-label", `Letra ${allSlots.length + 1}`);
          if (gift.unlocked) {
            input.value = ch;
            input.classList.add("filled", "valid");
            input.disabled = true;
          }
          row.appendChild(input);
          allSlots.push(input);
        });

        inputsContainer.appendChild(row);
      });

      if (gift.unlocked) {
        feedbackEl.textContent = "✓ ¡Correcto!";
        feedbackEl.className = "security-feedback is-valid";
        rewardEl.textContent = gift.reward;
        rewardEl.classList.remove("hidden");
      } else {
        let locked = false;

        function checkAnswer() {
          const typed = allSlots.map((s) => normalizeLetters(s.value)).join("");
          if (typed.length < expectedFull.length || locked) return;

          if (typed === expectedFull) {
            locked = true;
            gift.unlocked = true;
            allSlots.forEach((s) => {
              s.classList.remove("invalid");
              s.classList.add("valid");
              s.disabled = true;
            });
            feedbackEl.textContent = "✓ ¡Correcto!";
            feedbackEl.className = "security-feedback is-valid";
            rewardEl.textContent = gift.reward;
            rewardEl.classList.remove("hidden");

            if (giftId === 2) {
              playConfettiSound();
              launchConfetti();
            } else {
              playUnlockSound();
            }
            updateSummary();
          } else {
            allSlots.forEach((s) => s.classList.add("invalid"));
            rowEls.forEach((r) => r.classList.add("shake"));
            feedbackEl.textContent = "Mmm... intenta de nuevo";
            feedbackEl.className = "security-feedback is-error";

            setTimeout(() => {
              rowEls.forEach((r) => r.classList.remove("shake"));
              allSlots.forEach((s) => {
                s.value = "";
                s.classList.remove("filled", "invalid");
              });
              feedbackEl.textContent = "";
              feedbackEl.className = "security-feedback";
              allSlots[0].focus();
            }, 850);
          }
        }

        allSlots.forEach((slot, idx) => {
          slot.addEventListener("input", (e) => {
            if (locked) return;
            const clean = normalizeLetters(e.target.value);
            e.target.value = clean.slice(0, 1);
            e.target.classList.toggle("filled", Boolean(e.target.value));
            if (e.target.value && idx < allSlots.length - 1) {
              allSlots[idx + 1].focus();
            }
            checkAnswer();
          });

          slot.addEventListener("keydown", (e) => {
            if (locked) return;
            if (e.key === "Backspace" && !slot.value && idx > 0) {
              allSlots[idx - 1].focus();
              allSlots[idx - 1].value = "";
              allSlots[idx - 1].classList.remove("filled");
            }
          });
        });

        setTimeout(() => allSlots[0]?.focus(), 120);
      }

      modal.classList.remove("hidden");
      document.body.style.overflow = "hidden";
    }

    btn1.addEventListener("click", () => openGiftModal(1));
    btn2.addEventListener("click", () => openGiftModal(2));
    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    updateSummary();
  }

  // ==================== ARRANQUE ====================
  hydrateContent();
  initWelcomeGift();
  initSecurityGate();
  initCandlesIntro();
  initPhotoCarousel();
  initCassettePlayer();
  initEnvelopeLetter();
  initAlbum();
  initVoiceNote();
  initGiftsHunt();
})();
