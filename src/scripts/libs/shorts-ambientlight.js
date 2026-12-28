import { wrapErrorHandler } from './errors/generic';
import { on, SafeOffscreenCanvas, setStyleProperty } from './generic';
import ProjectorShadow from './projector-shadow';

// Ambient light for the YouTube Shorts player.
//
// The watch page implementation (ambientlight.js) depends on the watch page
// layout, the player settings menu and the masthead. None of that exists in
// the Shorts player, so Shorts get their own small renderer that follows the
// same steps as the watch page projectors with a 2D canvas:
// 1. Draws the video in layers that grow by the edge size up to the spread
// 2. Fades out the edges with the same shadow as the watch page (spread fade)
// 3. Blurs the result while it is drawn on a low resolution canvas
//    that is stretched behind the active short

const SHORTS_SELECTOR = 'ytd-shorts';
const VIDEO_SELECTOR = 'video';
const PLAYER_SELECTOR = '.html5-video-player';

const VIDEO_QUERY_INTERVAL = 500; // ms
const MIN_BLUR_SIZE_IN_CANVAS = 6; // px. Lower values show upscaling artifacts
const MAX_CANVAS_SIZE = 512; // px
const MAX_LEVELS = 64; // Limits the draw calls when the edge size is very small
// Same sizes as the watch page:
// - blur 100% = 25% of the video height (projector-webgl.js: blur2 * height / 512 * 1.275)
// - spread 100% = the longest video side, divided over both sides (ambientlight.js: resizeCanvasses)
const BLUR_SIZE_FACTOR = 1.275 / 512;
const SPREAD_SIZE_FACTOR = 0.005;
const BLUR_PADDING_FACTOR = 2.64; // The visible blur radius (projector-webgl.js: blurRadius)
const FADE_IN_TRANSITION = 'opacity .4s ease-out';

export const shortsSettingsDefaults = {
  enabled: true,
  enableInShorts: true,
  blur2: 30,
  spread: 17,
  edge: 12,
  spreadFadeStart: 15,
  spreadFadeCurve: 35,
  directionTopEnabled: true,
  directionRightEnabled: true,
  directionBottomEnabled: true,
  directionLeftEnabled: true,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  framerateLimit: 60,
  theme: 1,
};

export const isShortsPageUrl = () =>
  (globalThis.location?.pathname ?? '').startsWith('/shorts');

const round = (value, decimals = 1) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

const intersect = (a, b) => {
  const left = Math.max(a.left, b.left);
  const top = Math.max(a.top, b.top);
  const right = Math.min(a.right, b.right);
  const bottom = Math.min(a.bottom, b.bottom);
  if (right - left < 1 || bottom - top < 1) return;

  return { left, top, right, bottom };
};

export default class ShortsAmbientlight {
  active = false;
  frameRequested = false;
  visible = false;
  hasFrame = false;
  lastVideoQueryTime = -Infinity;
  lastDrawTime = -Infinity;

  // theming: Optional. Applies the theme setting while the shorts are active
  constructor(settings = {}, theming = undefined) {
    this.settings = { ...shortsSettingsDefaults, ...settings };
    this.theming = theming;
    this.onFrame = wrapErrorHandler(this.onFrame.bind(this), true);
  }

  init() {
    on(
      document,
      'yt-navigate-finish',
      () => this.updateActive(),
      undefined,
      true,
    );
    on(
      document,
      'fullscreenchange',
      () => this.invalidate(),
      undefined,
      true,
    );
    this.updateActive();
  }

  updateSettings(changes) {
    Object.assign(this.settings, changes);
    this.invalidate();
    this.updateActive();
  }

  // Forces a redraw on the next frame
  invalidate() {
    this.layoutKey = undefined;
    this.drawKey = undefined;
  }

  get shouldBeActive() {
    return (
      !!this.settings.enabled &&
      !!this.settings.enableInShorts &&
      isShortsPageUrl()
    );
  }

  updateActive() {
    const active = this.shouldBeActive;
    if (active !== this.active) {
      this.active = active;
      if (active) {
        this.scheduleFrame();
      } else {
        this.detach();
      }
    }
    this.updateTheme();
  }

