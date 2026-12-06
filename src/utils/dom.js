// Creates an element with an optional class, accessible label and markup.
export function createElement(tagName, { className, label, html } = {}) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (label) element.setAttribute("aria-label", label);
  if (html) element.innerHTML = html;
  return element;
}

// Turns a markup string with one root element into that element.
export function htmlToElement(html) {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}
