/*
 * Stella vendored runtime — TanStack Router navigation transitions. Owned by
 * Stella, fully regenerated; do not edit. Wraps TanStack Router's navigate
 * with the editor player's transition keyframes: after navigation the
 * incoming board (the [data-stella-board] root) animates in, and #root
 * carries data-stella-transition while the animation runs (capture/verify
 * drivers key off it). Known parity gap vs the editor: the outgoing board
 * unmounts immediately (single router outlet), so slides run over the
 * page background instead of the previous board.
 */

import { useNavigate } from "@tanstack/react-router";

export type TransitionName =
	| "none"
	| "fade"
	| "slide-left"
	| "slide-right"
	| "slide-up"
	| "slide-down";

export type NavigateOptions = {
	transition?: TransitionName;
	duration?: number;
	easing?: string;
};

const TRANSITION_KEYFRAMES: Record<string, Keyframe[]> = {
	fade: [{ opacity: 0 }, { opacity: 1 }],
	"slide-left": [
		{ transform: "translateX(100%)" },
		{ transform: "translateX(0)" },
	],
	"slide-right": [
		{ transform: "translateX(-100%)" },
		{ transform: "translateX(0)" },
	],
	"slide-up": [
		{ transform: "translateY(100%)" },
		{ transform: "translateY(0)" },
	],
	"slide-down": [
		{ transform: "translateY(-100%)" },
		{ transform: "translateY(0)" },
	],
};

const DEFAULT_TRANSITION_MS = 300;
const DEFAULT_TRANSITION_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

export const useStellaNavigate = (): ((
	path: string,
	options?: NavigateOptions,
) => void) => {
	const navigate = useNavigate();
	return (path, options) => {
		const previous =
			document.getElementById("root")?.querySelector("[data-stella-board]") ??
			null;
		void navigate({ to: path as never });
		const transition = options?.transition ?? "none";
		const keyframes = TRANSITION_KEYFRAMES[transition];
		if (!keyframes) return;
		// The router commits asynchronously — wait
		// for the INCOMING board element before animating, else the
		// animation lands on the outgoing board and dies with its unmount.
		const startedAt = performance.now();
		const tryAnimate = (): void => {
			const root = document.getElementById("root");
			const board = root?.querySelector("[data-stella-board]");
			if (
				root &&
				board instanceof HTMLElement &&
				board !== previous &&
				typeof board.animate === "function"
			) {
				root.dataset.stellaTransition = transition;
				const animation = board.animate(keyframes, {
					duration: options?.duration ?? DEFAULT_TRANSITION_MS,
					easing: options?.easing ?? DEFAULT_TRANSITION_EASING,
					fill: "backwards",
				});
				const finish = (): void => {
					delete root.dataset.stellaTransition;
				};
				animation.finished.then(finish, finish);
				return;
			}
			if (performance.now() - startedAt < 2000) {
				requestAnimationFrame(tryAnimate);
			}
		};
		requestAnimationFrame(tryAnimate);
	};
};
