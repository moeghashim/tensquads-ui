// The route for Next.js. `app/api/chat/route.ts` exports this POST.
import { createChat, providerFor } from "./chat";

declare const process: { env: Record<string, string | undefined> };

export const POST = createChat(providerFor(process.env.ANTHROPIC_API_KEY));
