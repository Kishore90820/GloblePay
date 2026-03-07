import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../auth/auth_notifier.dart';
import '../screens/dashboard_page.dart';
import '../screens/friends_page.dart';
import '../screens/login_page.dart';
import '../screens/pay_page.dart';
import '../screens/admin/admin_fraud_page.dart';
import '../screens/admin/admin_transactions_page.dart';
import '../screens/admin/admin_users_page.dart';
import '../screens/placeholders.dart';
import '../screens/rates_page.dart';
import '../screens/signup_page.dart';
import '../screens/settings_page.dart';
import '../screens/transactions_page.dart';
import '../screens/wallets_page.dart';
import '../widgets/app_layout.dart';

GoRouter createAppRouter(AuthNotifier authNotifier) {
  return GoRouter(
    refreshListenable: authNotifier,
    initialLocation: '/dashboard',
    redirect: (BuildContext context, GoRouterState state) {
      final loggedIn = authNotifier.isLoggedIn;
      final user = authNotifier.user;
      final location = state.uri.path;

      // Root → dashboard or login
      if (location == '/' || location.isEmpty) {
        return loggedIn ? '/dashboard' : '/login';
      }

      // Unauthenticated: only /login and /signup allowed
      if (!loggedIn) {
        if (location == '/login' || location == '/signup') return null;
        return '/login';
      }

      // Authenticated on auth screens → dashboard
      if (location == '/login' || location == '/signup') return '/dashboard';

      // Admin routes: require ADMIN role
      if (location.startsWith('/admin') && (user == null || !user.isAdmin)) {
        return '/dashboard';
      }

      return null;
    },
    routes: [
      GoRoute(
        path: '/',
        redirect: (_, __) => authNotifier.isLoggedIn ? '/dashboard' : '/login',
      ),
      GoRoute(
        path: '/login',
        builder: (_, __) => const LoginPage(),
      ),
      GoRoute(
        path: '/signup',
        builder: (_, __) => const SignupPage(),
      ),
      GoRoute(
        path: '/dashboard',
        builder: (_, __) => AppLayout(
          child: const DashboardPage(),
        ),
      ),
      GoRoute(
        path: '/send',
        builder: (_, __) => AppLayout(
          child: const PayPage(),
        ),
      ),
      GoRoute(
        path: '/friends',
        builder: (_, __) => AppLayout(
          child: const FriendsPage(),
        ),
      ),
      GoRoute(
        path: '/transactions',
        builder: (_, __) => AppLayout(
          child: const TransactionsPage(),
        ),
      ),
      GoRoute(
        path: '/wallets',
        builder: (_, __) => AppLayout(
          child: const WalletsPage(),
        ),
      ),
      GoRoute(
        path: '/rates',
        builder: (_, __) => AppLayout(
          child: const RatesPage(),
        ),
      ),
      GoRoute(
        path: '/settings',
        builder: (_, __) => AppLayout(
          child: const SettingsPage(),
        ),
      ),
      GoRoute(
        path: '/admin/transactions',
        builder: (_, __) => AppLayout(
          child: const AdminTransactionsPage(),
        ),
      ),
      GoRoute(
        path: '/admin/fraud',
        builder: (_, __) => AppLayout(
          child: const AdminFraudPage(),
        ),
      ),
      GoRoute(
        path: '/admin/users',
        builder: (_, __) => AppLayout(
          child: const AdminUsersPage(),
        ),
      ),
    ],
    errorBuilder: (_, __) => AppLayout(
      child: const PlaceholderScreen('Not found'),
    ),
  );
}
