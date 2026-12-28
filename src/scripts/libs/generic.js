import { t, APP_NAME } from './i18n';
import {
  appendErrorStack,
  catchError,
  wrapErrorHandler,
} from './errors/generic';

export const waitForDomElement = (check, container, timeout) =>
  new Promise((resolve, reject) => {
    if (check()) {
      resolve();
    } else {
      let timeoutId;
      const observer = new MutationObserver(
        function domElementMutation(mutationsList, observer) {
          if (!check()) return;

          if (timeoutId) clearTimeout(timeoutId);
          observer.disconnect();
          resolve();
        }.bind(this),
        true,
      );
      if (timeout) {
        timeoutId = setTimeout(() => {
          observer.disconnect();
          reject(new Error(`Element not found after ${timeout}ms`));
        });
      }
      observer.observe(container, {
        childList: true,
        subtree: true,
      });
      return observer;
    }
  });

export const setTimeout = (handler, timeout) => {
  return globalThis.setTimeout(wrapErrorHandler(handler), timeout);
};

const eventListenerCallbacks = [];
export function on(elem, eventNames, callback, options, reportOnce = false) {
  try {
    const stackHolder = new Error();
    const callbacksName = `on_${eventNames.split(' ').join('_')}`;
    let reported = reportOnce ? [] : undefined;
    const namedCallbacks = {
      [callbacksName]: async (...args) => {
        try {
          await callback(...args);
        } catch (ex) {
          if (reportOnce) {
            if (reported.includes(ex.message)) return;
            reported.push(ex.message);
          }

          const e = args.length ? args[0] : {};
          const type = e.type?.startsWith('key')
            ? `${e.type} key: ${e.key}`
            : e.type;
          ex.message = `${ex.message} \nOn event: ${type}`;

          try {
            if (elem) {
              ex.message = `${ex.message} \nElem: ${elem.toString()} ${
                elem.nodeName || ''
              }#${elem.id || ''}.${elem.className || ''}`;
            }
          } catch (elemEx) {
            ex.details = {
              ...(ex.details || {}),
              elemEx,
            };
          }

          try {
            if (e?.target) {
              ex.message = `${ex.message} \nTarget: ${e.target.toString()} ${
                e.target.nodeName || ''
              }#${e.target.id || ''}.${e.target.className || ''}`;
            }
          } catch (targetEx) {
            ex.details = {
              ...(ex.details || {}),
              targetEx,
            };
          }

          try {
            if (e?.currentTarget) {
              ex.message = `${
                ex.message
              } \nCurrentTarget: ${e.currentTarget.toString()} ${
                e.currentTarget.nodeName || ''
              }#${e.currentTarget.id || ''}.${e.currentTarget.className || ''}`;
            }
          } catch (currentTargetEx) {
            ex.details = {
              ...(ex.details || {}),
              currentTargetEx,
            };
          }

          ex.details = {
            ...(ex.details || {}),
            eventNames,
            options,
            reportOnce,
          };

          appendErrorStack(stackHolder.stack, ex);
          catchError(ex);
        }
      },
    };
    const eventListenerCallback = namedCallbacks[callbacksName];
    const eventNamesList = eventNames.split(' ');

    const existingEventListenerCallback = eventListenerCallbacks.find(
      (e) =>
        e.args.elem === elem &&
        e.args.callback === callback &&
        JSON.stringify(e.args.options) === JSON.stringify(options),
    );

    for (const eventName of eventNamesList) {
      if (existingEventListenerCallback) {
        if (
          existingEventListenerCallback.args.eventNamesList.includes(eventName)
        ) {
          continue;
        } else {
          existingEventListenerCallback.args.eventNamesList.push(eventName);
        }
      }
      elem.addEventListener(eventName, eventListenerCallback, options);
    }

    if (!existingEventListenerCallback) {
      eventListenerCallbacks.push({
        args: {
          elem,
          eventNamesList,
          callback,
          options,
        },
        callback: eventListenerCallback,
      });
    }
  } catch (ex) {
    ex.details = {
      eventNames,
      options,
      reportOnce,
    };

    try {
      if (elem) {
        ex.message = `${ex.message} \nFor element: ${elem.toString()} ${
          elem.nodeName || ''
        }#${elem.id || ''}.${elem.className || ''}`;
      }
    } catch (elemEx) {
      ex.details = {
        ...(ex.details || {}),
        elemEx,
      };
    }

    console.log('catched', ex);
    throw ex;
  }
}

