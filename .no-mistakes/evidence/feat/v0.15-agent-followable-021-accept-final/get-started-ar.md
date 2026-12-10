# عقد الواجهة لوكلاء البرمجة

يتطلب إعداد المكتبة تثبيت المكوّنات المشتركة وإضافة أنماطها وإتاحة مهارات المشروع وفهرس المكوّنات لوكيل البرمجة.

## التثبيت من إصدار محدد

يضمن تثبيت الاعتماد على إيداع من الفرع main استخدام إصدار المكتبة نفسه في كل عملية تثبيت. ويُستبدل <commit-sha> بمعرّف ذلك الإيداع.

```sh
npm install github:moeghashim/tensquads-ui#<commit-sha>
```

تعمل التطبيقات المستهلكة على Node 20.20 أو أحدث (تطوير هذا المستودع يستخدم Node 26) مع React وReact DOM 19 كاعتمادات نظيرة. تُبنى ملفات الحزمة أثناء التثبيت من git، ويتطلب ذلك Node 20.20 أو أحدث.

## تحميل الأنماط

تُضاف الشيفرة إلى ملف الأنماط العام في التطبيق، مع تحميل الخطوط قبل الرموز وأنماط المكوّنات وملف base.css للإعدادات الافتراضية للمستند.

```css
@layer ui-sdk, tensquads;
@import "@tensquads/ui/fonts.css";
@import "@tensquads/ui/tokens.css";
@import "@tensquads/ui/styles.css";
@import "@tensquads/ui/base.css";
```

يستضيف fonts.css خطوط IBM Plex Sans وIBM Plex Sans Arabic وJetBrains Mono محلياً. يُحدّد lang وdir على عنصر html، وتضبط themeInitScript قيمة data-theme من الاختيار المحفوظ أو سمة النظام. لسمة ثابتة، اضبط data-theme إلى light أو dark على html واحذف themeInitScript وThemeToggle.

## تثبيت مهارات الوكيل

توجد المهارتان في المستودع ضمن .agents/skills. وتبني مهارة tensquads-ui على مهارة UI SDK.

- `.agents/skills/tensquads-ui/SKILL.md` — إرشادات استخدام المكتبة واختيار المكوّنات وOpenUI.
- `.agents/skills/ui-sdk/SKILL.md` — إرشادات تركيب UI SDK والسلوك وإمكانية الوصول والاختبار.

```sh
npx skills@latest add moeghashim/tensquads-ui --skill tensquads-ui
npx skills@latest add vercel-labs/ui --skill ui-sdk
```

يُنفّذ الأمران من إعداد المهارات الذي يدعمه الوكيل. يثبّتان مهارة tensquads-ui من المستودع ومهارة UI SDK من vercel-labs/ui.

