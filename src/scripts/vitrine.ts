interface CameraState {
  x: number;
  y: number;
  scale: number;
  caption: string;
}

interface ManualTransform {
  tx: number;
  ty: number;
  scale: number;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function pulseHaptic(ms = 8): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore on browsers without vibration support
  }
}

export function initArtifactReader(): void {
  const vitrine = document.querySelector<HTMLElement>('[data-vitrine]');
  const viewport = document.querySelector<HTMLElement>('[data-vitrine-viewport]');
  const stage = document.querySelector<HTMLElement>('[data-vitrine-stage]');
  const img = document.querySelector<HTMLImageElement>('[data-vitrine-image]');
  const captionEl = document.querySelector<HTMLElement>('[data-vitrine-caption]');
  const zoomEl = document.querySelector<HTMLElement>('[data-vitrine-zoom]');
  const progressEl = document.querySelector<HTMLElement>('[data-vitrine-progress]');
  const inspectBtn = document.querySelector<HTMLButtonElement>('[data-inspect-toggle]');
  const inspectLabel = document.querySelector<HTMLElement>('[data-inspect-label]');
  const resetBtn = document.querySelector<HTMLButtonElement>('[data-inspect-reset]');
  const beatEls = Array.from(document.querySelectorAll<HTMLElement>('[data-camera-beat]'));

  if (!vitrine || !viewport || !stage || !img || beatEls.length === 0) return;

  let isInspecting = false;
  let activeBeatEl: HTMLElement | null = null;
  let currentCamera: CameraState = readCameraFromEl(beatEls[0]);
  let manual: ManualTransform = { tx: 0, ty: 0, scale: 1 };

  function readCameraFromEl(el: HTMLElement): CameraState {
    return {
      x: parseFloat(el.dataset.camX ?? '0.5'),
      y: parseFloat(el.dataset.camY ?? '0.5'),
      scale: parseFloat(el.dataset.camScale ?? '1'),
      caption: el.dataset.camCaption ?? '',
    };
  }

  function updateZoomReadout(scale: number): void {
    if (zoomEl) {
      zoomEl.textContent = `${scale.toFixed(1)}×`;
    }
  }

  function applyGuidedCamera(cam: CameraState, instant = false): void {
    if (isInspecting) return;

    const w = img!.offsetWidth || 260;
    const h = img!.offsetHeight || 500;
    const tx = -(cam.x - 0.5) * w * cam.scale;
    const ty = -(cam.y - 0.5) * h * cam.scale;

    if (instant) {
      stage!.classList.add('is-manual');
      stage!.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${cam.scale})`;
      // Force layout flush before restoring smooth transitions
      void stage!.offsetHeight;
      stage!.classList.remove('is-manual');
    } else {
      stage!.classList.remove('is-manual', 'is-snapping');
      stage!.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${cam.scale})`;
    }

    if (captionEl) {
      captionEl.textContent = cam.caption;
      captionEl.classList.toggle('is-active', cam.scale > 1.05);
    }
    updateZoomReadout(cam.scale);
  }

  function clampManualTransform(t: ManualTransform): ManualTransform {
    const scale = clamp(t.scale, MIN_SCALE, MAX_SCALE);
    const vpW = viewport!.clientWidth;
    const vpH = viewport!.clientHeight;
    const imgW = (img!.offsetWidth || vpW * 0.5) * scale;
    const imgH = (img!.offsetHeight || vpH * 0.8) * scale;

    const maxTx = Math.max(0, (imgW - vpW * 0.35) / 2);
    const maxTy = Math.max(0, (imgH - vpH * 0.35) / 2);

    return {
      scale,
      tx: clamp(t.tx, -maxTx, maxTx),
      ty: clamp(t.ty, -maxTy, maxTy),
    };
  }

  function applyManualTransform(snap = false): void {
    manual = clampManualTransform(manual);
    stage!.classList.toggle('is-manual', !snap);
    stage!.classList.toggle('is-snapping', snap);
    stage!.style.transform = `translate3d(${manual.tx.toFixed(2)}px, ${manual.ty.toFixed(2)}px, 0) scale(${manual.scale.toFixed(4)})`;
    updateZoomReadout(manual.scale);
  }

  function setActiveBeat(el: HTMLElement): void {
    if (activeBeatEl === el) return;
    activeBeatEl = el;

    const activeSection = el.closest<HTMLElement>('.beat-section');
    document.querySelectorAll<HTMLElement>('.beat-section').forEach((sec) => {
      sec.classList.toggle('is-current', sec === activeSection);
    });
    beatEls.forEach((b) => {
      b.classList.toggle('is-current', b === el);
    });

    currentCamera = readCameraFromEl(el);
    applyGuidedCamera(currentCamera);
  }

  function evaluateScrollBeat(): void {
    if (isInspecting) return;

    const isDesktop = window.innerWidth >= 960;
    const focalY = isDesktop ? window.innerHeight * 0.42 : window.innerHeight * 0.68;

    let bestEl = beatEls[0];
    let bestDist = Infinity;

    for (const el of beatEls) {
      const rect = el.getBoundingClientRect();
      // If the focal line falls directly inside the element, prefer it strongly
      if (rect.top <= focalY && rect.bottom >= focalY) {
        bestEl = el;
        bestDist = 0;
        break;
      }
      const center = (rect.top + rect.bottom) / 2;
      const dist = Math.abs(center - focalY);
      if (dist < bestDist) {
        bestDist = dist;
        bestEl = el;
      }
    }

    setActiveBeat(bestEl);

    if (progressEl) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = clamp((window.scrollY / maxScroll) * 100, 0, 100);
      progressEl.style.width = `${pct.toFixed(1)}%`;
    }
  }

  let rafPending = false;
  function onScrollOrResize(): void {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      if (isInspecting) {
        applyManualTransform(false);
      } else {
        evaluateScrollBeat();
      }
    });
  }

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', () => {
    if (isInspecting) {
      applyManualTransform(false);
    } else {
      applyGuidedCamera(currentCamera, true);
      evaluateScrollBeat();
    }
  });

  if (img.complete) {
    evaluateScrollBeat();
    applyGuidedCamera(currentCamera, true);
  } else {
    img.addEventListener('load', () => {
      evaluateScrollBeat();
      applyGuidedCamera(currentCamera, true);
    });
  }

  /* ========================================================================
     Free Inspect Mode (Pinch-Zoom + Pan + Wheel + Double-Tap)
     ======================================================================== */

  function enterInspect(): void {
    if (isInspecting) return;
    isInspecting = true;
    vitrine!.classList.add('is-inspecting');
    document.body.classList.add('inspect-open');
    inspectBtn?.setAttribute('aria-pressed', 'true');
    if (inspectLabel) inspectLabel.textContent = 'Done';

    // Start inspect at a comfortable overview or slightly zoomed in
    manual = {
      tx: 0,
      ty: 0,
      scale: currentCamera.scale > 1.3 ? 1.5 : 1.0,
    };
    requestAnimationFrame(() => applyManualTransform(true));
  }

  function exitInspect(): void {
    if (!isInspecting) return;
    isInspecting = false;
    activePointers.clear();
    viewport!.classList.remove('is-dragging');
    vitrine!.classList.remove('is-inspecting');
    document.body.classList.remove('inspect-open');
    inspectBtn?.setAttribute('aria-pressed', 'false');
    if (inspectLabel) inspectLabel.textContent = 'Inspect';

    requestAnimationFrame(() => {
      applyGuidedCamera(currentCamera, false);
    });
  }

  inspectBtn?.addEventListener('click', () => {
    pulseHaptic(10);
    if (isInspecting) exitInspect();
    else enterInspect();
  });

  resetBtn?.addEventListener('click', () => {
    manual = { tx: 0, ty: 0, scale: 1 };
    applyManualTransform(true);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isInspecting) {
      exitInspect();
    }
  });

  // Multi-touch pointer state
  const activePointers = new Map<number, { x: number; y: number }>();
  let pinchStartDist = 0;
  let pinchStartScale = 1;
  let pinchStartTx = 0;
  let pinchStartTy = 0;
  let pinchStartMidX = 0;
  let pinchStartMidY = 0;

  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartTx = 0;
  let dragStartTy = 0;

  let lastTapTime = 0;

  function getViewportCenter(): { cx: number; cy: number } {
    const r = viewport!.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  }

  function zoomAtClientPoint(newScale: number, clientX: number, clientY: number, snap = false): void {
    const clamped = clamp(newScale, MIN_SCALE, MAX_SCALE);
    const { cx, cy } = getViewportCenter();
    const px = clientX - cx;
    const py = clientY - cy;
    const ratio = clamped / manual.scale;

    manual = {
      scale: clamped,
      tx: px - (px - manual.tx) * ratio,
      ty: py - (py - manual.ty) * ratio,
    };
    applyManualTransform(snap);
  }

  viewport.addEventListener('pointerdown', (e) => {
    if (!isInspecting) return;
    viewport.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      const now = Date.now();
      if (now - lastTapTime < 280) {
        // Double-tap to zoom in or reset
        const targetScale = manual.scale > 1.6 ? 1.0 : 2.6;
        if (targetScale === 1.0) {
          manual = { tx: 0, ty: 0, scale: 1 };
          applyManualTransform(true);
        } else {
          zoomAtClientPoint(targetScale, e.clientX, e.clientY, true);
        }
        lastTapTime = 0;
        return;
      }
      lastTapTime = now;

      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartTx = manual.tx;
      dragStartTy = manual.ty;
      viewport.classList.add('is-dragging');
    } else if (activePointers.size === 2) {
      viewport.classList.remove('is-dragging');
      const [p1, p2] = Array.from(activePointers.values());
      pinchStartDist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      pinchStartScale = manual.scale;
      pinchStartTx = manual.tx;
      pinchStartTy = manual.ty;
      const { cx, cy } = getViewportCenter();
      pinchStartMidX = (p1.x + p2.x) / 2 - cx;
      pinchStartMidY = (p1.y + p2.y) / 2 - cy;
    }
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isInspecting || !activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      manual.tx = dragStartTx + dx;
      manual.ty = dragStartTy + dy;
      applyManualTransform(false);
    } else if (activePointers.size >= 2) {
      const [p1, p2] = Array.from(activePointers.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      const nextScale = clamp(pinchStartScale * (dist / pinchStartDist), MIN_SCALE, MAX_SCALE);
      const ratio = nextScale / pinchStartScale;

      const { cx, cy } = getViewportCenter();
      const midX = (p1.x + p2.x) / 2 - cx;
      const midY = (p1.y + p2.y) / 2 - cy;

      manual = {
        scale: nextScale,
        tx: midX - (pinchStartMidX - pinchStartTx) * ratio,
        ty: midY - (pinchStartMidY - pinchStartTy) * ratio,
      };
      applyManualTransform(false);
    }
  });

  function handlePointerUp(e: PointerEvent): void {
    activePointers.delete(e.pointerId);
    if (activePointers.size === 1) {
      const [remaining] = Array.from(activePointers.values());
      dragStartX = remaining.x;
      dragStartY = remaining.y;
      dragStartTx = manual.tx;
      dragStartTy = manual.ty;
    } else if (activePointers.size === 0) {
      viewport!.classList.remove('is-dragging');
    }
  }

  viewport.addEventListener('pointerup', handlePointerUp);
  viewport.addEventListener('pointercancel', handlePointerUp);

  viewport.addEventListener(
    'wheel',
    (e) => {
      if (!isInspecting) return;
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.0022);
      zoomAtClientPoint(manual.scale * factor, e.clientX, e.clientY, false);
    },
    { passive: false },
  );

  /* ========================================================================
     Tap-to-Expand Inline Marginalia
     ======================================================================== */

  document.querySelectorAll<HTMLButtonElement>('[data-marginalia-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetId = trigger.getAttribute('aria-controls');
      if (!targetId) return;
      const noteEl = document.getElementById(targetId);
      if (!noteEl) return;

      const isOpen = noteEl.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      pulseHaptic(6);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-marginalia-close]').forEach((closeBtn) => {
    closeBtn.addEventListener('click', () => {
      const targetId = closeBtn.dataset.marginaliaClose;
      if (!targetId) return;
      const noteEl = document.getElementById(targetId);
      const trigger = document.querySelector<HTMLButtonElement>(
        `[data-marginalia-trigger][aria-controls="${targetId}"]`,
      );
      noteEl?.classList.remove('is-open');
      trigger?.setAttribute('aria-expanded', 'false');
    });
  });

  /* ========================================================================
     Interactive Unreliable Label Redaction Toggle
     ======================================================================== */

  const labelCard = document.querySelector<HTMLElement>('[data-catalog-card]');
  const labelToggle = document.querySelector<HTMLButtonElement>('[data-redaction-toggle]');
  const labelToggleText = document.querySelector<HTMLElement>('[data-redaction-toggle-text]');
  const labelStatus = document.querySelector<HTMLElement>('[data-redaction-status]');

  labelToggle?.addEventListener('click', () => {
    if (!labelCard) return;
    pulseHaptic(12);
    const isRedacted = labelCard.classList.toggle('is-redacted');
    labelToggle.setAttribute('aria-pressed', String(isRedacted));
    if (labelToggleText) {
      labelToggleText.textContent = isRedacted ? 'Show official record' : 'Mark up the record';
    }
    if (labelStatus) {
      labelStatus.textContent = isRedacted ? 'Editorial markup' : 'Institutional copy';
    }
  });

  /* ========================================================================
     Share Blind Look Action
     ======================================================================== */

  const shareBtn = document.querySelector<HTMLButtonElement>('[data-share-blind-look]');
  const shareFeedback = document.querySelector<HTMLElement>('[data-share-feedback]');

  shareBtn?.addEventListener('click', async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#blind-look`;
    const promptText = shareBtn.dataset.sharePrompt ?? 'Look closely before you know what this is.';
    const shareData = {
      title: 'Marginalia — Blind Look',
      text: promptText,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        if (shareFeedback) shareFeedback.textContent = 'Shared.';
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        if (shareFeedback) shareFeedback.textContent = 'Blind Look link copied.';
      } else {
        if (shareFeedback) shareFeedback.textContent = shareUrl;
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError' && shareFeedback) {
        shareFeedback.textContent = 'Could not copy link.';
      }
    }

    if (shareFeedback) {
      window.setTimeout(() => {
        shareFeedback.textContent = '';
      }, 3200);
    }
  });
}
