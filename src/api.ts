export type Term = { id: string; name: string; slug: string };
export type MenuItem = { id: string; name: string; link: string };
export type MediaFile = { name: string; path: string; preview: string };
export type Site = {
  id: string;
  title: string;
  theme: string;
  description: string;
  root: string;
  posts: Post[];
  categories: Term[];
  tags: Term[];
  menus: MenuItem[];
  media: MediaFile[];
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
  | "migrate"
  | "categorySave"
  | "categoryDelete"
  | "categorySort"
  | "tagSave"
  | "tagDelete"
  | "tagSort"
  | "menuSave"
  | "menuDelete"
  | "menuSort"
  | "mediaDelete";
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
