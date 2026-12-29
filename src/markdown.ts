import MarkdownIt from "markdown-it";

export const md = new MarkdownIt({ html: false, linkify: true, breaks: false });

md.inline.ruler.before("link", "wikilink", (state, silent) => {
  const start = state.pos;
  const embed = state.src.startsWith("![[", start);
  const open = embed ? start + 1 : start;
  if (!state.src.startsWith("[[", open)) return false;
  const end = state.src.indexOf("]]", open + 2);
  if (end < 0) return false;
  if (!silent) {
    const token = state.push(embed ? "wiki_embed" : "wikilink", "", 0);
    token.content = state.src.slice(open + 2, end);
    token.markup = embed ? "![[]]" : "[[]]";
  }
  state.pos = end + 2;
  return true;
});

md.renderer.rules.wikilink = (tokens, idx) => {
  const raw = tokens[idx].content;
  const [targetPart, alias] = raw.split("|");
  const target = targetPart.split("#")[0].trim();
  const label = (alias || targetPart).trim();
  return `<a class="wikilink" href="#/note/${encodeURIComponent(target)}" data-target="${escapeAttr(target)}">${escapeHtml(label)}</a>`;
};

md.renderer.rules.wiki_embed = (tokens, idx) => {
  const target = tokens[idx].content.split("|")[0].split("#")[0].trim();
  if (/\.(png|jpe?g|gif|webp)$/i.test(target))
    return `<img alt="${escapeAttr(target)}" src="${escapeAttr(target)}" />`;
  return `<section class="embed" data-target="${escapeAttr(target)}">嵌入 ${escapeHtml(target)}</section>`;
};

function escapeHtml(value: string) {
  return md.utils.escapeHtml(value);
}
function escapeAttr(value: string) {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

export function renderMarkdown(source: string) {
  const withCallouts = source.replace(
    /^> \[!([a-z]+)\]([+-])?[ \t]*(.*)$/gim,
    (_m, type, fold, title) =>
      `> **${title || type}**${fold === "-" ? "（摺疊）" : ""}`,
  );
  return md.render(withCallouts);
}

export function wordStats(text: string) {
  const chars = [...text].length;
  const words = (text.match(/[\p{L}\p{N}]+/gu) || []).length;
  const cjk = (text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu) || []).length;
  const minutes = Math.max(1, Math.round((words + cjk) / 400));
  return { chars, words: words + cjk, minutes };
}
