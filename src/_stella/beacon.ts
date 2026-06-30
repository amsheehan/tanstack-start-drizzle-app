/**
 * Stella deployed-app telemetry beacon (vendored verbatim into generated apps
 * under src/_stella/; no imports — compiles under the generated repo's tsconfig).
 *
 * Active ONLY when a Stella API endpoint is present on
 * `window.__STELLA_MONITORING_ENDPOINT__` — injected by Stella-HOSTED deploys.
 * Self-hosted / ejected apps leave it unset → this is a no-op and the app NEVER
 * phones home (progressive ejection preserved). When active it collects
 * page-load timing, the LCP web vital, and uncaught JS errors, then POSTs them
 * to `${endpoint}/api/app-events/${projectId}` via `navigator.sendBeacon` (a
 * text/plain blob, so no CORS preflight) on visibility-hidden / pagehide.
 */

type StellaTelemetryEvent = {
	type: "page_load" | "web_vital" | "js_error";
	name?: string;
	value?: number;
	signature?: string;
	url?: string;
	metadata?: Record<string, unknown>;
};

const signatureOf = (name: string | undefined, message: string): string =>
	(name ? `${name}: ${message}` : message).slice(0, 200);

export function installBeacon(projectId: string): () => void {
	const noop = (): void => {
		/* telemetry disabled */
	};
	const endpoint = (window as { __STELLA_MONITORING_ENDPOINT__?: unknown })
		.__STELLA_MONITORING_ENDPOINT__;
	if (typeof endpoint !== "string" || endpoint.trim().length === 0) return noop;
	if (!projectId) return noop;
	const url = `${endpoint.replace(/\/+$/, "")}/api/app-events/${projectId}`;

	let queue: StellaTelemetryEvent[] = [];
	const push = (event: StellaTelemetryEvent): void => {
		if (queue.length < 50) queue.push(event);
	};
	const flush = (): void => {
		if (queue.length === 0) return;
		const batch = queue;
		queue = [];
		try {
			navigator.sendBeacon(
				url,
				new Blob([JSON.stringify({ events: batch })], { type: "text/plain" }),
			);
		} catch {
			/* telemetry is best-effort; never disturb the app */
		}
	};

	push({
		type: "page_load",
		value: Math.round(performance.now()),
		url: location.href,
	});

	let lcpObserver: PerformanceObserver | null = null;
	try {
		lcpObserver = new PerformanceObserver((list) => {
			const entries = list.getEntries();
			const last = entries[entries.length - 1];
			if (last) {
				push({
					type: "web_vital",
					name: "LCP",
					value: Math.round(last.startTime),
					url: location.href,
				});
			}
		});
		lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
	} catch {
		/* PerformanceObserver / LCP unsupported — skip */
	}

	const onError = (event: ErrorEvent): void => {
		const name = event.error?.name as string | undefined;
		push({
			type: "js_error",
			name,
			signature: signatureOf(name, event.message),
			url: event.filename,
			metadata: event.error?.stack
				? { stack: String(event.error.stack).slice(0, 2000) }
				: {},
		});
	};
	const onRejection = (event: PromiseRejectionEvent): void => {
		const reason = event.reason;
		const isError = reason instanceof Error;
		const message = isError ? reason.message : String(reason);
		push({
			type: "js_error",
			name: isError ? reason.name : undefined,
			signature: signatureOf(isError ? reason.name : undefined, message),
			metadata:
				isError && reason.stack ? { stack: reason.stack.slice(0, 2000) } : {},
		});
	};
	const onVisibility = (): void => {
		if (document.visibilityState === "hidden") flush();
	};

	addEventListener("error", onError);
	addEventListener("unhandledrejection", onRejection);
	document.addEventListener("visibilitychange", onVisibility);
	addEventListener("pagehide", flush);

	return () => {
		lcpObserver?.disconnect();
		removeEventListener("error", onError);
		removeEventListener("unhandledrejection", onRejection);
		document.removeEventListener("visibilitychange", onVisibility);
		removeEventListener("pagehide", flush);
	};
}