[قراءة فهرس المكوّنات في llms.txt](https://github.com/moeghashim/tensquads-ui/blob/main/llms.txt)

## استخدام المكوّنات في React

استورد المكوّنات من مدخل React العام وركّبها في الشاشة.

```tsx
import { Button, Field, FieldLabel, Input } from "@tensquads/ui/react";

export function ProfileForm() {
  return (
    <form>
      <Field name="displayName">
        <FieldLabel>Display name</FieldLabel>
        <Input placeholder="Your name" />
      </Field>
      <Button type="submit">Save profile</Button>
    </form>
  );
}
```

## عرض الواجهة المتدفقة

اعرض تدفق OpenUI Lang مستقل عبر TensquadsRenderer من @tensquads/ui/openui، أو اعرض ردود المحادثة التي تجمع Markdown وكتل openui عبر ChatReply وuseChat من @tensquads/ui/react.

```tsx
import { TensquadsRenderer } from "@tensquads/ui/openui";

export function GeneratedPanel({ stream }: { stream: string | null }) {
  return (
    <TensquadsRenderer
      stream={stream}
      locale="en"
      onError={(errors) => {
        if (errors.length > 0) console.error(errors);
      }}
    />
  );
}
```

مرّر خاصية locale النشطة (en أو ar) إلى TensquadsRenderer أو ChatReply. تحقّق من errors.length > 0 داخل onError لأن العارض يستدعيها أيضاً بمصفوفة فارغة عند العرض السليم أو عند زوال الأخطاء. وفي شاشات المحادثة يرسل useChat القيم { locale, turns } إلى نقطة النهاية ويمرّر ChatReply إجراءات الكتل عبر onAction.

```openui
root = Card("Store summary", "Today", null, [status, orders])
status = Badge("Ready", "success")
orders = StatTile("Orders", "142")
```

ضع كل عبارة OpenUI Lang في سطر مستقل ومرّر العبارات المسمّاة داخل مصفوفة children للحاوية. اكتب root أولاً ليظهر الهيكل الخارجي أثناء تدفق العبارات اللاحقة.

## إرسال الواجهة من Worker

يتحقق وكيل الخادم من الرسائل عبر readOpenUIRequest (التي تعيد قيمة locale التي يرسلها useChat)، ويبني التعليمات عبر buildSystemPrompt، ويرسل OpenUI Lang كنص عادي.

```ts
import {
  buildSystemPrompt,
  OpenUIServerError,
  readOpenUIRequest,
  streamOpenUIResponse,
} from "@tensquads/ui/openui/server";
import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

type Env = { ANTHROPIC_API_KEY: string };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      const { turns, locale } = await readOpenUIRequest(request);
      if (turns.length === 0 || turns.at(-1)?.role !== "user") {
        return new Response("A user turn is required.", { status: 400 });
      }
      const system = buildSystemPrompt({ locale });
      const provider = createAnthropicProvider(env.ANTHROPIC_API_KEY);
      return await streamOpenUIResponse({ provider, system, turns, signal: request.signal });
    } catch (error) {
      if (error instanceof OpenUIServerError) {
        return Response.json({ error: error.code }, { status: error.status });
      }
      throw error;
    }
  },
};
```

تثبّت التطبيقات التي تستخدم مزوّد Anthropic الحزمة @anthropic-ai/sdk بنفسها. يستخدم هذا المثال الإصدار 1.10.0. مرّر model و{ maxTokens } إلى createAnthropicProvider عند الحاجة إلى ردود أطول.

تقبل buildSystemPrompt الخيارات locale وmode (ui أو chat) وlibrary وpersona وextra (استخدم extra لتوجيه النموذج نحو مكوّنات مسمّاة). يُخزّن ANTHROPIC_API_KEY كسرّ في Worker وتبقى بيانات الاعتماد خارج شيفرة المتصفح.

## Next.js App Router

ثبّت الإصدار المحدد، واستورد ملفات الأنماط الأربعة في app/globals.css، وشغّل npx tensquads-ui copy-portraits public/squadmates/portraits، ثم أضف themeInitScript وSquadmatePortraits في app/layout.tsx. تضبط themeInitScript قيمة data-theme من الاختيار المحفوظ أو سمة النظام. لسمة ثابتة، اضبط data-theme على html واحذف themeInitScript وThemeToggle.

```tsx
import { themeInitScript } from "@tensquads/ui/react";
import { SquadmatePortraits } from "@tensquads/ui/squadmates";
import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <SquadmatePortraits baseUrl="/squadmates/portraits">{children}</SquadmatePortraits>
      </body>
    </html>
  );
}
```

```ts
import {
  buildSystemPrompt,
  OpenUIServerError,
  readOpenUIRequest,
  streamOpenUIResponse,
} from "@tensquads/ui/openui/server";
import { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "missing_api_key" }, { status: 500 });
  }
  try {
    const { turns, locale } = await readOpenUIRequest(request);
    if (turns.length === 0 || turns.at(-1)?.role !== "user") {
      return Response.json({ error: "missing_user_turn" }, { status: 400 });
    }
    const system = buildSystemPrompt({
      locale,
      mode: "chat",
      persona: "You are Petra, the lead squadmate for an online store.",
      extra: "Prefer StatTile and BarChart for sales metrics, and ApprovalCard when a decision is needed.",
    });
    const provider = createAnthropicProvider(apiKey, "claude-haiku-5-5", { maxTokens: 2048 });
    return await streamOpenUIResponse({ provider, system, turns, signal: request.signal });
  } catch (error) {
    if (error instanceof OpenUIServerError) {
      return Response.json({ error: error.code }, { status: error.status });
    }
    throw error;
  }
}
```

تحمل الوحدات التفاعلية المبنية التوجيه "use client"، لذلك تستطيع Server Components عرضها مباشرة بخصائص قابلة للتسلسل، مع إبقاء معالجات الأحداث وخاصية render والوظائف المساعدة للعميل داخل غلاف "use client". وتبقى themeInitScript وSQUADMATES والرموز والمخططات والأيقونات ومساعدات هندسة سير العمل و@tensquads/ui/openui/server آمنة على الخادم.

عند نسخ قالب، انسخ أي مجلد قالب مجاور يستورده (مثل templates/app-shell). تستخدم صور قالب الإعداد الدالة makePhoto التي تقبل نص رابط Vite أو كائن الصورة الثابتة في Next.js، لذلك يعمل templates/onboarding في البيئتين دون تعديل.

## شاشات جاهزة للوكلاء

تعمل المكوّنات مع جسر الوكلاء في UI SDK‏ (createAgent وregisterTools من @ui-sdk/react/agent). ثبّت @ui-sdk/react بالإصدار المطابق تماماً لما يثبّته @tensquads/ui‏ (0.1.0-beta.17) لتشارك الحزمتان نسخة واحدة من @ui-sdk/core.

```sh
pnpm add -E @ui-sdk/react@0.1.0-beta.17
```

```ts
"use client";

import { createAgent, registerTools } from "@ui-sdk/react/agent";

export const agent = createAgent({
  allow: (step) => !step.confirm,
});

export const unregisterAgentTools = registerTools(agent, {
  allow: (step) => !step.confirm,
});
```

أنشئ الجسر مرة واحدة في وحدة تعمل على العميل فقط وأبقِ أدوات WebMCP رافضة تلقائياً عبر allow: (step) => !step.confirm. تحمل إجراءات المال والموافقة والحذف وإلغاء النشر والتطبيق الجماعي السمة data-agent-confirm ليرفضها الجسر حتى يوافق شخص عبر نافذة تأكيد يملكها التطبيق؛ وأضف data-agent-confirm لأي عناصر مالية أو حذف تبنيها بنفسك.

- [قراءة قسم Agent-ready screens في README.md](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#agent-ready-screens)
- [templates/dashboard/agent.ts (ربط WebMCP رافض للتأكيد تلقائياً)](https://github.com/moeghashim/tensquads-ui/blob/main/templates/dashboard/agent.ts)
- [templates/workflow-builder/agent.ts (معالج تأكيد محلي للتشغيل النصي)](https://github.com/moeghashim/tensquads-ui/blob/main/templates/workflow-builder/agent.ts)
