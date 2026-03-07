import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../auth/auth_notifier.dart';
import '../config/constants.dart';
import '../theme/app_theme.dart';

/// Signup screen (FLUTTER_MIGRATION.md 7.2): centered card, all fields, primary_currency dropdown.
class SignupPage extends StatefulWidget {
  const SignupPage({super.key});

  @override
  State<SignupPage> createState() => _SignupPageState();
}

class _SignupPageState extends State<SignupPage> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _handleController = TextEditingController();
  final _displayNameController = TextEditingController();
  final _countryCodeController = TextEditingController();
  String? _errorMessage;
  bool _obscurePassword = true;
  String _primaryCurrency = 'USD';

  static final RegExp _handleRegex = RegExp(r'^[a-z0-9_]{3,32}$');

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    _handleController.dispose();
    _displayNameController.dispose();
    _countryCodeController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    setState(() => _errorMessage = null);
    if (!_formKey.currentState!.validate()) return;

    final body = <String, dynamic>{
      'email': _emailController.text.trim(),
      'password': _passwordController.text,
      'handle': _handleController.text.trim().toLowerCase(),
      'primary_currency': _primaryCurrency,
    };
    final displayName = _displayNameController.text.trim();
    if (displayName.isNotEmpty) body['display_name'] = displayName;
    final countryCode = _countryCodeController.text.trim();
    if (countryCode.isNotEmpty) body['country_code'] = countryCode;

    final auth = context.read<AuthNotifier>();
    final message = await auth.signup(body);

    if (!mounted) return;
    if (message != null) {
      setState(() => _errorMessage = message);
      return;
    }
    context.go('/dashboard');
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthNotifier>();

    return Scaffold(
      backgroundColor: AppTheme.bg,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(AppTheme.padding6),
            child: ConstrainedBox(
              constraints: BoxConstraints(maxWidth: AppTheme.responsiveMaxWidth(context, 420)),
              child: Card(
                color: AppTheme.bgCard,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(AppTheme.radius2xl),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(AppTheme.padding6),
                  child: Form(
                    key: _formKey,
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const _Logo(),
                        const SizedBox(height: AppTheme.gap6),
                        Text(
                          'Create account',
                          style: TextStyle(
                            color: AppTheme.text,
                            fontSize: AppTheme.fontSize2xl,
                            fontWeight: AppTheme.fontWeightBold,
                          ),
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: AppTheme.gap2),
                        Text(
                          'Join GlobePay',
                          style: TextStyle(
                            color: AppTheme.textBody,
                            fontSize: AppTheme.fontSizeBase,
                          ),
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: AppTheme.gap6),
                        TextFormField(
                          controller: _emailController,
                          keyboardType: TextInputType.emailAddress,
                          autocorrect: false,
                          decoration: const InputDecoration(
                            labelText: 'Email',
                            hintText: 'you@example.com',
                          ),
                          validator: (v) {
                            if (v == null || v.trim().isEmpty) return 'Email is required';
                            return null;
                          },
                        ),
                        const SizedBox(height: AppTheme.gap4),
                        TextFormField(
                          controller: _passwordController,
                          obscureText: _obscurePassword,
                          decoration: InputDecoration(
                            labelText: 'Password',
                            suffixIcon: IconButton(
                              icon: Icon(
                                _obscurePassword ? Icons.visibility_off : Icons.visibility,
                                color: AppTheme.textBody,
                              ),
                              onPressed: () =>
                                  setState(() => _obscurePassword = !_obscurePassword),
                            ),
                          ),
                          validator: (v) {
                            if (v == null || v.isEmpty) return 'Password is required';
                            return null;
                          },
                        ),
                        const SizedBox(height: AppTheme.gap4),
                        TextFormField(
                          controller: _handleController,
                          autocorrect: false,
                          inputFormatters: [
                            FilteringTextInputFormatter.allow(RegExp(r'[a-zA-Z0-9_]')),
                            TextInputFormatter.withFunction((_, current) =>
                                TextEditingValue(
                                  text: current.text.toLowerCase(),
                                  selection: current.selection,
                                )),
                          ],
                          decoration: const InputDecoration(
                            labelText: 'Username',
                            hintText: 'alice',
                            prefixText: '@ ',
                          ),
                          validator: (v) {
                            if (v == null || v.trim().isEmpty) return 'Username is required';
                            final normalized = v.trim().toLowerCase();
                            if (normalized.length < 3 || normalized.length > 32) {
                              return 'Username must be 3–32 characters';
                            }
                            if (!_handleRegex.hasMatch(normalized)) {
                              return 'Only letters (a-z), numbers, and underscore';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: AppTheme.gap4),
                        TextFormField(
                          controller: _displayNameController,
                          decoration: const InputDecoration(
                            labelText: 'Display name (optional)',
                            hintText: 'Alice',
                          ),
                        ),
                        const SizedBox(height: AppTheme.gap4),
                        TextFormField(
                          controller: _countryCodeController,
                          maxLength: 2,
                          textCapitalization: TextCapitalization.characters,
                          decoration: const InputDecoration(
                            labelText: 'Country code (optional)',
                            hintText: 'US',
                            counterText: '',
                          ),
                        ),
                        const SizedBox(height: AppTheme.gap4),
                        DropdownButtonFormField<String>(
                          value: _primaryCurrency,
                          decoration: const InputDecoration(
                            labelText: 'Primary currency',
                          ),
                          items: supportedCurrencies
                              .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                              .toList(),
                          onChanged: (v) {
                            if (v != null) setState(() => _primaryCurrency = v);
                          },
                        ),
                        if (_errorMessage != null) ...[
                          const SizedBox(height: AppTheme.gap3),
                          Text(
                            _errorMessage!,
                            style: const TextStyle(
                              color: AppTheme.error,
                              fontSize: AppTheme.fontSizeSm,
                            ),
                          ),
                        ],
                        const SizedBox(height: AppTheme.gap6),
                        FilledButton(
                          onPressed: auth.loading ? null : _submit,
                          child: auth.loading
                              ? const SizedBox(
                                  height: 20,
                                  width: 20,
                                  child: CircularProgressIndicator(strokeWidth: 2),
                                )
                              : const Text('Create account'),
                        ),
                        const SizedBox(height: AppTheme.gap4),
                        Center(
                          child: TextButton(
                            onPressed: () => context.go('/login'),
                            child: Text(
                              'Already have an account? Sign in',
                              style: TextStyle(
                                color: AppTheme.brand,
                                fontSize: AppTheme.fontSizeSm,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _Logo extends StatelessWidget {
  const _Logo();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Container(
        width: 56,
        height: 56,
        decoration: BoxDecoration(
          gradient: AppTheme.brandGradient,
          shape: BoxShape.circle,
        ),
        alignment: Alignment.center,
        child: const Text(
          'G',
          style: TextStyle(
            color: AppTheme.text,
            fontWeight: AppTheme.fontWeightBold,
            fontSize: 28,
          ),
        ),
      ),
    );
  }
}
