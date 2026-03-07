import 'package:flutter/material.dart';

import '../../api/api_client.dart';
import '../../theme/app_theme.dart';

/// Admin: freeze/unfreeze user by ID (FLUTTER_MIGRATION.md 7.10). No list-users in API.
class AdminUsersPage extends StatefulWidget {
  const AdminUsersPage({super.key});

  @override
  State<AdminUsersPage> createState() => _AdminUsersPageState();
}

class _AdminUsersPageState extends State<AdminUsersPage> {
  final _userIdController = TextEditingController();
  bool _freezing = false;
  bool _unfreezing = false;
  String? _message;
  bool _isError = false;

  @override
  void dispose() {
    _userIdController.dispose();
    super.dispose();
  }

  Future<void> _freeze() async {
    final id = _userIdController.text.trim();
    if (id.isEmpty) {
      setState(() {
        _message = 'Enter a user ID';
        _isError = true;
      });
      return;
    }
    setState(() {
      _freezing = true;
      _message = null;
    });
    try {
      final res = await adminFreezeUser(id);
      if (!mounted) return;
      setState(() {
        _freezing = false;
        _isError = res['ok'] != true;
        final err = res['error'] as Map<String, dynamic>?;
        _message = res['ok'] == true ? 'User frozen' : (err?['message'] as String? ?? 'Failed');
      });
    } catch (e) {
      if (mounted) {
        setState(() {
          _freezing = false;
          _message = e.toString();
          _isError = true;
        });
      }
    }
  }

  Future<void> _unfreeze() async {
    final id = _userIdController.text.trim();
    if (id.isEmpty) {
      setState(() {
        _message = 'Enter a user ID';
        _isError = true;
      });
      return;
    }
    setState(() {
      _unfreezing = true;
      _message = null;
    });
    try {
      final res = await adminUnfreezeUser(id);
      if (!mounted) return;
      setState(() {
        _unfreezing = false;
        _isError = res['ok'] != true;
        final err = res['error'] as Map<String, dynamic>?;
        _message = res['ok'] == true ? 'User unfrozen' : (err?['message'] as String? ?? 'Failed');
      });
    } catch (e) {
      if (mounted) {
        setState(() {
          _unfreezing = false;
          _message = e.toString();
          _isError = true;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Center(
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: AppTheme.responsiveMaxWidth(context, 400)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(
                'Admin — User freeze / unfreeze',
                style: TextStyle(
                  color: AppTheme.text,
                  fontSize: AppTheme.fontSize2xl,
                  fontWeight: AppTheme.fontWeightBold,
                ),
              ),
              const SizedBox(height: AppTheme.gap2),
              const Text(
                'Enter user ID (UUID). No user list in API.',
                style: TextStyle(color: AppTheme.textBody, fontSize: AppTheme.fontSizeSm),
              ),
              const SizedBox(height: AppTheme.gap6),
              TextField(
                controller: _userIdController,
                decoration: const InputDecoration(
                  labelText: 'User ID',
                  hintText: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
                ),
              ),
              const SizedBox(height: AppTheme.gap4),
              if (_message != null)
                Padding(
                  padding: const EdgeInsets.only(bottom: AppTheme.gap4),
                  child: Text(
                    _message!,
                    style: TextStyle(
                      color: _isError ? AppTheme.error : AppTheme.success,
                      fontSize: AppTheme.fontSizeSm,
                    ),
                  ),
                ),
              Row(
                children: [
                  Expanded(
                    child: FilledButton(
                      onPressed: (_freezing || _unfreezing) ? null : _freeze,
                      child: _freezing
                          ? const SizedBox(
                              height: 20,
                              width: 20,
                              child: CircularProgressIndicator(strokeWidth: 2, color: AppTheme.text),
                            )
                          : const Text('Freeze'),
                    ),
                  ),
                  const SizedBox(width: AppTheme.gap4),
                  Expanded(
                    child: OutlinedButton(
                      onPressed: (_freezing || _unfreezing) ? null : _unfreeze,
                      child: _unfreezing
                          ? const SizedBox(
                              height: 20,
                              width: 20,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Text('Unfreeze'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
