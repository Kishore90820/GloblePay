const fxRateRepository = require('../repositories/fxRateRepository');
const { FX_BASE, isSupportedCurrency } = require('../config/fx');

async function getRates() {
  const rows = await fxRateRepository.getAllRates();
  return {
    data: rows.map((r) => ({
      base_currency: r.base_currency,
      quote_currency: r.quote_currency,
      rate: String(r.rate),
      effective_at: r.effective_at,
      source: r.source,
    })),
  };
}

async function getRate(fromCurrency, toCurrency) {
  const from = String(fromCurrency || '').toUpperCase();
  const to = String(toCurrency || '').toUpperCase();

  if (!isSupportedCurrency(from) || !isSupportedCurrency(to)) {
    return { error: { code: 'VALIDATION_ERROR', message: 'Unsupported currency code' } };
  }

  if (from === to) {
    return {
      data: {
        from,
        to,
        rate: '1',
        effective_at: new Date().toISOString(),
        source: 'POC_STATIC',
      },
    };
  }

  // Direct from base to quote or via base as an intermediate.
  async function latest(base, quote) {
    const row = await fxRateRepository.getLatestRate(base, quote);
    if (!row) return null;
    return {
      rate: Number(row.rate),
      effective_at: row.effective_at,
      source: row.source,
    };
  }

  if (from === FX_BASE && to !== FX_BASE) {
    const res = await latest(FX_BASE, to);
    if (!res) return { error: { code: 'NOT_FOUND', message: `No FX rate for ${from} -> ${to}` } };
    return {
      data: {
        from,
        to,
        rate: String(res.rate),
        effective_at: res.effective_at,
        source: res.source,
      },
    };
  }

  if (to === FX_BASE && from !== FX_BASE) {
    const res = await latest(FX_BASE, from);
    if (!res) return { error: { code: 'NOT_FOUND', message: `No FX rate for ${from} -> ${to}` } };
    const inverted = 1 / res.rate;
    return {
      data: {
        from,
        to,
        rate: String(inverted),
        effective_at: res.effective_at,
        source: res.source,
      },
    };
  }

  // Cross: from -> FX_BASE -> to
  const fromToBase = await latest(FX_BASE, from);
  const baseToTo = await latest(FX_BASE, to);
  if (!fromToBase || !baseToTo) {
    return {
      error: {
        code: 'NOT_FOUND',
        message: `No FX rate available for ${from} -> ${to}`,
      },
    };
  }
  // If FX_BASE -> X = rX, then X -> FX_BASE = 1/rX.
  const rateFromToBase = 1 / fromToBase.rate;
  const rateBaseToTo = baseToTo.rate;
  const crossRate = rateFromToBase * rateBaseToTo;
  const effectiveAt =
    new Date(fromToBase.effective_at) > new Date(baseToTo.effective_at)
      ? fromToBase.effective_at
      : baseToTo.effective_at;

  return {
    data: {
      from,
      to,
      rate: String(crossRate),
      effective_at: effectiveAt,
      source: baseToTo.source || fromToBase.source,
    },
  };
}

module.exports = { getRates, getRate };

