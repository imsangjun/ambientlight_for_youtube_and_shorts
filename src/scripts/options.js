import { defaultCrashOptions, storage } from './libs/storage';
import { syncStorage } from './libs/sync-storage';
import {
  crashReportsAvailable,
  getFeedbackFormLink,
  getPrivacyPolicyLink,
} from './libs/utils';
import SettingsConfig from './libs/settings-config';
import { on } from './libs/generic';
import { t, isKorean } from './libs/i18n';

// The settings page is written in English. In Korean each element with a
// data-ko attribute gets its Korean text (data-ko-html when it holds links).
if (isKorean) {
  document.documentElement.lang = 'ko';
  for (const elem of document.querySelectorAll('[data-ko]')) {
    elem.textContent = elem.dataset.ko;
  }
  for (const elem of document.querySelectorAll('[data-ko-html]')) {
    elem.innerHTML = elem.dataset.koHtml;
  }
  for (const elem of document.querySelectorAll('[data-ko-title]')) {
    elem.title = elem.dataset.koTitle;
  }
  document.title = t(document.title, 'Aura Play 설정');
}

document.querySelector('#feedbackFormLink').href = getFeedbackFormLink();
document.querySelector('#privacyPolicyLink').href = getPrivacyPolicyLink();

// Without a crash report address the crash report options do nothing
if (!crashReportsAvailable()) {
  document.querySelector('#crashReportOptions').hidden = true;
  document.querySelector('#crashReportsUnavailable').hidden = false;
}

let crashOptions;

const updateCrashReportOptions = () => {
  document.querySelector('[name="video"]').disabled = !crashOptions.crash;
  document.querySelector('[name="technical"]').disabled = !crashOptions.crash;
  document.querySelector('[name="crash"]').checked = crashOptions.crash;
  document.querySelector('[name="technical"]').checked =
    crashOptions.crash && crashOptions.technical;
  document.querySelector('[name="video"]').checked =
    crashOptions.crash && crashOptions.video;
};

const shortsInput = document.querySelector('[name="enableInShorts"]');
const shortsSetting = SettingsConfig.find(
  (setting) => setting.name === 'enableInShorts'
);
const shortsStorageName = `setting-${shortsSetting.name}`;
const updateShortsInput = (value) => {
  shortsInput.checked = value ?? shortsSetting.default;
};
on(shortsInput, 'change', async () => {
  try {
    // The stored value is empty when a setting has its default value
    await storage.set(
      shortsStorageName,
      shortsInput.checked === shortsSetting.default
        ? undefined
        : shortsInput.checked,
      true
    );
  } catch (ex) {
    console.error('Failed to save the shorts setting', ex);
    shortsInput.checked = !shortsInput.checked;
  }
});
(async function initShortsInput() {
  updateShortsInput(await storage.get(shortsStorageName));
})();
if (chrome?.storage?.local?.onChanged) {
  storage.addListener((changes) => {
    if (!changes[shortsStorageName]) return;
    updateShortsInput(changes[shortsStorageName].newValue);
  });
}

const checkboxInputs = document.querySelectorAll(
  '[name="video"], [name="technical"], [name="crash"]'
);
for (const input of checkboxInputs) {
  input.addEventListener('change', async () => {
    try {
      crashOptions[input.name] = input.checked;
      await storage.set('crashOptions', crashOptions);
    } catch {
      alert(
        t(
          'The crash report options changed too often. Wait a few seconds.',
          '오류 보고 설정을 너무 자주 바꿨습니다. 몇 초만 기다려 주세요.'
        )
      );
      input.checked = !input.checked;
      crashOptions[input.name] = input.checked;
    }
    updateCrashReportOptions();
  });
}
(async function initCrashReportOptions() {
  crashOptions = (await storage.get('crashOptions')) || defaultCrashOptions;
  updateCrashReportOptions();
})();
const toggles = document.querySelectorAll('.expandable__toggle');
for (const elem of toggles) {
  on(elem, 'click', () => {
    elem.closest('.expandable').classList.toggle('expanded');
  });
}

if (!chrome?.storage?.local?.onChanged) {
  const synchronizationWarning = document.createElement('div');
  synchronizationWarning.textContent =
    "Unable to synchronize any crash option changes to youtube pages that are already open. Make sure to refresh any open youtube pages after you've changed an option.";
  synchronizationWarning.classList.add('warning');
  document
    .querySelector('.warnings-container')
    .appendChild(synchronizationWarning);
}

