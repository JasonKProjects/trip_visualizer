import { escapeHtml, externalLinkHtml } from "../utils/html.js";

// `currency` is trip.json "currency":
//   { home, local, local_name, local_symbol, amounts, fallback_range }

const DEFAULT_AMOUNTS = [1, 10, 100, 500, 1000];
const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const updatedFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

const homeFormat = (home) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: home, maximumFractionDigits: 0 });

const localAmount = (currency, value) =>
  `${escapeHtml(currency.local_symbol ?? `${currency.local} `)}${escapeHtml(numberFormat.format(value))}`;

function titleHtml(currency, badge = "") {
  const title = `${currency.home} → ${currency.local_name ?? currency.local}`;
  return `<p class="fx-title">${escapeHtml(title)}${badge ? ` <span>${badge}</span>` : ""}</p>`;
}

// One column per home-currency amount; `localValues` lists the local
// line(s) under it.
function conversionGridHtml(currency, localValues) {
  const format = homeFormat(currency.home);
  const cells = (currency.amounts ?? DEFAULT_AMOUNTS).map((amount) => `
    <div class="fx-cell">
      <dt>${escapeHtml(format.format(amount))}</dt>
      ${localValues(amount).map((value) => `<dd>${localAmount(currency, value)}</dd>`).join("")}
    </div>`);
  return `<dl class="fx-grid">${cells.join("")}</dl>`;
}

export function rateStatusHtml(currency, message) {
  return `${titleHtml(currency)}<p class="fx-note" role="status">${escapeHtml(message)}</p>`;
}

export function liveRatesHtml(currency, { rate, updated, source }) {
  const one = escapeHtml(homeFormat(currency.home).format(1));
  const symbol = escapeHtml(currency.local_symbol ?? `${currency.local} `);
  const updatedText = Number.isNaN(updated.getTime()) ? "" : ` · updated ${updatedFormat.format(updated)}`;
  const credit = externalLinkHtml(source.link, `Rates by ${escapeHtml(source.name)}`);
  return `
    ${titleHtml(currency, `${one} = ${symbol}${escapeHtml(rate.toFixed(2))}`)}
    ${conversionGridHtml(currency, (amount) => [amount * rate])}
    <p class="fx-note">Market rate${escapeHtml(updatedText)} · ${credit}. Card and exchange-counter rates will be a little worse.</p>`;
}

// Shown only when every rate source fails: a planning range, not a quote.
export function estimatedRangeHtml(currency, [low, high]) {
  const one = escapeHtml(homeFormat(currency.home).format(1));
  const symbol = escapeHtml(currency.local_symbol ?? `${currency.local} `);
  return `
    ${titleHtml(currency, `${one} ≈ ${symbol}${low}–${high}`)}
    ${conversionGridHtml(currency, (amount) => [amount * low, amount * high])}
    <p class="fx-note" role="status">Live rate unavailable, so this is an estimated range of ${symbol}${low}–${high} per ${one}. Refresh to try again.</p>`;
}
