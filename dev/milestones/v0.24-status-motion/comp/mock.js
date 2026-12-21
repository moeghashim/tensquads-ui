// proto.js — motion mock-up drawn on the real onboarding template. Not product code.
// Idea 3: a finding travels from the panel to the stat tile it fills, and the number pops.
// Idea 2: on a stage change, the finished squadmate travels to "Done" and the next one rises into "Now".
(() => {
	const MOVE = "cubic-bezier(0.65, 0, 0.35, 1)";
	const POP = "cubic-bezier(0.34, 1.4, 0.64, 1)";
	const TRAVEL = 544;
	window.__comp = { events: [] };
	const mark = (name) => window.__comp.events.push([name, Math.round(performance.now())]);

	const cloneStyled = (node) => {
		const clone = node.cloneNode(true);
		const src = [node, ...node.querySelectorAll("*")];
		const dst = [clone, ...clone.querySelectorAll("*")];
		src.forEach((s, i) => {
			const cs = getComputedStyle(s);
			let text = "";
			for (const p of cs) text += `${p}:${cs.getPropertyValue(p)};`;
			dst[i].style.cssText = text;
			dst[i].style.animation = "none";
			dst[i].style.transition = "none";
			dst[i].removeAttribute("data-slot");
			dst[i].removeAttribute("id");
		});
		clone.setAttribute("data-comp-ghost", "");
		clone.setAttribute("aria-hidden", "true");
		return clone;
	};

	const fly = (ghost, from, to, { delay = 0, duration = TRAVEL, lift = 1.08, fade = 0.78 } = {}) => {
		Object.assign(ghost.style, {
			position: "fixed", left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`,
			margin: "0", zIndex: "9999", pointerEvents: "none", transformOrigin: "0 0", opacity: "1", visibility: "visible",
		});
		document.body.appendChild(ghost);
		const dx = to.left - from.left;
		const dy = to.top - from.top;
		const sx = to.width / from.width;
		const sy = to.height / from.height;
		const mid = `translate(${dx * 0.5}px, ${dy * 0.5 - 10}px) scale(${((1 + sx) / 2) * lift}, ${((1 + sy) / 2) * lift})`;
		const end = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
		const a = ghost.animate(
			[
				{ transform: "translate(0,0) scale(1)", opacity: 1, offset: 0 },
				{ transform: mid, opacity: 1, offset: 0.5 },
				{ transform: end, opacity: 1, offset: fade },
				{ transform: end, opacity: 0, offset: 1 },
			],
			{ duration: duration / fade, delay, easing: "linear", fill: "both" },
		);
		// Ease the travel part only: one eased animation drives the path, opacity fades after arrival.
		a.effect.updateTiming({ easing: MOVE });
		return a.finished.then(() => ghost.remove());
	};

	// ---------- Idea 3: finding → stat tile ----------
	const seen = new WeakSet();
	const onFinding = (chip) => {
		if (seen.has(chip)) return;
		seen.add(chip);
		const chips = [...document.querySelectorAll('[data-slot="search-activity-finding"]')];
		const index = chips.indexOf(chip);
		const tile = document.querySelectorAll('[data-slot="stat-tile"]')[index];
		const value = tile?.querySelector(".ts-stat-tile__value");
		if (!value) return;
		mark(`finding-${index}`);
		value.style.opacity = "0";
		const hold = 260;
		setTimeout(() => {
			const from = chip.getBoundingClientRect();
			const v = value.getBoundingClientRect();
			const to = { left: v.left, top: v.top + (v.height - from.height) / 2, width: from.width, height: from.height };
			const ghost = cloneStyled(chip);
			fly(ghost, from, to, { lift: 1.06 });
			setTimeout(() => {
				value.style.opacity = "1";
				value.animate(
					[{ transform: "scale(0.86)", opacity: 0 }, { transform: "scale(1.1)", opacity: 1, offset: 0.55 }, { transform: "scale(1)", opacity: 1 }],
					{ duration: 360, easing: POP },
				);
				tile.animate(
					[{ boxShadow: "0 0 0 0 color-mix(in srgb, var(--ts-success-solid, #16a34a) 0%, transparent)" }, { boxShadow: "0 0 0 3px color-mix(in srgb, var(--ts-success-solid, #16a34a) 28%, transparent)", offset: 0.3 }, { boxShadow: "0 0 0 0 color-mix(in srgb, var(--ts-success-solid, #16a34a) 0%, transparent)" }],
					{ duration: 620, easing: "ease-out" },
				);
			}, TRAVEL - 40);
		}, hold);
	};
	new MutationObserver((records) => {
		for (const r of records) {
			for (const n of r.addedNodes) {
				if (!(n instanceof Element)) continue;
				if (n.matches?.('[data-slot="search-activity-finding"]')) onFinding(n);
				n.querySelectorAll?.('[data-slot="search-activity-finding"]').forEach(onFinding);
			}
		}
	}).observe(document, { childList: true, subtree: true });

	// ---------- Idea 2: handoff between stages ----------
	const snapshot = () => {
		const now = document.querySelector('[data-slot="build-status-squadmate"]');
		const title = document.querySelector('[data-slot="build-status-title"]')?.textContent ?? "";
		const rows = [...document.querySelectorAll('[data-slot="build-status-row"]')].map((row) => {
			const mate = row.querySelector('[data-slot="build-status-row-squadmate"]');
			return {
				label: row.querySelector('[data-slot="build-status-row-label"]')?.textContent ?? "",
				rect: row.getBoundingClientRect(),
				mateRect: mate?.getBoundingClientRect(),
				mateGhost: mate ? cloneStyled(mate) : null,
				inNext: !!row.closest('[data-slot="build-status-next"]'),
			};
		});
		const step = document.querySelector('[data-slot="build-status-step"]')?.textContent ?? "";
		return { title, step, nowRect: now?.getBoundingClientRect(), nowGhost: now ? cloneStyled(now) : null, rows };
	};
	const handoff = (before, tries = 0) => {
		const step = document.querySelector('[data-slot="build-status-step"]')?.textContent ?? "";
		if (step === before.step) {
			if (tries < 40) requestAnimationFrame(() => handoff(before, tries + 1));
			return;
		}
		mark("handoff");
		const now = document.querySelector('[data-slot="build-status-squadmate"]');
		const rows = [...document.querySelectorAll('[data-slot="build-status-row"]')];
		const labelOf = (row) => row.querySelector('[data-slot="build-status-row-label"]')?.textContent ?? "";
		const doneRows = rows.filter((row) => row.closest('[data-slot="build-status-done"]'));
		const newDone = doneRows.find((row) => !before.rows.some((b) => !b.inNext && b.label === labelOf(row)));
		const fadeIn = (el, delay, duration = 200) => {
			if (!el) return;
			el.animate([{ opacity: 0 }, { opacity: 0, offset: delay / (delay + duration) }, { opacity: 1 }], { duration: delay + duration, easing: "linear", fill: "backwards" });
		};
		// 1. The finished squadmate travels from the Now card to its new Done row.
		if (newDone && before.nowGhost && before.nowRect) {
			const mate = newDone.querySelector('[data-slot="build-status-row-squadmate"]');
			if (mate) {
				fly(before.nowGhost, before.nowRect, mate.getBoundingClientRect(), { delay: 0 });
				fadeIn(mate, TRAVEL - 120, 160);
			}
			const text = newDone.querySelector(".ts-build-status__row-text");
			text?.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 0, transform: "translateY(6px)", offset: 0.55 }, { opacity: 1, transform: "none" }], { duration: TRAVEL + 160, easing: "ease-out", fill: "backwards" });
			newDone.animate([{ backgroundColor: "color-mix(in srgb, var(--ts-success-solid, #16a34a) 10%, transparent)" }, { backgroundColor: "transparent" }], { duration: 900, delay: TRAVEL - 80, easing: "ease-out", fill: "backwards" });
		}
		// 2. The next squadmate rises from its Next row into the Now card.
		const fromNext = before.rows.find((b) => b.inNext && !rows.some((row) => row.closest('[data-slot="build-status-next"]') && labelOf(row) === b.label));
		if (fromNext?.mateGhost && fromNext.mateRect && now) {
			fly(fromNext.mateGhost, fromNext.mateRect, now.getBoundingClientRect(), { delay: 140, lift: 1.12 });
			fadeIn(now, 140 + TRAVEL - 120, 160);
		}
		// 3. Rows that stay glide to their new places.
		for (const row of rows) {
			const old = before.rows.find((b) => b.label === labelOf(row) && b.inNext === !!row.closest('[data-slot="build-status-next"]'));
			if (!old) continue;
			const r = row.getBoundingClientRect();
			const dy = old.rect.top - r.top;
			if (Math.abs(dy) > 0.5) row.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: TRAVEL, easing: MOVE });
		}
		// 4. The new scene and footer settle in after the squadmate arrives.
		for (const sel of ['[data-slot="build-status-scene"]', '[data-slot="build-status-footer"]']) {
			const el = document.querySelector(sel);
			el?.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 0, transform: "translateY(6px)", offset: 0.45 }, { opacity: 1, transform: "none" }], { duration: TRAVEL + 240, easing: "ease-out", fill: "backwards" });
		}
	};
	document.addEventListener(
		"click",
		(event) => {
			const button = event.target instanceof Element ? event.target.closest("button, a") : null;
			if (!button) return;
			if (!document.querySelector('[data-slot="build-status-step"]')) return;
			const before = snapshot();
			requestAnimationFrame(() => handoff(before));
		},
		true,
	);
})();
