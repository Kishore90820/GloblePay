import 'package:flutter/material.dart';

import '../api/api_client.dart';
import '../config/constants.dart';
import '../theme/app_theme.dart';

/// Rates screen (FLUTTER_MIGRATION.md 7.8): From/To dropdowns, rate display, swap.
class RatesPage extends StatefulWidget {
  const RatesPage({super.key});

  @override
  State<RatesPage> createState() => _RatesPageState();
}

class _RatesPageState extends State<RatesPage> {
  String _from = 'USD';
  String _to = 'EUR';
  Map<String, dynamic>? _rateData;
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _fetch();
  }

  Future<void> _fetch() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final res = await fxConvert(_from, _to);
      if (!mounted) return;
      setState(() {
        if (res['ok'] == true && res['data'] != null) {
          _rateData = res['data'] as Map<String, dynamic>;
          _error = null;
        } else {
          _rateData = null;
          final err = res['error'] as Map<String, dynamic>?;
          _error = err?['message'] as String? ?? 'Could not load rate';
        }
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

  void _swap() {
    setState(() {
      final t = _from;
      _from = _to;
      _to = t;
    });
    _fetch();
  }

  @override
  Widget build(BuildContext context) {
    final rate = _rateData?['rate'] as String?;
    final effectiveAt = _rateData?['effective_at'] as String?;
    final source = _rateData?['source'] as String?;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Center(
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: AppTheme.responsiveMaxWidth(context, AppTheme.containerActivity)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(
                'Rates',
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
                    flex: 2,
                    child: DropdownButtonFormField<String>(
                      value: _from,
                      decoration: const InputDecoration(labelText: 'From'),
                      items: supportedCurrencies
                          .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                          .toList(),
                      onChanged: _loading ? null : (v) {
                        if (v != null) setState(() => _from = v);
                        _fetch();
                      },
                    ),
                  ),
                  IconButton(
                    onPressed: _loading ? null : _swap,
                    icon: const Icon(Icons.swap_horiz, color: AppTheme.brand),
                  ),
                  Expanded(
                    flex: 2,
                    child: DropdownButtonFormField<String>(
                      value: _to,
                      decoration: const InputDecoration(labelText: 'To'),
                      items: supportedCurrencies
                          .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                          .toList(),
                      onChanged: _loading ? null : (v) {
                        if (v != null) setState(() => _to = v);
                        _fetch();
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppTheme.gap6),
              if (_loading)
                const Center(child: CircularProgressIndicator(color: AppTheme.brand))
              else if (_error != null)
                Text(_error!, style: const TextStyle(color: AppTheme.error))
              else if (rate != null) ...[
                Text(
                  '1 $_from = $rate $_to',
                  style: const TextStyle(
                    color: AppTheme.text,
                    fontSize: AppTheme.fontSize2xl,
                    fontWeight: AppTheme.fontWeightBold,
                  ),
                ),
                if (effectiveAt != null)
                  Padding(
                    padding: const EdgeInsets.only(top: AppTheme.gap2),
                    child: Text(
                      'Effective: $effectiveAt',
                      style: const TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm),
                    ),
                  ),
                if (source != null)
                  Text(
                    'Source: $source',
                    style: const TextStyle(color: AppTheme.textMuted, fontSize: AppTheme.fontSizeSm),
                  ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
