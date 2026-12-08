import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import './stage-track.spec';
const evidence = '~/.no-mistakes/evidence/01M9BDW0HXT4JK2BKA6DAJXNWS';
test.afterEach(async ({page}, info) => {
  if (info.status !== 'passed') return;
  await page.getByRole('region', {name: 'Interactive stage track', exact: true}).screenshot({path: `${evidence}/stage-track-reduced-motion.png`});
  const normal = await page.evaluate(() => window.stageTrackMotion);
  const results = [];
  for (const kind of ['animation', 'transition'] as const) {
    for (const property of ['opacity', 'transform']) {
      const result = await page.evaluate(async ({kind, property}) => {
        const root = document.querySelector('[data-slot="stage-track"][aria-label="Interactive stage track"]')!;
        const probe = document.createElement('span');
        probe.setAttribute('data-slot', `probe-${kind}-${property}`);
        probe.textContent = 'Motion validation probe';
        const style = document.createElement('style');
        const name = `validation-${kind}-${property}`;
        const from = property === 'opacity' ? '0.2' : 'translateX(0px)';
        const to = property === 'opacity' ? '0.8' : 'translateX(10px)';
        style.textContent = `@layer validation { @media (prefers-reduced-motion: reduce) { @keyframes ${name} { from { ${property}: ${from}; } to { ${property}: ${to}; } } }`;
        document.head.append(style);
        root.append(probe);
        window.stageTrackMotion = [];
        let finishedBeforeRecorder = false;
        let runningBeforeRecorder = -1;
        let trusted = false;
        const eventName = kind === 'animation' ? 'animationstart' : 'transitionrun';
        const finishEarly = (event: Event) => {
          if (event.target !== probe) return;
          trusted = event.isTrusted;
          // Finish actual browser-created effects before the recorder's bubble listener.
          for (const animation of probe.getAnimations()) animation.finish();
          runningBeforeRecorder = probe.getAnimations().filter(a => a.playState === 'running').length;
          finishedBeforeRecorder = runningBeforeRecorder === 0;
        };
        document.addEventListener(eventName, finishEarly, true);
        const observed = new Promise<void>(resolve => {
          const onRecorded = (event: Event) => { if (event.target !== probe) return; document.removeEventListener(eventName, onRecorded); resolve(); }; document.addEventListener(eventName, onRecorded);
        });
        if (kind === 'animation') {
          probe.style.animation = `${name} 1ms linear`;
        } else {
          probe.style.setProperty(property, from);
          probe.style.transition = `${property} 1ms linear`;
          getComputedStyle(probe).getPropertyValue(property);
          await new Promise(requestAnimationFrame);
          probe.style.setProperty(property, to);
        }
        await observed;
        const entries = [...window.stageTrackMotion];
        document.removeEventListener(eventName, finishEarly, true);
        probe.remove(); style.remove();
        return {kind, property, trusted, finishedBeforeRecorder, runningBeforeRecorder, entries};
      }, {kind, property});
      results.push(result);
      await writeFile(`${evidence}/motion-event-results.json`, JSON.stringify({normal, probes: results}, null, 2));
      expect(result.trusted).toBe(true);
      expect(result.finishedBeforeRecorder).toBe(true);
      expect(result.entries).toHaveLength(1);
      expect(result.entries[0].properties).toEqual([property]);
    }
  }
  // The independent D58 oracle permits opacity only; transform probes must be rejected.
  for (const result of results) {
    expect(result.entries.every(e => e.properties.length === 1 && e.properties[0] === 'opacity')).toBe(result.property === 'opacity');
  }
});
