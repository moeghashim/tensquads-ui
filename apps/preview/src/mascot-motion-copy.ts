import type { AgentState } from "@tensquads/ui/schemas";
import type { Locale } from "./state";

type LoopKind = "loop" | "once" | "onceAndLoop";

export const mascotMotionPath = "/foundations/mascots/motion";

export const motionStates = [
	{ state: "idle", kind: "loop" },
	{ state: "waiting", kind: "loop" },
	{ state: "planning", kind: "loop" },
	{ state: "running", kind: "loop" },
	{ state: "checking", kind: "loop" },
	{ state: "done", kind: "once" },
	{ state: "sentback", kind: "onceAndLoop" },
	{ state: "blocked", kind: "loop" },
	{ state: "escalated", kind: "loop" },
	{ state: "dropped", kind: "loop" },
] as const satisfies readonly { state: AgentState; kind: LoopKind }[];

export const motionSteps = [
	{ id: "waiting", state: "waiting" },
	{ id: "planning", state: "planning" },
	{ id: "first-run", state: "running" },
	{ id: "first-check", state: "checking" },
	{ id: "sentback", state: "sentback" },
	{ id: "second-run", state: "running" },
	{ id: "second-check", state: "checking" },
	{ id: "done", state: "done" },
] as const;

export const stageActions = ["walk", "run", "jump", "wave"] as const;
export const stageSpeeds = [1, 0.5, 0.25] as const;

export const motionSizes = [160, 64, 32, 24, 16] as const;
export const alarmSizes = [64, 24] as const;

type StateCopy = readonly [label: string, motion: string, reason: string, spec: string];