  updateTheme() {
    this.theming?.update(this.active, this.settings);
  }

  scheduleFrame() {
    if (this.frameRequested || !this.active) return;

    this.frameRequested = true;
    requestAnimationFrame(this.onFrame);
  }

  onFrame(time) {
    this.frameRequested = false;
    if (!this.active) return;

    if (!isShortsPageUrl()) {
      // Left the shorts page without a yt-navigate-finish event
      this.updateActive();
      return;
    }

    try {
      this.update(time);
    } catch (ex) {
      // Stop instead of throwing the same error on every frame.
      // The next navigation to a short tries it again
      this.active = false;
      this.detach();
      this.updateTheme();
      throw ex;
    }
    this.scheduleFrame();
  }

  update(time) {
    const videoElem = this.getVideoElem(time);
    const rects = videoElem && this.getVideoRects(videoElem);
    if (!rects || document.fullscreenElement) {
      this.setVisible(false);
      return;
    }

    this.attach();
    this.updateLayout(rects);
    this.draw(videoElem, rects, time);
    this.setVisible(this.hasFrame);
  }

  getVideoElem(time) {
    const isValid =
      this.videoElem?.isConnected && this.shortsElem?.contains(this.videoElem);
    if (isValid && time - this.lastVideoQueryTime < VIDEO_QUERY_INTERVAL) {
      return this.videoElem;
    }
    this.lastVideoQueryTime = time;

    const shortsElem = document.querySelector(SHORTS_SELECTOR);
    const videoElem = shortsElem ? this.findActiveVideoElem(shortsElem) : null;
    if (shortsElem !== this.shortsElem) {
      this.detach();
      this.shortsElem = shortsElem;
    }
    if (videoElem !== this.videoElem) {
      this.videoElem = videoElem;
      this.videoSrc = undefined;
    }
    if (videoElem) {
      this.playerElem =
        videoElem.closest(PLAYER_SELECTOR) ?? videoElem.parentElement;
      this.objectFit = getComputedStyle(videoElem).objectFit;
    }

    return videoElem;
  }

  // Usually there is only one video element that is moved between the shorts,
  // but there can be more when YouTube preloads the next short
  findActiveVideoElem(shortsElem) {
    const videoElems = [...shortsElem.querySelectorAll(VIDEO_SELECTOR)];
    if (videoElems.length <= 1) return videoElems[0] ?? null;

    const viewportCenter = window.innerHeight / 2;
    let activeVideoElem = null;
    let activeDistance = Infinity;
    for (const videoElem of videoElems) {
      const rect = videoElem.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;

      const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
      if (distance >= activeDistance) continue;

      activeVideoElem = videoElem;
      activeDistance = distance;
    }
    return activeVideoElem;
  }

  // Returns the visible part of the video as:
  // - elem: The position on the page, relative to the shorts element
  // - source: The position in the video frame
  getVideoRects(videoElem) {
    const { videoWidth, videoHeight } = videoElem;
    if (!videoWidth || !videoHeight) return;

    const videoRect = videoElem.getBoundingClientRect();
    if (videoRect.width < 1 || videoRect.height < 1) return;

    // The size of the video frame inside the video element
    let scaleX = videoRect.width / videoWidth;
    let scaleY = videoRect.height / videoHeight;
    if (this.objectFit === 'cover') {
      scaleX = scaleY = Math.max(scaleX, scaleY);
    } else if (this.objectFit === 'contain') {
      scaleX = scaleY = Math.min(scaleX, scaleY);
    } else if (this.objectFit === 'none') {
      scaleX = scaleY = 1;
    }
    const frameWidth = videoWidth * scaleX;
    const frameHeight = videoHeight * scaleY;
    const frameLeft = videoRect.left + (videoRect.width - frameWidth) / 2;
    const frameTop = videoRect.top + (videoRect.height - frameHeight) / 2;
    const frameRect = {
      left: frameLeft,
      top: frameTop,
      right: frameLeft + frameWidth,
      bottom: frameTop + frameHeight,
    };

    let visibleRect = intersect(frameRect, videoRect);
    if (visibleRect && this.playerElem) {
      visibleRect = intersect(
        visibleRect,
        this.playerElem.getBoundingClientRect(),
      );
    }
    if (!visibleRect) return;

    const shortsRect = this.shortsElem.getBoundingClientRect();
    return {
      elem: {
        left: visibleRect.left - shortsRect.left,
        top: visibleRect.top - shortsRect.top,
        width: visibleRect.right - visibleRect.left,
        height: visibleRect.bottom - visibleRect.top,
      },
      source: {
        left: (visibleRect.left - frameRect.left) / scaleX,
        top: (visibleRect.top - frameRect.top) / scaleY,
        width: (visibleRect.right - visibleRect.left) / scaleX,
        height: (visibleRect.bottom - visibleRect.top) / scaleY,
      },
    };
  }