const importExportStatus = document.querySelector('#importExportStatus');
const importExportStatusDetails = document.querySelector(
  '#importExportStatusDetails'
);
let importWarnings = [];
const importSettings = async (storageName, importJson) => {
  try {
    importExportStatus.textContent = '';
    importExportStatus.classList.remove('has-error');
    importExportStatusDetails.textContent = '';
    importExportStatusDetails.scrollTo(0, 0);

    const jsonString = await importJson();
    if (!jsonString) throw new Error(t('No settings found to restore', '되살릴 설정이 없습니다'));

    let importedObject = JSON.parse(jsonString);
    if (typeof importedObject !== 'object')
      throw new Error(t('No settings found to restore', '되살릴 설정이 없습니다'));

    // Temporarely import the setting blur as blur2
    // https://github.com/WesselKroos/youtube-ambilight/issues/191#issuecomment-1703792823
    if ('blur' in importedObject) {
      importedObject.blur2 = importedObject.blur;
      delete importedObject.blur;
    }

    importedObject = Object.keys(importedObject)
      .sort()
      .reduce((obj, key) => ((obj[key] = importedObject[key]), obj), {});

    const settings = {};
    for (const name in importedObject) {
      let value = importedObject[name];

      const setting = SettingsConfig.find((setting) => setting.name === name);
      if (!setting) {
        importWarnings.push(
          `Skipped "${name}": ${JSON.stringify(
            value
          )}. This settings might have been removed or migrated to another name after an update.`
        );
        continue;
      }

      const { type, min = 0, step = 0.1, max } = setting;
      if (type === 'checkbox' || type === 'section') {
        if (typeof value !== 'boolean') {
          importWarnings.push(
            `Skipped "${name}": ${JSON.stringify(value)} is not a boolean.`
          );
          continue;
        }
      } else if (type === 'list') {
        if (typeof value !== 'number') {
          importWarnings.push(
            `Skipped "${name}": ${JSON.stringify(value)} is not a number.`
          );
          continue;
        }
        const valueRoundingLeft = ((value - min) * 1000) % (step * 1000);
        if (valueRoundingLeft !== 0) {
          importWarnings.push(
            `Rounded down "${name}": ${JSON.stringify(
              value
            )} is not in steps of ${step}${
              min === undefined ? '' : ` from ${min}`
            }.`
          );
          value = Math.round(value * 1000 - valueRoundingLeft) / 1000;
        }
        if (min !== undefined && value < min) {
          importWarnings.push(
            `Clipped "${name}": ${JSON.stringify(
              value
            )} is lower than the minimum of ${min}.`
          );
          value = min;
        }
        if (max !== undefined && value > max) {
          importWarnings.push(
            `Clipped "${name}": ${JSON.stringify(
              value
            )} is higher than the maximum of ${max}.`
          );
          value = max;
        }
      }

      settings[`setting-${name}`] = value;
    }

    if (!Object.keys(settings).length)
      throw new Error(t('No settings found to restore', '되살릴 설정이 없습니다'));

    await storage.set(settings);

    const importedCount = Object.keys(settings).length;
    importExportStatus.textContent = `${t(
      `Restored ${importedCount} settings from ${storageName}.\n(Reload open YouTube tabs to use them.)`,
      `${storageName}에서 설정 ${importedCount}개를 되살렸습니다.\n(열려 있는 YouTube 탭을 새로고침하면 적용됩니다.)`
    )}${
      importWarnings.length
        ? `\n\n${t(
            `${importWarnings.length} warnings:`,
            `경고 ${importWarnings.length}개:`
          )}\n- ${importWarnings.join('\n- ')}`
        : ''
    }`;
    if (importWarnings.length) {
      importExportStatus.classList.add('has-error');
    }
    importWarnings = [];

    importExportStatusDetails.textContent = `${t(
      'Restored settings (click to view)\nNote: the blur setting is stored as blur2',
      '되살린 설정 (눌러서 보기)\n참고: blur 설정은 blur2로 저장됩니다'
    )}\n\n${Object.keys(
      settings
    )
      .map(
        (key) =>
          `${key.substring('setting-'.length)}: ${JSON.stringify(
            settings[key]
          )}`
      )
      .join('\n')}`;
  } catch (ex) {
    console.error('Failed to import settings', ex);
    importExportStatus.classList.add('has-error');
    importExportStatus.textContent = `${t(
      'Could not restore settings:',
      '설정을 되살리지 못했습니다:'
    )}\n${ex?.message}`;
  }
};
const exportSettings = async (storageName, exportJson) => {
  try {
    importExportStatus.textContent = '';
    importExportStatus.classList.remove('has-error');
    importExportStatusDetails.textContent = '';
    importExportStatusDetails.scrollTo(0, 0);

    const storageData = await storage.get(null);

    let exportObject = {};
    const settings = Object.keys(storageData).filter((key) =>
      key.startsWith('setting-')
    );
    for (const key of settings) {
      const name = key.substring('setting-'.length);
      const existsInConfig = SettingsConfig.some(
        (setting) => setting.name === name
      );
      if (!existsInConfig) continue;

      exportObject[name] = storageData[key];
    }
    if (!Object.keys(exportObject).length)
      throw new Error(
        t(
          'Nothing to back up: every setting still has its default value.',
          '백업할 설정이 없습니다. 모든 설정이 기본값입니다.'
        )
      );

    // Temporarely export the setting blur2 as blur
    // https://github.com/WesselKroos/youtube-ambilight/issues/191#issuecomment-1703792823
    if ('blur2' in exportObject) {
      exportObject.blur = exportObject.blur2;
      delete exportObject.blur2;
    }

    exportObject = Object.keys(exportObject)
      .sort()
      .reduce((obj, key) => ((obj[key] = exportObject[key]), obj), {});

    const jsonString = JSON.stringify(exportObject, null, 2);
    await exportJson(jsonString);
    const exportedCount = Object.keys(exportObject).length;
    importExportStatus.textContent = t(
      `Backed up ${exportedCount} settings to ${storageName}`,
      `설정 ${exportedCount}개를 ${storageName}에 백업했습니다`
    );
    importExportStatusDetails.textContent = `${t(
      'Backed-up settings (click to view)',
      '백업한 설정 (눌러서 보기)'
    )}\n\n${Object.keys(
      exportObject
    )
      .map((key) => `${key}: ${JSON.stringify(exportObject[key])}`)
      .join('\n')}`;
  } catch (ex) {
    console.error('Failed to export settings', ex);
    importExportStatus.classList.add('has-error');
    importExportStatus.textContent = `${t(
      'Could not back up settings:',
      '설정을 백업하지 못했습니다:'
    )}\n${ex?.message}`;
  }
};