export function off(elem, eventNames, callback) {
  try {
    const list = eventNames.split(' ');
    for (const eventName of list) {
      const eventListenerCallback = eventListenerCallbacks.find(
        (e) =>
          e.args.elem === elem &&
          e.args.callback === callback &&
          e.args.eventNamesList.includes(eventName),
      );
      if (!eventListenerCallback) continue;

      eventListenerCallback.args.eventNamesList.splice(
        eventListenerCallback.args.eventNamesList.indexOf(eventName),
        1,
      );

      if (eventListenerCallback.args.eventNamesList.length === 0) {
        eventListenerCallbacks.splice(
          eventListenerCallbacks.indexOf(eventListenerCallback),
          1,
        );
      }

      elem.removeEventListener(
        eventName,
        eventListenerCallback.callback,
        eventListenerCallback.args.options,
      );
    }
  } catch (ex) {
    ex.details = {
      eventNames,
    };

    try {
      if (elem) {
        ex.message = `${ex.message} \nFor element: ${elem.toString()} ${
          elem.nodeName || ''
        }#${elem.id || ''}.${elem.className || ''}`;
      }
    } catch (elemEx) {
      ex.details = {
        ...(ex.details || {}),
        elemEx,
      };
    }

    throw ex;
  }
}

export const raf = (callback) =>
  requestAnimationFrame(wrapErrorHandler(callback));

const colorSpace =
  // rec2020 in canvas is not yet supported
  // globalThis.matchMedia('(color-gamut: rec2020)').matches
  //   ? 'rec2020'
  //   : (
  globalThis.matchMedia?.('(color-gamut: p3)')?.matches ? 'display-p3' : 'srgb';
//  )

const extendedColorSpace =
  // rec2020 in canvas is not yet supported
  globalThis.matchMedia?.('(color-gamut: rec2020)')?.matches
    ? 'rec2020'
    : globalThis.matchMedia?.('(color-gamut: p3)')?.matches
      ? 'display-p3'
      : 'srgb';

export const ctxOptions = {
  imageSmoothingQuality: 'low',
  colorSpace,
  extendedColorSpace,
};

export class Canvas {
  constructor(width, height, pixelated) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    if (pixelated) {
      canvas.style.imageRendering = 'pixelated';
    }
    return canvas;
  }
}

export class SafeOffscreenCanvas {
  constructor(width, height, pixelated) {
    if (typeof OffscreenCanvas !== 'undefined') {
      return new OffscreenCanvas(width, height);
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      if (pixelated) {
        canvas.style.imageRendering = 'pixelated';
      }
      return canvas;
    }
  }
}

export function requestIdleCallback(callback, options, reportOnce = false) {
  return globalThis.requestIdleCallback
    ? globalThis.requestIdleCallback(
        wrapErrorHandler(callback, reportOnce),
        options,
      )
    : globalThis.setTimeout(wrapErrorHandler(callback, reportOnce), 1); // Safari (not supported but there are users that try)
}

let _supportsWebGL;
export const supportsWebGL = () => {
  if (_supportsWebGL === undefined) {
    try {
      _supportsWebGL =
        !!globalThis.WebGLRenderingContext &&
        (!!document.createElement('canvas')?.getContext('webgl') ||
          !!document.createElement('canvas')?.getContext('webgl2'));
    } catch {
      _supportsWebGL = false;
    }
  }
  return _supportsWebGL;
};

let _supportsColorMix;
export const supportsColorMix = () => {
  if (_supportsColorMix === undefined) {
    try {
      _supportsColorMix = CSS.supports(
        'background-color: color-mix(in srgb, #000 0%, #000)',
      );
    } catch {
      _supportsColorMix = false;
    }
  }
  return _supportsColorMix;
};