  createElems() {
    const elem = document.createElement('div');
    elem.className = 'ytal-shorts-ambientlight';
    elem.setAttribute('aria-hidden', 'true');
    elem.style.cssText = `
      position: absolute;
      left: 0;
      top: 0;
      width: 0;
      height: 0;
      z-index: -1;
      pointer-events: none;
      opacity: 0;
    `;
    this.elem = elem;

    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    canvas.style.cssText = `
      position: absolute;
      display: block;
      max-width: none;
      max-height: none;
    `;
    elem.appendChild(canvas);
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.supportsCtxFilter = 'filter' in this.ctx;

    // The layers and the shadow are combined here before they are blurred
    this.projector = new SafeOffscreenCanvas(1, 1);
    this.projectorCtx = this.projector.getContext('2d', { alpha: true });
    this.shadow = new ProjectorShadow();
  }

  attach() {
    if (!this.elem) this.createElems();
    if (this.elem.parentElement === this.shortsElem) return;

    // Keeps the negative z-index of the ambient light above the page background
    this.shortsElemIsolation = this.shortsElem.style.isolation;
    setStyleProperty(this.shortsElem, 'isolation', 'isolate');
    this.shortsElem.prepend(this.elem);
    this.invalidate();
  }

  detach() {
    this.hasFrame = false;
    this.visible = false;
    this.videoSrc = undefined;
    this.invalidate();
    if (!this.elem) return;

    this.elem.style.transition = 'none';
    this.elem.style.opacity = '0';
    if (!this.elem.parentElement) return;

    const shortsElem = this.elem.parentElement;
    this.elem.remove();
    if (this.shortsElemIsolation) {
      setStyleProperty(shortsElem, 'isolation', this.shortsElemIsolation);
    } else {
      shortsElem.style.removeProperty('isolation');
    }
  }

  // Fades in, but hides immediately. Otherwise the ambient light of
  // the previous short is visible around the next short while it fades out
  setVisible(visible) {
    if (this.visible === visible) return;

    this.visible = visible;
    if (!this.elem) return;

    this.elem.style.transition = visible ? FADE_IN_TRANSITION : 'none';
    this.elem.style.opacity = visible ? '1' : '0';
  }

  getSizes({ width, height }) {
    const blur = this.supportsCtxFilter
      ? this.settings.blur2 * BLUR_SIZE_FACTOR * height
      : 0;
    // The spread of every side
    const spread =
      this.settings.spread * SPREAD_SIZE_FACTOR * Math.max(width, height);
    const padding = Math.ceil(spread + blur * BLUR_PADDING_FACTOR);

    return { blur, spread, padding };
  }

  // The watch page rounds the spread to a multiple of the edge size.
  // Here the layers are spread evenly instead, so that every spread value
  // changes the size of the ambient light
  getLevels(spread) {
    const { edge } = this.settings;
    if (spread <= 0) return 0;

    return Math.min(
      MAX_LEVELS,
      Math.max(1, Math.ceil(this.settings.spread / Math.max(0.1, edge))),
    );
  }

  updateLayout({ elem: { left, top, width, height } }) {
    const { padding } = this.getSizes({ width, height });
    const layoutKey = [left, top, width, height, padding]
      .map((value) => round(value))
      .join(',');
    if (layoutKey === this.layoutKey) return;
    this.layoutKey = layoutKey;

    setStyleProperty(
      this.elem,
      'transform',
      `translate(${round(left)}px, ${round(top)}px)`,
    );
    setStyleProperty(this.canvas, 'left', `${-padding}px`);
    setStyleProperty(this.canvas, 'top', `${-padding}px`);
    setStyleProperty(this.canvas, 'width', `${round(width + padding * 2)}px`);
    setStyleProperty(this.canvas, 'height', `${round(height + padding * 2)}px`);
  }

