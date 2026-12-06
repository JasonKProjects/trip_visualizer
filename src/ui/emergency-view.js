import { escapeHtml, externalLinkHtml } from "../utils/html.js";

const telLinkHtml = (contact) =>
  `<a href="tel:${escapeHtml(contact.tel)}">${escapeHtml(contact.number)}</a>`;

const noteSpanHtml = (note) => (note ? `<span>${escapeHtml(note)}</span>` : "");

// Emergency section from trip.json "emergency": quick-dial numbers plus a
// collapsed full list.
export function emergencySectionHtml({ title, quick = [], contacts = [], links = [], note = "", checked_note: checkedNote = "" }) {
  const footnote = [note, checkedNote].filter(Boolean).map(escapeHtml).join(" ");
  return `
    <h2 class="essential-title">${escapeHtml(title ?? "Emergency")}</h2>
    <p class="emergency-quick">${quick.map(quickDialHtml).join("")}</p>
    <details class="essential-more">
      <summary>More emergency contacts</summary>
      <ul class="essential-list">${contacts.map(contactHtml).join("")}</ul>
      ${officialGuidesHtml(links)}
      <p class="essential-note">${footnote}</p>
    </details>`;
}

function quickDialHtml(contact) {
  return `<span class="emergency-quick-item">${escapeHtml(contact.label)} ${telLinkHtml(contact)}</span>`;
}

function contactHtml(contact) {
  const website = contact.url ? externalLinkHtml(contact.url, "Website", "essential-link") : "";
  return `
    <li><strong>${escapeHtml(contact.label)}</strong> · ${telLinkHtml(contact)}
      ${noteSpanHtml(contact.note)}
      ${website}
    </li>`;
}

function officialGuidesHtml(links) {
  if (!links.length) return "";
  return `<p class="essential-subtitle">Official guides</p><ul class="essential-list">${links.map(guideLinkHtml).join("")}</ul>`;
}

function guideLinkHtml(link) {
  const label = `<strong>${escapeHtml(link.label)}</strong>`;
  return `
    <li>${externalLinkHtml(link.url, label, "essential-link")}
      ${noteSpanHtml(link.note)}
    </li>`;
}
