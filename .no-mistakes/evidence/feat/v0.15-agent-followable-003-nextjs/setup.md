# Local Next.js evidence

The supplied baseline command exited 1 before this phase; its diagnostic output was not supplied. It was not rerun because this phase forbids broad suites and static analysis.

Built and packed the actual package. Copied fixtures/consumer-next and the Dashboard and complete onboarding templates into a disposable app under the current worktree. Installed the tarball with pnpm and copied the 52 portraits with the real CLI. Added server routes /market, /website and /menu rendering OnboardingDemo with the respective initial stage, plus a client /catalogue route exposing getRegisteredComponents() and rendering the streamed Badge program.

The default Next.js 16.5.1 production build failed resolving relative .js template imports to their TypeScript files. See next-build.log. This is an unresolved product integration failure.

To exercise the remaining runtime checks, only the disposable host configured webpack resolve.extensionAlias = { ".js": [".ts", ".tsx", ".js"] }, excluded copied unit test files from its TypeScript consumer build, and ran next build --webpack. This build exited 0. None of these host workarounds changed repository sources. All runtime screenshots and API checks use this workaround build at http://127.0.0.1:5198.

The isolated Playwright browser used synthetic local data, no keys and no external provider. Both server prompt catalogues exactly matched the 79 executable browser registrations. Invalid requests exercised the real route handler. Normal and reduced motion were tested in fresh browser contexts, with console and page errors recorded. Initial Dashboard dark-theme assertion used a light OS preference; rerunning with colorScheme dark passed, consistent with themeInitScript. final-live-results.json contains the final results; the earlier browser-check.log records that corrected setup mismatch. Final menu and dashboard screenshots wait for finite animations to finish.

Aside was also used to inspect the Dashboard. Its screenshot API rejected writing outside its own session directory, so reviewer screenshots were captured by the isolated local Playwright browser. The Aside validation tab was closed.

All browser children were awaited and closed. The disposable Next server and app directory were removed at completion. No project source files were changed.
