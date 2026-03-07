import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../api/api_client.dart';
import '../auth/auth_notifier.dart';
import '../theme/app_theme.dart';
import '../utils/format.dart';

/// Dashboard (FLUTTER_MIGRATION.md 7.3): balance card, Money In/Out, Activity feed, Quick Send, Recent.
class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});

  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  Map<String, dynamic>? _balance;
  List<dynamic> _transactions = [];
  List<dynamic> _friends = [];
  bool _loading = true;
  String? _error;
  int _activityTab = 0; // 0 = Friends, 1 = Global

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
    final auth = context.read<AuthNotifier>();
    final userId = auth.user?.id;
    if (userId == null) {
      setState(() => _loading = false);
      return;
    }
    try {
      final results = await Future.wait([
        meBalance(),
        meWallets(),
        transactionsList(limit: 15, offset: 0),
        friendsList(),
      ]);
      final balanceRes = results[0];
      final txnsRes = results[2];
      final friendsRes = results[3];

      if (!mounted) return;
      setState(() {
        _balance = balanceRes['ok'] == true ? balanceRes['data'] as Map<String, dynamic>? : null;
        _transactions = (txnsRes['ok'] == true && txnsRes['data'] != null)
            ? txnsRes['data'] as List<dynamic>
            : [];
        _friends = (friendsRes['ok'] == true && friendsRes['data'] != null)
            ? friendsRes['data'] as List<dynamic>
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

  String get _primaryCurrency =>
      context.read<AuthNotifier>().user?.primaryCurrency ?? 'USD';

  String get _username =>
      context.read<AuthNotifier>().user?.handle ?? '';

  String get _currentUserId =>
      context.read<AuthNotifier>().user?.id ?? '';

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Center(
        child: CircularProgressIndicator(color: AppTheme.brand),
      );
    }
    if (_error != null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(_error!, style: const TextStyle(color: AppTheme.error)),
            const SizedBox(height: 16),
            TextButton(
              onPressed: _load,
              child: const Text('Retry'),
            ),
          ],
        ),
      );
    }

    final screenWidth = MediaQuery.sizeOf(context).width;
    final horizontalPadding = AppTheme.padding4 * 2;
    final isWide = screenWidth >= 768;
    final maxContentWidth = isWide
        ? (screenWidth - horizontalPadding)
        : AppTheme.responsiveMaxWidth(context, AppTheme.containerDashboard, largeCap: 1400);

    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Center(
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: maxContentWidth),
          child: LayoutBuilder(
            builder: (context, constraints) {
              final isWideLayout = constraints.maxWidth >= 768;
              if (isWideLayout) {
                return Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      flex: 2,
                      child: _buildLeftColumn(),
                    ),
                    const SizedBox(width: AppTheme.gap6),
                    SizedBox(
                      width: constraints.maxWidth / 3,
                      child: _buildRightColumn(),
                    ),
                  ],
                );
              }
              return Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _buildLeftColumn(),
                  const SizedBox(height: AppTheme.gap6),
                  _buildRightColumn(),
                ],
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _buildLeftColumn() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _buildBalanceCard(),
        const SizedBox(height: AppTheme.gap4),
        _buildMoneyInOut(),
        const SizedBox(height: AppTheme.gap6),
        _buildActivityFeed(),
      ],
    );
  }

  Widget _buildBalanceCard() {
    final currency = _balance?['currency'] as String? ?? _primaryCurrency;
    final balanceMinor = _balance?['balanceMinor']?.toString();

    return Container(
      padding: const EdgeInsets.all(AppTheme.padding6),
      decoration: BoxDecoration(
        gradient: AppTheme.brandGradient,
        borderRadius: BorderRadius.circular(AppTheme.radius2xl),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Your Balance',
            style: TextStyle(
              color: AppTheme.text,
              fontSize: AppTheme.fontSizeSm,
              fontWeight: AppTheme.fontWeightMedium,
            ),
          ),
          const SizedBox(height: AppTheme.gap2),
          Text(
            balanceMinor != null ? formatMinor(balanceMinor, currency) : '—',
            style: const TextStyle(
              color: AppTheme.text,
              fontSize: AppTheme.fontSize3xl,
              fontWeight: AppTheme.fontWeightBold,
            ),
          ),
          Text(
            '@$_username',
            style: TextStyle(
              color: AppTheme.text.withValues(alpha: 0.9),
              fontSize: AppTheme.fontSizeSm,
            ),
          ),
          const SizedBox(height: AppTheme.gap4),
          Wrap(
            spacing: AppTheme.gap2,
            runSpacing: AppTheme.gap2,
            children: [
              FilledButton(
                onPressed: () => context.go('/send'),
                style: FilledButton.styleFrom(
                  backgroundColor: AppTheme.text,
                  foregroundColor: AppTheme.brandDark,
                ),
                child: const Text('Send'),
              ),
              OutlinedButton(
                onPressed: () => context.go('/send'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppTheme.text,
                  side: const BorderSide(color: AppTheme.text),
                ),
                child: const Text('Request'),
              ),
              OutlinedButton(
                onPressed: () => context.go('/wallets'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppTheme.text,
                  side: const BorderSide(color: AppTheme.text),
                ),
                child: const Text('Add Money'),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildMoneyInOut() {
    String? currentUserId = _currentUserId;
    if (currentUserId.isEmpty) currentUserId = null;

    int receivedSum = 0;
    int sentSum = 0;
    String receivedCurrency = _primaryCurrency;
    String sentCurrency = _primaryCurrency;
    for (final t in _transactions) {
      final senderId = t['sender_user_id'] as String?;
      final receiverId = t['receiver_user_id'] as String?;
      if (receiverId == currentUserId) {
        receivedSum += (int.tryParse(t['receiver_amount_minor']?.toString() ?? '') ?? 0);
        receivedCurrency = t['receiver_currency'] as String? ?? receivedCurrency;
      }
      if (senderId == currentUserId) {
        sentSum += (int.tryParse(t['sender_amount_minor']?.toString() ?? '') ?? 0);
        sentCurrency = t['sender_currency'] as String? ?? sentCurrency;
      }
    }

    return Row(
      children: [
        Expanded(
          child: _StatCard(
            title: 'Money In',
            amount: formatMinor(receivedSum, receivedCurrency),
            count: _transactions.where((t) => t['receiver_user_id'] == currentUserId).length,
            color: AppTheme.success,
          ),
        ),
        const SizedBox(width: AppTheme.gap4),
        Expanded(
          child: _StatCard(
            title: 'Money Out',
            amount: formatMinor(sentSum, sentCurrency),
            count: _transactions.where((t) => t['sender_user_id'] == currentUserId).length,
            color: AppTheme.brand,
          ),
        ),
      ],
    );
  }

  Widget _buildActivityFeed() {
    return Card(
      color: AppTheme.bgCard,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppTheme.radius2xl),
      ),
      child: Padding(
        padding: const EdgeInsets.all(AppTheme.padding4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Activity Feed',
              style: TextStyle(
                color: AppTheme.text,
                fontSize: AppTheme.fontSizeLg,
                fontWeight: AppTheme.fontWeightBold,
              ),
            ),
            const SizedBox(height: AppTheme.gap2),
            Row(
              children: [
                ChoiceChip(
                  label: const Text('Friends'),
                  selected: _activityTab == 0,
                  onSelected: (_) => setState(() => _activityTab = 0),
                  selectedColor: AppTheme.brand.withValues(alpha: 0.2),
                ),
                const SizedBox(width: AppTheme.gap2),
                ChoiceChip(
                  label: const Text('Global'),
                  selected: _activityTab == 1,
                  onSelected: (_) => setState(() => _activityTab = 1),
                  selectedColor: AppTheme.brand.withValues(alpha: 0.2),
                ),
              ],
            ),
            const SizedBox(height: AppTheme.gap4),
            if (_transactions.isEmpty)
              const Padding(
                padding: EdgeInsets.all(AppTheme.padding6),
                child: Text(
                  'No activity yet',
                  style: TextStyle(color: AppTheme.textBody),
                ),
              )
            else
              ...(_transactions.take(15).map((t) => _ActivityTile(
                    transaction: t as Map<String, dynamic>,
                    currentUserId: _currentUserId,
                    friends: _friends,
                  ))),
          ],
        ),
      ),
    );
  }

  Widget _buildRightColumn() {
    final friendList = _friends.map((e) {
      final id = e['id'] as String?;
      final displayName = e['display_name'] as String?;
      final handle = e['handle'] as String?;
      return _FriendItem(id: id ?? '', displayName: displayName, handle: handle ?? '');
    }).toList();
    final topFriends = friendList.take(5).toList();

    final recentUserIds = <String>{};
    for (final t in _transactions) {
      final sender = t['sender_user_id'] as String?;
      final receiver = t['receiver_user_id'] as String?;
      if (sender != null && sender != _currentUserId) recentUserIds.add(sender);
      if (receiver != null && receiver != _currentUserId) recentUserIds.add(receiver);
    }
    final recentList = recentUserIds.take(5).toList();
    final recentWithInfo = recentList.map((id) {
      final list = _friends.cast<Map<String, dynamic>>().where((e) => e['id'] == id).toList();
      final f = list.isNotEmpty ? list.first : null;
      return _FriendItem(
        id: id,
        displayName: f?['display_name'] as String?,
        handle: f?['handle'] as String? ?? truncateId(id),
      );
    }).toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Card(
          color: AppTheme.bgCard,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppTheme.radius2xl),
          ),
          child: Padding(
            padding: const EdgeInsets.all(AppTheme.padding4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Quick Send',
                  style: TextStyle(
                    color: AppTheme.text,
                    fontSize: AppTheme.fontSizeBase,
                    fontWeight: AppTheme.fontWeightBold,
                  ),
                ),
                const SizedBox(height: AppTheme.gap3),
                if (topFriends.isEmpty)
                  const Text(
                    'Add friends to send money quickly',
                    style: TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm),
                  )
                else
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                    children: topFriends.map((f) => _QuickSendAvatar(friend: f)).toList(),
                  ),
              ],
            ),
          ),
        ),
        const SizedBox(height: AppTheme.gap4),
        Card(
          color: AppTheme.bgCard,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppTheme.radius2xl),
          ),
          child: Padding(
            padding: const EdgeInsets.all(AppTheme.padding4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Recent',
                  style: TextStyle(
                    color: AppTheme.text,
                    fontSize: AppTheme.fontSizeBase,
                    fontWeight: AppTheme.fontWeightBold,
                  ),
                ),
                const SizedBox(height: AppTheme.gap3),
                if (recentWithInfo.isEmpty)
                  const Text(
                    'No recent contacts',
                    style: TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm),
                  )
                else
                  ...recentWithInfo.map((f) => Padding(
                        padding: const EdgeInsets.only(bottom: AppTheme.gap2),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              f.displayName ?? f.handle,
                              style: const TextStyle(color: AppTheme.textBody),
                            ),
                            TextButton(
                              onPressed: () => context.go('/send?preselected=${f.id}'),
                              child: const Text('Pay'),
                            ),
                          ],
                        ),
                      )),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _FriendItem {
  _FriendItem({required this.id, this.displayName, required this.handle});
  final String id;
  final String? displayName;
  final String handle;
}

