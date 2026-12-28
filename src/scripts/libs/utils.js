export const uuidv4 = () => {
  return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) =>
    (
      c ^
      (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))
    ).toString(16),
  );
};

const getOS = () => {
  try {
    const list = [
      { match: 'window', name: 'Windows' },
      { match: 'mac', name: 'Mac' },
      { match: 'cros', name: 'Chrome+OS' },
      { match: 'ubuntu', name: 'Ubuntu+(Linux)' },
      { match: 'android', name: 'Android' },
      { match: 'ios', name: 'iOS' },
      { match: 'x11', name: 'Linux' },
    ];
    const ua = globalThis.navigator.userAgent;
    const os = list.find((os) => ua.toLowerCase().indexOf(os.match) >= 0);
    return os ? os.name : '';
  } catch {
    return null;
  }
};

const browsersUAList = [
  { ua: 'Firefox', name: 'Firefox' },
  { ua: 'OPR', name: 'Opera' },
  { ua: 'Edg', name: 'Edge' },
  { ua: 'Chrome', name: 'Chrome' },
];

let browser;
export const getBrowser = () => {
  if (browser === undefined) {
    try {
      const ua = globalThis.navigator.userAgent;
      const _browser = browsersUAList.find(
        (browser) => ua.indexOf(browser.ua) >= 0,
      );
      browser = _browser ? _browser.name : '';
    } catch {
      browser = null;
    }
  }
  return browser;
};

let browserVersion;
const getBrowserVersion = () => {
  if (browserVersion === undefined) {
    try {
      const browserName = getBrowser();
      const browserUA = browsersUAList.find(
        (browser) => browserName === browser.name,
      ).ua;
      const ua = globalThis.navigator.userAgent;
      const matches = ua.match(`${browserUA}/([0-9.]+)`);
      browserVersion = matches.length === 2 ? matches[1] : ua;
    } catch {
      browserVersion = null;
    }
  }
  return browserVersion;
};

export const getVersion = () => {
  try {
    return (chrome.runtime.getManifest() || {}).version;
  } catch {
    return null;
  }
};

// This fork's own repository. Feedback and the privacy policy of this fork
// are kept there instead of with the original extension
export const repositoryUrl =
  'https://github.com/imsangjun/ambientlight_for_youtube_and_shorts';

// Opens a new issue with the versions already filled in
export const getFeedbackFormLink = () => {
  const body = [
    '',
    '',
    '---',
    `Extension version: ${getVersion() || ''}`,
    `Operating system: ${getOS() || ''}`,
    `Browser: ${getBrowser() || ''} ${getBrowserVersion() || ''}`,
  ].join('\n');
  return `${repositoryUrl}/issues/new?body=${encodeURIComponent(body)}`;
};

export const getPrivacyPolicyLink = () =>
  `${repositoryUrl}/blob/main/PRIVACY-POLICY.md`;

// Crash reports can only be sent when the build has a crash report address
export const crashReportsAvailable = () => {
  const dsn = globalThis.SENTRY_DSN;
  return !!dsn && dsn !== 'undefined';
};

export const isStorageIOError = (ex) =>
  ex?.message?.toLowerCase().includes('io error:');
