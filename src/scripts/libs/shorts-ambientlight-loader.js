import SettingsConfig from './settings-config';
import ShortsAmbientlight, {
  shortsSettingsDefaults,
} from './shorts-ambientlight';
import ShortsSettingsPanel from './shorts-settings-panel';
import ShortsTheming from './shorts-theming';
import { storage } from './storage';

const settingNames = Object.keys(shortsSettingsDefaults);
const storagePrefix = 'setting-';

const getDefault = (name) =>
  SettingsConfig.find((setting) => setting.name === name)?.default ??
  shortsSettingsDefaults[name];

// The stored value is empty when a setting has its default value
const getValue = (name, storedValue) =>
  storedValue === undefined || storedValue === null
    ? getDefault(name)
    : storedValue;

// Shares its settings with the watch page ambient light.
// Those are changed in the settings button next to the shorts,
// in the settings menu of the watch page video player
// and enableInShorts can also be changed on the options page
export const loadShortsAmbientlight = async () => {
  const stored =
    (await storage.get(settingNames.map((name) => storagePrefix + name))) ||
    {};
  const settings = {};
  for (const name of settingNames) {
    settings[name] = getValue(name, stored[storagePrefix + name]);
  }

  const shortsTheming = new ShortsTheming();
  shortsTheming.init();
  const shortsAmbientlight = new ShortsAmbientlight(settings, shortsTheming);
  shortsAmbientlight.init();
  const settingsPanel = new ShortsSettingsPanel(shortsAmbientlight, storage);
  settingsPanel.init();

  storage.addListener(function shortsSettingsChanged(changes) {
    const changedSettings = {};
    for (const name of settingNames) {
      const change = changes[storagePrefix + name];
      if (!change) continue;

      changedSettings[name] = getValue(name, change.newValue);
    }
    if (!Object.keys(changedSettings).length) return;

    shortsAmbientlight.updateSettings(changedSettings);
    settingsPanel.onSettingsChanged();
  });

  return shortsAmbientlight;
};
