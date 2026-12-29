import type { MediaFile, MenuItem, Post, Site, Term } from "./api";
export function ArticlesView({
  site,
  post,
  q,
  busy,
  editing,
  onSearch,
  onNew,
  onEdit,
  onBack,
  onChange,
}: {
  site: Site;
  post: Post;
  q: string;
  busy: boolean;
  editing: boolean;
  onSearch: (q: string) => void;
  onNew: () => void;
  onEdit: (post: Post) => void;
  onBack: () => void;
  onChange: (post: Post) => void;
}) {
  if (!editing)
    return (
      <section className="panel">
        <div className="toolbar">
          <h2>文章</h2>
          <button className="primary" disabled={busy} onClick={onNew}>
            新文章
          </button>
        </div>
        <input
          type="search"
          aria-label="搜尋"
          placeholder="搜尋文章或標籤"
          value={q}
          onChange={(e) => onSearch(e.target.value)}
        />
        <div className="cards">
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
                onClick={() => onEdit(p)}
              >
                <b>
                  {p.draft ? "草稿 · " : p.page ? "頁面 · " : ""}
                  {p.title}
                </b>
                <small>
                  {[p.category, p.tags].filter(Boolean).join(" · ") || "未分類"}
                </small>
              </button>
            ))}
        </div>
      </section>
    );
  const tags = (post.tags || "")
    .split("、")
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <article>
      <button disabled={busy} onClick={onBack}>
        返回列表
      </button>
      <input
        aria-label="標題"
        placeholder="文章標題"
        disabled={busy}
        value={post.title}
        onChange={(e) => onChange({ ...post, title: e.target.value })}
      />
      <details open>
        <summary>內容設定{post.draft ? "（草稿，不生成）" : ""}</summary>
        <fieldset disabled={busy}>
          <label>
            <input
              type="checkbox"
              checked={post.draft}
              onChange={(e) => onChange({ ...post, draft: e.target.checked })}
            />
            草稿
          </label>
          <label>
            <input
              type="checkbox"
              checked={post.page}
              onChange={(e) => onChange({ ...post, page: e.target.checked })}
            />
            獨立頁面
          </label>
          <label>
            分類
            <select
              aria-label="分類"
              value={post.category || ""}
              onChange={(e) => onChange({ ...post, category: e.target.value })}
            >
              <option value="">未分類</option>
              {site.categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>標籤</legend>
            {site.tags.length === 0 && <small>尚無標籤，請先到標籤頁新增</small>}
            {site.tags.map((tag) => (
              <label key={tag.id}>
                <input
                  type="checkbox"
                  checked={tags.includes(tag.name)}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...tags, tag.name]
                      : tags.filter((name) => name !== tag.name);
                    onChange({ ...post, tags: next.join("、") });
                  }}
                />
                {tag.name}
              </label>
            ))}
          </fieldset>
        </fieldset>
      </details>
      <textarea
        aria-label="正文"
        placeholder="用 Markdown 寫下第一段…"
        disabled={busy}
        value={post.body}
        onChange={(e) => onChange({ ...post, body: e.target.value })}
      />
    </article>
  );
}
function move<T>(items: T[], index: number, dir: number) {
  const next = [...items];
  const swap = index + dir;
  if (swap < 0 || swap >= next.length) return items;
  [next[index], next[swap]] = [next[swap], next[index]];
  return next;
}
export function TermsView({
  title,
  items,
  busy,
  onSave,
  onDelete,
  onSort,
}: {
  title: string;
  items: Term[];
  busy: boolean;
  onSave: (term: Partial<Term> & { name: string }) => void;
  onDelete: (id: string) => void;
  onSort: (ids: string[]) => void;
}) {
  return (
    <section className="panel">
      <div className="toolbar">
        <h2>{title}</h2>
      </div>
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          onSave({
            name: String(data.get("name") || ""),
            slug: String(data.get("slug") || ""),
          });
          e.currentTarget.reset();
        }}
      >
        <input name="name" aria-label={title + "名稱"} placeholder="名稱" required />
        <input name="slug" aria-label={title + "代稱"} placeholder="網址代稱，可留空" />
        <button disabled={busy}>新增{title}</button>
      </form>
      <div className="cards">
        {items.length === 0 && <p>尚無{title}</p>}
        {items.map((item, index) => (
          <form
            key={item.id}
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              onSave({
                id: item.id,
                name: String(data.get("name") || ""),
                slug: String(data.get("slug") || ""),
              });
            }}
          >
            <input name="name" defaultValue={item.name} aria-label={item.name} />
            <input name="slug" defaultValue={item.slug} aria-label={item.name + "代稱"} />
            <button disabled={busy}>保存</button>
            <button
              type="button"
              disabled={busy || index === 0}
              onClick={() => onSort(move(items, index, -1).map((x) => x.id))}
            >
              上移
            </button>
            <button
              type="button"
              disabled={busy || index === items.length - 1}
              onClick={() => onSort(move(items, index, 1).map((x) => x.id))}
            >
              下移
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onDelete(item.id)}
            >
              刪除
            </button>
          </form>
        ))}
      </div>
    </section>
  );
}
export function MenusView({
  site,
  busy,
  onSave,
  onDelete,
  onSort,
}: {
  site: Site;
  busy: boolean;
  onSave: (menu: Partial<MenuItem> & { name: string; link: string }) => void;
  onDelete: (id: string) => void;
  onSort: (ids: string[]) => void;
}) {
  const links = [
    { link: "index.html", name: "首頁" },
    { link: "categories.html", name: "分類總覽" },
    { link: "tags.html", name: "標籤總覽" },
    ...site.posts
      .filter((p) => !p.draft)
      .map((p) => ({ link: p.slug + ".html", name: p.title })),
    ...site.categories.map((c) => ({
      link: "category/" + c.slug + ".html",
      name: "分類 · " + c.name,
    })),
    ...site.tags.map((t) => ({
      link: "tag/" + t.slug + ".html",
      name: "標籤 · " + t.name,
    })),
  ];
  return (
    <section className="panel">
      <div className="toolbar">
        <h2>選單</h2>
      </div>
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          onSave({
            name: String(data.get("name") || ""),
            link: String(data.get("link") || ""),
          });
          e.currentTarget.reset();
        }}
      >
        <input name="name" aria-label="選單名稱" placeholder="名稱" required />
        <input
          name="link"
          aria-label="選單連結"
          placeholder="index.html 或 https://"
          required
          list="menu-links"
        />
        <datalist id="menu-links">
          {links.map((item) => (
            <option key={item.link} value={item.link}>
              {item.name}
            </option>
          ))}
        </datalist>
        <button disabled={busy}>新增選單</button>
      </form>
      <div className="cards">
        {site.menus.map((item, index) => (
          <form
            key={item.id}
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              onSave({
                id: item.id,
                name: String(data.get("name") || ""),
                link: String(data.get("link") || ""),
              });
            }}
          >
            <input name="name" defaultValue={item.name} aria-label={item.name} />
            <input name="link" defaultValue={item.link} aria-label={item.name + "連結"} />
            <button disabled={busy}>保存</button>
            <button
              type="button"
              disabled={busy || index === 0}
              onClick={() =>
                onSort(move(site.menus, index, -1).map((x) => x.id))
              }
            >
              上移
            </button>
            <button
              type="button"
              disabled={busy || index === site.menus.length - 1}
              onClick={() =>
                onSort(move(site.menus, index, 1).map((x) => x.id))
              }
            >
              下移
            </button>
            <button type="button" disabled={busy} onClick={() => onDelete(item.id)}>
              刪除
            </button>
          </form>
        ))}
      </div>
    </section>
  );
}
export function MediaView({
  media,
  busy,
  onImport,
  onDelete,
}: {
  media: MediaFile[];
  busy: boolean;
  onImport: () => void;
  onDelete: (name: string) => void;
}) {
  return (
    <section className="panel">
      <div className="toolbar">
        <h2>媒體</h2>
        <button className="primary" disabled={busy} onClick={onImport}>
          匯入圖片
        </button>
      </div>
      <div className="media">
        {media.length === 0 && <p>尚無圖片</p>}
        {media.map((item) => (
          <figure key={item.name}>
            <img src={item.preview} alt={item.name} />
            <figcaption>{item.path}</figcaption>
            <button disabled={busy} onClick={() => onDelete(item.name)}>
              刪除
            </button>
          </figure>
        ))}
      </div>
    </section>
  );
}
export function ThemeView({
  site,
  busy,
  dirty,
  onSave,
}: {
  site: Site;
  busy: boolean;
  dirty: boolean;
  onSave: (data: { title: string; theme: string; description: string }) => void;
}) {
  return (
    <section className="panel">
      <h2>主題</h2>
      <form
        key={site.title + site.theme + site.description}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          onSave({
            title: String(data.get("title") || ""),
            theme: String(data.get("theme") || ""),
            description: String(data.get("description") || ""),
          });
        }}
      >
        <fieldset disabled={busy || dirty}>
          <legend>選擇主題</legend>
          <label>
            <input
              type="radio"
              name="theme"
              value="blue"
              defaultChecked={site.theme === "blue"}
            />
            海藍
          </label>
          <label>
            <input
              type="radio"
              name="theme"
              value="forest"
              defaultChecked={site.theme === "forest"}
            />
            松綠
          </label>
        </fieldset>
        <label>
          站名
          <input name="title" defaultValue={site.title} required maxLength={150} />
        </label>
        <label>
          站點簡介
          <textarea
            name="description"
            defaultValue={site.description}
            maxLength={300}
            aria-label="站點簡介"
          />
        </label>
        <button disabled={busy || dirty}>套用主題配置</button>
      </form>
    </section>
  );
}
export function SettingsView({
  site,
  busy,
  report,
  onOpen,
  onCreate,
  onClose,
  onInspect,
  onMigrate,
}: {
  site: Site;
  busy: boolean;
  report: string;
  onOpen: () => void;
  onCreate: () => void;
  onClose: () => void;
  onInspect: () => void;
  onMigrate: () => void;
}) {
  return (
    <section className="panel">
      <h2>配置</h2>
      <p>工作區路徑：{site.root}</p>
      <p>站點 ID 來自 site.json：{site.id}</p>
      <div className="toolbar">
        <button disabled={busy} onClick={onOpen}>
          切換工作區
        </button>
        <button disabled={busy} onClick={onCreate}>
          建立站點
        </button>
        <button disabled={busy} onClick={onClose}>
          關閉站點
        </button>
      </div>
      <div className="toolbar">
        <button disabled={busy} onClick={onInspect}>
          檢查 Gridea 來源
        </button>
        {report && (
          <button disabled={busy} onClick={onMigrate}>
            選擇站外空資料夾並匯入
          </button>
        )}
      </div>
      {report && <p>{report}</p>}
    </section>
  );
}