const getPathname = () => globalThis.location?.pathname ?? '';

export const isEmbedPageUrl = getPathname().startsWith('/embed/');

export const isWatchPageUrl = (() => {
  const watchUrls = ['/watch', '/live/'];
  return () => {
    const pathname = getPathname();
    for (const watchUrl of watchUrls) {
      if (pathname.startsWith(watchUrl)) return true;
    }
    return pathname.startsWith('/embed/');
  };
})();

export const getCookie = async (name) =>
  globalThis.cookieStore
    ? await cookieStore.get(name)
    : document.cookie
        .split('; ')
        .map((cookie) => {
          const nameValue = cookie.split(/=(.*)/s);
          return {
            name: nameValue[0],
            value: nameValue[1],
          };
        })
        .find((cookie) => cookie.name === name);

export const networkStateToString = (value) =>
  (({
    0: 'NETWORK_EMPTY',
    1: 'NETWORK_IDLE',
    2: 'NETWORK_LOADING',
    3: 'NETWORK_NO_SOURCE',
  })[value] ||
    value) ??
  'UNKNOWN';

export const readyStateToString = (value) =>
  (({
    0: 'HAVE_NOTHING',
    1: 'HAVE_METADATA',
    2: 'HAVE_CURRENT_DATA',
    3: 'HAVE_FUTURE_DATA',
    4: 'HAVE_ENOUGH_DATA',
  })[value] ||
    value) ??
  'UNKNOWN';

export const mediaErrorToString = (value) =>
  (({
    1: 'MEDIA_ERR_ABORTED',
    2: 'MEDIA_ERR_NETWORK',
    3: 'MEDIA_ERR_DECODE',
    4: 'MEDIA_ERR_SRC_NOT_SUPPORTED',
  })[value] ||
    value) ??
  'UNKNOWN';

export const webGLErrorToString = (value) =>
  (({
    1280: 'GL_INVALID_ENUM',
    1281: 'GL_INVALID_VALUE',
    1282: 'GL_INVALID_OPERATION',
    1285: 'GL_OUT_OF_MEMORY',
    1286: 'GL_INVALID_FRAMEBUFFER_OPERATION',
    1287: 'GL_CONTEXT_LOST_WEBGL',
  })[value] ||
    value) ??
  'UNKNOWN';

export const VIEW_SMALL = 'SMALL';
export const VIEW_THEATER = 'THEATER';
export const VIEW_FULLSCREEN = 'FULLSCREEN';
export const VIEW_POPUP = 'POPUP';

export const watchSelectors = [
  'ytd-watch-flexy',
  'ytd-watch-fixie',
  'ytd-watch-grid',
];

let warningElem;
let warningElemText;
export const setWarning = (text) => {
  if (!warningElem) {
    const elem = document.createElement('div');
    elem.style.position = 'fixed';
    elem.style.zIndex = 999999;
    elem.style.left = 0;
    elem.style.bottom = 0;
    elem.style.padding = '5px 8px';
    elem.style.background = 'rgba(0,0,0,.99)';
    elem.style.color = '#fff';
    elem.style.border = '1px solid #f80';
    elem.style.borderTopRightRadius = '3px';
    elem.style.whiteSpace = 'pre-wrap';
    elem.style.fontSize = '15px';
    elem.style.lineHeight = '18px';
    elem.style.fontFamily = 'sans-serif';
    elem.style.overflowWrap = 'anywhere';
    elem.style.overflow = 'hidden';
    elem.style.transition = '.5s transform';
    warningElem = elem;

    const closeButton = document.createElement('button');
    closeButton.style.position = 'absolute';
    closeButton.style.zIndex = 2;
    closeButton.style.right = 0;
    closeButton.style.top = 0;
    closeButton.style.border = 'none';
    closeButton.style.borderBottomLeftRadius = '3px';
    closeButton.style.padding = '0px 8px';
    closeButton.style.background = '#f80';
    closeButton.style.fontWeight = 'bold';
    closeButton.style.fontFamily = 'inherit';
    closeButton.style.lineHeight = '20px';
    closeButton.style.fontSize = '22px';
    closeButton.style.color = '#000';
    closeButton.style.cursor = 'pointer';
    closeButton.textContent = 'x';
    on(closeButton, 'click', () => setWarning(''));
    elem.appendChild(closeButton);

    const titleElem = document.createElement('div');
    titleElem.style.fontWeight = 'bold';
    titleElem.style.color = '#a48bff';
    titleElem.style.fontSize = '22px';
    titleElem.style.lineHeight = '28px';
    titleElem.textContent = `${APP_NAME}\n`;
    elem.appendChild(titleElem);

    const textElem = document.createElement('div');
    warningElemText = textElem;
    elem.appendChild(textElem);
  }

  const elem = warningElem;
  if (text) {
    warningElemText.textContent = text;
    document.documentElement.appendChild(elem);
  } else if (warningElemText.textContent) {
    elem.style.transform = 'translate(0, 100%)';
    setTimeout(() => {
      warningElemText.textContent = '';
      elem.remove();
      elem.style.transform = 'translate(0, 100%)';
    }, 500);
  } else {
    warningElemText.textContent = '';
    elem.remove();
  }
};