class _QuickSendAvatar extends StatelessWidget {
  const _QuickSendAvatar({required this.friend});

  final _FriendItem friend;

  @override
  Widget build(BuildContext context) {
    final initial = (friend.displayName?.isNotEmpty == true
            ? friend.displayName!.substring(0, 1)
            : friend.handle.isNotEmpty
                ? friend.handle.substring(0, 1)
                : '?')
        .toUpperCase();
    return InkWell(
      onTap: () => context.go('/send?preselected=${friend.id}'),
      borderRadius: BorderRadius.circular(AppTheme.radiusFull),
      child: Column(
        children: [
          CircleAvatar(
            radius: 28,
            backgroundColor: AppTheme.bgSurface,
            child: Text(
              initial,
              style: const TextStyle(
                color: AppTheme.text,
                fontWeight: AppTheme.fontWeightBold,
              ),
            ),
          ),
          const SizedBox(height: 4),
          SizedBox(
            width: 56,
            child: Text(
              friend.displayName ?? '@${friend.handle}',
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              textAlign: TextAlign.center,
              style: const TextStyle(
                color: AppTheme.textBody,
                fontSize: AppTheme.fontSizeXs,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({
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
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppTheme.radius2xl),
      ),
      child: Padding(
        padding: const EdgeInsets.all(AppTheme.padding4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              title,
              style: const TextStyle(
                color: AppTheme.textBody,
                fontSize: AppTheme.fontSizeSm,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              amount,
              style: TextStyle(
                color: color,
                fontSize: AppTheme.fontSizeLg,
                fontWeight: AppTheme.fontWeightBold,
              ),
            ),
            Text(
              '$count transactions',
              style: const TextStyle(
                color: AppTheme.textMuted,
                fontSize: AppTheme.fontSizeXs,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ActivityTile extends StatelessWidget {
  const _ActivityTile({
    required this.transaction,
    required this.currentUserId,
    required this.friends,
  });

  final Map<String, dynamic> transaction;
  final String currentUserId;
  final List<dynamic> friends;

  @override
  Widget build(BuildContext context) {
    final senderId = transaction['sender_user_id'] as String?;
    final receiverId = transaction['receiver_user_id'] as String?;
    final isSent = senderId == currentUserId;
    final otherId = isSent ? receiverId : senderId;
    final amountMinor = isSent
        ? transaction['sender_amount_minor']
        : transaction['receiver_amount_minor'];
    final currency = isSent
        ? (transaction['sender_currency'] as String? ?? 'USD')
        : (transaction['receiver_currency'] as String? ?? 'USD');
    final created = transaction['created_at'] as String? ?? '';

    Map<String, dynamic>? other;
    if (otherId != null) {
      final list = friends.cast<Map<String, dynamic>>().where((e) => e['id'] == otherId).toList();
      other = list.isNotEmpty ? list.first : null;
    }
    final name = other != null
        ? (other['display_name'] as String? ?? '@${other['handle'] ?? ''}')
        : 'Someone';

    final initial = name.isNotEmpty ? name.substring(0, 1).toUpperCase() : '?';

    return Padding(
      padding: const EdgeInsets.only(bottom: AppTheme.gap3),
      child: Row(
        children: [
          CircleAvatar(
            radius: 20,
            backgroundColor: AppTheme.bgSurface,
            child: Text(
              initial,
              style: const TextStyle(
                color: AppTheme.text,
                fontSize: AppTheme.fontSizeSm,
                fontWeight: AppTheme.fontWeightBold,
              ),
            ),
          ),
          const SizedBox(width: AppTheme.gap3),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  isSent ? 'You paid $name' : '$name paid you',
                  style: const TextStyle(
                    color: AppTheme.text,
                    fontSize: AppTheme.fontSizeSm,
                  ),
                ),
                Text(
                  formatRelativeTime(created),
                  style: const TextStyle(
                    color: AppTheme.textMuted,
                    fontSize: AppTheme.fontSizeXs,
                  ),
                ),
              ],
            ),
          ),
          Flexible(
            child: Text(
              '${isSent ? '-' : '+'} ${formatMinor(amountMinor, currency)}',
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                color: isSent ? AppTheme.brand : AppTheme.success,
                fontSize: AppTheme.fontSizeSm,
                fontWeight: AppTheme.fontWeightMedium,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
