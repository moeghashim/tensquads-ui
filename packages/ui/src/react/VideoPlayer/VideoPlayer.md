# VideoPlayer

Play a clip inline with a poster, a seek bar and localized controls.

## When to use

Use VideoPlayer to inspect one finished clip. Give it a short title and supply timed captions for speech.

## When not to use

Use GenerationQueue to follow several jobs. Use a Card for a static image with a description.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `src` | `string \| readonly VideoSource[]` | Yes | — | A URL or ordered sources. |
| `poster` | `string` | No | — | Image shown before playback. |
| `title` | `string` | No | — | Names the player and video. |
| `caption` | `string` | No | — | Line below the controls. |
| `aspectRatio` | `"16/9" \| "4/3" \| "1/1" \| "9/16"` | No | `"16/9"` | Also `"4/3"`, `"1/1"` and `"9/16"`. |
| `autoPlay` | `boolean` | No | `false` | Starts playback; browsers can block it with sound. |
| `loop` | `boolean` | No | `false` | Repeats the clip. |
| `muted` | `boolean` | No | `false` | Starts without sound. |
| `playsInline` | `boolean` | No | `true` | Plays in the page on phones. |
| `previewOnHover` | `boolean` | No | `false` | Muted preview on hover; leaving stops and rewinds it. |
| `crossOrigin` | `"anonymous" \| "use-credentials"` | No | — | Overrides automatic CORS handling; see [Cross-origin captions](#cross-origin-captions). |
| `tracks` | `readonly VideoTrack[]` | No | — | WebVTT caption or subtitle files; the toggle skips failed tracks and prefers the default. |
| `playbackRates` | `readonly number[]` | No | — | Speeds to cycle through; default 0.5, 1, 1.5 and 2. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Arabic uses Arabic-Indic timecodes and RTL. |
| `labels` | `Partial<VideoPlayerLabels>` | No | — | Overrides control names and the unavailable message. |
| `onPlay` | `() => void` | No | — | Called on playback start, not for hover previews. |
| `onPause` | `() => void` | No | — | Called on pause, not for hover previews. |
| `onEnded` | `() => void` | No | — | Called at the end, not for hover previews. |

### VideoSource

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `src` | `string` | Yes | URL of the source. |
| `type` | `string` | No | MIME type. |

### VideoTrack

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `src` | `string` | Yes | URL of the WebVTT file. |
| `srcLang` | `string` | Yes | Language code. |
| `label` | `string` | Yes | Name in the track list. |
| `kind` | `"captions" \| "subtitles"` | No | Track kind. |
| `default` | `boolean` | No | Preferred track. |

### VideoPlayerLabels

`labels` takes any part of these fields.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `video` | `string` | Yes | Player name without a title. |
| `play` | `string` | Yes | Play button. |
| `pause` | `string` | Yes | Pause button. |
| `seek` | `string` | Yes | Seek slider. |
| `mute` | `string` | Yes | Mute button. |
| `unmute` | `string` | Yes | Unmute button. |
| `speed` | `string` | Yes | Speed button. |
| `captions` | `string` | Yes | Captions button. |
| `pip` | `string` | Yes | Picture-in-picture button. |
| `fullscreen` | `string` | Yes | Fullscreen button. |
| `exit` | `string` | Yes | Exit fullscreen button. |
| `unavailable` | `string` | Yes | Failure message. |

Other HTML attributes pass to the section. Media, poster and track URLs must start with HTTP, HTTPS or a single slash. Invalid input shows an unavailable message.

### Cross-origin captions

Captions from another origin require CORS mode. If you omit `crossOrigin` and any track has an absolute HTTP(S) URL, the player uses `"anonymous"` for the video and its tracks. With only root-relative tracks or no tracks, CORS is off by default.

A same-origin video loads normally without CORS headers. A video from another origin fails to load in CORS mode if its host does not allow the request.

When the player enables CORS automatically, it retries once without CORS if the video fails before its metadata loads. For a source list, the retry starts when the last source fails. If the retry succeeds, the video plays without captions from other origins. If the retry fails, the player shows the unavailable message.

Pass `crossOrigin` to choose the CORS mode yourself. The player then shows the unavailable message on video failure without retrying.

If the active caption file fails to load, captions turn off and the video keeps playing. The Captions button lets you turn on another track and disappears if all tracks fail.

```tsx
import { VideoPlayer } from "@tensquads/ui/react";

export function Reel() {
  return <VideoPlayer src="/media/demo-reel.webm" poster="/media/demo-reel-poster.png" title="Studio reel" />;
}
```

## Keyboard and accessibility

| Key | Action |
| --- | --- |
| Tab | Focus the player, then its controls. |
| Space or K | Play or pause. Space on a button activates that button. |
| Left or Right | Seek five seconds. Left advances in RTL. |
| Home or End | Seek to the start or end on the slider. |
| M | Toggle mute. |
| F | Toggle fullscreen where supported. |

The slider announces elapsed and total time. Picture-in-picture appears in supported browsers.

## Motion

The play button and scrubber respond with springs. Reduced motion disables scaling and hover previews. The press interaction follows an idea from UI Stacks.

## OpenUI

Use `VideoPlayer(src, poster?, title?, caption?, aspectRatio?, autoPlay?, loop?, muted?, playsInline?, previewOnHover?, tracks?, playbackRates?)`. The renderer supplies the locale.

## Agent prompt

Show the finished studio reel with VideoPlayer. Use the supplied poster and caption tracks. Leave playback under the viewer's control.
