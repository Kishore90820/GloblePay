const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/client');
const userRepository = require('../repositories/userRepository');
const paymentRepository = require('../repositories/paymentRepository');
const walletRepository = require('../repositories/walletRepository');
const ledgerRepository = require('../repositories/ledgerRepository');
const adminAuditLogRepository = require('../repositories/adminAuditLogRepository');

async function freezeUser(adminUserId, targetUserId) {
  const target = await userRepository.findById(targetUserId);
  if (!target) return { error: { code: 'NOT_FOUND', message: 'User not found' } };
  if (target.status === 'FROZEN') return { error: { code: 'CONFLICT', message: 'User already frozen' } };
  const updated = await userRepository.updateStatus(targetUserId, 'FROZEN');
  await adminAuditLogRepository.create(null, {
    admin_user_id: adminUserId,
    action_type: 'FREEZE_USER',
    target_type: 'USER',
    target_id: targetUserId,
    metadata: {},
  });
  return { data: { id: updated.id, status: updated.status } };
}

async function unfreezeUser(adminUserId, targetUserId) {
  const target = await userRepository.findById(targetUserId);
  if (!target) return { error: { code: 'NOT_FOUND', message: 'User not found' } };
  if (target.status !== 'FROZEN') return { error: { code: 'CONFLICT', message: 'User is not frozen' } };
  const updated = await userRepository.updateStatus(targetUserId, 'ACTIVE');
  await adminAuditLogRepository.create(null, {
    admin_user_id: adminUserId,
    action_type: 'UNFREEZE_USER',
    target_type: 'USER',
    target_id: targetUserId,
    metadata: {},
  });
  return { data: { id: updated.id, status: updated.status } };
}

async function reversePayment(adminUserId, paymentId) {
  const payment = await paymentRepository.findById(paymentId);
  if (!payment) return { error: { code: 'NOT_FOUND', message: 'Payment not found' } };
  if (payment.status !== 'COMPLETED') {
    return { error: { code: 'CONFLICT', message: 'Only COMPLETED payments can be reversed' } };
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const reversalPaymentId = uuidv4();
    const referenceId = `rev-${reversalPaymentId}`;
    await paymentRepository.create(client, {
      id: reversalPaymentId,
      reference_id: referenceId,
      sender_user_id: payment.receiver_user_id,
      receiver_user_id: payment.sender_user_id,
      sender_currency: payment.receiver_currency,
      receiver_currency: payment.sender_currency,
      sender_amount_minor: payment.receiver_amount_minor,
      receiver_amount_minor: payment.sender_amount_minor,
      fx_rate: payment.fx_rate,
      fx_fee_minor: 0,
      status: 'COMPLETED',
      idempotency_key: `admin-reverse-${paymentId}`,
      idempotency_scope: `admin-reverse-${paymentId}`,
    });

    const senderWallet = await walletRepository.findByUserAndCurrency(
      payment.receiver_user_id,
      payment.receiver_currency,
      client
    );
    const receiverWallet = await walletRepository.findByUserAndCurrency(
      payment.sender_user_id,
      payment.sender_currency,
      client
    );
    if (!senderWallet || !receiverWallet) {
      await client.query('ROLLBACK');
      return { error: { code: 'INTERNAL_ERROR', message: 'Wallet not found for reversal' } };
    }

    await ledgerRepository.insert(client, {
      payment_id: reversalPaymentId,
      reference_id: `${referenceId}-debit`,
      debit_wallet_id: senderWallet.id,
      credit_wallet_id: null,
      amount_minor: Number(payment.receiver_amount_minor),
      currency: payment.receiver_currency,
      entry_type: 'REVERSAL',
      status: 'POSTED',
    });
    await ledgerRepository.insert(client, {
      payment_id: reversalPaymentId,
      reference_id: `${referenceId}-credit`,
      debit_wallet_id: null,
      credit_wallet_id: receiverWallet.id,
      amount_minor: Number(payment.sender_amount_minor),
      currency: payment.sender_currency,
      entry_type: 'REVERSAL',
      status: 'POSTED',
    });

    await adminAuditLogRepository.create(client, {
      admin_user_id: adminUserId,
      action_type: 'REVERSE_PAYMENT',
      target_type: 'PAYMENT',
      target_id: paymentId,
      metadata: { reversal_payment_id: reversalPaymentId },
    });

    await client.query('COMMIT');
    const reversal = await paymentRepository.findById(reversalPaymentId);
    return {
      data: {
        reversalPaymentId: reversal.id,
        originalPaymentId: paymentId,
        status: 'COMPLETED',
      },
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function listAdminTransactions(limit, offset) {
  const payments = await paymentRepository.listAll(limit || 100, offset || 0);
  return { data: payments };
}

async function listFraudFlags(limit, offset) {
  const flags = await require('../repositories/fraudFlagRepository').listAll(limit || 100, offset || 0);
  return { data: flags };
}

module.exports = {
  freezeUser,
  unfreezeUser,
  reversePayment,
  listAdminTransactions,
  listFraudFlags,
};
