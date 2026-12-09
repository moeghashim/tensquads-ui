# Mascot motion

One CSS animation per state moves the whole portrait and its state badge. Timing comes from the motion tokens, and every move stops under prefers-reduced-motion or [data-ts-motion-reduced].

## Principles

Six rules keep the portrait motion lively without making screens noisy.

### Motion means state

One signature motion per state. With motion off, the portrait, state badge and accessible label still make the state clear.

### Move the whole portrait

Each state animates the portrait as one unit from `50% 86%` on full cut-outs (64 px and up) and `50% 65%` on bust crops (below 64 px). Sideways motion mirrors in RTL.

### Energy follows the state

Calm states (idle, waiting, dropped) loop slowly over 3–7 s. Busy states (running, checking) move every 0.6–1.6 s. Only Escalated is loud.

### Tokens only

State changes crossfade out over `duration-exit` (120 ms) with `ease-exit` and in over `duration-enter` (240 ms) with `ease-enter`. Loops use `ease-move` and Done uses `ease-pop`.

### One performer at a time

In a list, only the active or focused squadmate moves. The rest hold their still portrait. Pause off-screen and in hidden tabs.

### Respect reduced motion

Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]` nothing moves; the portrait and badge carry the state. At 24 px and below only the badge moves.

## The ten states

Petra in every state. "Loop" runs while the state lasts. "Once" plays on entry and then holds. Press "Replay one-shots" to see Done and Sent back again.

- **Idle** (Loop). Gentle breath. Present without pulling focus.
- **Waiting** (Loop). Slow side-to-side sway. Ready for the next task.
- **Planning** (Loop). Thoughtful tilt with rising dots. Working it out.
- **Running** (Loop). Brisk work bob. Clearly active in a list.
- **Checking** (Loop). Lean in and scan. Inspecting the work closely.
- **Done** (Once). Celebratory hop and badge pop. Plays once on entry, then rests.
- **Sent back** (Once + loop). Brief droop, then quiet sigh. Ready to retry.
- **Blocked** (Loop). Patient double-nudge. Waiting on a person.
- **Escalated** (Loop). Shake, hop and danger halo. The only loud state; needs you now.
- **Dropped** (Loop). Slow breath and drifting sleep marks. Fast asleep.

## Changing state

Pisa runs a task loop. The old state fades out over 120 ms while the new one fades in over 240 ms, and the new state's motion starts once the fade ends.

1. Waiting
2. Planning
3. Running
4. Checking
5. Sent back
6. Running
7. Checking
8. Done

Each step holds for 2.2 s in this demo.

## Size

At 64 px and up the full cut-out portrait moves. Below 64 px the round bust crop moves the same way. At 24 px and below only the state badge moves while the portrait stays still, so avatars in tables and chat stay calm.

- 160 px
- 64 px
- 32 px
- 24 px
- 16 px
- Escalated 64 px
- Escalated 24 px

## Spec

Shipped in `squadmate-motion.css`. Transform origin is `50% 86%` for full portraits (64 px and up) and `50% 65%` for bust crops (below 64 px). Sideways transforms multiply by `--ts-squadmate-direction` (`-1` in RTL). Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`, all portrait and badge animations stop. Note: `SQUADMATE_PARTS` is deprecated and no longer used by `Squadmate`.

| State | Type | Motion | Spec |
| --- | --- | --- | --- |
| Idle | Loop | Gentle breath | Portrait: 3.6 s ease-move loop, translateY(-1.5%) and scale(1.02, 0.985) at 50%. No badge. |
| Waiting | Loop | Slow side-to-side sway | Portrait: 3.2 s ease-move loop, rotate ±2.2° (mirrored in RTL). No badge. |
| Planning | Loop | Thoughtful tilt with rising dots | Portrait: 2.4 s ease-move loop, translateY(-2.5%) and rotate -3.5° at 50%. Badge: two dots pop up and fade over 1.8 s with a 300 ms stagger. |
| Running | Loop | Brisk work bob | Portrait: 0.6 s ease-move loop, translateY(-6%) and scale(0.97, 1.03) at 50%. No badge. |
| Checking | Loop | Lean in and scan | Portrait: 1.6 s ease-move loop, translateX ±2%, rotate -2° to 3° and scale(1.02) (mirrored in RTL). No badge. |
| Done | Once | Celebratory hop and badge pop | Portrait: 0.9 s ease-pop once (16% squash, 42% translateY(-16%) stretch, 68% land, 100% settle). Badge: 0.7 s ease-pop after 120 ms delay, scale 0 to 1.18 to 1. |
| Sent back | Once + loop | Brief droop, then quiet sigh | Portrait: 0.6 s ease-exit droop (rise -2%, droop 4% and tilt -3°), then 4 s ease-move quiet sigh loop at 82%. No badge. |
| Blocked | Loop | Patient double-nudge | Portrait: 2.4 s ease-move loop, rest 0–65%, double nudge ±1.5° at 72% and 88%. Badge: 2 s ease-move double pulse (scale 1.22 at 70%, 1.12 at 88%). |
| Escalated | Loop | Shake, hop and danger halo | Portrait: 1.4 s ease-move loop, quick ±5% shake (10–40%) then urgent -9% hop at 65%. Badge: danger ring expands scale 1 to 2.1 over 1.4 s ease-exit. |
| Dropped | Loop | Slow breath and drifting sleep marks | Portrait: 4.2 s ease-move loop, deep sleep breath at 50% and gentle forward nod at 78%. Badge: two z marks drift up and fade over 3 s with a 1.2 s stagger. |

## Do and don't

### Do

- Start the new state's motion after the crossfade ends.
- Mirror sideways motion in right-to-left layouts.
- Keep the badge in place; only scale or fade it.
- Pause loops when the mascot leaves the screen.

### Don't

- Flash colours or swap the portrait image during a move.
- Animate more than one squadmate in a list at once.
- Add motion that conflicts with the state, such as a cheerful hop on Sent back.
- Use timers or randomness at module scope to start motion.
