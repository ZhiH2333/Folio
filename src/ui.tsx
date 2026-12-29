import "./style.css";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { Site, Post, Action } from "./api";
import { VaultApp } from "./vaultui";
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
function App() {
  const [report, setReport] = useState("");
  const [q, search] = useState("");
  const [generated, setGenerated] = useState("");
  const [url, setUrl] = useState("");
  const [site, setSite] = useState<Site>();
  const [vault, setVault] = useState<{ id: string; title: string; tree: unknown; index: unknown }>();
  const [error, setError] = useState("");
  const [post, setPost] = useState(blank);
  const [busy, setBusy] = useState(false);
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
      if (result.image)
        setPost({
          ...post,
          body: post.body + "\n![圖片](" + result.image + ")\n",
        });
      if (result.site) {
        search("");
        setVault(undefined);
        setSite(result.site);
        setPost(result.site.posts[0] ?? blank);
      }
      if (result.vault && result.tree) {
        setSite(undefined);
        setVault({
          id: result.vault.id,
          title: result.vault.title,
          tree: result.tree,
          index: result.index,
        });
      }
      const saved = result.saved;
      if (saved && site) {
        setPost(saved);
        setSite({
          ...site,
          posts: [saved, ...site.posts.filter((p) => p.id !== saved.id)],
        });
      }
    } catch {
      setError("操作中斷，請核對檔案");
    } finally {
      setBusy(false);
    }
  }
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
  function select(p?: Post) {
    if (dirty && !confirm("放棄未保存內容？取消可返回保存。")) return;
    setError("");
    setPost(p ?? blank);
    if (!p) {
      run("close");
      setSite(undefined);
    }
  }
  const alert = error && <p role="alert">{error}</p>;
  if (vault)
    return (
      <VaultApp
        vault={{ id: vault.id, title: vault.title }}
        initialTree={vault.tree as never}
        initialIndex={vault.index as never}
        onClose={() => {
          run("close");
          setVault(undefined);
        }}
      />
    );
  if (!site)
    return (
      <main className="welcome">
        <h1>Folio</h1>
        <p>建立本地知識工作空間，或開啟既有資料夾。舊版站點仍可開啟。</p>
        <div>
          <button disabled={busy} className="primary" onClick={() => run("createVault")}>
            建立工作空間
          </button>{" "}
          <button disabled={busy} onClick={() => run("openVault")}>
            開啟工作空間
          </button>{" "}
          <button disabled={busy} onClick={() => run("adopt")}>
            將資料夾作為工作空間
          </button>
          <button disabled={busy} onClick={() => run("restore")}>
            還原上次工作空間
          </button>
          <button disabled={busy} onClick={() => run("create")}>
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
        <details>
          <summary>站點設定</summary>
          <form
            key={site.title + site.theme}
            onSubmit={(e) => {
              e.preventDefault();
              run(
                "settings",
                false,
                Object.fromEntries(new FormData(e.currentTarget)),
              );
            }}
          >
            <label>
              站名
              <input
                name="title"
                defaultValue={site.title}
                required
                maxLength={150}
              />
            </label>
            <label>
              主題
              <select name="theme" defaultValue={site.theme}>
                <option value="blue">海藍</option>
                <option value="forest">松綠</option>
              </select>
            </label>
            <button disabled={busy || dirty}>套用設定</button>
          </form>
        </details>
        <button disabled={busy} onClick={() => select(blank)}>
          ＋ 新文章
        </button>
        <input
          type="search"
          aria-label="搜尋"
          placeholder="搜尋文章或標籤"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <nav>
          {site.posts.length === 0 && <p>尚無文章</p>}
          {site.posts
            .filter((p) =>
              [p.title, p.body, p.tags, p.category]
                .join(" ")
                .toLowerCase()
                .includes(q.toLowerCase()),
            )
            .map((p) => (
              <button
                key={p.id}
                disabled={busy}
                aria-current={p.id === post.id}
                onClick={() => select(p)}
              >
                {p.draft ? "草稿 · " : p.page ? "頁面 · " : ""}
                {p.title}
              </button>
            ))}
        </nav>
        <button disabled={busy} onClick={() => select()}>
          關閉站點
        </button>
      </aside>
      <section>
        <header>
          <span role="status">
            {busy
              ? "處理中…"
              : dirty
                ? "未保存"
                : post.id
                  ? "已保存 " + new Date(post.updated).toLocaleTimeString()
                  : "新文章"}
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
          <button disabled={busy} onClick={() => run("image")}>
            附加圖片
          </button>
          {url && (
            <small>
              {dirty ? "尚未生成最新修改" : "上次生成 " + generated}
            </small>
          )}
        </header>
        {alert}
        <article>
          <input
            aria-label="標題"
            placeholder="文章標題"
            disabled={busy}
            value={post.title}
            onChange={(e) => setPost({ ...post, title: e.target.value })}
          />
          <details>
            <summary>內容設定{post.draft ? "（草稿，不生成）" : ""}</summary>
            <fieldset disabled={busy}>
              <label>
                <input
                  type="checkbox"
                  checked={post.draft}
                  onChange={(e) =>
                    setPost({ ...post, draft: e.target.checked })
                  }
                />
                草稿
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={post.page}
                  onChange={(e) => setPost({ ...post, page: e.target.checked })}
                />
                導航頁面
              </label>
              <label>
                分類
                <input
                  value={post.category}
                  onChange={(e) =>
                    setPost({ ...post, category: e.target.value })
                  }
                />
              </label>
              <label>
                標籤
                <input
                  value={post.tags}
                  onChange={(e) => setPost({ ...post, tags: e.target.value })}
                />
              </label>
            </fieldset>
          </details>
          <textarea
            aria-label="正文"
            placeholder="用 Markdown 寫下第一段…"
            disabled={busy}
            value={post.body}
            onChange={(e) => setPost({ ...post, body: e.target.value })}
          />
        </article>
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
