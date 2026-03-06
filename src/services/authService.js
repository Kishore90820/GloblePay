const argon2 = require('argon2');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const ledgerRepository = require('../repositories/ledgerRepository');
const { pool } = require('../db/client');

const SIGNUP_SEED_AMOUNT_MINOR = 1_000_000;
const HANDLE_REGEX = /^[a-z0-9_]{3,32}$/;

async function signup(body) {
  const { email, password, phone, display_name, handle: rawHandle, country_code, primary_currency } = body;
  if (!email || !password) {
    return { error: { code: 'VALIDATION_ERROR', message: 'email and password are required' } };
  }
  if (!rawHandle || typeof rawHandle !== 'string') {
    return { error: { code: 'VALIDATION_ERROR', message: 'handle (username) is required' } };
  }
  const handle = String(rawHandle).trim().toLowerCase();
  if (!HANDLE_REGEX.test(handle)) {
    return { error: { code: 'VALIDATION_ERROR', message: 'handle must be 3–32 characters, only letters (a-z), numbers, and underscores' } };
  }
  if (country_code != null && country_code !== '' && String(country_code).trim().length !== 2) {
    return { error: { code: 'VALIDATION_ERROR', message: 'country_code must be 2 characters (e.g. US)' } };
  }
  if (primary_currency != null && primary_currency !== '' && String(primary_currency).trim().length !== 3) {
    return { error: { code: 'VALIDATION_ERROR', message: 'primary_currency must be 3 characters (e.g. USD)' } };
  }
  const existingEmail = await userRepository.findByEmail(email);
  if (existingEmail) {
    return { error: { code: 'CONFLICT', message: 'Email already registered' } };
  }
  const existingHandle = await userRepository.findByHandle(handle);
  if (existingHandle) {
    return { error: { code: 'CONFLICT', message: 'That username is already taken' } };
  }
  const password_hash = await argon2.hash(password, { type: argon2.argon2id });
  const user = await userRepository.create({
    email,
    phone: phone || null,
    display_name: display_name || null,
    handle,
    password_hash,
    country_code: country_code || null,
    primary_currency: primary_currency || 'USD',
  });
  const currency = user.primary_currency || 'USD';
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: walletRows } = await client.query(
      `INSERT INTO wallet_accounts (user_id, currency, status) VALUES ($1, $2, 'OPEN')
       ON CONFLICT (user_id, currency) DO UPDATE SET user_id = wallet_accounts.user_id RETURNING *`,
      [user.id, currency]
    );
    const wallet = walletRows[0];
    await ledgerRepository.insert(client, {
      payment_id: null,
      reference_id: `signup-seed-${user.id}`,
      debit_wallet_id: null,
      credit_wallet_id: wallet.id,
      amount_minor: SIGNUP_SEED_AMOUNT_MINOR,
      currency,
      entry_type: 'ADJUSTMENT',
      status: 'POSTED',
    });
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
  const token = jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  return {
    data: {
      user: {
        id: user.id,
        email: user.email,
        display_name: user.display_name,
        handle: user.handle,
        primary_currency: user.primary_currency,
        role: user.role,
      },
      accessToken: token,
    },
  };
}

async function login(body) {
  const { email, password } = body;
  if (!email || !password) {
    return { error: { code: 'VALIDATION_ERROR', message: 'email and password are required' } };
  }
  const user = await userRepository.findByEmail(email);
  if (!user) {
    return { error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' } };
  }
  if (user.status !== 'ACTIVE') {
    return { error: { code: 'USER_FROZEN', message: 'Account is frozen or closed' } };
  }
  const valid = await argon2.verify(user.password_hash, password);
  if (!valid) {
    return { error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' } };
  }
  const token = jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  return {
    data: {
      user: {
        id: user.id,
        email: user.email,
        display_name: user.display_name,
        handle: user.handle,
        primary_currency: user.primary_currency,
        role: user.role,
      },
      accessToken: token,
    },
  };
}

function me(user) {
  return {
    data: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      display_name: user.display_name,
      handle: user.handle,
      role: user.role,
      status: user.status,
      country_code: user.country_code,
      primary_currency: user.primary_currency,
      created_at: user.created_at,
    },
  };
}

async function getWallets(userId) {
  const wallets = await require('../repositories/walletRepository').findByUserId(userId);
  return { data: wallets.map((w) => ({ id: w.id, currency: w.currency, status: w.status })) };
}

async function getBalance(userId, currency) {
  const walletRepository = require('../repositories/walletRepository');
  const wallet = await walletRepository.findByUserAndCurrency(userId, currency);
  if (!wallet) {
    return { error: { code: 'NOT_FOUND', message: 'Wallet not found for currency' } };
  }
  const balance = await ledgerRepository.getBalanceFromLedger(null, wallet.id);
  return { data: { currency: wallet.currency, balanceMinor: balance.toString() } };
}

async function searchUsers(userId, query, limit = 10) {
  const list = await userRepository.search(query, limit, userId);
  return { data: list };
}

module.exports = { signup, login, me, getWallets, getBalance, searchUsers };
