import { fetchExchangeRate } from "../data/exchange-rates.js";
import { estimatedRangeHtml, liveRatesHtml, rateStatusHtml } from "./currency-legend-view.js";

// Home-to-local currency quick reference in the sidebar header, set by
// trip.json "currency".
export class CurrencyLegend {
  constructor(container, currency) {
    this.container = container;
    this.currency = currency;
  }

  async load() {
    const { home, local, fallback_range: fallbackRange } = this.currency;
    this.render(rateStatusHtml(this.currency, `Loading today’s ${home} → ${local} rate…`));
    const quote = await fetchExchangeRate(home, local);
    if (quote) this.render(liveRatesHtml(this.currency, quote));
    else if (fallbackRange) this.render(estimatedRangeHtml(this.currency, fallbackRange));
    else this.render(rateStatusHtml(this.currency, "Live rate unavailable right now. Refresh to try again."));
  }

  render(html) {
    this.container.innerHTML = html;
  }
}
