import { createRequire } from 'node:module';
const require = createRequire(new URL('../apps/preview/package.json', import.meta.url));
const { default: react } = await import(require.resolve('@vitejs/plugin-react'));
export default { root: new URL('.', import.meta.url).pathname, plugins: [react()], server: { host: '127.0.0.1', port: 5197, strictPort: true, fs: { allow: [new URL('..', import.meta.url).pathname] } } };
