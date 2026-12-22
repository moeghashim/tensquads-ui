import pkg from "../../../package.json";

export const uiSdkVersion = pkg.dependencies["@ui-sdk/react"];
declare const __BUILD_COMMIT__: string;

export function installCommand(commit: string) {
	return `npm install github:moeghashim/tensquads-ui#${commit || "<commit-sha>"}`;
}

export const revision = typeof __BUILD_COMMIT__ === "string" ? __BUILD_COMMIT__ : "";
export const installExample = installCommand(revision);
export const createExample = `npm create vite@latest my-app -- --template react-ts
cd my-app
npm install`;
export const checkExample = "node --version\nnpm ls react react-dom";
export const localeExample = `<html lang="en" dir="ltr">
<html lang="ar" dir="rtl" data-theme="dark">`;
export const styleExample = `@import "@tensquads/ui/layer.css";\n@import "@tensquads/ui/fonts.css";\n@import "@tensquads/ui/tokens.css";\n@import "@tensquads/ui/styles.css";\n@import "@tensquads/ui/base.css";`;
export const skillInstallExample = `npx skills@latest add moeghashim/tensquads-ui --skill tensquads-ui\nnpx skills@latest add vercel-labs/ui --skill ui-sdk`;
export const runExample = "npm run dev";
export const reactExample = `import { useState } from "react";
import { Button, Field, FieldLabel, Input } from "@tensquads/ui/react";

export default function App() {
  const [saved, setSaved] = useState(false);

  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      setSaved(true);
    }}>
      <Field name="displayName">
        <FieldLabel>Display name</FieldLabel>
        <Input placeholder="Your name" onChange={() => setSaved(false)} />
      </Field>
      <Button type="submit">Save profile</Button>
      <span role="status">{saved && "Profile saved"}</span>
    </form>
  );
}`;
export const openuiClientExample = `import { TensquadsRenderer } from "@tensquads/ui/openui";\n\nexport function GeneratedPanel({ stream }: { stream: string | null }) {\n  return (\n    <TensquadsRenderer\n      stream={stream}\n      locale="en"\n      onError={(errors) => {\n        if (errors.length > 0) console.error(errors);\n      }}\n    />\n  );\n}`;
export const openuiProgramExample = `root = Card("Store summary", "Today", null, [status, orders])\nstatus = Badge("Ready", "success")\norders = StatTile("Orders", "142")`;
export const workerExample = `import {\n  buildSystemPrompt,\n  OpenUIServerError,\n  readOpenUIRequest,\n  streamOpenUIResponse,\n} from "@tensquads/ui/openui/server";\nimport { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";\n\ntype Env = { ANTHROPIC_API_KEY: string };\n\nexport default {\n  async fetch(request: Request, env: Env): Promise<Response> {\n    try {\n      const { turns, locale } = await readOpenUIRequest(request);\n      if (turns.length === 0 || turns.at(-1)?.role !== "user") {\n        return new Response("A user turn is required.", { status: 400 });\n      }\n      const system = buildSystemPrompt({ locale });\n      const provider = createAnthropicProvider(env.ANTHROPIC_API_KEY);\n      return await streamOpenUIResponse({ provider, system, turns, signal: request.signal });\n    } catch (error) {\n      if (error instanceof OpenUIServerError) {\n        return Response.json({ error: error.code }, { status: error.status });\n      }\n      throw error;\n    }\n  },\n};`;
export const nextLayoutExample = `import { themeInitScript } from "@tensquads/ui/react";\nimport { SquadmatePortraits } from "@tensquads/ui/squadmates";\nimport type { ReactNode } from "react";\nimport "./globals.css";\n\nexport default function RootLayout({ children }: { children: ReactNode }) {\n  return (\n    <html lang="en" dir="ltr" suppressHydrationWarning>\n      <head>\n        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />\n      </head>\n      <body>\n        <SquadmatePortraits baseUrl="/squadmates/portraits">{children}</SquadmatePortraits>\n      </body>\n    </html>\n  );\n}`;
export const nextRouteExample = `import {\n  buildSystemPrompt,\n  OpenUIServerError,\n  readOpenUIRequest,\n  streamOpenUIResponse,\n} from "@tensquads/ui/openui/server";\nimport { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";\n\nexport async function POST(request: Request): Promise<Response> {\n  const apiKey = process.env.ANTHROPIC_API_KEY;\n  if (!apiKey) {\n    return Response.json({ error: "missing_api_key" }, { status: 500 });\n  }\n  try {\n    const { turns, locale } = await readOpenUIRequest(request);\n    if (turns.length === 0 || turns.at(-1)?.role !== "user") {\n      return Response.json({ error: "missing_user_turn" }, { status: 400 });\n    }\n    const system = buildSystemPrompt({\n      locale,\n      mode: "chat",\n      persona: "You are Petra, the lead squadmate for an online store.",\n      extra: "Prefer StatTile and BarChart for sales metrics, and ApprovalCard when a decision is needed.",\n    });\n    const provider = createAnthropicProvider(apiKey, "claude-haiku-5-5", { maxTokens: 2048 });\n    return await streamOpenUIResponse({ provider, system, turns, signal: request.signal });\n  } catch (error) {\n    if (error instanceof OpenUIServerError) {\n      return Response.json({ error: error.code }, { status: error.status });\n    }\n    throw error;\n  }\n}`;
export const agentInstallExample = `pnpm add -E @ui-sdk/react@${uiSdkVersion}`;
export const agentBridgeExample = `"use client";\n\nimport { createAgent, registerTools } from "@ui-sdk/react/agent";\n\nexport const agent = createAgent({\n  allow: (step) => !step.confirm,\n});\n\nexport const unregisterAgentTools = registerTools(agent, {\n  allow: (step) => !step.confirm,\n});`;

export const viteRecipeCopy = {
	en: {
		title: "Vite: change language and theme while the app runs",
		lead: "Keep the language in state. Set lang and dir on the html element when it changes, and pass locale to the components. ThemeToggle sets data-theme and saves the choice. Without it, leave data-theme unset and the page follows the system theme.",
		label: "src/App.tsx",
	},
	ar: {
		title: "Vite: تغيير اللغة والمظهر أثناء تشغيل التطبيق",
		lead: "احفظ اللغة في الحالة. اضبط lang وdir على عنصر html عند تغيرها، ومرّر locale إلى المكوّنات. يضبط ThemeToggle السمة data-theme ويحفظ الاختيار. وبدونه اترك data-theme غير مضبوطة فتتبع الصفحة مظهر النظام.",
		label: "src/App.tsx",
	},
};
export const viteRuntimeExample = `import { useLayoutEffect, useState } from "react";
import {
  PageHeader,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  ThemeToggle,
} from "@tensquads/ui/react";

type Locale = "en" | "ar";
const titles = { en: "Today", ar: "اليوم" };

export function App() {
  const [locale, setLocale] = useState<Locale>(() => (localStorage.getItem("locale") === "ar" ? "ar" : "en"));

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    localStorage.setItem("locale", locale);
  }, [locale]);

  return (
    <main>
      <PageHeader title={titles[locale]} />
      <SegmentedControl
        aria-label={locale === "ar" ? "اللغة" : "Language"}
        value={locale}
        onValueChange={(value) => setLocale(value === "ar" ? "ar" : "en")}
      >
        <SegmentedControlIndicator />
        <SegmentedControlItem value="en">English</SegmentedControlItem>
        <SegmentedControlItem value="ar">العربية</SegmentedControlItem>
      </SegmentedControl>
      <ThemeToggle locale={locale} />
    </main>
  );
}`;