const importFileButton = document.querySelector('#importFileBtn');
const importFileInput = document.querySelector('[name="import-settings-file"]');
const onFilePickerClosedPopupWindow = () => {
  // Browser does not support opening the file dialog on the options popup, without closing the popup.
  // Opening the options page instead so that the user can try it there.
  chrome.runtime.sendMessage({
    type: 'CLOSED_POPUP_WINDOW_ON_FILE_PICKER',
  });
};
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'CLOSED_POPUP_WINDOW_ON_FILE_PICKER_CONTINUE') {
    importExportStatus.classList.add('has-error');
    importExportStatus.textContent = t(
      'Could not restore settings: this browser cannot read files in the small settings window. Try again on this page.',
      '설정을 되살리지 못했습니다. 이 브라우저는 작은 설정 창에서 파일을 읽지 못합니다. 이 페이지에서 다시 시도하세요.'
    );
  }
});

on(importFileInput, 'change', async (e) => {
  const files = e.target.files || importFileInput.files;
  if (!files.length) return;

  await importSettings(t('a file', '파일'), async () => {
    return await new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();
        on(reader, 'load', (e) => resolve(e.target.result));
        reader.readAsText(files[0]);
      } catch (ex) {
        reject(ex);
      }
      importFileInput.value = '';
    });
  });
});

on(importFileButton, 'click', () => {
  window.addEventListener('unload', onFilePickerClosedPopupWindow, { once: true });
  importFileInput.click();
  setTimeout(() => window.removeEventListener('unload', onFilePickerClosedPopupWindow, { once: true }), 1000);
});

let exportedSettingsLink;
const exportFileButton = document.querySelector('#exportFileBtn');
on(exportFileButton, 'click', async () => {
  await exportSettings(t('a file', '파일'), (jsonString) => {
    const blob = new Blob([jsonString], { type: 'text/plain' });

    const link = (exportedSettingsLink =
      exportedSettingsLink ?? document.createElement('a'));
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', 'aura-play-settings.json');
    link.setAttribute(
      'title',
      t(
        'If the download was blocked:\n1. Right-click this link\n2. Choose "Save link as..."',
        '다운로드가 막혔다면:\n1. 이 링크를 오른쪽 클릭합니다\n2. "다른 이름으로 링크 저장..."을 고릅니다'
      )
    );
    link.style.display = 'block';
    link.style.marginTop = '0';
    link.style.marginBottom = '4px';
    link.textContent = 'aura-play-settings.json';
    importExportStatusDetails.parentElement.insertBefore(
      link,
      importExportStatusDetails
    );

    link.click();
  });
});

const importAccountButton = document.querySelector('#importAccountBtn');
on(importAccountButton, 'click', async () => {
  await importSettings(t('your browser account', '브라우저 계정'), async () => {
    return await syncStorage.get('settings');
  });
});

const exportAccountButton = document.querySelector('#exportAccountBtn');
on(exportAccountButton, 'click', async () => {
  await exportSettings(t('your browser account', '브라우저 계정'), async (jsonString) => {
    await syncStorage.set('settings', jsonString);
    await syncStorage.set('settings-date', new Date().toJSON());
  });
});

const importableAccountStatus = document.querySelector(
  '#importableAccountStatus'
);
const updateImportableAccountStatus = async () => {
  const jsonString = await syncStorage.get('settings-date');
  if (jsonString) {
    const settingsDate = new Date(jsonString);
    importableAccountStatus.textContent = t(
      `Last backed up to your browser account: ${settingsDate.toLocaleDateString()} ${settingsDate.toLocaleTimeString()}`,
      `브라우저 계정에 마지막으로 백업한 때: ${settingsDate.toLocaleDateString()} ${settingsDate.toLocaleTimeString()}`
    );
    importAccountButton.disabled = false;
  } else {
    importableAccountStatus.textContent = '';
    importAccountButton.disabled = true;
  }
};
updateImportableAccountStatus();

if (chrome?.storage?.sync?.onChanged) {
  syncStorage.addListener(updateImportableAccountStatus);
  on(window, 'beforeunload', () => {
    syncStorage.removeListener(updateImportableAccountStatus);
  });
}
