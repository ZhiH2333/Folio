import { workspace } from "./store";
import { list } from "./posts";
import { loadCatalogs } from "./catalog";
import { listMedia } from "./store";
import type { Site } from "./api";
export function loadSite(root: string): Site {
  const site = workspace(root);
  const catalogs = loadCatalogs(root);
  return {
    id: site.id,
    title: site.title,
    theme: site.theme,
    description: site.description,
    root: site.root,
    posts: list(root),
    categories: catalogs.categories,
    tags: catalogs.tags,
    menus: catalogs.menus,
    media: listMedia(root),
  };
}
