const { pool } = require('./client');
const fxRateRepository = require('../repositories/fxRateRepository');

const FX_RATES = [
  { base_currency: 'USD', quote_currency: 'BRL', rate: 4.95 },
  { base_currency: 'USD', quote_currency: 'ZAR', rate: 18.5 },
  { base_currency: 'BRL', quote_currency: 'ZAR', rate: 3.74 },
];

async function seed() {
  const client = await pool.connect();
  try {
    for (const r of FX_RATES) {
      await fxRateRepository.insert(client, {
        ...r,
        effective_at: new Date(),
        source: 'POC_STATIC',
      });
    }
    console.log('Seeded FX rates:', FX_RATES.length);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
