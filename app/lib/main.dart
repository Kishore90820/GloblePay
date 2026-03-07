import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'auth/auth_notifier.dart';
import 'router/app_router.dart';
import 'theme/app_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final authNotifier = AuthNotifier();
  authNotifier.registerApiAuth();
  await authNotifier.loadUser();

  runApp(
    ChangeNotifierProvider<AuthNotifier>.value(
      value: authNotifier,
      child: MaterialApp.router(
        title: 'GlobePay',
        theme: AppTheme.darkTheme,
        routerConfig: createAppRouter(authNotifier),
      ),
    ),
  );
}
