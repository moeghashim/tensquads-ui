# Task 001 — Onboarding Studio Split and Voice Interactive Menu

## Scope (PLAN.md D68)

1. **IDE-style Studio Split layout (`templates/onboarding/OnboardingDemo.tsx`, `templates/onboarding/onboarding.css`):**
   - Two-pane desktop split using logical CSS properties (so Arabic `dir="rtl"` mirrors cleanly):
     - **Inline-start pane (left in LTR, right in RTL):** active stage workspace (`Idea`, `Market`, `Website`, `Menu`, `Launch`).
     - **Inline-end pane (right in LTR, left in RTL):** **Petra · Master** docked chat helper rail (`InterviewStage` / Petra composer + message log). Petra is the single helper the owner talks to across all stages (no per-bot chats).
   - On narrow/mobile viewports (`<= 640px`), stack cleanly without horizontal overflow.
   - Use exact `tensquads-ui` neutral tokens (`--ts-surface`, `--ts-surface-secondary`, `--ts-primary-solid`, `--ts-text-emphasis`, `--ts-border-subtle`, logical CSS properties) for all shell and chat chrome.

2. **Unified top bar with squadmates inside stage pills:**
   - Replace the separate tall `StageTrack` strip with a compact unified stage navigation right inside the top bar (`.ob-topbar`), embedding each squadmate's small bust avatar (`Squadmate` size `20`–`24`) directly inside its corresponding stage pill (`Idea · Petra`, `Market · Machu`, `Website · Angkor`, `Menu · Pisa`, `Launch · Rio`) with status indicators (completed check / active state).
   - Keep `Demo data` badge and Petra's squad popover accessible (e.g., via Petra's header in the helper rail or topbar trigger) so existing squad-panel interactions still work cleanly.

3. **Voice-focused interactive menu (`templates/onboarding/menu/MenuKiosk.tsx`, `templates/onboarding/menu/menu-kiosk.css`):**
   - Upgrade the Menu stage to showcase the voice-focused interactive menu design (inspired by `moeghashim/interactive-menu` `BurgersTheme` + `VoiceBar`):
     - Dark espresso kiosk surface inside the menu preview container (preserving existing Burgers/Café/Cantina menus, real WebP dish photos from `templates/onboarding/assets/`, ratings, badges, and option modifiers).
     - Signature bottom **VoiceBar**: keyboard-mode toggle, live transcript display (with simulated voice demo phrase or typed phrase submission that updates the live order), latency readout (tabular numerals, no `·` beside Arabic-Indic digits per D63), and circular 5-bar waveform mic button (reduced-motion safe).
     - Keep interactive touch add/customise/remove, VAT 15% order summary, and checkout → launch receipt flow working seamlessly in both EN and AR.

4. **Recognizable preview + full-page expansion:**
   - Inside the split pane's inline-start column, wrap wide visual artifacts (`Website` and `Menu`) in a recognizable preview frame with:
     - URL/artifact bar, `Desktop` / `Phone` toggle, and an explicit **`Full page`** (`↗`) expand button (clicking the preview footer or expand button opens full-page mode).
     - Full-page takeover mode displays the full-width `Menu` (with full featured grid + `Your order` sidebar + full `VoiceBar`) or `Website` with a crisp top bar containing **`Back to split`** and **`Ask Petra`** controls.

5. **Fix `/templates/onboarding?stage=launch` clipping (`templates/onboarding/onboarding.css`, `apps/preview/src/styles/templates.css`):**
   - Fix the top clipping of the confirmed order receipt card (`Estimated pickup in 12 minutes · Olaya counter`) and any right-edge clipping of the `Close` button in the preview modal/frame on `/templates/onboarding?stage=launch`.

6. **Tests & verification:**
   - Update `templates/onboarding/OnboardingDemo.test.tsx`, `templates/onboarding/menu/MenuKiosk.test.tsx`, and `e2e/onboarding.spec.ts` to cover:
     - Studio Split layout (workspace inline-start, Petra rail inline-end, RTL mirroring).
     - Unified top bar stage pills with squadmate avatars and keyboard/click stage switching.
     - Voice menu VoiceBar (mic toggle / simulated voice phrase + keyboard typing mode + live order update).
     - Preview `Full page` expansion and `Back to split` / `Ask Petra` return.
     - Launch stage receipt card and `Close` button fully visible with zero clipping at 1440×900 and 390×844.
   - Run `pnpm run check`, `pnpm run check:preview`, `e2e/onboarding.spec.ts`, and smoke tests for `/templates/onboarding`.
