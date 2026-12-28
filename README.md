[![Aura Play](assets/brand/heading.png)](https://github.com/imsangjun/ambientlight_for_youtube_and_shorts#readme)

# Aura Play

A soft glow around YouTube videos and Shorts that follows the colors on screen.

[한국어 설명은 아래에 있습니다.](#한국어)

## Features

- A glow around videos on the YouTube video page, in theater mode and in full screen
- A glow around YouTube Shorts, with an **Aura** button next to like and share to change it while you watch
- Spread, blur, fade, brightness, contrast, saturation and more
- Removes black bars and zooms the video into them, if you want
- Switches YouTube to the dark or light theme while the glow is on
- Shows its menus in Korean when your browser is set to Korean, and in English otherwise
- Sends nothing anywhere: see the [privacy policy](PRIVACY-POLICY.md)

## Install from source

1. Install [Node.js](https://nodejs.org/) (version 22 is used for development).
2. Run `npm install`.
3. Run `npm run build:chromium --engine-strict=false`. The extension is built into the `dist` folder.
4. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and choose the `dist` folder.
5. After a change, build again, click the reload button on the Aura Play card in `chrome://extensions`, and reload your YouTube tabs.

Turn off other ambient light extensions for YouTube while you use Aura Play, so that two glows are not drawn at once.

## Performance

A graphics card with at least 1000 points in the [PassMark video card benchmark](https://www.videocardbenchmark.net/gpu_list.php) is recommended. On slower cards Aura Play still works, but YouTube pages may stutter. The [performance guide](TROUBLESHOOT.md) lists the settings and browser options that help.

## Feedback

Report problems and ideas in [issues](https://github.com/imsangjun/ambientlight_for_youtube_and_shorts/issues).

## Credits and license

Aura Play is built on [youtube-ambilight](https://github.com/WesselKroos/youtube-ambilight) by Wessel Kroos, which is released under the MIT License. Aura Play is released under the same license: see [LICENSE](LICENSE).

YouTube is a trademark of Google LLC. Aura Play is not made, endorsed or supported by Google or YouTube.

---

## 한국어

**Aura Play**는 화면 색을 따라 YouTube 영상과 Shorts 주변에 은은한 빛을 번지게 하는 확장 프로그램입니다.

### 기능

- 영상 페이지, 극장 모드, 전체 화면에서 영상 주변에 빛이 번집니다
- Shorts 주변에도 빛이 번지고, 좋아요·공유 옆의 **Aura** 버튼으로 보면서 바로 조절할 수 있습니다
- 퍼짐, 흐림, 페이드, 밝기, 대비, 채도 등을 조절할 수 있습니다
- 원하면 검은 막대를 지우고 그만큼 영상을 확대합니다
- 빛이 켜져 있는 동안 YouTube를 다크·라이트 테마로 바꿔 줍니다
- 브라우저 언어가 한국어면 메뉴가 한국어로, 아니면 영어로 나옵니다
- 어떤 정보도 밖으로 보내지 않습니다. [개인정보 처리방침](PRIVACY-POLICY.md)을 참고하세요

### 직접 빌드해서 설치하기

1. [Node.js](https://nodejs.org/)를 설치합니다 (개발에는 22 버전을 씁니다).
2. `npm install`을 실행합니다.
3. `npm run build:chromium --engine-strict=false`를 실행하면 `dist` 폴더에 확장 프로그램이 만들어집니다.
4. `chrome://extensions`를 열고 **개발자 모드**를 켠 뒤 **압축해제된 확장 프로그램을 로드합니다**를 눌러 `dist` 폴더를 고릅니다.
5. 코드를 바꾼 뒤에는 다시 빌드하고, `chrome://extensions`에서 Aura Play 카드의 새로고침 버튼을 누른 뒤 YouTube 탭도 새로고침하세요.

Aura Play를 쓰는 동안에는 다른 YouTube 앰비언트 라이트 확장을 꺼 두세요. 빛이 두 겹으로 그려집니다.

### 만든 곳과 라이선스

Aura Play는 Wessel Kroos의 [youtube-ambilight](https://github.com/WesselKroos/youtube-ambilight)(MIT 라이선스)를 바탕으로 만들었으며, 같은 MIT 라이선스로 배포합니다. [LICENSE](LICENSE)를 참고하세요.

YouTube는 Google LLC의 상표입니다. Aura Play는 Google이나 YouTube가 만들거나 보증하지 않습니다.
