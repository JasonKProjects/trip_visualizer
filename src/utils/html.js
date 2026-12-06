const HTML_ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

// A link that opens in a new tab. `contentHtml` must already be escaped.
export function externalLinkHtml(url, contentHtml, className = "") {
  const classAttribute = className ? ` class="${className}"` : "";
  return `<a${classAttribute} href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${contentHtml}</a>`;
}
