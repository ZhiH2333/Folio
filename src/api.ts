export type Site = {
  id: string;
  title: string;
  theme: string;
  root: string;
  posts: Post[];
};
export type Action =
  | "create"
  | "open"
  | "restore"
  | "save"
  | "build"
  | "preview"
  | "reveal"
  | "close"
  | "image"
  | "settings"
  | "inspect"
  | "migrate";
export type Result = {
  error?: string;
  report?: string;
  url?: string;
  image?: string;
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
