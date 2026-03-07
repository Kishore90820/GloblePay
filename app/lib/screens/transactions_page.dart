import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../api/api_client.dart';
import '../auth/auth_notifier.dart';
import '../theme/app_theme.dart';
import '../utils/format.dart';

/// Activity / Transactions screen (FLUTTER_MIGRATION.md 7.6): pagination, filters, summary cards.
class TransactionsPage extends StatefulWidget {
  const TransactionsPage({super.key});

  @override
  State<TransactionsPage> createState() => _TransactionsPageState();
}

class _TransactionsPageState extends State<TransactionsPage> {
  static const int _pageSize = 20;

  List<Map<String, dynamic>> _transactions = [];
  List<Map<String, dynamic>> _friends = [];
  bool _loading = true;
  String? _error;
  int _offset = 0;
  bool _loadingMore = false;
  int _filterIndex = 0; // 0 All, 1 Sent, 2 Received
  int _lastFetchCount = 0;

  String get _currentUserId => context.read<AuthNotifier>().user?.id ?? '';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
      _offset = 0;
    });
    await _fetchPage(0, replace: true);
  }

  Future<void> _loadMore() async {
    if (_loadingMore || _transactions.length < _offset) return;
    setState(() => _loadingMore = true);
    await _fetchPage(_offset, replace: false);
    setState(() => _loadingMore = false);
  }

  Future<void> _fetchPage(int offset, {required bool replace}) async {
    try {
      final txRes = await transactionsList(limit: _pageSize, offset: offset);
      final friendsRes = await friendsList();
      if (!mounted) return;
      final list = (txRes['ok'] == true && txRes['data'] != null)
          ? (txRes['data'] as List<dynamic>).cast<Map<String, dynamic>>()
          : <Map<String, dynamic>>[];
      final friends = (friendsRes['ok'] == true && friendsRes['data'] != null)
          ? (friendsRes['data'] as List<dynamic>).cast<Map<String, dynamic>>()
          : <Map<String, dynamic>>[];
      setState(() {
        if (replace) {
          _transactions = list;
          _friends = friends;
        } else {
          _transactions = [..._transactions, ...list];
        }
        _lastFetchCount = list.length;
        _offset = _transactions.length;
        _loading = false;
      });
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e.toString();
          _loading = false;
          _loadingMore = false;
        });
      }
    }
  }

  List<Map<String, dynamic>> get _filteredTransactions {
    final uid = _currentUserId;
    if (uid.isEmpty) return _transactions;
    return switch (_filterIndex) {
      1 => _transactions.where((t) => t['sender_user_id'] == uid).toList(),
      2 => _transactions.where((t) => t['receiver_user_id'] == uid).toList(),
      _ => _transactions,
    };
  }

  @override
  Widget build(BuildContext context) {
    final uid = _currentUserId;
    int receivedSum = 0;
    int sentSum = 0;
    int receivedCount = 0;
    int sentCount = 0;
    for (final t in _transactions) {
      if (t['receiver_user_id'] == uid) {
        receivedCount++;
        receivedSum += int.tryParse(t['receiver_amount_minor']?.toString() ?? '0') ?? 0;
      }
      if (t['sender_user_id'] == uid) {
        sentCount++;
        sentSum += int.tryParse(t['sender_amount_minor']?.toString() ?? '0') ?? 0;
      }
    }
    String receivedCurrency = 'USD';
    String sentCurrency = 'USD';
    for (final t in _transactions) {
      if (t['receiver_user_id'] == uid) {
        final c = t['receiver_currency'] as String?;
        if (c != null && c.isNotEmpty) {
          receivedCurrency = c;
          break;
        }
      }
    }
    for (final t in _transactions) {
      if (t['sender_user_id'] == uid) {
        final c = t['sender_currency'] as String?;
        if (c != null && c.isNotEmpty) {
          sentCurrency = c;
          break;
        }
      }
    }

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

    final filtered = _filteredTransactions;
    final hasMore = _lastFetchCount >= _pageSize;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Center(
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: AppTheme.responsiveMaxWidth(context, AppTheme.containerActivity)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(
                'Activity',
                style: TextStyle(
                  color: AppTheme.text,
                  fontSize: AppTheme.fontSize2xl,
                  fontWeight: AppTheme.fontWeightBold,
                ),
              ),
              const SizedBox(height: AppTheme.gap4),
              Row(
                children: [
                  Expanded(
                    child: _SummaryCard(
                      title: 'Received',
                      amount: formatMinor(receivedSum, receivedCurrency),
                      count: receivedCount,
                      color: AppTheme.success,
                    ),
                  ),
                  const SizedBox(width: AppTheme.gap4),
                  Expanded(
                    child: _SummaryCard(
                      title: 'Sent',
                      amount: formatMinor(sentSum, sentCurrency),
                      count: sentCount,
                      color: AppTheme.brand,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppTheme.gap4),
              Row(
                children: [
                  ChoiceChip(
                    label: const Text('All'),
                    selected: _filterIndex == 0,
                    onSelected: (_) => setState(() => _filterIndex = 0),
                    selectedColor: AppTheme.brand.withValues(alpha: 0.2),
                  ),
                  const SizedBox(width: AppTheme.gap2),
                  ChoiceChip(
                    label: const Text('Sent'),
                    selected: _filterIndex == 1,
                    onSelected: (_) => setState(() => _filterIndex = 1),
                    selectedColor: AppTheme.brand.withValues(alpha: 0.2),
                  ),
                  const SizedBox(width: AppTheme.gap2),
                  ChoiceChip(
                    label: const Text('Received'),
                    selected: _filterIndex == 2,
                    onSelected: (_) => setState(() => _filterIndex = 2),
                    selectedColor: AppTheme.brand.withValues(alpha: 0.2),
                  ),
                ],
              ),
              const SizedBox(height: AppTheme.gap4),
              if (filtered.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(AppTheme.padding6),
                  child: Text(
                    'No transactions',
                    style: TextStyle(color: AppTheme.textBody),
                    textAlign: TextAlign.center,
                  ),
                )
              else
                ...filtered.map((t) => _TransactionTile(
                      transaction: t,
                      currentUserId: uid,
                      friends: _friends,
                    )),
              if (hasMore) ...[
                const SizedBox(height: AppTheme.gap4),
                Center(
                  child: _loadingMore
                      ? const CircularProgressIndicator(color: AppTheme.brand)
                      : TextButton(
                          onPressed: _loadMore,
                          child: const Text('Load more'),
                        ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _SummaryCard extends StatelessWidget {
  const _SummaryCard({
    required this.title,
    required this.amount,
    required this.count,
    required this.color,
  });

  final String title;
  final String amount;
  final int count;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Card(
      color: AppTheme.bgCard,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppTheme.radius2xl)),
      child: Padding(
        padding: const EdgeInsets.all(AppTheme.padding4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm)),
            const SizedBox(height: 4),
            Text(
              amount,
              style: TextStyle(color: color, fontSize: AppTheme.fontSizeLg, fontWeight: AppTheme.fontWeightBold),
            ),
            Text('$count transactions', style: const TextStyle(color: AppTheme.textMuted, fontSize: AppTheme.fontSizeXs)),
          ],
        ),
      ),
    );
  }
}

class _TransactionTile extends StatelessWidget {
  const _TransactionTile({
    required this.transaction,
    required this.currentUserId,
    required this.friends,
  });

  final Map<String, dynamic> transaction;
  final String currentUserId;
  final List<Map<String, dynamic>> friends;

  @override
  Widget build(BuildContext context) {
    final senderId = transaction['sender_user_id'] as String?;
    final receiverId = transaction['receiver_user_id'] as String?;
    final isSent = senderId == currentUserId;
    final otherId = isSent ? receiverId : senderId;
    final amountMinor = isSent ? transaction['sender_amount_minor'] : transaction['receiver_amount_minor'];
    final currency = isSent
        ? (transaction['sender_currency'] as String? ?? 'USD')
        : (transaction['receiver_currency'] as String? ?? 'USD');
    final created = transaction['created_at'] as String? ?? '';

    Map<String, dynamic>? other;
    if (otherId != null) {
      final list = friends.where((e) => e['id'] == otherId).toList();
      other = list.isNotEmpty ? list.first : null;
    }
    final otherName = other != null
        ? (other['display_name'] as String? ?? '@${other['handle'] ?? ''}')
        : truncateId(otherId ?? '');

    final initial = otherName.isNotEmpty ? otherName.substring(0, 1).toUpperCase() : '?';

    return Card(
      color: AppTheme.bgCard,
      margin: const EdgeInsets.only(bottom: AppTheme.gap2),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: AppTheme.bgSurface,
          child: Text(
            initial,
            style: const TextStyle(color: AppTheme.text, fontSize: AppTheme.fontSizeSm, fontWeight: AppTheme.fontWeightBold),
          ),
        ),
        title: Text(
          otherName,
          style: const TextStyle(color: AppTheme.text),
        ),
        subtitle: Text(
          formatRelativeTime(created),
          style: const TextStyle(color: AppTheme.textMuted, fontSize: AppTheme.fontSizeXs),
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(
              '${isSent ? '-' : '+'} ${formatMinor(amountMinor, currency)}',
              style: TextStyle(
                color: isSent ? AppTheme.brand : AppTheme.success,
                fontWeight: AppTheme.fontWeightMedium,
              ),
            ),
            Text(
              isSent ? 'sent' : 'received',
              style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeXs),
            ),
          ],
        ),
      ),
    );
  }
}
