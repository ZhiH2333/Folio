import "./style.css";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import type { Site, Action } from "./api";
function App() {
  const [site, setSite] = useState<Site>();
  const [error, setError] = useState("");
  async function run(action: Action) {
    const result = await window.folio.run(action);
    setError(result.error || "");
    if (result.site) setSite(result.site);
  }
  return (
    <main className="welcome">
      <h1>Folio</h1>
      {site ? (
        <>
          <h2>{site.title}</h2>
          {site.posts.map((p) => (
            <p key={p.id}>{p.title}</p>
          ))}
          <button onClick={() => setSite(undefined)}>關閉站點</button>
        </>
      ) : (
        <>
          <p>選擇一個空資料夾，開始你的本機站點。</p>
          <div>
            <button className="primary" onClick={() => run("create")}>
              建立站點
            </button>{" "}
            <button onClick={() => run("open")}>開啟站點</button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
