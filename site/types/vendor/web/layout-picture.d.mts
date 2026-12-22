// site/dist/vendor/web/layout-picture.mjs is a copy of packages/web/layout-picture.mjs: the parts app.js uses.
/** Reads each region's colour off the picture's pixels into the analysis. */
export function pixelFills(analysis: unknown, pixelAt: (x: number, y: number) => number[], width: number, height: number): void;
/** A layout analysis of a picture (the model's answer, with pixel fills read in) turned into an AGUI document. */
export function pictureDocument(analysis: unknown, opts?: { aspect?: number; manifest?: { components: Record<string, unknown> } | null }): object;
