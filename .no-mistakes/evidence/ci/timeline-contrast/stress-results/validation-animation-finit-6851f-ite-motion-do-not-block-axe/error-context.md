# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: validation-animation.spec.ts >> finite CSS motion settles while canceled paused and infinite motion do not block axe
- Location: e2e/validation-animation.spec.ts:15:1

# Error details

```
Error: axe must still reject white text on a white background

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Skip to content" [ref=e3] [cursor=pointer]:
    - /url: "#main"
  - banner [ref=e4]:
    - generic [ref=e5]:
      - link "Design system" [ref=e6] [cursor=pointer]:
        - /url: /?locale=en&dir=ltr&theme=light
      - navigation "Primary navigation" [ref=e7]:
        - link "Foundations" [ref=e8] [cursor=pointer]:
          - /url: /foundations?locale=en&dir=ltr&theme=light
        - link "Components" [ref=e9] [cursor=pointer]:
          - /url: /components?locale=en&dir=ltr&theme=light
        - link "Templates" [ref=e10] [cursor=pointer]:
          - /url: /templates?locale=en&dir=ltr&theme=light
        - link "Nodes" [ref=e11] [cursor=pointer]:
          - /url: /nodes?locale=en&dir=ltr&theme=light
        - link "Chat" [ref=e12] [cursor=pointer]:
          - /url: /chat?locale=en&dir=ltr&theme=light
        - link "Get started" [ref=e13] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
      - generic [ref=e14]:
        - button "Search ⌘K" [ref=e15] [cursor=pointer]:
          - generic [ref=e17]:
            - generic [ref=e21]: Search
            - generic [ref=e22]: ⌘K
        - button "العربية" [ref=e23] [cursor=pointer]
        - radiogroup "Theme" [ref=e26]:
          - radio "Light" [checked] [ref=e27] [cursor=pointer]
          - radio [checked] [aria-hidden]
          - radio "Dark" [ref=e30] [cursor=pointer]
          - radio [aria-hidden]
          - radio "System" [ref=e33] [cursor=pointer]
          - radio [aria-hidden]
  - main [ref=e36]:
    - region "Disposable motion validation" [ref=e37]:
      - heading "Live animation boundary check" [level=2] [ref=e38]
      - paragraph [ref=e39]: Finite CSS animation
      - paragraph [ref=e40]: Finite CSS transition
      - paragraph [ref=e41]: Canceled animation
      - paragraph [ref=e42]: Infinite animation
      - paragraph [ref=e43]: Paused animation
      - paragraph [ref=e44]: Zero playback rate
    - generic [ref=e45]:
      - link "All components" [ref=e46] [cursor=pointer]:
        - /url: /components?locale=en&dir=ltr&theme=light
      - paragraph [ref=e47]: Components
      - heading "Timeline" [level=1] [ref=e48]
    - region "API reference" [ref=e49]:
      - generic [ref=e50]:
        - region "Description" [ref=e51]:
          - heading "Description" [level=2] [ref=e52]
          - paragraph [ref=e53]:
            - text: Import
            - code [ref=e54]: Timeline
            - text: ","
            - code [ref=e55]: TimelineItem
            - text: ","
            - code [ref=e56]: TimelineMarker
            - text: ","
            - code [ref=e57]: TimelineConnector
            - text: ","
            - code [ref=e58]: TimelineTitle
            - text: ","
            - code [ref=e59]: TimelineTime
            - text: ","
            - code [ref=e60]: TimelineDescription
            - text: ", and"
            - code [ref=e61]: createTimelineController
            - text: from
            - code [ref=e62]: "@tensquads/ui/react"
            - text: . Timeline wraps UI SDK's Timeline parts (
            - code [ref=e63]: "@ui-sdk/react/timeline"
            - text: ) to display ordered events with status tones, timestamps, and roving keyboard navigation. It also fits inside narrow containers such as a mobile bottom sheet without horizontal overflow.
        - region "Props" [ref=e64]:
          - heading "Props" [level=2] [ref=e65]
          - generic [ref=e66]:
            - table [ref=e67]:
              - rowgroup [ref=e68]:
                - row [ref=e69]:
                  - columnheader "Prop" [ref=e70]
                  - columnheader "Type" [ref=e71]
                  - columnheader "Behaviour" [ref=e72]
              - rowgroup [ref=e73]:
                - row [ref=e74]:
                  - cell [ref=e75]:
                    - code [ref=e76]: aria-label
                  - cell [ref=e77]:
                    - code [ref=e78]: string
                  - cell "Names the timeline list or feed for assistive technology." [ref=e79]
                - row [ref=e80]:
                  - cell [ref=e81]:
                    - code [ref=e82]: orientation
                  - cell [ref=e83]:
                    - code [ref=e84]: "\"vertical\" | \"horizontal\""
                  - cell [ref=e85]:
                    - text: Controls layout and arrow-key direction. Defaults to
                    - code [ref=e86]: "\"vertical\""
                    - text: .
                - row [ref=e87]:
                  - cell [ref=e88]:
                    - code [ref=e89]: loop
                  - cell [ref=e90]:
                    - code [ref=e91]: boolean
                  - cell "Wraps arrow navigation at the ends." [ref=e92]
                - row [ref=e93]:
                  - cell [ref=e94]:
                    - code [ref=e95]: feed
                  - cell [ref=e96]:
                    - code [ref=e97]: boolean
                  - cell [ref=e98]:
                    - text: Switches to the WAI-ARIA feed pattern with
                    - code [ref=e99]: PageDown
                    - text: /
                    - code [ref=e100]: PageUp
                    - text: navigation.
                - row [ref=e101]:
                  - cell [ref=e102]:
                    - code [ref=e103]: busy
                  - cell [ref=e104]:
                    - code [ref=e105]: boolean
                  - cell [ref=e106]:
                    - text: Sets
                    - code [ref=e107]: aria-busy
                    - text: while a feed loads or changes events. Only applies when
                    - code [ref=e108]: feed
                    - text: is set.
                - row [ref=e109]:
                  - cell [ref=e110]:
                    - code [ref=e111]: controller
                  - cell "Timeline controller" [ref=e112]
                  - cell [ref=e113]:
                    - text: Moves focus programmatically via
                    - code [ref=e114]: createTimelineController()
                    - text: .
                - row [ref=e115]:
                  - cell [ref=e116]:
                    - code [ref=e117]: tone
                    - text: (on
                    - code [ref=e118]: TimelineItem
                    - text: )
                  - cell [ref=e119]:
                    - code [ref=e120]: "\"default\" | \"success\" | \"info\" | \"warning\" | \"danger\""
                  - cell [ref=e121]:
                    - text: Sets the marker colour token. Defaults to
                    - code [ref=e122]: "\"default\""
                    - text: .
                - row [ref=e123]:
                  - cell [ref=e124]:
                    - code [ref=e125]: status
                    - text: (on
                    - code [ref=e126]: TimelineItem
                    - text: )
                  - cell [ref=e127]:
                    - code [ref=e128]: "\"complete\" | \"current\" | \"upcoming\""
                  - cell [ref=e129]:
                    - text: Marks process progress and sets
                    - code [ref=e130]: aria-current="step"
                    - text: on the current item.
            - paragraph [ref=e131]:
              - text: Tab enters the timeline at the current item (or the first item). Use
              - code [ref=e132]: ArrowDown
              - text: and
              - code [ref=e133]: ArrowUp
              - text: (or
              - code [ref=e134]: ArrowRight
              - text: and
              - code [ref=e135]: ArrowLeft
              - text: when horizontal, mirrored in RTL) to move between events, and
              - code [ref=e136]: Home
              - text: or
              - code [ref=e137]: End
              - text: to jump to the ends.
            - paragraph [ref=e138]:
              - text: Items enter with
              - code [ref=e139]: "--ts-duration-enter"
              - text: ","
              - code [ref=e140]: "--ts-ease-enter"
              - text: ", and"
              - code [ref=e141]: "--ts-stagger"
              - text: per index. Under
              - code [ref=e142]: prefers-reduced-motion
              - text: ", movement is replaced with a fade and stagger is removed."
            - heading "OpenUI" [level=3] [ref=e143]
            - paragraph [ref=e144]:
              - text: Use
              - code [ref=e145]: Timeline(label, items, orientation)
              - text: where each item has
              - code [ref=e146]: id
              - text: ","
              - code [ref=e147]: title
              - text: ", and optional"
              - code [ref=e148]: time
              - text: ","
              - code [ref=e149]: dateTime
              - text: ","
              - code [ref=e150]: description
              - text: ","
              - code [ref=e151]: tone
              - text: ", and"
              - code [ref=e152]: status
              - text: .
            - paragraph [ref=e153]: "Credits: Activity timeline layout and staggered entry inspired by UI Stacks (MIT)."
    - region [ref=e154]:
      - heading "Live examples" [level=2] [ref=e155]
      - generic [ref=e156]:
        - generic [ref=e157]:
          - heading "Run timeline" [level=2] [ref=e161]
          - generic [ref=e163]:
            - list "Run timeline" [ref=e164]:
              - listitem "Run invoked" [ref=e165]:
                - time [ref=e169]: 09:42:01
                - generic [ref=e170]: Pisa via Moe
              - listitem "Payment verified" [ref=e171]:
                - time [ref=e175]: 09:42:04
                - generic [ref=e176]: Mada •• 4421 captured
              - listitem "Courier API retry" [ref=e177]:
                - time [ref=e181]: 09:42:14
                - generic [ref=e182]: Retried after 2 s
              - listitem "Generating waybill" [ref=e183]:
                - time [ref=e186]: 09:42:18
                - generic [ref=e187]: Aramex express label
            - button "Open in sheet" [ref=e189] [cursor=pointer]
        - region "OpenUI fixture" [ref=e192]:
          - list "Run timeline" [ref=e195]:
            - listitem "Run invoked" [ref=e196]:
              - time [ref=e200]: 09:42:01
              - generic [ref=e201]: Pisa via Moe
            - listitem "Payment verified" [ref=e202]:
              - time [ref=e206]: 09:42:04
              - generic [ref=e207]: Mada 4421 captured
            - listitem "Generating waybill" [ref=e208]:
              - time [ref=e211]: 09:42:18
              - generic [ref=e212]: Aramex express label
    - generic [ref=e213]:
      - heading "OpenUI fixture" [level=2] [ref=e214]
      - group [ref=e215]:
        - generic "Show fixture source" [ref=e216] [cursor=pointer]
    - navigation "Component pages" [ref=e217]:
      - 'link "Previous: RunWaterfall" [ref=e218] [cursor=pointer]':
        - /url: /components/RunWaterfall?locale=en&dir=ltr&theme=light
        - text: "← Previous: RunWaterfall"
      - 'link "Next: AgentRun" [ref=e219] [cursor=pointer]':
        - /url: /components/AgentRun?locale=en&dir=ltr&theme=light
        - text: "Next: AgentRun →"
  - contentinfo [ref=e220]:
    - generic [ref=e221]:
      - generic [ref=e222]: tensquads · Design system
      - navigation "Project resources" [ref=e223]:
        - link "GitHub" [ref=e224] [cursor=pointer]:
          - /url: https://github.com/moeghashim/tensquads-ui
        - link "Get started" [ref=e225] [cursor=pointer]:
          - /url: /get-started?locale=en&dir=ltr&theme=light
        - link "llms.txt" [ref=e226] [cursor=pointer]:
          - /url: /llms.txt
        - link "Credits" [ref=e227] [cursor=pointer]:
          - /url: /?locale=en&dir=ltr&theme=light#credits
        - link "View as Markdown" [ref=e228] [cursor=pointer]:
          - /url: /components/Timeline.md
```

