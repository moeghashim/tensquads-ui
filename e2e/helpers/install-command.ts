import pkg from "../../package.json" with { type: "json" };
import { releaseAddress } from "../../packages/ui/src/cli/release-address.mjs";

export const releaseCommand = `npm install ${releaseAddress(pkg.version)}`;