  getFilter(blurInCanvas) {
    if (!this.supportsCtxFilter) return 'none';

    const { brightness, contrast, saturation } = this.settings;
    const filters = [];
    if (blurInCanvas > 0) filters.push(`blur(${round(blurInCanvas, 2)}px)`);
    if (brightness !== 100) filters.push(`brightness(${brightness}%)`);
    if (contrast !== 100) filters.push(`contrast(${contrast}%)`);
    if (saturation !== 100) filters.push(`saturate(${saturation}%)`);
    return filters.length ? filters.join(' ') : 'none';
  }

  draw(videoElem, { elem, source }, time) {
    // A new short is loaded in the same video element
    const videoSrc = videoElem.currentSrc || videoElem.src;
    if (videoSrc !== this.videoSrc) {
      this.videoSrc = videoSrc;
      this.hasFrame = false;
      this.drawKey = undefined;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (videoElem.readyState < 2) return; // No frame to draw yet

    const { blur, spread, padding } = this.getSizes(elem);
    const width = elem.width + padding * 2;
    const height = elem.height + padding * 2;

    // The blur hides the low resolution, so the canvas can be small
    const scale = Math.min(
      1,
      blur > 0 ? MIN_BLUR_SIZE_IN_CANVAS / blur : 1,
      MAX_CANVAS_SIZE / Math.max(width, height),
    );
    const canvasWidth = Math.max(1, Math.round(width * scale));
    const canvasHeight = Math.max(1, Math.round(height * scale));
    const filter = this.getFilter(blur * scale);

    const drawKey = [
      videoElem.currentTime,
      canvasWidth,
      canvasHeight,
      filter,
      round(source.left),
      round(source.top),
      round(source.width),
      round(source.height),
    ].join(',');
    if (drawKey === this.drawKey) return;

    const { framerateLimit } = this.settings;
    if (
      this.hasFrame &&
      framerateLimit > 0 &&
      time - this.lastDrawTime < 1000 / framerateLimit - 2
    ) {
      return;
    }
    this.drawKey = drawKey;
    this.lastDrawTime = time;

    const { canvas, ctx, projector, projectorCtx } = this;
    for (const target of [canvas, projector]) {
      if (target.width !== canvasWidth) target.width = canvasWidth;
      if (target.height !== canvasHeight) target.height = canvasHeight;
    }

    // 1. Layers: from the largest to the video itself on top
    projectorCtx.globalCompositeOperation = 'source-over';
    projectorCtx.clearRect(0, 0, canvasWidth, canvasHeight);
    const levels = this.getLevels(spread);
    for (let level = levels; level >= 0; level--) {
      const levelSpread = levels ? (spread * level) / levels : 0;
      projectorCtx.drawImage(
        videoElem,
        source.left,
        source.top,
        source.width,
        source.height,
        (padding - levelSpread) * scale,
        (padding - levelSpread) * scale,
        (elem.width + levelSpread * 2) * scale,
        (elem.height + levelSpread * 2) * scale,
      );
    }

    // 2. Spread fade
    if (spread > 0) {
      const projectorSize = {
        w: Math.round(elem.width),
        h: Math.round(elem.height),
      };
      this.shadow.rescale(
        {
          x: round(1 + (spread * 2) / projectorSize.w, 4),
          y: round(1 + (spread * 2) / projectorSize.h, 4),
        },
        projectorSize,
        this.settings,
      );
      projectorCtx.globalCompositeOperation = 'destination-out';
      projectorCtx.drawImage(
        this.shadow.elem,
        (padding - spread) * scale,
        (padding - spread) * scale,
        (elem.width + spread * 2) * scale,
        (elem.height + spread * 2) * scale,
      );
    }

    // 3. Blur and colors
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    if (this.supportsCtxFilter) ctx.filter = filter;
    ctx.drawImage(projector, 0, 0);
    this.hasFrame = true;
  }
}
