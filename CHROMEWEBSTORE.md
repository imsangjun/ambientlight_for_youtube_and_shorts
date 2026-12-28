# Chrome Web Store Listing — Ambient light for YouTube™ + Shorts

> Last Updated: 2026-12-29

## Store Listing

**Extension Name** [REQUIRED]

Ambient light for YouTube™ + Shorts

> Review risk: the name contains the YouTube trademark. The original extension is listed with it, but the review team can still ask for a name without it.

**Short Description** [REQUIRED]

Immerse yourself in YouTube™ videos and Shorts with ambient light!

**Detailed Description** [REQUIRED]

Fills the space around YouTube videos and Shorts with a soft glow in the colors of the video, like an ambient light behind your TV.

Features:
Ambient light around videos on the YouTube video page and in fullscreen
Ambient light around YouTube Shorts
An "Ambient" button in the Shorts buttons, next to like and share, to change the light while you watch
Change the spread, blur, fade, brightness, contrast and saturation of the light
Switch YouTube to the dark or light theme automatically while the light is shown
Settings are shared between the video page and Shorts

How to use:
1. Open a video or a Short on YouTube. The ambient light appears around it.
2. On a video page, click the ambient light button in the video player's controls to change the light.
3. On Shorts, click the "Ambient" button below the share button.
4. Click the extension icon to turn the light on or off for Shorts.

Privacy:
The extension only runs on youtube.com. Video frames are only used to draw the light on your screen and are never stored or sent anywhere. Settings stay in your browser.

Based on Ambient light for YouTube™ by Wessel Kroos (MIT license).
Support and source code: https://github.com/imsangjun/ambientlight_for_youtube_and_shorts

**Category** [REQUIRED]

Fun

**Single Purpose** [REQUIRED]

Shows an ambient light in the colors of the video around YouTube videos and Shorts.

**Primary Language** [REQUIRED]

English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready (new logo) | src/images/icon-128.png |
| Screenshot 1 [REQUIRED] | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 2 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 3 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 4 | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 5 | 1280×800 or 640×400 | ⬜ Not created | |
| Small Promo Tile [RECOMMENDED] | 440×280 | ✅ Ready | assets/brand/promo-440x280.png |
| Marquee Promo Tile | 1400×560 | ⬜ Not created | |

### Screenshot Notes

1. A video page with the ambient light around the player.
2. A Short with the ambient light around it, in the light theme.
3. A Short with the "Ambient" settings panel open.
4. The ambient light settings in the video player's settings menu.

Use videos you have the rights to show, or your own videos.

The logo changed on 2026-12-29 (gradient square with a play triangle). The old pictures in assets/promos and assets/screenshots still show the original extension's logo, so do not upload them. The brand pictures are made by assets/brand/make_brand.py.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| storage | permissions | Saves the ambient light settings (spread, blur, brightness, theme, on/off for videos and Shorts) so they are kept between visits and shared between the video page and Shorts. |
| https://www.youtube.com/* | content_scripts matches | Draws the ambient light around the video on YouTube video pages, embedded YouTube players and Shorts, and adds the ambient light settings to the YouTube player and the Shorts buttons. The extension runs on no other site. |

The manifest has no `host_permissions` entry: the content scripts only declare matches for youtube.com.

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | No | No | | No |
| Health info | No | No | | No |
| Financial info | No | No | | No |
| Authentication info | No | No | | No |
| Personal communications | No | No | | No |
| Location | No | No | | No |
| Web history | No | No | | No |
| User activity | No | No | | No |
| Website content | No | No | Video frames are only read on the device to draw the light | No |

Notes for the disclosure form:
- Crash reports: the code can send crash reports to Sentry.io, but this fork is built without a crash report address (`SENTRY_DSN` is empty in `.env`), so nothing is sent. The settings page then hides the crash report options and says that no crash reports are sent. If an address is ever configured, crash reports (url and video ID, browser and display information) must be disclosed here and in the privacy policy first.
- The only network request is to YouTube itself, to load the preview thumbnails of the current video for still image detection.
- "Export to cloud" on the settings page saves the ambient light settings in the browser account (Chrome sync storage). This only happens when the user clicks the button, and contains only the extension's own settings. It is described in the privacy policy.

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]

https://github.com/imsangjun/ambientlight_for_youtube_and_shorts/blob/main/PRIVACY-POLICY.md

## Distribution

**Visibility**: Not decided
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]

imsangjun

**Contact Email** [REQUIRED]

Not filled in yet. This email is shown publicly on the store listing.

**Support URL / Email** [RECOMMENDED]

https://github.com/imsangjun/ambientlight_for_youtube_and_shorts/issues

**Homepage URL** [RECOMMENDED]

https://github.com/imsangjun/ambientlight_for_youtube_and_shorts

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 2.39.1 | 2026-12-28 | Ambient light for Shorts, Shorts settings panel, automatic theme on Shorts, continuous spread on the video page | Draft |
| 2.39.1 | 2026-12-29 | New logo and icons, restyled settings page, new Shorts button icon | Draft |

Before the first upload, choose a version number. 2.39.1 is the same as the original extension's version.

## Review Notes

### Known Issues / Limitations

- If the original "Ambient light for YouTube™" extension is installed and enabled too, both draw an ambient light on video pages. Users should turn one of them off.
- `browser_specific_settings.gecko.id` is the original extension's Firefox id. Change it before publishing on Firefox.

### Rejection History

None yet.