# Test source

```ts
  1  | import { writeFile } from 'node:fs/promises';
  2  | import { expect, test } from '@playwright/test';
  3  | import { expectAccessible, openPreview, waitForAnimationsToSettle } from './helpers/preview';
  4  | import { defineSmokeTests } from './helpers/locale-theme-smoke';
  5  | 
  6  | const evidence = '~/.no-mistakes/evidence/01M8XV61FPWMS73M32K2GMJGVH';
  7  | 
  8  | test.beforeEach(async ({ page }) => {
  9  |   const cdp = await page.context().newCDPSession(page);
  10 |   await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  11 | });
  12 | 
  13 | defineSmokeTests(4, 8);
  14 | 
  15 | test('finite CSS motion settles while canceled paused and infinite motion do not block axe', async ({ page }) => {
  16 |   await openPreview(page, {locale:'en', direction:'ltr', theme:'light'}, '/components/Timeline');
  17 |   await waitForAnimationsToSettle(page);
  18 |   await page.evaluate(async () => {
  19 |     const panel = document.createElement('section');
  20 |     panel.id = 'motion-validation';
  21 |     panel.setAttribute('aria-label', 'Disposable motion validation');
  22 |     panel.innerHTML = '<h2>Live animation boundary check</h2><p id="finite">Finite CSS animation</p><p id="transition">Finite CSS transition</p><p id="cancel">Canceled animation</p><p id="infinite">Infinite animation</p><p id="paused">Paused animation</p><p id="zero">Zero playback rate</p>';
  23 |     document.querySelector('main')!.prepend(panel);
  24 |     const style = document.createElement('style');
  25 |     style.textContent = '@keyframes validation-shift { from { transform: translateX(0); } to { transform: translateX(8px); } } #finite { animation: validation-shift 1.5s linear 1; } #transition { transition: transform 1.2s linear; } #infinite { animation: validation-shift 1s linear infinite alternate; }';
  26 |     document.head.append(style);
  27 |     const finite = document.querySelector('#finite')!;
  28 |     finite.addEventListener('animationend', () => finite.setAttribute('data-completed', 'true'));
  29 |     const transition = document.querySelector('#transition') as HTMLElement;
  30 |     transition.addEventListener('transitionend', () => transition.setAttribute('data-completed', 'true'));
  31 |     void transition.offsetWidth;
  32 |     transition.style.transform = 'translateX(8px)';
  33 |     const cancelEl = document.querySelector('#cancel')!;
  34 |     const cancel = cancelEl.animate([{transform:'translateX(0)'}, {transform:'translateX(8px)'}], 10000);
  35 |     cancel.finished.catch(() => cancelEl.setAttribute('data-canceled', 'true'));
  36 |     setTimeout(() => cancel.cancel(), 150);
  37 |     const paused = document.querySelector('#paused')!.animate([{opacity:1}, {opacity:0.8}], 10000);
  38 |     paused.pause();
  39 |     const zero = document.querySelector('#zero')!.animate([{opacity:1}, {opacity:0.8}], 10000);
  40 |     zero.playbackRate = 0;
  41 |     await new Promise(requestAnimationFrame);
  42 |     await new Promise(requestAnimationFrame);
  43 |   });
  44 |   // Independent oracle: real browser CSS completion events must precede axe.
  45 |   // A no-wait implementation would return with these finite motions still running.
  46 |   const before = await page.evaluate(() => document.getAnimations().map(a => ({ type:a.constructor.name, state:a.playState, iterations:a.effect!.getTiming().iterations, rate:a.playbackRate })));
  47 |   expect(before.some(a => a.type === 'CSSAnimation' && a.iterations === 1 && a.state === 'running')).toBe(true);
  48 |   expect(before.some(a => a.type === 'CSSTransition' && a.state === 'running')).toBe(true);
  49 |   const start = Date.now();
  50 |   await waitForAnimationsToSettle(page);
  51 |   const elapsed = Date.now() - start;
  52 |   await expect(page.locator('#finite')).toHaveAttribute('data-completed','true');
  53 |   await expect(page.locator('#transition')).toHaveAttribute('data-completed','true');
  54 |   await expect(page.locator('#cancel')).toHaveAttribute('data-canceled','true');
  55 |   const after = await page.evaluate(() => document.getAnimations().map(a => ({type:a.constructor.name,state:a.playState,iterations:a.effect!.getTiming().iterations,rate:a.playbackRate})));
  56 |   expect(after.some(a => a.iterations === Infinity && a.state === 'running')).toBe(true);
  57 |   expect(after.some(a => a.state === 'paused')).toBe(true);
  58 |   expect(after.some(a => a.rate === 0)).toBe(true);
  59 |   await expectAccessible(page);
  60 |   // Confirm the axe guard remains active for a real contrast defect.
  61 |   await page.locator('#finite').evaluate(el => { (el as HTMLElement).style.color = '#fff'; (el as HTMLElement).style.backgroundColor = '#fff'; });
  62 |   let rejected = false;
  63 |   try { await expectAccessible(page); } catch { rejected = true; }
> 64 |   expect(rejected, 'axe must still reject white text on a white background').toBe(true);
     |                                                                              ^ Error: axe must still reject white text on a white background
  65 |   await page.locator('#finite').evaluate(el => { (el as HTMLElement).style.removeProperty('color'); (el as HTMLElement).style.removeProperty('background-color'); });
  66 |   await page.screenshot({path: `${evidence}/motion-boundary.png`, fullPage:true});
  67 |   await writeFile(`${evidence}/motion-observations.json`, JSON.stringify({surface:'/components/Timeline',cpuThrottle:4,before,after,elapsedMs:elapsed,finiteAnimationEnd:true,finiteTransitionEnd:true,canceled:true,axePassedAfterSettle:true,axeRejectedDeliberateContrastDefect:rejected}, (_key,value) => value === Infinity ? 'Infinity' : value, 2));
  68 | });
  69 | 
```