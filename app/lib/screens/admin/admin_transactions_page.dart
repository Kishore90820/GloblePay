import 'package:flutter/material.dart';

import '../../api/api_client.dart';
import '../../theme/app_theme.dart';
import '../../utils/format.dart';

/// Admin: list all transactions (FLUTTER_MIGRATION.md 7.10).
class AdminTransactionsPage extends StatefulWidget {
  const AdminTransactionsPage({super.key});

  @override
  State<AdminTransactionsPage> createState() => _AdminTransactionsPageState();
}

class _AdminTransactionsPageState extends State<AdminTransactionsPage> {
  List<Map<String, dynamic>> _transactions = [];
  bool _loading = true;
  String? _error;
  static const int _pageSize = 100;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final res = await adminTransactions(limit: _pageSize, offset: 0);
      if (!mounted) return;
      setState(() {
        _transactions = (res['ok'] == true && res['data'] != null)
            ? (res['data'] as List<dynamic>).cast<Map<String, dynamic>>()
            : [];
        _loading = false;
      });
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e.toString();
          _loading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading && _transactions.isEmpty) {
      return const Center(child: CircularProgressIndicator(color: AppTheme.brand));
    }
    if (_error != null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(_error!, style: const TextStyle(color: AppTheme.error)),
            const SizedBox(height: 16),
            TextButton(onPressed: _load, child: const Text('Retry')),
          ],
        ),
      );
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text(
            'Admin — All transactions',
            style: TextStyle(
              color: AppTheme.text,
              fontSize: AppTheme.fontSize2xl,
              fontWeight: AppTheme.fontWeightBold,
            ),
          ),
          const SizedBox(height: AppTheme.gap4),
          if (_transactions.isEmpty)
            const Padding(
              padding: EdgeInsets.all(AppTheme.padding6),
              child: Text('No transactions', style: TextStyle(color: AppTheme.textBody)),
            )
          else
            ..._transactions.map((t) => _AdminTransactionTile(transaction: t)),
        ],
      ),
    );
  }
}

class _AdminTransactionTile extends StatelessWidget {
  const _AdminTransactionTile({required this.transaction});

  final Map<String, dynamic> transaction;

  @override
  Widget build(BuildContext context) {
    final id = transaction['id'] as String? ?? '';
    final senderId = transaction['sender_user_id'] as String?;
    final receiverId = transaction['receiver_user_id'] as String?;
    final senderAmount = transaction['sender_amount_minor'];
    final receiverAmount = transaction['receiver_amount_minor'];
    final senderCurrency = transaction['sender_currency'] as String? ?? 'USD';
    final receiverCurrency = transaction['receiver_currency'] as String? ?? 'USD';
    final status = transaction['status'] as String? ?? '';
    final created = transaction['created_at'] as String? ?? '';

    return Card(
      color: AppTheme.bgCard,
      margin: const EdgeInsets.only(bottom: AppTheme.gap2),
      child: ListTile(
        title: Text(
          truncateId(id),
          style: const TextStyle(color: AppTheme.text, fontSize: AppTheme.fontSizeSm),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              '${truncateId(senderId ?? '')} → ${truncateId(receiverId ?? '')}',
              style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeXs),
            ),
            Text(
              '${formatMinor(senderAmount, senderCurrency)} → ${formatMinor(receiverAmount, receiverCurrency)}',
              style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeXs),
            ),
            Text(
              '$status • ${formatRelativeTime(created)}',
              style: const TextStyle(color: AppTheme.textMuted, fontSize: AppTheme.fontSizeXs),
            ),
          ],
        ),
      ),
    );
  }
}
