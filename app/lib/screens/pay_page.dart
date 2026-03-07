import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:uuid/uuid.dart';

import '../api/api_client.dart';
import '../auth/auth_notifier.dart';
import '../config/constants.dart';
import '../theme/app_theme.dart';
import '../utils/format.dart';

/// Pay screen with Send | Request tabs (FLUTTER_MIGRATION.md 7.4).
class PayPage extends StatefulWidget {
  const PayPage({super.key});

  @override
  State<PayPage> createState() => _PayPageState();
}

class _PayPageState extends State<PayPage> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final _searchController = TextEditingController();
  Timer? _searchDebounce;
  List<Map<String, dynamic>> _friends = [];
  List<Map<String, dynamic>> _searchResults = [];
  bool _searching = false;
  Map<String, dynamic>? _selectedRecipient;
  final _amountController = TextEditingController();
  String _currency = 'USD';
  bool _sending = false;
  String? _sendError;
  Map<String, dynamic>? _successData;
  String? _preselectedId;
  bool _currencySynced = false;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _loadFriends();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final id = GoRouterState.of(context).uri.queryParameters['preselected'];
    if (id != null && id != _preselectedId) {
      _preselectedId = id;
      _applyPreselected();
    }
  }

  void _applyPreselected() {
    if (_preselectedId == null || _selectedRecipient != null) return;
    for (final f in _friends) {
      if (f['id'] == _preselectedId) {
        setState(() => _selectedRecipient = f);
        return;
      }
    }
  }

  Future<void> _loadFriends() async {
    final res = await friendsList();
    if (!mounted) return;
    if (res['ok'] == true && res['data'] != null) {
      setState(() {
        _friends = (res['data'] as List<dynamic>).cast<Map<String, dynamic>>();
        _applyPreselected();
      });
    }
  }

  void _onSearchChanged(String q) {
    _searchDebounce?.cancel();
    if (q.trim().isEmpty) {
      setState(() {
        _searchResults = [];
        _searching = false;
      });
      return;
    }
    setState(() => _searching = true);
    _searchDebounce = Timer(const Duration(milliseconds: 300), () async {
      final res = await usersSearch(q.trim(), limit: 10);
      if (!mounted) return;
      setState(() {
        _searching = false;
        _searchResults = (res['ok'] == true && res['data'] != null)
            ? (res['data'] as List<dynamic>).cast<Map<String, dynamic>>()
            : [];
      });
    });
  }

  @override
  void dispose() {
    _searchDebounce?.cancel();
    _searchController.dispose();
    _amountController.dispose();
    _tabController.dispose();
    super.dispose();
  }

  String get _primaryCurrency =>
      context.read<AuthNotifier>().user?.primaryCurrency ?? 'USD';

  int get _sendStep {
    if (_successData != null) return 3;
    if (_selectedRecipient != null) return 2;
    return 1;
  }

  @override
  Widget build(BuildContext context) {
    if (!_currencySynced) {
      _currencySynced = true;
      final primary = _primaryCurrency;
      if (primary.isNotEmpty && _currency != primary) {
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted) setState(() => _currency = primary);
        });
      }
    }
    return Scaffold(
      backgroundColor: AppTheme.bg,
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: BoxConstraints(maxWidth: AppTheme.responsiveMaxWidth(context, AppTheme.containerNarrow)),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: AppTheme.padding4),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const SizedBox(height: AppTheme.padding4),
                  const Text(
                    'Pay',
                  style: TextStyle(
                    color: AppTheme.text,
                    fontSize: AppTheme.fontSize2xl,
                    fontWeight: AppTheme.fontWeightBold,
                  ),
                ),
                const SizedBox(height: AppTheme.gap2),
                TabBar(
                  controller: _tabController,
                  labelColor: AppTheme.brand,
                  unselectedLabelColor: AppTheme.textBody,
                  indicatorColor: AppTheme.brand,
                  tabs: const [
                    Tab(text: 'Send'),
                    Tab(text: 'Request'),
                  ],
                ),
                Expanded(
                  child: TabBarView(
                    controller: _tabController,
                    children: [
                      _buildSendTab(),
                      _buildRequestTab(),
                    ],
                  ),
                ),
              ],
            ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildSendTab() {
    if (_successData != null) return _buildSuccessCard();
    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _buildStepIndicator(),
          const SizedBox(height: AppTheme.gap4),
          if (_selectedRecipient == null) ...[
            TextField(
              controller: _searchController,
              onChanged: _onSearchChanged,
              decoration: const InputDecoration(
                hintText: 'Search friends...',
                prefixIcon: Icon(Icons.search, color: AppTheme.textBody),
              ),
            ),
            const SizedBox(height: AppTheme.gap3),
            if (_searching)
              const Center(child: CircularProgressIndicator(color: AppTheme.brand))
            else
              _buildRecipientList(),
          ] else ...[
            _buildSelectedRecipientChip(),
            const SizedBox(height: AppTheme.gap4),
            Text(
              'Amount',
              style: TextStyle(
                color: AppTheme.textBody,
                fontSize: AppTheme.fontSizeSm,
              ),
            ),
            const SizedBox(height: AppTheme.gap2),
            TextField(
              controller: _amountController,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                hintText: '0.00',
                prefixText: ' ',
              ),
            ),
            const SizedBox(height: AppTheme.gap4),
            DropdownButtonFormField<String>(
              value: _currency,
              decoration: const InputDecoration(labelText: 'Currency'),
              items: supportedCurrencies
                  .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                  .toList(),
              onChanged: (v) => setState(() => _currency = v ?? _currency),
            ),
            if (_sendError != null) ...[
              const SizedBox(height: AppTheme.gap2),
              Text(
                _sendError!,
                style: const TextStyle(color: AppTheme.error, fontSize: AppTheme.fontSizeSm),
              ),
            ],
            const SizedBox(height: AppTheme.gap6),
            FilledButton(
              onPressed: _sending ? null : _doSend,
              child: _sending
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2, color: AppTheme.text),
                    )
                  : const Text('Send'),
            ),
            TextButton(
              onPressed: () => setState(() {
                _selectedRecipient = null;
                _amountController.clear();
                _sendError = null;
              }),
              child: const Text('Change recipient'),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildStepIndicator() {
    final step = _sendStep;
    return Row(
      children: [
        _StepChip(label: 'Select', active: step >= 1, done: step > 1),
        const SizedBox(width: AppTheme.gap2),
        _StepChip(label: 'Amount', active: step >= 2, done: step > 2),
        const SizedBox(width: AppTheme.gap2),
        _StepChip(label: 'Confirm', active: step >= 3, done: step > 3),
      ],
    );
  }

  Widget _buildRecipientList() {
    final list = _searchController.text.trim().isEmpty ? _friends : _searchResults;
    if (list.isEmpty) {
      return Padding(
        padding: const EdgeInsets.all(AppTheme.padding6),
        child: Text(
          _searchController.text.trim().isEmpty
              ? 'No friends yet. Add friends to send money.'
              : 'No results.',
          style: const TextStyle(color: AppTheme.textBody),
        ),
      );
    }
    return Column(
      children: list.map((u) => _RecipientTile(
            user: u,
            onTap: () => setState(() => _selectedRecipient = u),
          )).toList(),
    );
  }

  Widget _buildSelectedRecipientChip() {
    final name = _selectedRecipient?['display_name'] ?? _selectedRecipient?['handle'] ?? '?';
    final handle = _selectedRecipient?['handle'] ?? '';
    return InkWell(
      onTap: () => setState(() => _selectedRecipient = null),
      borderRadius: BorderRadius.circular(AppTheme.radiusXl),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: AppTheme.padding4, vertical: AppTheme.padding3),
        decoration: BoxDecoration(
          color: AppTheme.bgSurface,
          borderRadius: BorderRadius.circular(AppTheme.radiusXl),
        ),
        child: Row(
          children: [
            CircleAvatar(
              radius: 20,
              backgroundColor: AppTheme.brand.withValues(alpha: 0.3),
              child: Text(
                (name.toString().isNotEmpty ? name.toString().substring(0, 1) : '?').toUpperCase(),
                style: const TextStyle(color: AppTheme.text, fontWeight: AppTheme.fontWeightBold),
              ),
            ),
            const SizedBox(width: AppTheme.gap3),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(name.toString(), style: const TextStyle(color: AppTheme.text)),
                  if (handle.isNotEmpty) Text('@$handle', style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm)),
                ],
              ),
            ),
            const Icon(Icons.close, color: AppTheme.textBody, size: 20),
          ],
        ),
      ),
    );
  }

  Future<void> _doSend() async {
    final recipient = _selectedRecipient;
    if (recipient == null) return;
    final receiverUserId = recipient['id'] as String?;
    if (receiverUserId == null) return;
    final amountStr = _amountController.text.trim();
    final amount = double.tryParse(amountStr);
    if (amount == null || amount <= 0) {
      setState(() => _sendError = 'Enter a valid amount');
      return;
    }
    setState(() {
      _sendError = null;
      _sending = true;
    });
    final amountMinor = (amount * 100).round();
    final idempotencyKey = const Uuid().v4();
    final res = await paymentsSend({
      'receiverUserId': receiverUserId,
      'amountMinor': amountMinor,
      'currency': _currency,
    }, idempotencyKey);
    if (!mounted) return;
    setState(() => _sending = false);
    if (res['ok'] == true && res['data'] != null) {
      setState(() => _successData = res['data'] as Map<String, dynamic>);
    } else {
      final err = res['error'] as Map<String, dynamic>?;
      setState(() => _sendError = err?['message'] as String? ?? 'Send failed');
    }
  }

  Widget _buildSuccessCard() {
    final d = _successData!;
    final paymentId = d['paymentId'] as String? ?? '';
    final senderAmountMinor = d['senderAmountMinor'];
    final receiverAmountMinor = d['receiverAmountMinor'];
    final senderCurrency = d['senderCurrency'] as String? ?? _currency;
    final receiverCurrency = d['receiverCurrency'] as String? ?? senderCurrency;
    final fxRate = d['fxRate'] as String?;
    final sameCurrency = senderCurrency == receiverCurrency;
    return Padding(
      padding: const EdgeInsets.all(AppTheme.padding6),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Icon(Icons.check_circle, color: AppTheme.success, size: 64),
          const SizedBox(height: AppTheme.gap4),
          const Text('Payment sent', style: TextStyle(color: AppTheme.text, fontSize: AppTheme.fontSizeXl, fontWeight: AppTheme.fontWeightBold)),
          if (paymentId.isNotEmpty)
            Text('ID: ${truncateId(paymentId)}', style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm)),
          const SizedBox(height: AppTheme.gap4),
          Card(
            color: AppTheme.bgCard,
            child: Padding(
              padding: const EdgeInsets.all(AppTheme.padding4),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('You sent: ${formatMinor(senderAmountMinor, senderCurrency)}', style: const TextStyle(color: AppTheme.text)),
                  Text('They received: ${formatMinor(receiverAmountMinor, receiverCurrency)}', style: const TextStyle(color: AppTheme.text)),
                  if (!sameCurrency && fxRate != null)
                    Text('FX rate: $fxRate', style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm)),
                ],
              ),
            ),
          ),
          const SizedBox(height: AppTheme.gap6),
          FilledButton(
            onPressed: () => setState(() {
              _successData = null;
              _selectedRecipient = null;
              _amountController.clear();
              _sendError = null;
            }),
            child: const Text('Send another'),
          ),
        ],
      ),
    );
  }

  Widget _buildRequestTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          TextField(
            readOnly: true,
            decoration: const InputDecoration(
              hintText: 'Who do you want to charge?',
              prefixIcon: Icon(Icons.search, color: AppTheme.textBody),
            ),
          ),
          const SizedBox(height: AppTheme.gap4),
          if (_friends.isEmpty)
            const Padding(
              padding: EdgeInsets.all(AppTheme.padding6),
              child: Text('No friends yet.', style: TextStyle(color: AppTheme.textBody)),
            )
          else
            ..._friends.map((u) => _RequestFriendTile(
                  user: u,
                  onTap: () => _showRequestNotAvailable(context),
                )),
        ],
      ),
    );
  }

  void _showRequestNotAvailable(BuildContext context) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Request money'),
        content: const Text(
          'Request money is not yet available. Use Send to transfer, or ask them to send to you.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }
}

