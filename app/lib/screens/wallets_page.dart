import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../api/api_client.dart';
import '../auth/auth_notifier.dart';
import '../theme/app_theme.dart';
import '../utils/format.dart';

/// Wallets screen (FLUTTER_MIGRATION.md 7.7): balance card, Add Money | Withdraw, amount, wallets list.
class WalletsPage extends StatefulWidget {
  const WalletsPage({super.key});

  @override
  State<WalletsPage> createState() => _WalletsPageState();
}

class _WalletsPageState extends State<WalletsPage> {
  Map<String, dynamic>? _balance;
  List<dynamic> _wallets = [];
  bool _loading = true;
  String? _error;
  int _modeIndex = 0; // 0 Add Money, 1 Withdraw
  final _amountController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _amountController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final balanceRes = await meBalance();
      final walletsRes = await meWallets();
      if (!mounted) return;
      setState(() {
        _balance = (balanceRes['ok'] == true && balanceRes['data'] != null)
            ? balanceRes['data'] as Map<String, dynamic>
            : null;
        _wallets = (walletsRes['ok'] == true && walletsRes['data'] != null)
            ? walletsRes['data'] as List<dynamic>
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
    if (_loading) {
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

    final currency = _balance?['currency'] as String? ?? context.read<AuthNotifier>().user?.primaryCurrency ?? 'USD';
    final balanceMinor = _balance?['balanceMinor']?.toString();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Center(
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: AppTheme.responsiveMaxWidth(context, AppTheme.containerNarrow)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Card(
                color: AppTheme.bgCard,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(AppTheme.radius2xl),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(AppTheme.padding6),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'GlobePay Balance',
                        style: TextStyle(
                          color: AppTheme.textBody,
                          fontSize: AppTheme.fontSizeSm,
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
                      const SizedBox(height: AppTheme.gap2),
                      const Text(
                        'FDIC Insured • Instant transfers',
                        style: TextStyle(
                          color: AppTheme.textMuted,
                          fontSize: AppTheme.fontSizeXs,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: AppTheme.gap6),
              Row(
                children: [
                  Expanded(
                    child: ChoiceChip(
                      label: const Text('Add Money'),
                      selected: _modeIndex == 0,
                      onSelected: (_) => setState(() => _modeIndex = 0),
                      selectedColor: AppTheme.brand.withValues(alpha: 0.2),
                    ),
                  ),
                  const SizedBox(width: AppTheme.gap2),
                  Expanded(
                    child: ChoiceChip(
                      label: const Text('Withdraw'),
                      selected: _modeIndex == 1,
                      onSelected: (_) => setState(() => _modeIndex = 1),
                      selectedColor: AppTheme.brand.withValues(alpha: 0.2),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppTheme.gap4),
              const Text(
                'Amount to add',
                style: TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm),
              ),
              const SizedBox(height: AppTheme.gap2),
              TextField(
                controller: _amountController,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(hintText: '0.00'),
              ),
              const SizedBox(height: AppTheme.gap2),
              Row(
                children: [
                  _QuickAmountChip(label: '\$20', onTap: () => _amountController.text = '20'),
                  const SizedBox(width: AppTheme.gap2),
                  _QuickAmountChip(label: '\$50', onTap: () => _amountController.text = '50'),
                  const SizedBox(width: AppTheme.gap2),
                  _QuickAmountChip(label: '\$100', onTap: () => _amountController.text = '100'),
                  const SizedBox(width: AppTheme.gap2),
                  _QuickAmountChip(label: '\$200', onTap: () => _amountController.text = '200'),
                ],
              ),
              const SizedBox(height: AppTheme.gap6),
              const Text(
                'FUND FROM',
                style: TextStyle(
                  color: AppTheme.textBody,
                  fontSize: AppTheme.fontSizeXs,
                  fontWeight: AppTheme.fontWeightMedium,
                ),
              ),
              const SizedBox(height: AppTheme.gap2),
              OutlinedButton.icon(
                onPressed: () {},
                icon: const Icon(Icons.add, size: 18),
                label: const Text('Add payment method'),
              ),
              const SizedBox(height: AppTheme.gap6),
              FilledButton(
                onPressed: () {},
                child: const Text('+ Add'),
              ),
              if (_wallets.isNotEmpty) ...[
                const SizedBox(height: AppTheme.gap6),
                const Text(
                  'Your wallets',
                  style: TextStyle(
                    color: AppTheme.text,
                    fontSize: AppTheme.fontSizeBase,
                    fontWeight: AppTheme.fontWeightBold,
                  ),
                ),
                const SizedBox(height: AppTheme.gap3),
                ..._wallets.map((w) {
                  final cur = w['currency'] as String? ?? 'USD';
                  final status = w['status'] as String? ?? '';
                  return Card(
                    color: AppTheme.bgCard,
                    margin: const EdgeInsets.only(bottom: AppTheme.gap2),
                    child: ListTile(
                      title: Text(cur, style: const TextStyle(color: AppTheme.text)),
                      subtitle: status.isNotEmpty ? Text(status, style: const TextStyle(color: AppTheme.textBody)) : null,
                    ),
                  );
                }),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _QuickAmountChip extends StatelessWidget {
  const _QuickAmountChip({required this.label, required this.onTap});

  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ActionChip(
      label: Text(label),
      onPressed: onTap,
      backgroundColor: AppTheme.bgSurface,
    );
  }
}
