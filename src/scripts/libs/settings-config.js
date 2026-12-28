import { supportsColorMix, supportsWebGL } from './generic';
import { getBrowser } from './utils';
import { t } from './i18n';

const SettingsConfig = [
  {
    type: 'section',
    label: t('Settings', '설정'),
    name: 'sectionSettingsCollapsed',
    default: true,
  },
  {
    name: 'advancedSettings',
    label: t('Show advanced settings', '고급 설정 표시'),
    type: 'checkbox',
    default: false,
  },
  {
    type: 'section',
    label: t('Statistics', '통계'),
    name: 'sectionStatsCollapsed',
    default: true,
    advanced: true,
  },
  {
    name: 'showFPS',
    label: t('Frame rates', '프레임 속도'),
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    name: 'showFrametimes',
    label: t('Frame time graph', '프레임 시간 그래프'),
    description: t('Uses more CPU', 'CPU를 더 씁니다'),
    questionMark: {
      title:
        t('Measuring the display frame rate costs extra CPU, so this number is not your real performance.\nIt is still useful for finding other problems.', '디스플레이 프레임 속도를 재는 데 CPU가 더 쓰이므로 실제 성능과 다를 수 있습니다.\n다른 문제를 찾을 때는 도움이 됩니다.'),
    },
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    name: 'showResolutions',
    label: t('Resolutions and draw times', '해상도와 그리기 시간'),
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    name: 'showBarDetectionStats',
    label: t('Bar detection', '막대 감지'),
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    type: 'section',
    label: t('Quality & performance', '품질과 성능'),
    name: 'sectionQualityPerformanceCollapsed',
    default: true,
  },
  {
    name: 'webGL',
    label: t('WebGL renderer (saves power)', 'WebGL 렌더러 (전력 절약)'),
    description: t('The page reloads when you change this', '바꾸면 페이지를 새로고침합니다'),
    type: 'checkbox',
    default: true,
  },
  {
    name: 'resolution',
    label: t('Light resolution', '빛 해상도'),
    type: 'list',
    default: 100,
    unit: '%',
    valuePoints: (() => {
      const points = [6.25];
      while (points[points.length - 1] < 400) {
        points.push(points[points.length - 1] * 2);
      }
      return points;
    })(),
    manualinput: false,
  },
  {
    name: 'framerateLimit',
    label: t('Max frames per second', '초당 최대 프레임'),
    type: 'list',
    default: 60,
    min: 0,
    max: 60,
    step: 1,
  },
  {
    name: 'frameSync',
    label: t('Frame sync', '프레임 동기화'),
    questionMark: {
      title:
        t('How closely the light follows each video frame.\n\nDecoded: least CPU and GPU. Frames can be dropped or late.\n\nDisplay: most CPU and GPU. Frames can still be late on 120 Hz+ screens and on videos above 1080p.\n\nVideo: least CPU and GPU. Uses the newest browser feature to keep every frame in sync.', '빛이 영상 프레임을 얼마나 정확히 따라갈지 정합니다.\n\n디코딩: CPU·GPU를 가장 적게 씁니다. 프레임이 빠지거나 늦을 수 있습니다.\n\n디스플레이: CPU·GPU를 가장 많이 씁니다. 120Hz 이상 화면이나 1080p보다 큰 영상에서는 여전히 늦을 수 있습니다.\n\n영상: CPU·GPU를 가장 적게 쓰고, 최신 브라우저 기능으로 모든 프레임을 맞춥니다.'),
    },
    type: 'list',
    default: 2,
    min: 0,
    max: 2,
    step: 1,
    snapPoints: [
      { value: 0, label: t('Decoded', '디코딩') },
      { value: 1, label: t('Display', '디스플레이') },
      { value: 2, label: t('Video', '영상') },
    ],
    manualinput: false,
    advanced: true,
  },
  {
    name: 'energySaver',
    label: t('Save power on still videos', '정지된 영상에서 전력 절약'),
    questionMark: {
      title:
        t('Lowers the frame rate when the video barely moves\n\nStill picture: 1 frame every 5 seconds\nSmall movement: 1 frame per second', '영상이 거의 움직이지 않으면 프레임 속도를 낮춥니다\n\n정지 화면: 5초에 1프레임\n작은 움직임: 1초에 1프레임'),
    },
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    name: 'prioritizePageLoadSpeed',
    label: t('Load the page first', '페이지 먼저 불러오기'),
    description: t('Starts the light after the page finishes loading', '페이지를 다 불러온 뒤 빛을 켭니다'),
    type: 'checkbox',
    default: true,
  },
  {
    name: 'layoutPerformanceImprovements',
    label: t('Faster YouTube page', 'YouTube 페이지 빠르게'),
    description: t('Makes the page react faster', '페이지 반응을 빠르게 합니다'),
    questionMark: {
      title:
        t('On the video page this gives you:\n- Faster resizing and scrolling (most noticeable with 100+ comments loaded)\n- Comments and related videos that load faster\n- Smoother scrubbing on the timeline (with 100+ comments or an open live chat)\n- Smoother live chat scrolling, and new messages that show up sooner\n- Smoother scrolling in playlists with 25+ videos\n- Smoother drag and drop in playlists with 25+ videos', '영상 페이지가 이렇게 좋아집니다:\n- 창 크기 조절과 스크롤이 빨라집니다 (댓글을 100개 넘게 불러왔을 때 특히)\n- 댓글과 관련 영상이 빨리 뜹니다\n- 타임라인 이동이 부드러워집니다 (댓글이 100개 넘거나 라이브 채팅을 열었을 때)\n- 라이브 채팅 스크롤이 부드럽고 새 메시지가 빨리 붙습니다\n- 영상이 25개 넘는 재생목록의 스크롤이 부드러워집니다\n- 영상이 25개 넘는 재생목록에서 끌어 옮기기가 부드러워집니다'),
    },
    type: 'checkbox',
    default: true,
    advanced: true,
  },
  {
    name: 'debandingBlendMode',
    label: t('Debanding for screen type', '화면 종류별 디밴딩'),
    questionMark: {
      title:
        t('Normal removes color bands in dark areas on LCD screens.\nOn OLED screens, overlay keeps blacks fully black.', '일반은 LCD 화면의 어두운 부분에 생기는 색 띠를 없앱니다.\nOLED 화면에서는 오버레이가 검은색을 완전히 검게 유지합니다.'),
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 1,
    step: 1,
    snapPoints: [
      { value: 0, label: t('LCD (normal)', 'LCD (일반)') },
      { value: 1, label: t('OLED (overlay)', 'OLED (오버레이)') },
    ],
    manualinput: false,
    advanced: true,
  },
  {
    type: 'section',
    label: t('Top bar', '상단 바'),
    name: 'sectionOtherPageHeaderCollapsed',
    default: true,
  },
  {
    name: 'headerShadowSize',
    label: t('Shadow size', '그림자 크기'),
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'headerShadowOpacity',
    label: t('Shadow opacity', '그림자 불투명도'),
    type: 'list',
    default: 30,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'headerImagesOpacity',
    label: t('Image opacity', '이미지 불투명도'),
    type: 'list',
    default: 100,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'headerFillOpacity',
    label: t('Background opacity', '배경 불투명도'),
    description: t('Only when you scroll down', '아래로 스크롤했을 때만'),
    type: 'list',
    default: 100,
    min: -100,
    max: 100,
    step: 0.1,
    advanced: true,
  },

  {
    type: 'section',
    label: t('Page content', '페이지 내용'),
    name: 'sectionOtherPageContentCollapsed',
    default: true,
  },
  {
    name: 'surroundingContentShadowSize',
    label: t('Shadow size', '그림자 크기'),
    type: 'list',
    default: 15,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'surroundingContentShadowOpacity',
    label: t('Shadow opacity', '그림자 불투명도'),
    type: 'list',
    default: 30,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'surroundingContentTextAndBtnOnly',
    label: t('Shadows only on text and buttons', '글자와 버튼에만 그림자'),
    description: t('Less stutter while scrolling and playing', '스크롤·재생 끊김을 줄입니다'),
    type: 'checkbox',
    advanced: true,
    default: true,
  },
  {
    name: 'surroundingContentImagesOpacity',
    label: t('Image opacity', '이미지 불투명도'),
    type: 'list',
    default: 100,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'surroundingContentFillOpacity',
    label: t('Button and box background', '버튼·상자 배경 불투명도'),
    type: 'list',
    default: 10,
    min: -100,
    max: 100,
    step: 0.1,
  },
  {
    name: 'pageBackgroundGreyness',
    label: t('Background gray level', '배경 회색 정도'),
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'immersiveTheaterView',
    label: t('Theater mode: hide the rest of the page', '극장 모드에서 나머지 화면 숨기기'),
    type: 'checkbox',
    default: false,
  },
  {
    name: 'relatedScrollbar',
    label: t('Scrollable related videos', '관련 영상을 스크롤 목록으로'),
    description: t('Also makes scrolling comments smoother', '댓글 스크롤도 부드러워집니다'),
    type: 'checkbox',
    advanced: true,
    default: false,
  },
  {
    name: 'hideScrollbar',
    label: t('Hide scrollbar', '스크롤바 숨기기'),
    type: 'checkbox',
    advanced: true,
    default: false,
  },
  {
    type: 'section',
    label: t('Video', '영상'),
    name: 'sectionVideoResizingCollapsed',
    default: true,
  },
  {
    name: 'videoScale.SMALL',
    label: t('Size in default view', '기본 보기 크기'),
    type: 'list',
    default: 100,
    min: 25,
    max: 200,
    step: 0.1,
  },
  {
    name: 'videoScale.THEATER',
    label: t('Size in theater mode', '극장 모드 크기'),
    type: 'list',
    default: 100,
    min: 25,
    max: 200,
    step: 0.1,
  },
  {
    name: 'videoScale.FULLSCREEN',
    label: t('Size in full screen', '전체 화면 크기'),
    type: 'list',
    default: 100,
    min: 25,
    max: 200,
    step: 0.1,
  },
  {
    name: 'videoShadowSize',
    label: t('Shadow size', '그림자 크기'),
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'videoShadowOpacity',
    label: t('Shadow opacity', '그림자 불투명도'),
    type: 'list',
    default: 50,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'videoDebandingStrength',
    label: t('Debanding (grain)', '디밴딩 (노이즈)'),
    questionMark: {
      title:
        t('Click to learn about debanding (noise / dithering).\nTip: on an OLED screen, set "Quality & performance > Debanding for screen type" to OLED to keep blacks fully black.', '누르면 디밴딩(노이즈/디더링) 설명을 볼 수 있습니다.\n팁: OLED 화면이면 "품질과 성능 > 화면 종류별 디밴딩"을 OLED로 두세요. 검은색이 완전히 검게 유지됩니다.'),
      href: 'https://www.lifewire.com/what-is-dithering-4686105',
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    advanced: true,
  },
  {
    name: 'videoOverlayEnabled',
    label: t('Keep video in step with the light', '영상과 빛 맞추기'),
    questionMark: {
      title:
        t('Holds each video frame until the light is ready, so the two never drift apart.\nThis can cause stutter or dropped frames.', '빛이 준비될 때까지 영상 프레임을 잠깐 붙잡아 둘이 어긋나지 않게 합니다.\n끊김이나 프레임 누락이 생길 수 있습니다.'),
    },
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    name: 'videoOverlaySyncThreshold',
    label: t('Stop syncing above', '동기화 중단 기준'),
    description: t('Stops when this % of frames is dropped', '이 비율만큼 프레임이 빠지면 멈춥니다'),
    type: 'list',
    default: 5,
    min: 1,
    max: 100,
    step: 1,
    advanced: true,
  },
  {
    name: 'chromiumBugVideoJitterWorkaround',
    label: t('Fix video stutter', '영상 떨림 해결'),
    description: t('Uses more CPU and GPU', 'CPU와 GPU를 더 씁니다'),
    questionMark: {
      title:
        t('Chromium browsers have a bug that makes video stutter on screens faster than 60 Hz.\nThis keeps the browser running at your screen\'s refresh rate to stop it.\nClick the question mark to read about the bug.', 'Chromium 브라우저에는 60Hz보다 빠른 화면에서 영상이 떨리는 버그가 있습니다.\n이 설정은 브라우저를 화면 주사율에 맞춰 돌려 떨림을 막습니다.\n물음표를 누르면 버그 설명을 볼 수 있습니다.'),
      href: 'https://github.com/WesselKroos/youtube-ambilight/issues/166',
    },
    type: 'checkbox',
    default: false, // Should not be enabled by default because it also adds CPU & GPU overhead on 60Hz displays. (60Hz+ detection keeps toggling between off/on when VRR is enabled in the OS.)
    advanced: true,
  },
  {
    name: 'chromiumDirectVideoOverlayWorkaround',
    label: t('Fix video glitches', '영상 깨짐 해결'),
    description:
      t('Turn this off to use\nNVIDIA RTX Video Super Resolution (VSR)', 'NVIDIA RTX 비디오 슈퍼 해상도(VSR)를 쓰려면\n이 설정을 끄세요'),
    questionMark: {
      title:
        t('Fixes glitches that can appear when the video is drawn in a hardware overlay (MPO),\nsuch as random black or white squares, flicker, or a squeezed picture.\n\nClick the question mark to read more about these problems.', '영상이 하드웨어 오버레이(MPO)로 그려질 때 생기는\n검은·흰 사각형, 깜박임, 찌그러진 화면 같은 문제를 고칩니다.\n\n물음표를 누르면 자세한 설명을 볼 수 있습니다.'),
      href: 'https://github.com/imsangjun/ambientlight_for_youtube_and_shorts/blob/main/TROUBLESHOOT.md#3-nvidia-rtx-video-super-resolution-vsr--nvidia-rtx-video-hdr-does-not-work',
    },
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    type: 'section',
    label: t('Black and colored bars', '검은 막대·색 막대'),
    name: 'sectionHorizontalBarsCollapsed',
    default: true,
  },
  {
    name: 'detectHorizontalBarSizeEnabled',
    label: t('Remove top and bottom black bars', '위아래 검은 막대 제거'),
    description: t('Uses more CPU', 'CPU를 더 씁니다'),
    type: 'checkbox',
    default: false,
    defaultKey: 'B',
  },
  {
    name: 'detectVerticalBarSizeEnabled',
    label: t('Remove side black bars', '좌우 검은 막대 제거'),
    description: t('Uses more CPU', 'CPU를 더 씁니다'),
    type: 'checkbox',
    default: false,
    defaultKey: 'N',
  },
  {
    name: 'detectColoredHorizontalBarSizeEnabled',
    label: t('Also detect colored bars', '색이 있는 막대도 감지'),
    type: 'checkbox',
    default: false,
  },
  {
    name: 'detectHorizontalBarSizeOffsetPercentage',
    label: t('Detection offset', '감지 위치 보정'),
    type: 'list',
    default: 0,
    min: -5,
    max: 5,
    step: 0.1,
    advanced: true,
  },
  {
    name: 'barSizeDetectionAverageHistorySize',
    label: t('Frames to average', '평균 낼 프레임 수'),
    questionMark: {
      title:
        t('How many video frames to average the bar size over.\nFewer frames find bars faster but make more mistakes.', '막대 크기를 몇 프레임에 걸쳐 평균 낼지 정합니다.\n적을수록 빨리 찾지만 잘못 찾는 일이 많아집니다.'),
    },
    type: 'list',
    default: 4,
    min: 1,
    max: 30,
    step: 1,
    advanced: true,
  },
  {
    name: 'barSizeDetectionAllowedElementsPercentage',
    label: t('Detection certainty', '감지 확신도'),
    questionMark: {
      title:
        t('At 10% only clean bars are removed.\nHigher values also remove bars with something on them,\nand very high values can crop to a square in the middle.', '10%에서는 깨끗한 막대만 지웁니다.\n높일수록 무언가 있는 막대도 지우고,\n아주 높으면 가운데 정사각형만 남길 수도 있습니다.'),
    },
    type: 'list',
    default: 20,
    min: 10,
    max: 90,
    step: 10,
    // advanced: true,
  },
  {
    name: 'barSizeDetectionAllowedUnevenBarsPercentage',
    label: t('Uneven bar tolerance', '고르지 않은 막대 허용치'),
    questionMark: {
      title:
        t('Higher values also find uneven bars, for example a top bar that is thinner than the bottom one.\nBut straight lines in the video are then more likely to be taken for bars.', '높일수록 위 막대가 아래보다 얇은 것처럼 고르지 않은 막대도 찾습니다.\n대신 영상 속 직선을 막대로 착각할 가능성이 커집니다.'),
    },
    type: 'list',
    default: 10,
    min: 1,
    max: 50,
    step: 1,
    advanced: true,
  },
  {
    name: 'horizontalBarsClipPercentage',
    label: t('Top and bottom bar size', '위아래 막대 크기'),
    type: 'list',
    default: 0,
    min: 0,
    max: 40,
    step: 0.01,
    snapPoints: [
      { value: 8.7, label: 8 },
      { value: 12.3, label: 12, flip: true },
      { value: 13.5, label: 13 },
    ],
    advanced: true,
  },
  {
    name: 'verticalBarsClipPercentage',
    label: t('Side bar size', '좌우 막대 크기'),
    type: 'list',
    default: 0,
    min: 0,
    max: 40,
    step: 0.01,
    advanced: true,
  },
  {
    name: 'horizontalBarsClipPercentageReset',
    label: t('Reset bars on the next video', '다음 영상에서 막대 초기화'),
    type: 'checkbox',
    default: true,
    advanced: true,
  },
  {
    name: 'detectVideoFillScaleEnabled',
    label: t('Zoom the video into removed bars', '지운 막대만큼 영상 확대'),
    type: 'checkbox',
    default: false,
    defaultKey: 'H',
  },
  {
    type: 'section',
    label: t('Color', '색상'),
    name: 'sectionImageAdjustmentCollapsed',
    default: true,
  },
  {
    name: 'brightness',
    label: t('Brightness', '밝기'),
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
  },
  {
    name: 'contrast',
    label: t('Contrast', '대비'),
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    advanced: true,
  },
  {
    name: 'vibrance',
    label: t('Vibrance', '생동감'),
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 0.1,
  },
  {
    name: 'saturation',
    label: t('Saturation', '채도'),
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    advanced: true,
  },
  {
    type: 'section',
    label: t('HDR color', 'HDR 색상'),
    name: 'sectionHdrImageAdjustmentCollapsed',
    default: false,
    hdr: true,
  },
  {
    name: 'hdrBrightness',
    label: t('Brightness', '밝기'),
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    hdr: true,
  },
  {
    name: 'hdrContrast',
    label: t('Contrast', '대비'),
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    hdr: true,
  },
  {
    name: 'hdrSaturation',
    label: t('Saturation', '채도'),
    type: 'list',
    default: 100,
    min: 0,
    max: 200,
    step: 1,
    hdr: true,
  },
  {
    type: 'section',
    label: t('Light sides', '빛 방향'),
    name: 'sectionDirectionsCollapsed',
    default: true,
    advanced: true,
  },
  {
    name: 'directionTopEnabled',
    label: t('Top', '위'),
    type: 'checkbox',
    default: true,
    advanced: true,
  },
  {
    name: 'directionRightEnabled',
    label: t('Right', '오른쪽'),
    type: 'checkbox',
    default: true,
    advanced: true,
  },
  {
    name: 'directionBottomEnabled',
    label: t('Bottom', '아래'),
    type: 'checkbox',
    default: true,
    advanced: true,
  },
  {
    name: 'directionLeftEnabled',
    label: t('Left', '왼쪽'),
    type: 'checkbox',
    default: true,
    advanced: true,
  },
  {
    type: 'section',
    label: t('Glow', '빛 번짐'),
    name: 'sectionAmbientlightCollapsed',
    default: false,
  },
  {
    name: 'blur2',
    label: t('Blur', '흐림'),
    description: t('Uses more GPU memory', 'GPU 메모리를 더 씁니다'),
    type: 'list',
    default: 30,
    min: 0,
    max: 100,
    step: 0.1,
  },
  {
    name: 'edge',
    label: t('Edge size', '가장자리 크기'),
    description: t('Tip: set Blur to 0% to see the change clearly', '팁: 흐림을 0%로 두면 변화가 잘 보입니다'),
    type: 'list',
    default: 12,
    min: .3,
    max: 60,
    step: 0.1,
    advanced: true,
  },
  {
    name: 'spread',
    label: t('Spread', '퍼짐'),
    description: t('Uses more GPU', 'GPU를 더 씁니다'),
    type: 'list',
    default: 17,
    min: 0,
    max: 400,
    step: 0.1,
  },
  {
    name: 'spreadFadeStart',
    label: t('Fade starts at', '페이드 시작 위치'),
    type: 'list',
    default: 15,
    min: -50,
    max: 100,
    step: 0.1,
    advanced: true,
  },
  {
    name: 'spreadFadeCurve',
    label: t('Fade curve', '페이드 곡선'),
    description: t('Tip: set Blur to 0% to see the change clearly', '팁: 흐림을 0%로 두면 변화가 잘 보입니다'),
    type: 'list',
    default: 35,
    min: 1,
    max: 100,
    step: 1,
    advanced: true,
  },
  {
    name: 'debandingStrength',
    label: t('Debanding (grain)', '디밴딩 (노이즈)'),
    questionMark: {
      title:
        t('Click to learn about debanding (noise / dithering).\nTip: on an OLED screen, set "Quality & performance > Debanding for screen type" to OLED to keep blacks fully black.', '누르면 디밴딩(노이즈/디더링) 설명을 볼 수 있습니다.\n팁: OLED 화면이면 "품질과 성능 > 화면 종류별 디밴딩"을 OLED로 두세요. 검은색이 완전히 검게 유지됩니다.'),
      href: 'https://www.lifewire.com/what-is-dithering-4686105',
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    advanced: true,
  },
  {
    name: 'frameFading',
    label: t('Color transition time', '색 전환 시간'),
    description: t('Uses more GPU memory', 'GPU 메모리를 더 씁니다'),
    questionMark: {
      title:
        t('How slowly the light blends into new colors', '빛이 새 색으로 바뀌는 데 걸리는 시간'),
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 21.2, // 15 seconds
    step: 0.02,
    manualinput: false,
  },
  {
    name: 'flickerReduction',
    label: t('Flicker reduction', '깜박임 줄이기'),
    questionMark: {
      title:
        t('Limits how fast the brightness of the light can change, so it flickers less', '빛의 밝기가 바뀌는 속도를 제한해 깜박임을 줄입니다'),
    },
    type: 'list',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    manualinput: false,
    advanced: true,
  },
  {
    name: 'frameBlending',
    label: t('Smooth motion (frame blending)', '부드러운 움직임 (프레임 블렌딩)'),
    questionMark: {
      title:
        t('Click to learn about frame blending', '누르면 프레임 블렌딩 설명을 볼 수 있습니다'),
      href: 'https://www.youtube.com/watch?v=m_wfO4fvH8M&t=81s',
    },
    description: t('Uses more GPU. Works together with "Keep video in step with the light"', 'GPU를 더 씁니다. "영상과 빛 맞추기"와 함께 쓸 수 있습니다'),
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    name: 'frameBlendingSmoothness',
    label: t('Smooth motion amount', '부드러운 움직임 정도'),
    type: 'list',
    default: 80,
    min: 0,
    max: 100,
    step: 1,
    advanced: true,
  },
  {
    name: 'fixedPosition',
    label: t('Stay in place while scrolling', '스크롤해도 제자리 유지'),
    description: t('The light does not move when you scroll', '스크롤해도 빛이 움직이지 않습니다'),
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    type: 'section',
    label: t('Where to show', '표시할 곳'),
    name: 'sectionViewsCollapsed',
    default: false,
  },
  {
    name: 'enableInViews',
    label: t('Player views', '플레이어 보기'),
    type: 'list',
    manualinput: false,
    default: 0,
    min: 0,
    max: 5,
    step: 1,
    snapPoints: [
      { value: 0, label: t('All', '모두') },
      { value: 1, label: t('Default', '기본') },
      { value: 2, hiddenLabel: t('Default & theater', '기본·극장') },
      { value: 3, label: t('Theater', '극장') },
      { value: 4, hiddenLabel: t('Theater & full screen', '극장·전체 화면') },
      { value: 5, label: t('Full screen', '전체 화면') },
    ],
  },
  {
    name: 'enableInPictureInPicture',
    label: t('Picture-in-picture', 'PIP 창'),
    type: 'checkbox',
    default: false,
    advanced: true,
  },
  {
    name: 'enableInEmbed',
    label: t('Videos on other sites', '다른 사이트에 넣은 영상'),
    type: 'checkbox',
    default: true,
    advanced: true,
  },
  {
    name: 'enableInShorts',
    label: t('Shorts', 'Shorts'),
    description: t('Uses the Blur, Spread, Brightness, Contrast and Saturation settings', '흐림·퍼짐·밝기·대비·채도 설정을 함께 씁니다'),
    type: 'checkbox',
    default: true,
    new: true,
  },
  {
    name: 'enableInVRVideos',
    label: t('VR and 360° videos', 'VR·360° 영상'),
    type: 'checkbox',
    default: true,
    advanced: true,
  },
  {
    name: 'enableWhileDischarging',
    label: t('On battery power', '배터리 사용 중'),
    description: t('When your device isn\'t plugged in', '기기가 충전 중이 아닐 때'),
    type: 'checkbox',
    default: true,
    advanced: true,
    new: true,
  },
  {
    type: 'section',
    label: t('General', '일반'),
    name: 'sectionGeneralCollapsed',
    default: false,
  },
  {
    name: 'theme',
    label: t('Page theme', '페이지 테마'),
    type: 'list',
    manualinput: false,
    default: 1,
    min: -1,
    max: 1,
    step: 1,
    snapPoints: [
      { value: -1, label: t('Light', '라이트') },
      { value: 0, label: t('Default', '기본') },
      { value: 1, label: t('Dark', '다크') },
    ],
  },
  {
    name: 'theme.FULLSCREEN',
    label: t('Theme in full screen', '전체 화면 테마'),
    type: 'list',
    manualinput: false,
    default: 1,
    min: -1,
    max: 1,
    step: 1,
    snapPoints: [
      { value: -1, label: t('Light', '라이트') },
      { value: 0, label: t('Default', '기본') },
      { value: 1, label: t('Dark', '다크') },
    ],
    new: true,
  },
  {
    name: 'enabled',
    label: t('Turn on Aura Play', 'Aura Play 켜기'),
    type: 'checkbox',
    default: true,
    defaultKey: 'G',
  },
];

let prepared = false;
export const prepareSettingsConfigOnce = () => {
  if (prepared) return;

  const settingsToRemove = [];
  for (const setting of SettingsConfig) {
    if (setting.name === 'resolution' && getBrowser() === 'Firefox') {
      setting.default = 50;
    }
    if (!supportsWebGL()) {
      if (['webGL'].includes(setting.name)) {
        setting.default = false;
        setting.disabled = t(
          'WebGL is turned off in your browser.',
          '브라우저에서 WebGL이 꺼져 있습니다.',
        );
      }
    }

    if (setting.name === 'frameSync') {
      if (!HTMLVideoElement.prototype.requestVideoFrameCallback) {
        setting.max = 1;
        setting.default = 0;
      } else if (getBrowser() === 'Firefox') {
        // FireFox workaround: requestVideoFrameCallback is limited to 24fps. Use decoded video frames by default instead
        // https://bugzilla.mozilla.org/show_bug.cgi?id=1935256
        setting.default = 0;
      }
    }
  }

  if (getBrowser() === 'Firefox') {
    settingsToRemove.push('enableInVRVideos');
  }

  if (typeof navigator.getBattery !== 'function') {
    settingsToRemove.push('enableWhileDischarging');
  }

  if (!supportsColorMix()) {
    settingsToRemove.push('pageBackgroundGreyness');
  }

  for (const settingName of settingsToRemove) {
    const settingIndex = SettingsConfig.findIndex(
      (setting) => setting.name === settingName
    );
    SettingsConfig.splice(settingIndex, 1);
  }

  prepared = true;
};

export default SettingsConfig;
