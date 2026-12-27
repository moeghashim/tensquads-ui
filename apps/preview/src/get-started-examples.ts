import pkg from "../../../package.json";

export { createExample, installExample } from "./install-commands";

export const uiSdkVersion = pkg.dependencies["@ui-sdk/react"];
export const checkExample = "node --version\nnpm ls react react-dom";
export const localeExample = `<html lang="en" dir="ltr">
<html lang="ar" dir="rtl" data-theme="dark">`;
export const styleExample = `@import "@tensquads/ui/layer.css";\n@import "@tensquads/ui/fonts.css";\n@import "@tensquads/ui/tokens.css";\n@import "@tensquads/ui/styles.css";\n@import "@tensquads/ui/base.css";`;
// A new Vite app takes the same files as JavaScript imports, in place of its index.css import.
export const viteStyleExample = styleExample.replaceAll("@import", "import");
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
export const workerExample = `import { createChatHandler } from "@tensquads/ui/openui/server";\nimport { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";\n\nexport default {\n  fetch(request: Request, env: { ANTHROPIC_API_KEY?: string }) {\n    const provider = env.ANTHROPIC_API_KEY ? createAnthropicProvider(env.ANTHROPIC_API_KEY) : null;\n    return createChatHandler({ provider })(request);\n  },\n};`;
export const nextLayoutExample = `import { themeInitScript } from "@tensquads/ui/react";\nimport { SquadmatePortraits } from "@tensquads/ui/squadmates";\nimport type { ReactNode } from "react";\nimport "./globals.css";\n\nexport default function RootLayout({ children }: { children: ReactNode }) {\n  return (\n    <html lang="en" dir="ltr" suppressHydrationWarning>\n      <head>\n        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />\n      </head>\n      <body>\n        <SquadmatePortraits baseUrl="/squadmates/portraits">{children}</SquadmatePortraits>\n      </body>\n    </html>\n  );\n}`;
export const nextRouteExample = `import { createChatHandler } from "@tensquads/ui/openui/server";\nimport { createAnthropicProvider } from "@tensquads/ui/openui/server/anthropic";\n\nconst key = process.env.ANTHROPIC_API_KEY;\n\nexport const POST = createChatHandler({\n  provider: key ? createAnthropicProvider(key) : null,\n  persona: "You are Petra, the lead squadmate for an online store.",\n});`;
export const agentInstallExample = `pnpm add -E @ui-sdk/react@${uiSdkVersion}`;
export const agentBridgeExample = `"use client";\n\nimport { createAgent, registerTools } from "@ui-sdk/react/agent";\n\nexport const agent = createAgent({\n  allow: (step) => !step.confirm,\n});\n\nexport const unregisterAgentTools = registerTools(agent, {\n  allow: (step) => !step.confirm,\n});`;

export const viteRecipeCopy = {
	en: {
		title: "Vite: change language and theme while the app runs",
		lead: "Today is the small screen from /start.md. Keep the language in state. Set lang and dir on the html element when it changes, and pass locale to the components. ThemeToggle sets data-theme and saves the choice. Without it, leave data-theme unset and the page follows the system theme.",
		label: "src/App.tsx",
	},
	ar: {
		title: "Vite: تغيير اللغة والمظهر أثناء تشغيل التطبيق",
		lead: "Today هي الشاشة الصغيرة في /start.md. احفظ اللغة في الحالة. اضبط lang وdir على عنصر html عند تغيرها، ومرّر locale إلى المكوّنات. يضبط ThemeToggle السمة data-theme ويحفظ الاختيار. وبدونه اترك data-theme غير مضبوطة فتتبع الصفحة مظهر النظام.",
		label: "src/App.tsx",
	},
};
export const viteRuntimeExample = `import { useLayoutEffect, useState } from "react";
import { Button, ThemeToggle } from "@tensquads/ui/react";
import { Today } from "./Today";

type Locale = "en" | "ar";
const names = { en: "English", ar: "العربية" };

export default function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const next = locale === "en" ? "ar" : "en";

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  return (
    <Today
      locale={locale}
      actions={
        <>
          <Button variant="ghost" size="sm" lang={next} onClick={() => setLocale(next)}>
            {names[next]}
          </Button>
          <ThemeToggle locale={locale} />
        </>
      }
    />
  );
}`;
