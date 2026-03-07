import 'package:flutter/material.dart';

import '../../api/api_client.dart';
import '../../theme/app_theme.dart';
import '../../utils/format.dart';

/// Admin: list fraud flags (FLUTTER_MIGRATION.md 7.10).
class AdminFraudPage extends StatefulWidget {
  const AdminFraudPage({super.key});

  @override
  State<AdminFraudPage> createState() => _AdminFraudPageState();
}

class _AdminFraudPageState extends State<AdminFraudPage> {
  List<Map<String, dynamic>> _flags = [];
  bool _loading = true;
  String? _error;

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
      final res = await fraudFlags(limit: 100, offset: 0);
      if (!mounted) return;
      setState(() {
        _flags = (res['ok'] == true && res['data'] != null)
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

    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text(
            'Admin — Fraud flags',
            style: TextStyle(
              color: AppTheme.text,
              fontSize: AppTheme.fontSize2xl,
              fontWeight: AppTheme.fontWeightBold,
            ),
          ),
          const SizedBox(height: AppTheme.gap4),
          if (_flags.isEmpty)
            const Padding(
              padding: EdgeInsets.all(AppTheme.padding6),
              child: Text('No fraud flags', style: TextStyle(color: AppTheme.textBody)),
            )
          else
            ..._flags.map((f) => _FraudFlagTile(flag: f)),
        ],
      ),
    );
  }
}

class _FraudFlagTile extends StatelessWidget {
  const _FraudFlagTile({required this.flag});

  final Map<String, dynamic> flag;

  @override
  Widget build(BuildContext context) {
    final id = flag['id'] as String? ?? '';
    final paymentId = flag['payment_id'] as String?;
    final flagType = flag['flag_type'] as String? ?? '';
    final severity = flag['severity'] as String? ?? '';
    final status = flag['status'] as String? ?? '';
    final reason = flag['reason'] as String? ?? '';
    final created = flag['created_at'] as String? ?? '';
    final resolvedAt = flag['resolved_at'] as String?;
    final senderAmount = flag['sender_amount_minor'];
    final receiverAmount = flag['receiver_amount_minor'];

    return Card(
      color: AppTheme.bgCard,
      margin: const EdgeInsets.only(bottom: AppTheme.gap2),
      child: Padding(
        padding: const EdgeInsets.all(AppTheme.padding4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Text(truncateId(id), style: const TextStyle(color: AppTheme.text, fontWeight: AppTheme.fontWeightMedium)),
                const SizedBox(width: AppTheme.gap2),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: severity.toUpperCase() == 'HIGH' || severity.toUpperCase() == 'CRITICAL'
                        ? AppTheme.error.withValues(alpha: 0.2)
                        : AppTheme.bgSurface,
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: Text(severity, style: const TextStyle(color: AppTheme.textBody, fontSize: 10)),
                ),
                const SizedBox(width: AppTheme.gap2),
                Text(flagType, style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm)),
                const Spacer(),
                Text(status, style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm)),
              ],
            ),
            if (reason.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: Text(reason, style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm)),
              ),
            Padding(
              padding: const EdgeInsets.only(top: 4),
              child: Text(
                'Payment: ${truncateId(paymentId ?? '')} • ${formatRelativeTime(created)}',
                style: const TextStyle(color: AppTheme.textMuted, fontSize: AppTheme.fontSizeXs),
              ),
            ),
            if (resolvedAt != null && resolvedAt.isNotEmpty)
              Text('Resolved: $resolvedAt', style: const TextStyle(color: AppTheme.textMuted, fontSize: AppTheme.fontSizeXs)),
            Padding(
              padding: const EdgeInsets.only(top: 4),
              child: Text(
                'Amount: ${formatMinor(senderAmount, 'USD')} → ${formatMinor(receiverAmount, 'USD')}',
                style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeXs),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
