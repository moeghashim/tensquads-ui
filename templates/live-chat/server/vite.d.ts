/** The Vite plugin that serves POST /api/chat in the dev server and in `vite preview`. */
export declare function chatRoute(): {
	name: string;
	configureServer(server: unknown): void;
	configurePreviewServer(server: unknown): void;
};
