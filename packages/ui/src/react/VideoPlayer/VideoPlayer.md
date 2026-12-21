# VideoPlayer

Play a clip inline with a poster, a seek bar and localized controls.

## When to use

Use VideoPlayer to inspect one finished clip. Give it a short title and supply timed captions for speech.

## When not to use

Use GenerationQueue to follow several jobs. Use a Card for a static image with a description.

## Props

| Prop | Type | Behaviour |
| --- | --- | --- |
| `src` | `string \| readonly VideoSource[]` | A URL or ordered sources with `src` and optional MIME `type`. |
| `poster` | `string` | Image shown before playback. |
| `title`, `caption` | `string` | The title names the player and video. The caption sits below the controls. |
| `aspectRatio` | `VideoAspectRatio` | Defaults to `16/9`. Also accepts `4/3`, `1/1` and `9/16`. |
| `autoPlay`, `loop`, `muted`, `playsInline` | `boolean` | Native playback options. Only inline playback defaults to true. Browsers can block autoplay with sound. |
| `previewOnHover` | `boolean` | Start a muted preview on hover. Leaving stops the preview and rewinds it. |
| `crossOrigin` | `"anonymous" \| "use-credentials"` | Choose the CORS mode of the video yourself. The player then does not load the video again after a failure. See [Cross-origin captions](#cross-origin-captions). |
| `tracks` | `readonly VideoTrack[]` | Supply WebVTT files with `src`, `srcLang`, `label`, optional `kind` (captions or subtitles) and `default`. The toggle uses the default or first track. |
| `playbackRates` | `readonly number[]` | Cycle through speeds. Defaults to 0.5, 1, 1.5 and 2. |
| `locale` | `"en" \| "ar"` | English by default. Arabic uses Arabic-Indic timecodes and RTL. |
| `labels` | `Partial<VideoPlayerLabels>` | Override control names and the unavailable message. |
| `onPlay`, `onPause`, `onEnded` | `() => void` | Receive playback events outside hover previews. |

Other HTML attributes pass to the section. Media, poster and track URLs must start with HTTP, HTTPS or a single slash. Invalid input shows an unavailable message.

### Cross-origin captions

A caption file on another origin loads only in CORS mode. CORS mode also applies to the video file. The player turns CORS mode on by itself when a caption track has an absolute URL. If the video host sends no CORS headers, the video fails to load in CORS mode. The player then loads the video again without CORS mode. The video plays, but the captions from the other origin do not show. Pass `crossOrigin` to choose the mode yourself. Then there is no second load, and a video failure shows the unavailable message.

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
