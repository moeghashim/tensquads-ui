import { n as on } from "./events-BafrhMsG.js";
import { o as swallowNextClick } from "./pointer-BUfBIBhu.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/direct-manipulation/hold.js
function bindHold(el, options = {}) {
	const doc = el.ownerDocument;
	const view = doc.defaultView ?? window;
	const { delay = 500, tolerance = 10, keys = [" ", "Enter"] } = options;
	let press;
	el.style.setProperty("--hold-delay", `${delay}ms`);
	el.style.setProperty("-webkit-touch-callout", "none");
	function start(details, extra, listen) {
		if (press || options.disabled?.() || options.onPress?.(details) === false) return false;
		let count = 0;
		const tick = () => {
			const current = press;
			if (!current || options.disabled?.()) return;
			current.held = true;
			el.setAttribute("data-held", "");
			if (options.onHold?.({
				...details,
				count: ++count
			}) !== false && options.repeat && press === current) current.timer = view.setTimeout(tick, options.repeat);
		};
		const listeners2 = listen();
		press = {
			input: details.input,
			...extra,
			held: false,
			timer: view.setTimeout(tick, delay),
			unlisten: () => listeners2.forEach((remove) => remove())
		};
		el.setAttribute("data-holding", "");
		return true;
	}
	function stop() {
		const current = press;
		press = void 0;
		if (!current) return;
		view.clearTimeout(current.timer);
		current.unlisten();
		el.removeAttribute("data-holding");
		el.removeAttribute("data-held");
		return current;
	}
	function end(event, canceled) {
		const current = stop();
		if (!current) return;
		const { input, pointerId, key, held } = current;
		if (pointerId !== void 0 && (held || canceled) && event.type !== "pointercancel") {
			const released = event.type === "pointerup";
			swallowNextClick(doc, !released, released ? void 0 : pointerId);
		}
		if (key !== void 0 && canceled && doc.activeElement === el) swallowKey(key);
		options.onEnd?.({
			event,
			input,
			held,
			canceled
		});
		if (key !== void 0 && !held && !canceled) el.click();
	}
	function swallowKey(key) {
		const listeners2 = [
			on(el, "keydown", (down) => down.key === key && down.preventDefault()),
			on(el, "keyup", (up) => {
				if (up.key !== key) return;
				up.preventDefault();
				listeners2.forEach((remove) => remove());
			}),
			on(el, "blur", () => listeners2.forEach((remove) => remove()))
		];
	}
	const cancels = () => [
		on(doc, "keydown", (event) => {
			if (event.key !== "Escape") return;
			event.preventDefault();
			event.stopPropagation();
			end(event, true);
		}, { capture: true }),
		on(el, "blur", (blur) => end(blur, true)),
		on(view, "blur", (blur) => end(blur, true))
	];
	const onPointerDown = (event) => {
		const secondary = !event.isPrimary && event.pointerType !== "mouse";
		if (event.button !== 0 || secondary || event.defaultPrevented) return;
		const input = event.pointerType || "mouse";
		const ours = (move) => move.pointerId === event.pointerId;
		start({
			event,
			input
		}, { pointerId: event.pointerId }, () => [
			on(doc, "pointermove", (move) => {
				if (!ours(move)) return;
				if (move.pointerType === "mouse" && move.buttons === 0) return end(move, false);
				const distance = Math.hypot(move.clientX - event.clientX, move.clientY - event.clientY);
				if (!press?.held && distance > tolerance) end(move, true);
			}),
			on(doc, "pointerup", (up) => ours(up) && end(up, false)),
			on(doc, "pointercancel", (cancel) => ours(cancel) && end(cancel, true)),
			on(doc, "contextmenu", (menu) => input !== "mouse" && menu.preventDefault()),
			...cancels()
		]);
	};
	const onKeyDown = (event) => {
		if (event.target !== el || !keys.includes(event.key)) return;
		if (press?.input === "keyboard") return event.preventDefault();
		if (event.repeat || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
		if (start({
			event,
			input: "keyboard"
		}, { key: event.key }, () => [on(el, "keyup", (up) => {
			if (up.key !== event.key) return;
			up.preventDefault();
			end(up, false);
		}), ...cancels()])) event.preventDefault();
	};
	const listeners = [on(el, "pointerdown", onPointerDown), on(el, "keydown", onKeyDown)];
	return () => {
		stop();
		listeners.forEach((remove) => remove());
		el.style.removeProperty("--hold-delay");
		el.style.removeProperty("-webkit-touch-callout");
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/direct-manipulation/repeat.js
function bindRepeatPresses(el, options, onRefuse) {
	const { delay = 400, repeat = 60, keys = [" ", "Enter"] } = options;
	let bound = true;
	let count = 0;
	let stopped = false;
	let inside = true;
	let unfollow;
	function step(event, input) {
		if (stopped) return false;
		count += 1;
		stopped = options.onStep?.({
			event,
			input,
			count
		}) === false;
		return !stopped;
	}
	function follow(down) {
		const bounds = el.getBoundingClientRect();
		unfollow = on(el.ownerDocument, "pointermove", (move) => {
			if (move.pointerId !== down.pointerId) return;
			inside = move.clientX >= bounds.left && move.clientX <= bounds.right && move.clientY >= bounds.top && move.clientY <= bounds.bottom;
		});
	}
	function reset() {
		unfollow?.();
		unfollow = void 0;
		inside = true;
	}
	const unbindHold = bindHold(el, {
		delay,
		repeat,
		keys,
		tolerance: Infinity,
		disabled: options.disabled,
		onPress: (press) => {
			if (options.onPress?.(press) === false) {
				onRefuse?.(press);
				return false;
			}
			count = 0;
			stopped = false;
			if (press.input === "touch" || press.input === "pen") {
				follow(press.event);
				return;
			}
			let blur;
			const unlistenBlur = on(el, "blur", (event) => blur = event);
			step(press.event, press.input);
			unlistenBlur();
			if (!bound) return false;
			if (blur) {
				onRefuse?.(press);
				options.onEnd?.({
					event: blur,
					input: press.input,
					count
				});
				return false;
			}
			if (press.input === "mouse") follow(press.event);
		},
		onHold: ({ event, input }) => !inside || step(event, input),
		onEnd: ({ event, input, held, canceled }) => {
			const tapped = (input === "touch" || input === "pen") && !held && !canceled && inside && !options.disabled?.();
			reset();
			if (tapped) step(event, input);
			options.onEnd?.({
				event,
				input,
				count
			});
		}
	});
	return () => {
		bound = false;
		unbindHold();
		reset();
	};
}
function bindRepeat(el, options = {}) {
	let afterKey = false;
	let refusedKey;
	function ignoreKeyClicks({ event }) {
		refusedKey?.();
		const { key } = event;
		const view = el.ownerDocument.defaultView ?? window;
		const listeners = [on(el.ownerDocument, "keyup", (up) => {
			if (up.key === key) view.setTimeout(() => refusedKey?.());
		}), on(el, "blur", () => refusedKey?.())];
		refusedKey = () => {
			listeners.forEach((remove) => remove());
			refusedKey = void 0;
		};
	}
	const unbindPresses = bindRepeatPresses(el, {
		...options,
		onEnd: (details) => {
			if (details.input === "keyboard") {
				afterKey = true;
				queueMicrotask(() => afterKey = false);
			}
			options.onEnd?.(details);
		}
	}, (press) => press.input === "keyboard" && ignoreKeyClicks(press));
	const unlistenClick = on(el, "click", (event) => {
		if (event.detail !== 0 || event.defaultPrevented || afterKey || refusedKey || options.disabled?.()) return;
		options.onStep?.({
			event,
			input: "click",
			count: 1
		});
		options.onEnd?.({
			event,
			input: "click",
			count: 1
		});
	});
	return () => {
		unbindPresses();
		unlistenClick();
		refusedKey?.();
	};
}
//#endregion
export { bindRepeatPresses as n, bindHold as r, bindRepeat as t };

//# sourceMappingURL=repeat-CxJN2h3M.js.map