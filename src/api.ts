export type Site = { id: string; title: string; posts: Post[] };
export type Action = "create" | "open" | "save" | "build" | "preview" | "close";
export type Result = {
  error?: string;
  url?: string;
  saved?: Post;
  site?: Site;
};
declare global {
  interface Window {
    folio: { run: (action: Action, data?: unknown) => Promise<Result> };
  }
}
export type Post = {
  draft?: boolean;
  page?: boolean;
  tags?: string;
  category?: string;
  id: string;
  title: string;
  slug: string;
  updated: string;
  body: string;
  revision: string;
};
