export type Site = { id: string; title: string; theme: string; posts: Post[]; kind?: "v1" | "v2" };
export type Action =
  | "create"
  | "open"
  | "save"
  | "build"
  | "preview"
  | "reveal"
  | "close"
  | "image"
  | "settings"
  | "inspect"
  | "migrate"
  | "createVault"
  | "openVault"
  | "adopt"
  | "recent"
  | "restore"
  | "tree"
  | "load"
  | "saveNote"
  | "createNote"
  | "createFolder"
  | "rename"
  | "move"
  | "trash"
  | "listTrash"
  | "restoreTrash"
  | "index"
  | "search"
  | "siteGet"
  | "siteSet"
  | "render"
  | "daily"
  | "media"
  | "mediaDelete"
  | "refresh";
export type Result = {
  error?: string;
  report?: string;
  url?: string;
  image?: string;
  saved?: Post;
  site?: Site;
  tree?: unknown;
  note?: unknown;
  index?: unknown;
  hits?: unknown;
  recent?: unknown;
  trash?: unknown;
  config?: unknown;
  html?: string;
  media?: { path: string; refs: string[] }[];
  vault?: { id: string; title: string; kind: "v1" | "v2"; root?: string };
};
declare global {
  interface Window {
    folio: {
      run: (action: Action, data?: unknown) => Promise<Result>;
      onChanged?: (cb: () => void) => () => void;
    };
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