class _StepChip extends StatelessWidget {
  const _StepChip({required this.label, required this.active, required this.done});

  final String label;
  final bool active;
  final bool done;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: AppTheme.padding3, vertical: AppTheme.padding2),
      decoration: BoxDecoration(
        color: done ? AppTheme.success.withValues(alpha: 0.2) : (active ? AppTheme.brand.withValues(alpha: 0.2) : AppTheme.bgSurface),
        borderRadius: BorderRadius.circular(AppTheme.radiusXl),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: done ? AppTheme.success : (active ? AppTheme.brand : AppTheme.textBody),
          fontSize: AppTheme.fontSizeSm,
          fontWeight: active ? AppTheme.fontWeightMedium : AppTheme.fontWeightNormal,
        ),
      ),
    );
  }
}

class _RecipientTile extends StatelessWidget {
  const _RecipientTile({required this.user, required this.onTap});

  final Map<String, dynamic> user;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final name = user['display_name'] ?? user['handle'] ?? '?';
    final handle = user['handle'] ?? '';
    final initial = name.toString().isNotEmpty ? name.toString().substring(0, 1).toUpperCase() : '?';
    return ListTile(
      leading: CircleAvatar(
        backgroundColor: AppTheme.bgSurface,
        child: Text(initial, style: const TextStyle(color: AppTheme.text, fontWeight: AppTheme.fontWeightBold)),
      ),
      title: Text(name.toString(), style: const TextStyle(color: AppTheme.text)),
      subtitle: handle.isNotEmpty ? Text('@$handle', style: const TextStyle(color: AppTheme.textBody)) : null,
      onTap: onTap,
    );
  }
}

class _RequestFriendTile extends StatelessWidget {
  const _RequestFriendTile({required this.user, required this.onTap});

  final Map<String, dynamic> user;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final name = user['display_name'] ?? user['handle'] ?? '?';
    final handle = user['handle'] ?? '';
    final initial = name.toString().isNotEmpty ? name.toString().substring(0, 1).toUpperCase() : '?';
    return ListTile(
      leading: CircleAvatar(
        backgroundColor: AppTheme.bgSurface,
        child: Text(initial, style: const TextStyle(color: AppTheme.text, fontWeight: AppTheme.fontWeightBold)),
      ),
      title: Text(name.toString(), style: const TextStyle(color: AppTheme.text)),
      subtitle: handle.isNotEmpty ? Text('@$handle', style: const TextStyle(color: AppTheme.textBody)) : null,
      trailing: const Text('Request', style: TextStyle(color: AppTheme.brand, fontSize: AppTheme.fontSizeSm)),
      onTap: onTap,
    );
  }
}