export const setResourceWarning = (url) => {
  setWarning(
    url
      ? t(
          `A file could not be loaded. Reload the page to try again.\nThis can happen right after Aura Play is updated.\n\nIf it happens often, open your browser's DevTools console and look for errors about: ${url}`,
          `파일을 불러오지 못했습니다. 페이지를 새로고침해 다시 시도하세요.\nAura Play가 방금 업데이트됐을 때 생길 수 있습니다.\n\n자주 생긴다면 브라우저 개발자 도구의 콘솔에서 다음 주소와 관련된 오류를 찾아 보세요: ${url}`,
        )
      : t(
          'Aura Play stopped on this page because it was updated, reloaded or removed.\nReload the page to start it again.',
          'Aura Play가 업데이트·새로고침·삭제되어 이 페이지에서 멈췄습니다.\n페이지를 새로고침하면 다시 시작합니다.',
        ),
  );
};

export const isNetworkError = (ex) =>
  ex?.message === 'Failed to fetch' || // Chromium
  ex?.message === 'NetworkError when attempting to fetch resource.'; // Firefox

export const setStyleProperty = (elem, name, value, priority = '') => {
  if (!elem) return;

  const currentValue = elem.style.getPropertyValue(name) ?? '';
  const currentPriority = elem.style.getPropertyPriority(name) ?? '';
  if (currentValue === value && currentPriority === priority) return; // Prevent MutationObservers from firing

  elem.style.setProperty(name, value, priority);
};

export const canvas2DCrashTips = t(
  '\n\nReload the page to try again, or restart your browser.\n\nPossible causes:\n- Another app is using all of your graphics card memory.\n- Too many YouTube pages are showing at once. Your graphics card can only draw a limited number of glows at the same time.\n- A setting was changed to a value your graphics card cannot handle. Undo your last change and reload the page, or reset all settings with the reset button at the top right.',
  '\n\n페이지를 새로고침하거나 브라우저를 다시 시작해 보세요.\n\n이럴 때 생길 수 있습니다:\n- 다른 앱이 그래픽카드 메모리를 모두 쓰고 있습니다.\n- YouTube 페이지를 너무 많이 띄워 놓았습니다. 그래픽카드가 한 번에 그릴 수 있는 빛의 수에는 한계가 있습니다.\n- 그래픽카드가 감당하지 못하는 값으로 설정을 바꿨습니다. 마지막 변경을 되돌리고 새로고침하거나, 오른쪽 위의 초기화 버튼으로 모든 설정을 초기화하세요.',
);

export const canvasWebGLCrashTips = `${canvas2DCrashTips}${t(
  '\n\nYou can also try turning off the advanced setting "Quality & performance > WebGL renderer". The older renderer then used needs more power.',
  '\n\n고급 설정 "품질과 성능 > WebGL 렌더러"를 꺼 보는 방법도 있습니다. 대신 쓰이는 예전 렌더러는 전력을 더 씁니다.',
)}`;
