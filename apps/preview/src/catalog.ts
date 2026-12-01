import { getRegisteredComponents } from "../../../packages/ui/src/openui";

export { type ComponentName, catalogGroups, reactOnlyComponents } from "./catalog-groups";

export const openUIComponents = new Map(getRegisteredComponents().map(({ name, description }) => [name, description]));
