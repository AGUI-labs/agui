// What site/build.ts puts in each page as window.SITE (see `<script>window.SITE=...` there).
declare global {
  /** An editable example on a page: its JSON, and for a component page the option controls of its preview. */
  interface SiteLive {
    code: string;
    title?: string;
    mock?: string;
    tall?: boolean;
    reg: string;
    controls?: { prop: string; options: unknown[]; def: unknown }[];
  }
  interface Window {
    SITE: {
      /** By number: the examples of the pages opened so far. */
      lives: Record<string, SiteLive>;
      /** The playground's examples, for both registries. */
      samples: { reg: string; name: string; code: string }[];
      /** Mock API answers by name, for previews that fetch. */
      mocks: Record<string, Record<string, unknown>>;
      /** The home page's demo: the document, and the same one with a typo. */
      hero: { code: string; typo: string };
    };
  }
}
export {};
