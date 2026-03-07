import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../api/api_client.dart';
import '../auth/auth_notifier.dart';
import '../theme/app_theme.dart';
import '../utils/format.dart';

/// Settings / Profile screen (FLUTTER_MIGRATION.md 7.9): profile header, stats, recent activity, friends, preferences, logout.
class SettingsPage extends StatefulWidget {
  const SettingsPage({super.key});

  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  Map<String, dynamic>? _balance;
  List<dynamic> _transactions = [];
  List<dynamic> _friends = [];
  bool _loading = true;
  String? _error;
  bool _pushNotifications = true;
  bool _privateByDefault = false;

  static String _initial(String? s) {
    if (s == null || s.isEmpty) return '?';
    return s.substring(0, 1).toUpperCase();
  }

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
      final balanceRes = await meBalance();
      final txRes = await transactionsList(limit: 500, offset: 0);
      final friendsRes = await friendsList();
      if (!mounted) return;
      setState(() {
        _balance = (balanceRes['ok'] == true && balanceRes['data'] != null)
            ? balanceRes['data'] as Map<String, dynamic>
            : null;
        _transactions = (txRes['ok'] == true && txRes['data'] != null)
            ? txRes['data'] as List<dynamic>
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

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthNotifier>();
    final user = auth.user;
    if (user == null) return const SizedBox.shrink();

    if (_loading && _balance == null) {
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

    final currency = _balance?['currency'] as String? ?? user.primaryCurrency ?? 'USD';
    final balanceMinor = _balance?['balanceMinor']?.toString();
    final recentTxns = _transactions.take(5).toList();
    final topFriends = _friends.take(5).toList();
    final uid = user.id;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Center(
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: AppTheme.responsiveMaxWidth(context, AppTheme.containerNarrow)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  SizedBox(
                    width: 96,
                    height: 96,
                    child: Stack(
                      clipBehavior: Clip.none,
                      children: [
                        CircleAvatar(
                          radius: 48,
                          backgroundColor: AppTheme.bgSurface,
                          child: Text(
                            _initial(user.displayName ?? user.handle),
                            style: const TextStyle(
                              color: AppTheme.text,
                              fontSize: 36,
                              fontWeight: AppTheme.fontWeightBold,
                            ),
                          ),
                        ),
                        Positioned(
                          right: 0,
                          bottom: 0,
                          child: Container(
                            width: 24,
                            height: 24,
                            decoration: BoxDecoration(
                              gradient: AppTheme.brandGradient,
                              shape: BoxShape.circle,
                            ),
                            alignment: Alignment.center,
                            child: const Icon(Icons.check, color: AppTheme.text, size: 14),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: AppTheme.gap4),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          user.displayName ?? user.handle,
                          style: const TextStyle(
                            color: AppTheme.text,
                            fontSize: AppTheme.fontSizeXl,
                            fontWeight: AppTheme.fontWeightBold,
                          ),
                        ),
                        Text(
                          '@${user.handle}',
                          style: const TextStyle(color: AppTheme.textBody),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppTheme.gap6),
              Card(
                color: AppTheme.bgCard,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(AppTheme.radius2xl),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(AppTheme.padding4),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          children: [
                            Text(
                              balanceMinor != null ? formatMinor(balanceMinor, currency) : '—',
                              style: const TextStyle(
                                color: AppTheme.text,
                                fontWeight: AppTheme.fontWeightBold,
                              ),
                            ),
                            const Text('Balance', style: TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeXs)),
                          ],
                        ),
                      ),
                      Expanded(
                        child: Column(
                          children: [
                            Text(
                              '${_transactions.length}',
                              style: const TextStyle(
                                color: AppTheme.text,
                                fontWeight: AppTheme.fontWeightBold,
                              ),
                            ),
                            const Text('Transactions', style: TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeXs)),
                          ],
                        ),
                      ),
                      Expanded(
                        child: Column(
                          children: [
                            Text(
                              '${_friends.length}',
                              style: const TextStyle(
                                color: AppTheme.text,
                                fontWeight: AppTheme.fontWeightBold,
                              ),
                            ),
                            const Text('Friends', style: TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeXs)),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: AppTheme.gap6),
              const Text(
                'Recent activity',
                style: TextStyle(
                  color: AppTheme.text,
                  fontSize: AppTheme.fontSizeBase,
                  fontWeight: AppTheme.fontWeightBold,
                ),
              ),
              const SizedBox(height: AppTheme.gap2),
              if (recentTxns.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(AppTheme.padding4),
                  child: Text('No recent activity', style: TextStyle(color: AppTheme.textBody)),
                )
              else
                ...recentTxns.cast<Map<String, dynamic>>().map((t) {
                  final isSent = t['sender_user_id'] == uid;
                  final amountMinor = isSent ? t['sender_amount_minor'] : t['receiver_amount_minor'];
                  final cur = isSent ? (t['sender_currency'] as String?) : (t['receiver_currency'] as String?);
                  final created = t['created_at'] as String? ?? '';
                  return Padding(
                    padding: const EdgeInsets.only(bottom: AppTheme.gap2),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          formatRelativeTime(created),
                          style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm),
                        ),
                        Text(
                          '${isSent ? '-' : '+'} ${formatMinor(amountMinor, cur ?? 'USD')}',
                          style: TextStyle(
                            color: isSent ? AppTheme.brand : AppTheme.success,
                            fontSize: AppTheme.fontSizeSm,
                          ),
                        ),
                      ],
                    ),
                  );
                }),
              const SizedBox(height: AppTheme.gap6),
              const Text(
                'Friends',
                style: TextStyle(
                  color: AppTheme.text,
                  fontSize: AppTheme.fontSizeBase,
                  fontWeight: AppTheme.fontWeightBold,
                ),
              ),
              const SizedBox(height: AppTheme.gap2),
              if (topFriends.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(AppTheme.padding4),
                  child: Text('No friends yet', style: TextStyle(color: AppTheme.textBody)),
                )
              else
                Row(
                  children: topFriends.cast<Map<String, dynamic>>().map((f) {
                    final name = f['display_name'] ?? f['handle'] ?? '?';
                    final initial = name.toString().substring(0, 1).toUpperCase();
                    return Padding(
                      padding: const EdgeInsets.only(right: AppTheme.gap2),
                      child: Column(
                        children: [
                          CircleAvatar(
                            radius: 24,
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
                            width: 48,
                            child: Text(
                              name.toString(),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              textAlign: TextAlign.center,
                              style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeXs),
                            ),
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ),
              const SizedBox(height: AppTheme.gap6),
              const Text(
                'Preferences',
                style: TextStyle(
                  color: AppTheme.text,
                  fontSize: AppTheme.fontSizeBase,
                  fontWeight: AppTheme.fontWeightBold,
                ),
              ),
              const SizedBox(height: AppTheme.gap2),
              SwitchListTile(
                title: const Text('Push notifications', style: TextStyle(color: AppTheme.text)),
                value: _pushNotifications,
                onChanged: (v) => setState(() => _pushNotifications = v),
              ),
              SwitchListTile(
                title: const Text('Private by default', style: TextStyle(color: AppTheme.text)),
                value: _privateByDefault,
                onChanged: (v) => setState(() => _privateByDefault = v),
              ),
              const SizedBox(height: AppTheme.gap6),
              OutlinedButton(
                onPressed: () async {
                  await auth.logout();
                  if (context.mounted) context.go('/login');
                },
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppTheme.error,
                  side: const BorderSide(color: AppTheme.error),
                ),
                child: const Text('Log out'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
