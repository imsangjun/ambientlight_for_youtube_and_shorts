# Privacy policy

This policy is for **Ambient light for YouTube™ + Shorts**, a fork of [Ambient light for YouTube™](https://github.com/WesselKroos/youtube-ambilight) by Wessel Kroos.

- The extension only runs on tabs whose url starts with https://www.youtube.com. It shows the ambient light on YouTube's video pages (/watch) and on YouTube Shorts (/shorts).
- The video frames are only read to draw the ambient light on your own screen. They are never stored or sent anywhere.
- Your settings are saved in your browser's local extension storage. They are not sent to any server.
- Only when you click "Export to cloud" on the settings page, your ambient light settings are saved in your browser account (for example your Google account in Chrome), so you can import them in another browser. They contain only the ambient light settings.
- The only request the extension makes is to YouTube itself: it can load the preview thumbnails of the video you are watching, to detect videos that are a still image. Nothing about you is sent with it. No requests are sent to any other webserver, website or api.

## Crash reports
The original extension can send crash reports to [Sentry.io](https://sentry.io). In this fork no crash report address is configured, so crash reports are never sent and the settings page hides the crash report options.

If a crash report address is ever configured, this policy will be updated first. A crash report would then contain only the data that is checked in the crash report options, and it would be deleted after 30 days.
