const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/client');
const userRepository = require('../repositories/userRepository');
const walletRepository = require('../repositories/walletRepository');
const ledgerRepository = require('../repositories/ledgerRepository');
const paymentRepository = require('../repositories/paymentRepository');
const fxService = require('./fxService');
const fraudFlagRepository = require('../repositories/fraudFlagRepository');

const FRAUD_AMOUNT_THRESHOLD_MINOR = 10_000_000;

function formatPaymentResponse(p) {
  return {
    data: {
      paymentId: p.id,
      status: p.status,
      senderAmountMinor: Number(p.sender_amount_minor),
      receiverAmountMinor: Number(p.receiver_amount_minor),
      senderCurrency: p.sender_currency,
      receiverCurrency: p.receiver_currency,
      fxRate: p.fx_rate != null ? String(p.fx_rate) : undefined,
    },
  };
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function sendPayment(senderUserId, idempotencyKey, body) {
  const { receiverUserId, amountMinor, currency: senderCurrency } = body;
  if (!receiverUserId || amountMinor == null || !senderCurrency) {
    return { error: { code: 'VALIDATION_ERROR', message: 'receiverUserId, amountMinor, and currency are required' } };
  }
  const rid = String(receiverUserId).trim();
  if (!UUID_REGEX.test(rid)) {
    return { error: { code: 'VALIDATION_ERROR', message: 'receiverUserId must be the recipient\'s user ID (UUID). Use the other user\'s id from Signup/Login response (data.user.id), not your token.' } };
  }
  const amountMinorNum = Number(amountMinor);
  if (!Number.isInteger(amountMinorNum) || amountMinorNum <= 0) {
    return { error: { code: 'VALIDATION_ERROR', message: 'amountMinor must be a positive integer' } };
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const sender = await userRepository.findById(senderUserId);
    if (!sender) {
      await client.query('ROLLBACK');
      return { error: { code: 'NOT_FOUND', message: 'Sender user not found' } };
    }
    if (sender.status !== 'ACTIVE') {
      await client.query('ROLLBACK');
      return { error: { code: 'USER_FROZEN', message: 'Sender account is frozen' } };
    }

    const receiver = await userRepository.findById(rid);
    if (!receiver) {
      await client.query('ROLLBACK');
      return { error: { code: 'NOT_FOUND', message: 'Receiver user not found' } };
    }
    if (receiver.status !== 'ACTIVE') {
      await client.query('ROLLBACK');
      return { error: { code: 'USER_FROZEN', message: 'Receiver account is frozen' } };
    }

    const idempotencyScope = String(senderUserId);
    const existing = await paymentRepository.findByIdempotency(client, idempotencyScope, idempotencyKey);
    if (existing) {
      const sameRequest =
        String(existing.receiver_user_id) === rid &&
        Number(existing.sender_amount_minor) === amountMinorNum &&
        existing.sender_currency === senderCurrency;
      if (!sameRequest) {
        await client.query('ROLLBACK');
        return { error: { code: 'IDEMPOTENCY_REPLAY', message: 'Idempotency key reused with different payload' } };
      }
      await client.query('COMMIT');
      return formatPaymentResponse(existing);
    }

    const receiverCurrency = receiver.primary_currency || 'USD';

    const senderWallet = await walletRepository.findByUserAndCurrencyForUpdate(client, senderUserId, senderCurrency);
    if (!senderWallet) {
      await client.query('ROLLBACK');
      return { error: { code: 'NOT_FOUND', message: 'Sender wallet not found for currency' } };
    }

    const balance = await ledgerRepository.getBalanceFromLedger(client, senderWallet.id);
    if (balance < BigInt(amountMinorNum)) {
      await client.query('ROLLBACK');
      return { error: { code: 'INSUFFICIENT_FUNDS', message: 'Insufficient balance' } };
    }

    let fxRate = 1;
    let receiverAmountMinor = amountMinorNum;
    if (senderCurrency !== receiverCurrency) {
      const fxResult = await fxService.getRate(senderCurrency, receiverCurrency);
      if (fxResult.error) {
        await client.query('ROLLBACK');
        const msg =
          fxResult.error.code === 'NOT_FOUND'
            ? `FX rate unavailable for ${senderCurrency} -> ${receiverCurrency}`
            : fxResult.error.message;
        return { error: { code: 'VALIDATION_ERROR', message: msg } };
      }
      fxRate = Number(fxResult.data.rate);
      receiverAmountMinor = Math.floor(amountMinorNum * fxRate);
    }

    const paymentId = uuidv4();
    const referenceId = `pay-${paymentId}`;
    await paymentRepository.create(client, {
      id: paymentId,
      reference_id: referenceId,
      sender_user_id: senderUserId,
      receiver_user_id: rid,
      sender_currency: senderCurrency,
      receiver_currency: receiverCurrency,
      sender_amount_minor: amountMinorNum,
      receiver_amount_minor: receiverAmountMinor,
      fx_rate: fxRate,
      fx_fee_minor: 0,
      status: 'INITIATED',
      idempotency_key: idempotencyKey,
      idempotency_scope: idempotencyScope,
    });

    await paymentRepository.updateStatus(client, paymentId, 'AUTHORIZED');

    let receiverWallet = await walletRepository.findByUserAndCurrency(rid, receiverCurrency, client);
    if (!receiverWallet) {
      const { rows } = await client.query(
        `INSERT INTO wallet_accounts (user_id, currency, status) VALUES ($1, $2, 'OPEN') RETURNING *`,
        [rid, receiverCurrency]
      );
      receiverWallet = rows[0];
    }

    const refLedger = `ledger-${paymentId}`;
    await ledgerRepository.insert(client, {
      payment_id: paymentId,
      reference_id: refLedger + '-debit',
      debit_wallet_id: senderWallet.id,
      credit_wallet_id: null,
      amount_minor: amountMinorNum,
      currency: senderCurrency,
      entry_type: 'TRANSFER',
      status: 'POSTED',
    });
    await ledgerRepository.insert(client, {
      payment_id: paymentId,
      reference_id: refLedger + '-credit',
      debit_wallet_id: null,
      credit_wallet_id: receiverWallet.id,
      amount_minor: receiverAmountMinor,
      currency: receiverCurrency,
      entry_type: 'TRANSFER',
      status: 'POSTED',
    });

    await paymentRepository.updateStatus(client, paymentId, 'COMPLETED');

    if (amountMinorNum >= FRAUD_AMOUNT_THRESHOLD_MINOR) {
      await fraudFlagRepository.create(client, {
        payment_id: paymentId,
        flag_type: 'AMOUNT_THRESHOLD',
        severity: 'MEDIUM',
        reason: `Amount ${amountMinorNum} exceeds threshold`,
      });
    }

    await client.query('COMMIT');

    const payment = await paymentRepository.findById(paymentId);
    return formatPaymentResponse(payment);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function getPaymentById(paymentId, userId) {
  const payment = await paymentRepository.findById(paymentId);
  if (!payment) return { error: { code: 'NOT_FOUND', message: 'Payment not found' } };
  if (String(payment.sender_user_id) !== String(userId) && String(payment.receiver_user_id) !== String(userId)) {
    return { error: { code: 'FORBIDDEN', message: 'Not allowed to view this payment' } };
  }
  return { data: payment };
}

async function getTransactions(userId, limit, offset) {
  const payments = await paymentRepository.listForUser(userId, limit || 50, offset || 0);
  return { data: payments };
}

module.exports = { sendPayment, getPaymentById, getTransactions };
