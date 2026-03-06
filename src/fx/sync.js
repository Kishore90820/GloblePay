// Load env (including FX_API_KEY) explicitly from project .env.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const { pool } = require('../db/client');
const fxRateRepository = require('../repositories/fxRateRepository');
const { SUPPORTED_CURRENCIES, FX_BASE } = require('../config/fx');

async function fetchLatestRates() {
  const apiKey = process.env.FX_API_KEY;
  if (!apiKey) {
    throw new Error('FX_API_KEY is not set. Configure it in your .env file.');
  }

  // ExchangeRatesAPI format:
  // Base URL: http://api.exchangeratesapi.io/v1
  // Latest endpoint:
  //   /latest?access_key=YOUR_ACCESS_KEY&symbols=EUR,GBP,...
  // Free plans typically fix the base currency (e.g. EUR), so we request all
  // relevant symbols and normalize to FX_BASE in our own logic.
  const baseUrl =
    process.env.FX_API_BASE_URL ||
    'http://api.exchangeratesapi.io/v1';

  const symbols = SUPPORTED_CURRENCIES.join(',');
  const url = `${baseUrl}/latest?access_key=${encodeURIComponent(
    apiKey
  )}&symbols=${encodeURIComponent(symbols)}`;

  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`FX API request failed: ${res.status} ${res.statusText} - ${text}`);
  }
  const json = await res.json();

  if (!json || typeof json !== 'object' || !json.rates || typeof json.rates !== 'object') {
    throw new Error('FX API response missing "rates" object. Check provider docs or adjust sync.js.');
  }
  return json;
}

async function sync() {
  console.log('Starting FX sync for supported currencies:', SUPPORTED_CURRENCIES.join(', '));
  const client = await pool.connect();
  try {
    const { rates, base } = await fetchLatestRates();
    const apiBase = base || FX_BASE;
    const now = new Date();

    const baseToFxBase = rates[FX_BASE];
    if (!baseToFxBase || typeof baseToFxBase !== 'number' || !Number.isFinite(baseToFxBase) || baseToFxBase <= 0) {
      throw new Error(`FX API response missing usable rate for ${apiBase}->${FX_BASE}`);
    }

    const entries = Object.entries(rates).filter(([code, value]) => {
      return (
        SUPPORTED_CURRENCIES.includes(code) &&
        code !== FX_BASE && // we never need USD->USD
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value > 0
      );
    });

    if (entries.length === 0) {
      throw new Error('FX API returned no usable rates for the supported currencies.');
    }

    let count = 0;
    for (const [quote, rate] of entries) {
      // rates[code] is apiBase -> code, rates[FX_BASE] is apiBase -> FX_BASE.
      // We want FX_BASE -> quote, so:
      //   FX_BASE -> quote = (apiBase->quote) / (apiBase->FX_BASE)
      const normalizedRate = rate / baseToFxBase;
      await fxRateRepository.upsertLatest(client, {
        base_currency: FX_BASE,
        quote_currency: quote,
        rate: normalizedRate,
        effective_at: now,
        source: 'EXTERNAL_API',
      });
      count += 1;
    }

    console.log(`FX sync complete. Upserted ${count} rates with base ${FX_BASE} at ${now.toISOString()}.`);
  } finally {
    client.release();
    await pool.end();
  }
}

sync().catch((err) => {
  console.error('FX sync failed:', err.message || err);
  process.exit(1);
});

