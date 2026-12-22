import pkg from "../../../package.json" with { type: "json" };
import { releaseAddress } from "../../../packages/ui/src/cli/release-address.mjs";

export const installExample = `npm install ${releaseAddress(pkg.version)}`;
export const createExample = `npm create vite@latest my-app -- --template react-ts
cd my-app
npm install`;
