/*
 * Stella vendored runtime — builtin media widgets. Owned by Stella, fully
 * regenerated; do not edit. These are the CANVAS renderer elements
 * (stella-text/image/video/iframe/map) verbatim, decorator-free and
 * dependency-free except lit, so generated apps raster builtin types
 * identically to the design runtime. Registration is define-guarded and
 * browser-only (SSR/prerender safe).
 */

import { css, html, LitElement, nothing, svg } from "lit";

const hostStyles = css`
	:host {
		display: block;
		box-sizing: border-box;
		overflow: hidden;
	}
`;

const placeholderStyles = css`
	.placeholder {
		width: 100%;
		height: 100%;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		background: #f1f5f9;
		border: 1px dashed #cbd5e1;
		border-radius: inherit;
		color: #94a3b8;
		font-family: sans-serif;
		font-size: 11px;
		font-weight: 500;
		user-select: none;
	}

	.placeholder svg {
		width: 28px;
		height: 28px;
		stroke: currentColor;
		fill: none;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
`;

const fillStyles = css`
	img,
	video,
	iframe {
		display: block;
		width: 100%;
		height: 100%;
		border: none;
	}

	img,
	video {
		object-fit: cover;
	}
`;

/** Inline lucide icons (Image/SquarePlay/Globe/MapPin) — markup matches
 * the canvas renderLucideIcon wrapper exactly. */
const icon = (body: ReturnType<typeof svg>) => svg`
    <svg
      class="icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      ${body}
    </svg>
  `;

const imageIcon = icon(
	svg`<rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>`,
);
const playIcon = icon(
	svg`<rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"></path>`,
);
const globeIcon = icon(
	svg`<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>`,
);
const pinIcon = icon(
	svg`<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle>`,
);

class StellaText extends LitElement {
	static styles = css`
		:host {
			display: block;
			box-sizing: border-box;
		}
	`;

	render() {
		return html`<slot></slot>`;
	}
}

class StellaImage extends LitElement {
	static styles = [hostStyles, placeholderStyles, fillStyles];
	static properties = {
		src: { type: String },
		alt: { type: String },
		_failed: { state: true },
	};

	declare src: string;
	declare alt: string;
	declare _failed: boolean;

	constructor() {
		super();
		this.src = "";
		this.alt = "";
		this._failed = false;
	}

	willUpdate(changedProperties: Map<string | number | symbol, unknown>) {
		if (changedProperties.has("src")) {
			this._failed = false;
		}
	}

	render() {
		if (!this.src || this._failed) {
			return html`
				<div class="placeholder">
					${imageIcon}
					<span>Image</span>
				</div>
			`;
		}
		return html`<img
			src=${this.src}
			alt=${this.alt}
			@error=${() => {
				this._failed = true;
			}}
		/>`;
	}
}

class StellaVideo extends LitElement {
	static styles = [hostStyles, placeholderStyles, fillStyles];
	static properties = {
		src: { type: String },
		controls: { type: Boolean },
		autoplay: { type: Boolean },
		loop: { type: Boolean },
	};

	declare src: string;
	declare controls: boolean;
	declare autoplay: boolean;
	declare loop: boolean;

	constructor() {
		super();
		this.src = "";
		this.controls = false;
		this.autoplay = false;
		this.loop = false;
	}

	render() {
		if (!this.src) {
			return html`
				<div class="placeholder">
					${playIcon}
					<span>Video</span>
				</div>
			`;
		}
		return html`<video
			src=${this.src}
			?controls=${this.controls}
			?autoplay=${this.autoplay}
			?loop=${this.loop}
			muted
			playsinline
		></video>`;
	}
}

class StellaIframe extends LitElement {
	static styles = [hostStyles, placeholderStyles, fillStyles];
	static properties = { src: { type: String } };

	declare src: string;

	constructor() {
		super();
		this.src = "";
	}

	render() {
		if (!this.src) {
			return html`
				<div class="placeholder">
					${globeIcon}
					<span>Embed</span>
				</div>
			`;
		}
		return html`<iframe src=${this.src} loading="lazy" title="Embed"></iframe>`;
	}
}

class StellaMap extends LitElement {
	static styles = [hostStyles, placeholderStyles, fillStyles];
	static properties = { src: { type: String } };

	declare src: string;

	constructor() {
		super();
		this.src = "";
	}

	render() {
		if (!this.src) {
			return html`
				<div class="placeholder">
					${pinIcon}
					<span>Map</span>
				</div>
			`;
		}
		return html`<iframe src=${this.src} loading="lazy" title="Map"></iframe>`;
	}
}

void nothing;

// React-family JSX typing for the widget tags (type-only — erased in Lit
// builds, satisfies Next's type-checked production build).
type WidgetBaseProps = {
	className?: string;
	children?: unknown;
	style?: Record<string, string>;
} & Record<`data-${string}`, string>;

declare module "react" {
	// eslint-disable-next-line @typescript-eslint/no-namespace
	namespace JSX {
		interface IntrinsicElements {
			"stella-text": WidgetBaseProps;
			"stella-image": WidgetBaseProps & { src?: string; alt?: string };
			"stella-video": WidgetBaseProps & {
				src?: string;
				controls?: boolean;
				autoplay?: boolean;
				loop?: boolean;
			};
			"stella-iframe": WidgetBaseProps & { src?: string };
			"stella-map": WidgetBaseProps & { src?: string };
		}
	}
}

// Define-guarded, browser-only: prerender/SSR paths import this module
// without a customElements registry, and HMR/double-imports must not throw.
if (typeof customElements !== "undefined") {
	const WIDGETS: Array<[string, CustomElementConstructor]> = [
		["stella-text", StellaText],
		["stella-image", StellaImage],
		["stella-video", StellaVideo],
		["stella-iframe", StellaIframe],
		["stella-map", StellaMap],
	];
	for (const [tag, ctor] of WIDGETS) {
		if (!customElements.get(tag)) {
			customElements.define(tag, ctor);
		}
	}
}
