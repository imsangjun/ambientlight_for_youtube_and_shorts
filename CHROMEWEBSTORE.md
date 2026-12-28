# Chrome Web Store Listing — Aura Play

> Last Updated: 2026-12-29

## Store Listing

**Extension Name** [REQUIRED]

Aura Play

The name comes from `_locales/*/messages.json` (`appName`). It has no trademark in it.

**Short Description** [REQUIRED]

English: A soft glow around YouTube videos and Shorts that follows the colors on screen.

Korean: 화면 색을 따라 YouTube 영상과 Shorts 주변에 은은한 빛을 번지게 합니다.

(From `appDescription` in `_locales/en` and `_locales/ko`. Both are under 132 characters.)

**Detailed Description** [REQUIRED]

English:

Aura Play fills the dark space around YouTube videos and Shorts with a soft glow in the colors of the video, like a light behind your TV.

What you get:
- A glow around videos on the video page, in theater mode and in full screen
- A glow around YouTube Shorts
- An "Aura" button next to like and share on Shorts, to change the glow while you watch
- Control over spread, blur, fade, brightness, contrast and saturation
- Optional removal of black bars, with the video zoomed into the free space
- Automatic dark or light YouTube theme while the glow is on
- Menus in Korean or English, following your browser language

How to use it:
1. Open a video or a Short on YouTube. The glow appears around it.
2. On a video page, click the Aura Play gear button in the player controls to see every setting.
3. On a Short, click the "Aura" button below the share button.
4. Click the Aura Play icon in the toolbar to turn the glow on or off for Shorts and to back up your settings.

Privacy: Aura Play only runs on youtube.com. The video picture is only used inside your browser to draw the glow, and is never saved or sent anywhere. Your settings stay in your browser.

Aura Play is open source (MIT License) and built on youtube-ambilight by Wessel Kroos. It is not made or endorsed by Google or YouTube.
Source code and support: https://github.com/imsangjun/ambientlight_for_youtube_and_shorts

Korean:

Aura Play는 YouTube 영상과 Shorts 주변의 어두운 공간을 영상 색을 닮은 은은한 빛으로 채웁니다. TV 뒤에 조명을 켠 것처럼 보입니다.

기능:
- 영상 페이지, 극장 모드, 전체 화면에서 영상 주변에 빛이 번집니다
- YouTube Shorts 주변에도 빛이 번집니다
- Shorts의 좋아요·공유 옆 "Aura" 버튼으로 보면서 바로 빛을 조절합니다
- 퍼짐, 흐림, 페이드, 밝기, 대비, 채도를 조절할 수 있습니다
- 원하면 검은 막대를 지우고 그만큼 영상을 확대합니다
- 빛이 켜져 있는 동안 YouTube를 다크·라이트 테마로 바꿔 줍니다
- 브라우저 언어에 따라 메뉴가 한국어나 영어로 나옵니다

사용 방법:
1. YouTube에서 영상이나 Shorts를 엽니다. 주변에 빛이 번집니다.
2. 영상 페이지에서는 플레이어 컨트롤의 Aura Play 톱니바퀴 버튼을 누르면 모든 설정이 나옵니다.
3. Shorts에서는 공유 버튼 아래의 "Aura" 버튼을 누릅니다.
4. 툴바의 Aura Play 아이콘을 누르면 Shorts의 빛을 켜고 끄거나 설정을 백업할 수 있습니다.

개인정보: Aura Play는 youtube.com에서만 작동합니다. 영상 화면은 브라우저 안에서 빛을 그리는 데만 쓰이고 저장하거나 보내지 않습니다. 설정은 브라우저에만 저장됩니다.

Aura Play는 MIT 라이선스 오픈소스로, Wessel Kroos의 youtube-ambilight를 바탕으로 만들었습니다. Google이나 YouTube가 만들거나 보증하지 않습니다.

**Category** [REQUIRED]

Fun

**Single Purpose** [REQUIRED]

Draws a glow in the colors of the video around YouTube videos and Shorts.

**Primary Language** [REQUIRED]

English (with a Korean translation)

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

1. A video page with the Aura Play glow around the player.
2. A Short with the glow around it and the "Aura" panel open, in the light theme.
3. The Aura Play menu in the video player with the advanced settings shown.
4. The Aura Play settings menu in the video player, in Korean.

Use videos you have the rights to show, or your own videos.

The pictures in assets/promos and assets/screenshots belong to the original extension and show its name and logo, so do not upload them. Take new screenshots of Aura Play. The brand pictures are made by assets/brand/make_brand.py.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| storage | permissions | Saves the Aura Play settings (spread, blur, brightness, theme, on/off for videos and Shorts) so they are kept between visits and shared between the video page and Shorts. |
| https://www.youtube.com/* | content_scripts matches | Draws the glow around the video on YouTube video pages, embedded YouTube players and Shorts, and adds the Aura Play settings to the YouTube player and the Shorts buttons. The extension runs on no other site. |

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
- Crash reports: the code can send crash reports to Sentry.io, but Aura Play is built without a crash report address (`SENTRY_DSN` is empty in `.env`), so nothing is sent. The settings page then hides the crash report options and says that no crash reports are sent. If an address is ever configured, crash reports (url and video ID, browser and display information) must be disclosed here and in the privacy policy first.
- The only network request is to YouTube itself, to load the preview thumbnails of the current video for still image detection.
- "Save to account" on the settings page saves the Aura Play settings in the browser account (Chrome sync storage). This only happens when the user clicks the button, and contains only the extension's own settings. It is described in the privacy policy.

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
| 1.0.0 | 2026-12-29 | First version of Aura Play: glow around videos and Shorts, Aura button on Shorts, automatic theme on Shorts, smooth spread, Korean and English menus, own name and logo | Draft |

## Review Notes

### Known Issues / Limitations

- If another ambient light extension for YouTube, such as "Ambient light for YouTube™", is enabled too, both draw a glow and their page elements can clash, because Aura Play still uses the same internal element names. Users should turn the other one off.
- The GitHub repository is still named ambientlight_for_youtube_and_shorts. Renaming it changes every link in the extension and in this file.

### Rejection History

None yet.
