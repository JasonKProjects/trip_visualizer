// Free, keyless sources. Both publish about once a day; each page load asks
// for the newest published rate instead of using a cached copy.
const RATE_SOURCES = [
  {
    name: "ExchangeRate-API",
    url: (home) => `https://open.er-api.com/v6/latest/${home}`,
    link: "https://www.exchangerate-api.com",
    read: (data, local) => data?.result === "success" && {
      rate: data.rates?.[local],
      updated: new Date(data.time_last_update_unix * 1000)
    }
  },
  {
    name: "Frankfurter (ECB)",
    url: (home, local) => `https://api.frankfurter.dev/v1/latest?base=${home}&symbols=${local}`,
    link: "https://frankfurter.dev",
    read: (data, local) => ({
      rate: data?.rates?.[local],
      updated: new Date(`${data?.date}T12:00:00Z`)
    })
  }
];

// Units of `local` currency per 1 unit of `home` currency (ISO codes such
// as "USD", "EUR"). Tries each source in order. Resolves to
// { rate, updated, source } or null.
export async function fetchExchangeRate(home, local) {
  for (const source of RATE_SOURCES) {
    const quote = await fetchQuote(source, home, local);
    if (quote) return { ...quote, source };
  }
  return null;
}

async function fetchQuote(source, home, local) {
  try {
    const response = await fetch(source.url(home, local), { cache: "no-store" });
    if (!response.ok) return null;
    const quote = source.read(await response.json(), local);
    return isValidQuote(quote) ? quote : null;
  } catch (error) {
    console.warn(`Exchange rate unavailable from ${source.name}.`, error);
    return null;
  }
}

function isValidQuote(quote) {
  return Boolean(quote) && Number.isFinite(quote.rate) && quote.rate > 0;
}