export const mascotMotionCopy = {
	en: {
		title: "Mascot motion",
		lead: "Choose a squadmate and try a move. Animated mascots use 3D at 64 px and above when WebGL is available. Reduced motion keeps the portrait still.",
		stageTitle: "Interactive 3D Stage",
		hint: "Move the pointer over the mascot to guide its gaze. Click the floor by its feet to make it walk there.",
		mascot: "Mascot",
		moves: "Actions",
		actions: { walk: "Walk", run: "Run", jump: "Jump", wave: "Wave" },
		state: "Agent state",
		speed: "Speed",
		skeleton: "Show 3D skeleton",
		replay: "Replay one-shots",
		reduce: "Reduce motion",
		pause: "Pause",
		principlesTitle: "Principles",
		principlesLead: "Six rules keep the portrait motion lively without making screens noisy.",
		principles: [
			[
				"Motion means state",
				"One signature motion per state. With motion off, the portrait, state badge and accessible label still make the state clear.",
			],
			[
				"Move the whole portrait",
				"In the CSS fallback, each state animates the portrait as one unit from `50% 86%` on full cut-outs (64 px and up) and `50% 65%` on bust crops (below 64 px). Sideways motion mirrors in RTL.",
			],
			[
				"Energy follows the state",
				"Calm states (idle, waiting, dropped) loop slowly over 3–7 s. Busy states (running, checking) move every 0.6–1.6 s. Only Escalated is loud.",
			],
			[
				"Tokens only",
				"State changes crossfade out over `duration-exit` (120 ms) with `ease-exit` and in over `duration-enter` (240 ms) with `ease-enter`. Loops use `ease-move` and Done uses `ease-pop`.",
			],
			[
				"One performer at a time",
				"In a list, only the active or focused squadmate moves. The rest hold their still portrait. Pause off-screen and in hidden tabs.",
			],
			[
				"Respect reduced motion",
				"Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]` nothing moves; the portrait and badge carry the state. At 24 px and below only the badge moves.",
			],
		],
		statesTitle: "The ten states",
		statesLead:
			'Petra in every state. "Loop" runs while the state lasts. "Once" plays on entry and then holds. Press "Replay one-shots" to see Done and Sent back again.',
		kinds: { loop: "Loop", once: "Once", onceAndLoop: "Once + loop" },
		states: {
			idle: [
				"Idle",
				"Gentle breath",
				"Present without pulling focus.",
				"Portrait: 3.6 s ease-move loop, translateY(-1.5%) and scale(1.02, 0.985) at 50%. No badge.",
			],
			waiting: [
				"Waiting",
				"Slow side-to-side sway",
				"Ready for the next task.",
				"Portrait: 3.2 s ease-move loop, rotate ±2.2° (mirrored in RTL). No badge.",
			],
			planning: [
				"Planning",
				"Thoughtful tilt with rising dots",
				"Working it out.",
				"Portrait: 2.4 s ease-move loop, translateY(-2.5%) and rotate -3.5° at 50%. Badge: two dots pop up and fade over 1.8 s with a 300 ms stagger.",
			],
			running: [
				"Running",
				"Brisk work bob",
				"Clearly active in a list.",
				"Portrait: 0.6 s ease-move loop, translateY(-6%) and scale(0.97, 1.03) at 50%. No badge.",
			],
			checking: [
				"Checking",
				"Lean in and scan",
				"Inspecting the work closely.",
				"Portrait: 1.6 s ease-move loop, translateX ±2%, rotate -2° to 3° and scale(1.02) (mirrored in RTL). No badge.",
			],
			done: [
				"Done",
				"Celebratory hop and badge pop",
				"Plays once on entry, then rests.",
				"Portrait: 0.9 s ease-pop once (16% squash, 42% translateY(-16%) stretch, 68% land, 100% settle). Badge: 0.7 s ease-pop after 120 ms delay, scale 0 to 1.18 to 1.",
			],
			sentback: [
				"Sent back",
				"Brief droop, then quiet sigh",
				"Ready to retry.",
				"Portrait: 0.6 s ease-exit droop (rise -2%, droop 4% and tilt -3°), then 4 s ease-move quiet sigh loop at 82%. No badge.",
			],
			blocked: [
				"Blocked",
				"Patient double-nudge",
				"Waiting on a person.",
				"Portrait: 2.4 s ease-move loop, rest 0–65%, double nudge ±1.5° at 72% and 88%. Badge: 2 s ease-move double pulse (scale 1.22 at 70%, 1.12 at 88%).",
			],
			escalated: [
				"Escalated",
				"Shake, hop and danger halo",
				"The only loud state; needs you now.",
				"Portrait: 1.4 s ease-move loop, quick ±5% shake (10–40%) then urgent -9% hop at 65%. Badge: danger ring expands scale 1 to 2.1 over 1.4 s ease-exit.",
			],
			dropped: [
				"Dropped",
				"Slow breath and drifting sleep marks",
				"Fast asleep.",
				"Portrait: 4.2 s ease-move loop, deep sleep breath at 50% and gentle forward nod at 78%. Badge: two z marks drift up and fade over 3 s with a 1.2 s stagger.",
			],
		},
		flowTitle: "Changing state",
		flowLead:
			"Pisa runs a task loop. The old state fades out over 120 ms while the new one fades in over 240 ms, and the new state's motion starts once the fade ends.",
		flowHold: "Each step holds for 2.2 s in this demo.",
		sizeTitle: "Size",
		sizeLead:
			"At 64 px and up, the 3D scene replaces the full portrait when ready. Below 64 px, CSS moves the round bust crop. At 24 px and below only the state badge moves while the portrait stays still, so avatars in tables and chat stay calm.",
		pixels: (size: number) => `${size} px`,
		alarmSize: (size: number) => `Escalated ${size} px`,
		specTitle: "Spec",
		specLead:
			"Shipped in `squadmate-motion.css`. Transform origin is `50% 86%` for full portraits (64 px and up) and `50% 65%` for bust crops (below 64 px). Sideways transforms multiply by `--ts-squadmate-direction` (`-1` in RTL). Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`, all portrait and badge animations stop. Note: `SQUADMATE_PARTS` is deprecated and no longer used by `Squadmate`.",
		columns: ["State", "Type", "Motion", "Spec"],
		guidanceTitle: "Do and don't",
		doTitle: "Do",
		dontTitle: "Don't",
		do: [
			"Start the new state's motion after the crossfade ends.",
			"Mirror sideways motion in right-to-left layouts.",
			"Keep the badge in place; only scale or fade it.",
			"Pause loops when the mascot leaves the screen.",
		],
		dont: [
			"Flash colours or swap the portrait image during a move.",
			"Animate more than one squadmate in a list at once.",
			"Add motion that conflicts with the state, such as a cheerful hop on Sent back.",
			"Use timers or randomness at module scope to start motion.",
		],
	},
	ar: {
		title: "حركة الشخصيات",
		lead: "اختر شخصية وجرّب حركاتها. عند توفّر WebGL تظهر الشخصيات المتحركة بأبعاد ثلاثية بدءًا من ٦٤ بكسل. عند تقليل الحركة تبقى الصورة ثابتة.",
		stageTitle: "المسرح التفاعلي ثلاثي الأبعاد",
		hint: "حرّك المؤشر فوق الشخصية لتتبعَه بنظرها. انقر على الأرض بجوار قدميها لتمشي إلى هناك.",
		mascot: "الشخصية",
		moves: "الحركات",
		actions: { walk: "مشي", run: "ركض", jump: "قفز", wave: "تلويح" },
		state: "حالة الوكيل",
		speed: "السرعة",
		skeleton: "إظهار الهيكل العظمي ثلاثي الأبعاد",
		replay: "إعادة الحركات الفردية",
		reduce: "تقليل الحركة",
		pause: "إيقاف مؤقت",
		principlesTitle: "المبادئ",
		principlesLead: "ست قواعد تحافظ على حيوية حركة الصور وهدوء الواجهة.",
		principles: [
			[
				"الحركة تعبّر عن الحالة",
				"لكل حالة حركة تميّزها. عند إيقاف الحركة تبقى الصورة والشارة والتسمية النصية كافية لتوضيح الحالة.",
			],
			[
				"تحريك الصورة بالكامل",
				"عند استخدام CSS تتحرك الصورة كوحدة واحدة حول محور `50% 86%` للصورة الكاملة (٦٤ بكسل فأكثر) و`50% 65%` للقطة الجزء العلوي (أقل من ٦٤ بكسل). وتنعكس الحركة الأفقية في RTL.",
			],
			[
				"النشاط يوافق الحالة",
				"تتكرر الحالات الهادئة (الاستراحة والانتظار والإلغاء) كل ٣ إلى ٧ ثوانٍ. تتكرر حالات العمل والتحقق كل ٠٫٦ إلى ١٫٦ ثانية. التصعيد وحده لافت.",
			],
			[
				"استخدم الرموز",
				"يتلاشى الخروج خلال `duration-exit` (١٢٠ مللي ثانية) مع `ease-exit` ويدخل الجديد خلال `duration-enter` (٢٤٠ مللي ثانية) مع `ease-enter`. تستخدم الحلقات `ease-move` وتستخدم حالة تم `ease-pop`.",
			],
			[
				"شخصية واحدة تتحرك",
				"في القائمة تتحرك الشخصية النشطة أو التي عليها التركيز فقط. تبقى الصور الأخرى ساكنة. أوقف الحركة خارج الشاشة وفي علامات التبويب المخفية.",
			],
			[
				"احترم تفضيل تقليل الحركة",
				"عند تفعيل `prefers-reduced-motion: reduce` أو `[data-ts-motion-reduced]` تتوقف كل حركة وتوضّح الصورة والشارة الحالة. عند ٢٤ بكسل فأقل تتحرك الشارة فقط.",
			],
		],
		statesTitle: "الحالات العشر",
		statesLead:
			"بترا في كل حالة. تستمر الحركة المتكررة طوال الحالة. تُعرض الحركة الفردية عند دخول الحالة ثم تستقر. اختر «إعادة الحركات الفردية» لرؤية حركتَي تم وإعادة للتعديل مجددًا.",
		kinds: { loop: "متكررة", once: "مرة واحدة", onceAndLoop: "مرة ثم تكرار" },
		states: {
			idle: [
				"في استراحة",
				"تنفّس هادئ",
				"حضور هادئ دون تشتيت.",
				"الصورة: تكرار ٣٫٦ ثانية عبر ease-move، ارتفاع -1.5% وتمدّد scale(1.02, 0.985) عند 50%. بلا شارة.",
			],
			waiting: [
				"بانتظارك",
				"تمايل جانبي بطيء",
				"استعداد للمهمة التالية.",
				"الصورة: تكرار ٣٫٢ ثانية عبر ease-move، دوران ±2.2° (معكوس في RTL). بلا شارة.",
			],
			planning: [
				"تخطيط",
				"إمالة هادئة مع نقاط تفكير",
				"ترتيب خطوات العمل.",
				"الصورة: تكرار ٢٫٤ ثانية عبر ease-move، ارتفاع -2.5% وإمالة -3.5°. الشارة: نقطتان تظهران بالتتابع وتتلاشيان خلال ١٫٨ ثانية بفاصل ٣٠٠ مللي ثانية.",
			],
			running: [
				"قيد العمل",
				"ارتداد عمل نشط",
				"نشاط واضح في القائمة.",
				"الصورة: تكرار ٠٫٦ ثانية عبر ease-move، ارتفاع -6% وتمدّد scale(0.97, 1.03) عند 50%. بلا شارة.",
			],
			checking: [
				"قيد التحقق",
				"انحناء وتفحّص",
				"مراجعة دقيقة للعمل.",
				"الصورة: تكرار ١٫٦ ثانية عبر ease-move، إزاحة أفقية ±2% ودوران -2° إلى 3° وتكبير 1.02 (معكوس في RTL). بلا شارة.",
			],
			done: [
				"تم",
				"قفزة احتفالية وظهور الشارة",
				"تعمل مرة واحدة عند الدخول ثم تستقر.",
				"الصورة: ٠٫٩ ثانية عبر ease-pop مرة واحدة (انضغاط 16%، قفزة -16% عند 42%، هبوط 68%، استقرار 100%). الشارة: ٠٫٧ ثانية عبر ease-pop بعد ١٢٠ مللي ثانية، من scale 0 إلى 1.18 ثم 1.",
			],
			sentback: [
				"إعادة للتعديل",
				"انحناء سريع ثم تنهّد هادئ",
				"استعداد للمحاولة مجددًا.",
				"الصورة: انحناء ٠٫٦ ثانية عبر ease-exit (ارتفاع -2% ثم هبوط 4% وإمالة -3°)، ثم تكرار تنهّد هادئ كل ٤ ثوانٍ عبر ease-move عند 82%. بلا شارة.",
			],
			blocked: [
				"معلّق",
				"إيماءة مزدوجة هادئة",
				"انتظار تدخّل شخص.",
				"الصورة: تكرار ٢٫٤ ثانية عبر ease-move، سكون 0–65% وإيماءة مزدوجة ±1.5° عند 72% و88%. الشارة: نبضة مزدوجة كل ثانيتين عبر ease-move (1.22 عند 70% و1.12 عند 88%).",
			],
			escalated: [
				"بانتظار قرارك",
				"اهتزاز وقفزة وهالة تنبيه",
				"الحالة العاجلة الوحيدة؛ تحتاج إلى قرارك الآن.",
				"الصورة: تكرار ١٫٤ ثانية عبر ease-move، اهتزاز سريع ±5% (10–40%) ثم قفزة عاجلة -9% عند 65%. الشارة: تتسع حلقة التنبيه من scale 1 إلى 2.1 خلال ١٫٤ ثانية عبر ease-exit.",
			],
			dropped: [
				"أُلغي",
				"تنفّس بطيء وعلامات نوم",
				"نوم عميق.",
				"الصورة: تكرار ٤٫٢ ثانية عبر ease-move، تنفّس عميق عند 50% وإيماءة خفيفة للأمام عند 78%. الشارة: حرفا z يصعدان ويتلاشيان خلال ٣ ثوانٍ بفاصل ١٫٢ ثانية.",
			],
		},
		flowTitle: "تغيير الحالة",
		flowLead:
			"تمر بيزا بدورة عمل. تتلاشى الحالة السابقة خلال ١٢٠ مللي ثانية وتظهر الجديدة خلال ٢٤٠ مللي ثانية، وتبدأ حركة الحالة الجديدة بعد انتهاء التلاشي.",
		flowHold: "تستمر كل خطوة في هذا العرض ٢٫٢ ثانية.",
		sizeTitle: "الحجم",
		sizeLead:
			"عند ٦٤ بكسل فأكثر يحلّ المشهد ثلاثي الأبعاد محلّ الصورة الكاملة عند جاهزيته. وتحت ٦٤ بكسل تتحرك الصورة الدائرية باستخدام CSS. عند ٢٤ بكسل فأقل تتحرك الشارة فقط وتبقى الصورة ساكنة كي تبقى الصور في الجداول والمحادثات هادئة.",
		pixels: (size: number) => `${new Intl.NumberFormat("ar").format(size)} بكسل`,
		alarmSize: (size: number) => `بانتظار قرارك، ${new Intl.NumberFormat("ar").format(size)} بكسل`,
		specTitle: "المواصفات",
		specLead:
			"مضمّنة في `squadmate-motion.css`. محور التحويل `50% 86%` للصورة الكاملة (٦٤ بكسل فأكثر) و`50% 65%` للقطة الجزء العلوي (أقل من ٦٤ بكسل). تنعكس التحويلات الأفقية عبر `--ts-squadmate-direction` (`-1` في RTL). عند تفعيل `prefers-reduced-motion: reduce` أو `[data-ts-motion-reduced]` تتوقف كل حركات الصورة والشارة. ملاحظة: `SQUADMATE_PARTS` مهجور ولم يعد `Squadmate` يستخدمه.",
		columns: ["الحالة", "النوع", "الحركة", "المواصفات"],
		guidanceTitle: "ما يُنصح به وما يُتجنّب",
		doTitle: "افعل",
		dontTitle: "تجنّب",
		do: [
			"ابدأ حركة الحالة الجديدة بعد اكتمال التلاشي.",
			"اعكس الحركة الأفقية في الواجهات من اليمين إلى اليسار.",
			"أبقِ الشارة في موضعها وغيّر حجمها أو شفافيتها فقط.",
			"أوقف تكرار الحركة عندما تغادر الشخصية الشاشة.",
		],
		dont: [
			"وميض الألوان أو تبديل الصورة أثناء الحركة.",
			"تحريك أكثر من شخصية واحدة في القائمة في الوقت نفسه.",
			"إضافة حركة تتعارض مع الحالة، مثل قفزة احتفالية عند الإعادة للتعديل.",
			"تشغيل الحركة بمؤقّت أو قيمة عشوائية عند تحميل الوحدة.",
		],
	},
} satisfies Record<
	Locale,
	{
		title: string;
		lead: string;
		stageTitle: string;
		hint: string;
		mascot: string;
		moves: string;
		actions: Record<(typeof stageActions)[number], string>;
		state: string;
		speed: string;
		skeleton: string;
		replay: string;
		reduce: string;
		pause: string;
		principlesTitle: string;
		principlesLead: string;
		principles: readonly (readonly [string, string])[];
		statesTitle: string;
		statesLead: string;
		kinds: Record<LoopKind, string>;
		states: Record<AgentState, StateCopy>;
		flowTitle: string;
		flowLead: string;
		flowHold: string;
		sizeTitle: string;
		sizeLead: string;
		pixels: (size: number) => string;
		alarmSize: (size: number) => string;
		specTitle: string;
		specLead: string;
		columns: string[];
		guidanceTitle: string;
		doTitle: string;
		dontTitle: string;
		do: string[];
		dont: string[];
	}
>;
