/*
 * Stella vendored runtime — seed-mode data access. Owned by Stella, fully
 * regenerated; do not edit. Reimplements the editor's result semantics
 * (data-binding.ts resultRows/getField, data-resolve scalar substitution,
 * slicePage windows) over the frozen query results vendored into
 * src/generated/data/seed/, so the exported app pages exactly like the
 * preview did.
 */

export type SeedPageInfo = {
	page: number;
	pageSize: number;
	totalRows?: number;
	hasMore: boolean;
};

export type SeedResult =
	| {
			kind: "table";
			columns: Array<{ name: string; type: string }>;
			rows: Array<Record<string, unknown>>;
			pageInfo: SeedPageInfo;
			ms: number;
	  }
	| { kind: "value"; value: unknown; ms: number };

/** Walk a dot-path ("speaker.name", "tags.0") into a value. */
export const getField = (value: unknown, path?: string): unknown => {
	if (path === undefined || path === "") return value;
	let current: unknown = value;
	for (const segment of path.split(".")) {
		if (current === null || current === undefined) return undefined;
		if (typeof current !== "object") return undefined;
		current = (current as Record<string, unknown>)[segment];
	}
	return current;
};

/** Rows of a result; scalar/array value results coerce where sensible. */
export const resultRows = (
	result: SeedResult,
): Array<Record<string, unknown>> => {
	if (result.kind === "table") return result.rows;
	if (Array.isArray(result.value)) {
		return result.value.map((entry, index) =>
			entry !== null && typeof entry === "object" && !Array.isArray(entry)
				? (entry as Record<string, unknown>)
				: { index, value: entry },
		);
	}
	return [];
};

/** Scalar display value (first cell fallback for tables). */
export const resultScalar = (result: SeedResult): unknown => {
	if (result.kind === "value") return result.value;
	const first = result.rows[0];
	if (!first) return undefined;
	const firstColumn = result.columns[0]?.name;
	return firstColumn !== undefined ? first[firstColumn] : undefined;
};

/** Text/attribute binding value: field into the scalar/first row. */
export const scalarFor = (
	result: SeedResult,
	field?: string,
	fallback?: string,
): string | undefined => {
	const value =
		result.kind === "value"
			? getField(result.value, field)
			: field === undefined || field === ""
				? resultScalar(result)
				: getField(result.rows[0], field);
	return value === undefined ? fallback : String(value);
};

/** Item bindings resolve against one repeating row. */
export const itemText = (
	row: Record<string, unknown>,
	field: string,
	fallback?: string,
): string | undefined => {
	const value = getField(row, field);
	return value === undefined ? fallback : String(value);
};

export const itemAttr = itemText;

export type SeedWindow = {
	rows: Array<Record<string, unknown>>;
	page: number;
	hasMore: boolean;
};

/** Client-side page window over the frozen rows (slicePage semantics). */
export const pageWindow = (
	result: SeedResult,
	page: number,
	pageSize: number,
): SeedWindow => {
	const all = resultRows(result);
	const start = page * pageSize;
	const rows = all.slice(start, start + pageSize);
	return { rows, page, hasMore: start + rows.length < all.length };
};

/**
 * Node-id anchor for a repeat row: row 0 renders the REAL template ids,
 * later rows the editor's ghost convention `<id>@r<n>` — verify and lift
 * compare against these.
 */
export const rowNodeId = (id: string, rowIndex: number): string =>
	rowIndex === 0 ? id : `${id}@r${rowIndex}`;
