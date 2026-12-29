import { useEffect, useMemo, useState } from "react";
import { MarkdownEditor } from "./editor";
import { wordStats } from "./markdown";

type TreeNode = { name: string; path: string; kind: "file" | "dir"; children?: TreeNode[] };
type Note = {
  path: string;
  title: string;
  raw: string;
  revision: string;
  tags: string[];
  publish: boolean;
  draft: boolean;
};
type IndexDoc = { path: string; title: string; tags: string[]; headings: { text: string }[]; words: number };
type Index = {
  docs: (IndexDoc & { links?: { to: string }[] })[];
  backlinks: Record<string, string[]>;
  unresolved: { from: string; to: string }[];
};

async function run(action: Parameters<Window["folio"]["run"]>[0], data: Record<string, unknown> = {}) {
  return window.folio.run(action, data);
}

function Tree({
  nodes,
  current,
  onOpen,
}: {
  nodes: TreeNode[];
  current?: string;
  onOpen: (path: string) => void;
}) {
  return (
    <ul className="tree">
      {nodes.map((node) => (
        <li key={node.path}>
          {node.kind === "dir" ? (
            <details open>
              <summary>{node.name}</summary>
              <Tree nodes={node.children || []} current={current} onOpen={onOpen} />
            </details>
          ) : (
            <button aria-current={current === node.path} onClick={() => onOpen(node.path)}>
              {node.name}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function VaultApp({
  vault,
  initialTree,
  initialIndex,
  onClose,
}: {
  vault: { id: string; title: string };
  initialTree: TreeNode[];
  initialIndex: Index;
  onClose: () => void;
}) {
  const [tree, setTree] = useState(initialTree);
  const [index, setIndex] = useState(initialIndex);
  const [note, setNote] = useState<Note>();
  const [raw, setRaw] = useState("");
  const [mode, setMode] = useState<"source" | "split" | "read">("split");
  const [html, setHtml] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<IndexDoc[]>([]);
  const [palette, setPalette] = useState(false);
  const [url, setUrl] = useState("");
  const [panel, setPanel] = useState<"files" | "graph" | "media">("files");
  const [media, setMedia] = useState<{ path: string; refs: string[] }[]>([]);
  const dirty = !!note && raw !== note.raw;
  const stats = useMemo(() => wordStats(raw), [raw]);
  const backlinks = note ? index.backlinks[note.path] || [] : [];
  const outline = note ? index.docs.find((d) => d.path === note.path)?.headings || [] : [];

  async function exec(action: Parameters<Window["folio"]["run"]>[0], data: Record<string, unknown> = {}) {
    const result = await run(action, { ...data, siteId: vault.id });
    if (result.error) setError(result.error);
    else setError("");
    if (result.tree) setTree(result.tree as TreeNode[]);
    if (result.index) setIndex(result.index as Index);
    if (result.note) {
      const next = result.note as Note;
      setNote(next);
      setRaw(next.raw);
    }
    if (result.url) setUrl(result.url);
    if (result.hits) setHits(result.hits as IndexDoc[]);
    if (result.media) setMedia(result.media);
    return result;
  }

  async function open(path: string) {
    if (dirty && !confirm("放棄未保存內容？")) return;
    if (!/\.md$/i.test(path)) return;
    await exec("load", { path });
  }

  async function save() {
    if (!note) return;
    await exec("saveNote", { path: note.path, raw, revision: note.revision });
  }

  useEffect(() => {
    const t = setTimeout(() => {
      run("render", { raw }).then((r) => setHtml(r.html || ""));
    }, 120);
    return () => clearTimeout(t);
  }, [raw]);

  useEffect(() => {
    exec("media");
    return window.folio.onChanged?.(() => {
      exec("refresh");
    });
  }, [vault.id]);

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.isComposing) return;
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty) save();
      }
      if (meta && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPalette(true);
      }
      if (meta && e.key.toLowerCase() === "o") {
        e.preventDefault();
        setPalette(true);
      }
      if (e.key === "Escape") setPalette(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <main className="vault">
      <aside>
        <b>Folio</b>
        <h2>{vault.title}</h2>
        <div className="row">
          <button onClick={() => exec("createNote", { name: "未命名" })}>新筆記</button>
          <button onClick={() => exec("createFolder", { path: prompt("資料夾名稱") || "" })}>新資料夾</button>
        </div>
        <div className="row">
          <button onClick={() => exec("daily")}>今日日記</button>
          <button onClick={() => setPalette(true)}>命令</button>
        </div>
        <div className="row">
          <button onClick={() => setPanel("files")}>檔案</button>
          <button onClick={() => setPanel("graph")}>圖譜</button>
          <button onClick={() => setPanel("media")}>媒體</button>
        </div>
        <input
          type="search"
          aria-label="搜尋"
          placeholder="搜尋檔名、全文、tag: 或 /正規式/"
          value={query}
          onChange={async (e) => {
            setQuery(e.target.value);
            if (e.target.value) await exec("search", { query: e.target.value });
            else setHits([]);
          }}
        />
        {hits.length > 0 && (
          <nav>
            {hits.map((hit) => (
              <button key={hit.path} onClick={() => open(hit.path)}>
                {hit.title}
              </button>
            ))}
          </nav>
        )}
        {panel === "files" && <Tree nodes={tree} current={note?.path} onOpen={open} />}
        {panel === "graph" && (
          <svg className="graph" viewBox="0 0 240 240" role="img" aria-label="知識圖譜">
            {index.docs.map((doc, i) => {
              const angle = (i / Math.max(index.docs.length, 1)) * Math.PI * 2;
              const x = 120 + Math.cos(angle) * 80;
              const y = 120 + Math.sin(angle) * 80;
              return (
                <g key={doc.path} onClick={() => open(doc.path)}>
                  <circle cx={x} cy={y} r={8 + (index.backlinks[doc.path]?.length || 0)} />
                  <text x={x + 10} y={y + 4}>
                    {doc.title}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
        {panel === "media" && (
          <nav>
            {media.map((item) => (
              <div key={item.path} className="row">
                <span>
                  {item.path} · {item.refs.length} 引用
                </span>
                <button
                  onClick={() => {
                    if (item.refs.length && !confirm("仍被引用：\n" + item.refs.join("\n") + "\n仍要刪除？")) return;
                    exec("mediaDelete", { path: item.path, query: item.refs.length ? "force" : "" });
                  }}
                >
                  刪除
                </button>
              </div>
            ))}
          </nav>
        )}
        <button onClick={onClose}>關閉工作空間</button>
      </aside>
      <section>
        <header>
          <span role="status">{dirty ? "未保存" : note ? note.path : "未開啟筆記"}</span>
          <button disabled={!dirty} className="primary" onClick={save}>
            保存
          </button>
          <button onClick={() => setMode("source")}>原始碼</button>
          <button onClick={() => setMode("split")}>分屏</button>
          <button onClick={() => setMode("read")}>閱讀</button>
          <button
            onClick={async () => {
              if (!note) return;
              const next = raw.replace(/^---\n([\s\S]*?)\n---\n/, (block) =>
                /publish:\s*true/.test(block) ? block.replace(/publish:\s*true/, "publish: false") : block.replace(/publish:\s*false/, "publish: true") || block.replace("---\n", "---\npublish: true\n"),
              );
              setRaw(next.includes("publish:") ? next : raw.replace(/^---\n/, "---\npublish: true\n"));
            }}
          >
            {/publish:\s*true/.test(raw) ? "取消發布" : "標記發布"}
          </button>
          <button disabled={dirty} onClick={() => exec("build")}>
            生成網站
          </button>
          {url && (
            <button title={url} onClick={() => exec("preview")}>
              本機預覽
            </button>
          )}
          <button
            onClick={async () => {
              const result = await exec("image");
              if (result.image) setRaw(raw + "\n![圖片](" + result.image + ")\n");
            }}
          >
            附加圖片
          </button>
          {note && (
            <button
              onClick={() => {
                const name = prompt("重新命名", note.path.split("/").pop());
                if (name) exec("rename", { path: note.path, name });
              }}
            >
              重新命名
            </button>
          )}
          {note && (
            <button
              onClick={() => {
                if (confirm("移到回收站？")) exec("trash", { path: note.path }).then(() => setNote(undefined));
              }}
            >
              刪除
            </button>
          )}
        </header>
        {error && <p role="alert">{error}</p>}
        <div className={"panes " + mode}>
          {mode !== "read" && (
            <MarkdownEditor value={raw} onChange={setRaw} />
          )}
          {mode !== "source" && <article className="preview" dangerouslySetInnerHTML={{ __html: html }} />}
        </div>
        <footer>
          <span>
            {stats.words} 字 · {stats.chars} 字元 · 約 {stats.minutes} 分鐘
          </span>
          <span>反向連結 {backlinks.length}</span>
          <span>大綱 {outline.map((h) => h.text).join(" / ") || "無"}</span>
        </footer>
        {backlinks.length > 0 && (
          <nav className="backs">
            {backlinks.map((path) => (
              <button key={path} onClick={() => open(path)}>
                {path}
              </button>
            ))}
          </nav>
        )}
      </section>
      {palette && (
        <div className="palette" role="dialog" aria-label="命令面板">
          <input
            autoFocus
            placeholder="輸入命令或筆記名稱"
            onChange={async (e) => {
              setQuery(e.target.value);
              await exec("search", { query: e.target.value });
            }}
          />
          <button onClick={() => exec("createNote", { name: "未命名" }).then(() => setPalette(false))}>新筆記</button>
          <button onClick={() => exec("daily").then(() => setPalette(false))}>今日日記</button>
          <button onClick={() => exec("build").then(() => setPalette(false))}>生成網站</button>
          {hits.map((hit) => (
            <button
              key={hit.path}
              onClick={() => {
                open(hit.path);
                setPalette(false);
              }}
            >
              {hit.title}
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
