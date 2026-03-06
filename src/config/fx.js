const SUPPORTED_CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'CAD',
  'AUD',
  'CHF',
  'BRL',
  'ZAR',
  'INR',
  'SGD',
  'HKD',
];

const FX_BASE = 'USD';

function isSupportedCurrency(code) {
  return SUPPORTED_CURRENCIES.includes(String(code || '').toUpperCase());
}

module.exports = {
  SUPPORTED_CURRENCIES,
  FX_BASE,
  isSupportedCurrency,
};

