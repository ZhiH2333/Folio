export type Site = { id: string; title: string };
export type Action = "create" | "open";
export type Result = { error?: string; site?: Site };
declare global {
  interface Window {
    folio: { run: (action: Action, data?: unknown) => Promise<Result> };
  }
}
