import "@fontsource/roboto/latin-400.css";
import "@fontsource/roboto/latin-500.css";
import "@fontsource/roboto/latin-700.css";
import "material-symbols/rounded.css";
import "./style.css";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { Site, Post, Action } from "./api";
import { Icon } from "./icon";
import {
  ArticlesView,
  TermsView,
  MenusView,
  MediaView,
  ThemeView,
  SettingsView,
} from "./views";
const blank: Post = {
  draft: false,
  page: false,
  category: "",
  tags: "",
  title: "",
  body: "",
  id: "",
  revision: "",
  slug: "",
  updated: "",
};
const pages = [
  ["articles", "文章", "article"],
  ["menus", "選單", "menu"],
  ["categories", "分類", "category"],
  ["tags", "標籤", "sell"],
  ["media", "媒體", "image"],
  ["theme", "主題", "palette"],
  ["settings", "配置", "settings"],
] as const;
type Page = (typeof pages)[number][0];
function App() {
  const [report, setReport] = useState("");
  const [q, search] = useState("");
  const [generated, setGenerated] = useState("");
  const [url, setUrl] = useState("");
  const [site, setSite] = useState<Site>();
  const [error, setError] = useState("");
  const [post, setPost] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState<Page>("articles");
  const [editing, setEditing] = useState(false);
  const [railOpen, setRailOpen] = useState(true);
  const [compact, setCompact] = useState(
    () => window.matchMedia("(max-width: 599px)").matches,
  );
  const original = site?.posts.find((p) => p.id === post.id) ?? blank;
  const dirty = (Object.keys(post) as (keyof Post)[]).some(
    (k) => post[k] !== original[k],
  );
  const pageLabel = pages.find(([id]) => id === page)?.[1] ?? "文章";
  async function run(action: Action, copy = false, options = {}) {
    if (busy) return;
    setBusy(true);
    try {
      const result = await window.folio.run(action, {
        ...options,
        siteId: site?.id,
        post: copy ? { ...post, id: "" } : post,
      });
      if (result.url) setGenerated(new Date().toLocaleTimeString());
      if (action !== "preview" && action !== "reveal") setUrl(result.url || "");
      if (result.report || action === "inspect" || result.site)
        setReport(result.report || "");
      setError(result.error || "");
      if (result.image && page === "articles" && editing)
        setPost({
          ...post,
          body: post.body + "\n![圖片](" + result.image + ")\n",
        });
      if (result.site) {
        setSite(result.site);
        if (
          action === "restore" ||
          action === "open" ||
          action === "create" ||
          action === "migrate"
        ) {
          search("");
          setPage("articles");
          setEditing(false);
          setPost(result.site.posts[0] ?? blank);
        } else if (post.id) {
          const next = result.site.posts.find((p) => p.id === post.id);
          if (next && !dirty) setPost(next);
        }
      }
      const saved = result.saved;
      if (saved) {
        setPost(saved);
        setEditing(true);
      }
    } catch {
      setError("操作中斷，請核對檔案");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    run("restore");
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 599px)");
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        !e.isComposing &&
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "s"
      ) {
        e.preventDefault();
        if (dirty) run("save");
      }
    }
    function leave(e: BeforeUnloadEvent) {
      if (dirty || busy) {
        e.preventDefault();
        e.returnValue = false;
      }
    }
    window.addEventListener("keydown", key);
    window.addEventListener("beforeunload", leave);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("beforeunload", leave);
    };
  });
  function guard() {
    if (dirty && !confirm("放棄未保存內容？取消可返回保存。")) return false;
    setError("");
    return true;
  }
  function go(next: Page) {
    if (!guard()) return;
    setPage(next);
    setEditing(false);
    setPost(blank);
  }
  function startPost() {
    if (!guard()) return;
    setPage("articles");
    setPost(blank);
    setEditing(true);
  }
  const alert = error && <p role="alert">{error}</p>;
  const destinations = pages.map(([id, label, icon]) => (
    <button
      key={id}
      disabled={busy}
      aria-current={page === id}
      onClick={() => go(id)}
    >
      <Icon name={icon} fill={page === id} />
      {label}
    </button>
  ));
  if (!site)
    return (
      <main className="welcome">
        <h1>Folio</h1>
        <p>選擇一個空資料夾，開始你的本機站點。</p>
        <div>
          <button
            disabled={busy}
            className="filled"
            onClick={() => run("create")}
          >
            <Icon name="add" fill />
            建立站點
          </button>
          <button
            disabled={busy}
            className="outlined"
            onClick={() => run("open")}
          >
            <Icon name="folder_open" />
            開啟站點
          </button>
          <button
            disabled={busy}
            className="text"
            onClick={() => run("inspect")}
          >
            <Icon name="travel_explore" />
            檢查 Gridea 來源
          </button>
        </div>
        {report && (
          <div className="report">
            <p>{report}</p>
            <button
              disabled={busy}
              className="tonal"
              onClick={() => run("migrate")}
            >
              選擇站外空資料夾並匯入
            </button>
          </div>
        )}
        {alert}
      </main>
    );
  return (
    <main className={"desk" + (compact ? " compact" : "")}>
      {!compact && (
        <aside className={"rail" + (railOpen ? "" : " collapsed")}>
          <div className="rail-top">
            <button
              className="icon-btn"
              aria-label={railOpen ? "收合導航" : "展開導航"}
              onClick={() => setRailOpen(!railOpen)}
            >
              <Icon name={railOpen ? "menu_open" : "menu"} />
            </button>
            {railOpen && <b>Folio</b>}
          </div>
          <p className="site-name">{site.title}</p>
          <p className="path" title={site.root}>
            {site.root}
          </p>
          <button
            className="fab"
            disabled={busy}
            onClick={startPost}
            title="新文章"
          >
            <Icon name="add" fill />
            <span className="fab-label">新文章</span>
          </button>
          <button
            className="outlined"
            disabled={busy}
            onClick={() => {
              if (!guard()) return;
              run("open");
            }}
          >
            <Icon name="folder_open" />
            <span className="switch-label">切換工作區</span>
          </button>
          <nav className="rail-nav" aria-label="站點模組">
            {destinations}
          </nav>
        </aside>
      )}
      <section>
        <header className="app-bar">
          {compact && (
            <button
              className="icon-btn"
              aria-label="切換工作區"
              disabled={busy}
              onClick={() => {
                if (!guard()) return;
                run("open");
              }}
            >
              <Icon name="folder_open" />
            </button>
          )}
          <h2>{site.title}</h2>
          <h1>{pageLabel}</h1>
          <span role="status">
            {busy
              ? "處理中…"
              : dirty
                ? "未保存"
                : post.id
                  ? "已保存 " + new Date(post.updated).toLocaleTimeString()
                  : editing
                    ? "新文章"
                    : "就緒"}
          </span>
          <button
            disabled={busy || !dirty}
            className="filled"
            onClick={() => run("save")}
          >
            <Icon name="save" />
            保存
          </button>
        </header>
        <div className="page-toolbar">
          {error && dirty && (
            <button
              disabled={busy}
              className="tonal"
              onClick={() => run("save", true)}
            >
              另存新文章
            </button>
          )}
          <button
            disabled={busy || dirty}
            className="tonal"
            onClick={() => run("build")}
          >
            <Icon name="web" />
            生成網站
          </button>
          {url && (
            <button
              title={url}
              disabled={busy || dirty}
              className="outlined"
              onClick={() => run("preview")}
            >
              <Icon name="open_in_new" />
              本機預覽
            </button>
          )}
          {url && (
            <button
              disabled={busy || dirty}
              className="text"
              onClick={() => run("reveal")}
            >
              <Icon name="folder" />
              查看產物
            </button>
          )}
          {page === "articles" && editing && (
            <button
              disabled={busy}
              className="outlined"
              onClick={() => run("image")}
            >
              <Icon name="image" />
              附加圖片
            </button>
          )}
          {url && (
            <small>
              {dirty ? "尚未生成最新修改" : "上次生成 " + generated}
            </small>
          )}
        </div>
        {alert}
        {page === "articles" && (
          <ArticlesView
            site={site}
            post={post}
            q={q}
            busy={busy}
            editing={editing}
            onSearch={search}
            onEdit={(p) => {
              if (!guard()) return;
              setPost(p);
              setEditing(true);
            }}
            onBack={() => {
              if (!guard()) return;
              setEditing(false);
              setPost(blank);
            }}
            onChange={setPost}
          />
        )}
        {page === "categories" && (
          <TermsView
            title="分類"
            items={site.categories}
            busy={busy}
            onSave={(term) => run("categorySave", false, { term })}
            onDelete={(id) => run("categoryDelete", false, { id })}
            onSort={(ids) => run("categorySort", false, { ids })}
          />
        )}
        {page === "tags" && (
          <TermsView
            title="標籤"
            items={site.tags}
            busy={busy}
            onSave={(term) => run("tagSave", false, { term })}
            onDelete={(id) => run("tagDelete", false, { id })}
            onSort={(ids) => run("tagSort", false, { ids })}
          />
        )}
        {page === "menus" && (
          <MenusView
            site={site}
            busy={busy}
            onSave={(menu) => run("menuSave", false, { menu })}
            onDelete={(id) => run("menuDelete", false, { id })}
            onSort={(ids) => run("menuSort", false, { ids })}
          />
        )}
        {page === "media" && (
          <MediaView
            media={site.media}
            busy={busy}
            onImport={() => run("image")}
            onDelete={(file) => run("mediaDelete", false, { file })}
          />
        )}
        {page === "theme" && (
          <ThemeView
            site={site}
            busy={busy}
            dirty={dirty}
            onSave={(data) => run("settings", false, data)}
          />
        )}
        {page === "settings" && (
          <SettingsView
            site={site}
            busy={busy}
            report={report}
            onOpen={() => {
              if (!guard()) return;
              run("open");
            }}
            onCreate={() => {
              if (!guard()) return;
              run("create");
            }}
            onClose={() => {
              if (!guard()) return;
              run("close");
              setSite(undefined);
              setPost(blank);
              setEditing(false);
            }}
            onInspect={() => run("inspect")}
            onMigrate={() => run("migrate")}
          />
        )}
      </section>
      {compact && (
        <>
          <button
            className="fab-float"
            disabled={busy}
            onClick={startPost}
            aria-label="新文章"
          >
            <Icon name="add" fill />
            <span className="fab-label">新文章</span>
          </button>
          <nav className="nav-bar" aria-label="站點模組">
            {destinations}
          </nav>
        </>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
