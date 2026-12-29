import "./style.css";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { Site, Post, Action } from "./api";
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
  ["articles", "文章"],
  ["menus", "選單"],
  ["categories", "分類"],
  ["tags", "標籤"],
  ["media", "媒體"],
  ["theme", "主題"],
  ["settings", "配置"],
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
  const original = site?.posts.find((p) => p.id === post.id) ?? blank;
  const dirty = (Object.keys(post) as (keyof Post)[]).some(
    (k) => post[k] !== original[k],
  );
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
        if (action === "restore" || action === "open" || action === "create" || action === "migrate") {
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
  const alert = error && <p role="alert">{error}</p>;
  if (!site)
    return (
      <main className="welcome">
        <h1>Folio</h1>
        <p>選擇一個空資料夾，開始你的本機站點。</p>
        <div>
          <button
            disabled={busy}
            className="primary"
            onClick={() => run("create")}
          >
            建立站點
          </button>{" "}
          <button disabled={busy} onClick={() => run("open")}>
            開啟站點
          </button>
          <button disabled={busy} onClick={() => run("inspect")}>
            檢查 Gridea 來源
          </button>
        </div>
        {report && (
          <div className="report">
            <p>{report}</p>
            <button disabled={busy} onClick={() => run("migrate")}>
              選擇站外空資料夾並匯入
            </button>
          </div>
        )}
        {alert}
      </main>
    );
  return (
    <main className="desk">
      <aside>
        <b>Folio</b>
        <h2>{site.title}</h2>
        <p className="path" title={site.root}>
          {site.root}
        </p>
        <button
          disabled={busy}
          onClick={() => {
            if (!guard()) return;
            run("open");
          }}
        >
          切換工作區
        </button>
        <nav aria-label="站點模組">
          {pages.map(([id, label]) => (
            <button
              key={id}
              disabled={busy}
              aria-current={page === id}
              onClick={() => go(id)}
            >
              {label}
            </button>
          ))}
        </nav>
      </aside>
      <section>
        <header className="app-bar">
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
            className="primary"
            onClick={() => run("save")}
          >
            保存
          </button>
          {error && dirty && (
            <button disabled={busy} onClick={() => run("save", true)}>
              另存新文章
            </button>
          )}
          <button disabled={busy || dirty} onClick={() => run("build")}>
            生成網站
          </button>
          {url && (
            <button
              title={url}
              disabled={busy || dirty}
              onClick={() => run("preview")}
            >
              本機預覽
            </button>
          )}
          {url && (
            <button disabled={busy || dirty} onClick={() => run("reveal")}>
              查看產物
            </button>
          )}
          {page === "articles" && editing && (
            <button disabled={busy} onClick={() => run("image")}>
              附加圖片
            </button>
          )}
          {url && (
            <small>
              {dirty ? "尚未生成最新修改" : "上次生成 " + generated}
            </small>
          )}
        </header>
        {alert}
        {page === "articles" && (
          <ArticlesView
            site={site}
            post={post}
            q={q}
            busy={busy}
            editing={editing}
            onSearch={search}
            onNew={() => {
              if (!guard()) return;
              setPost(blank);
              setEditing(true);
            }}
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
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
