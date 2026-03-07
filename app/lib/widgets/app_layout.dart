import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../auth/auth_notifier.dart';
import '../theme/app_theme.dart';

/// Main layout: top nav (>= 768px), bottom nav (< 768px).
class AppLayout extends StatelessWidget {
  const AppLayout({super.key, required this.child});

  final Widget child;

  static const double _topNavBreakpoint = 768;

  @override
  Widget build(BuildContext context) {
    final path = GoRouterState.of(context).uri.path;
    final isWide = MediaQuery.sizeOf(context).width >= _topNavBreakpoint;
    final auth = context.watch<AuthNotifier>();
    final showAdmin = auth.user?.isAdmin ?? false;

    return Scaffold(
      backgroundColor: AppTheme.bg,
      appBar: isWide ? _buildTopNav(context, path, showAdmin) : null,
      body: SafeArea(child: child),
      bottomNavigationBar: isWide ? null : _buildBottomNav(context, path),
    );
  }

  PreferredSizeWidget? _buildTopNav(
    BuildContext context,
    String path,
    bool showAdmin,
  ) {
    final items = List<_NavItem>.from(_navItems);
    if (showAdmin) {
      items.add(const _NavItem(path: '/admin/transactions', label: 'Admin'));
    }
    return AppBar(
      backgroundColor: AppTheme.bg,
      foregroundColor: AppTheme.text,
      elevation: 0,
      title: Row(
        children: [
          _Logo(),
          const SizedBox(width: AppTheme.gap6),
          ...items.map((e) => _TopNavLink(
                label: e.label,
                path: e.path,
                isActive: path == e.path ||
                    (e.path.startsWith('/admin') && path.startsWith('/admin')),
              )),
        ],
      ),
    );
  }

  Widget _buildBottomNav(BuildContext context, String path) {
    final bottomPadding = MediaQuery.of(context).padding.bottom;
    return Container(
      height: AppTheme.navBottomHeight + bottomPadding,
      decoration: BoxDecoration(
        color: AppTheme.bgCard,
        border: Border(top: BorderSide(color: AppTheme.border)),
      ),
      child: SafeArea(
        top: false,
        child: Row(
          children: _navItems.map((e) {
            final isActive = path == e.path;
            return Expanded(
              child: _BottomNavItem(
                label: e.label,
                path: e.path,
                isActive: isActive,
                onTap: () => context.go(e.path),
              ),
            );
          }).toList(),
        ),
      ),
    );
  }

  static List<_NavItem> get _navItems => [
        const _NavItem(path: '/dashboard', label: 'Home'),
        const _NavItem(path: '/send', label: 'Pay'),
        const _NavItem(path: '/friends', label: 'Friends'),
        const _NavItem(path: '/transactions', label: 'Activity'),
        const _NavItem(path: '/wallets', label: 'Wallet'),
        const _NavItem(path: '/rates', label: 'Rates'),
        const _NavItem(path: '/settings', label: 'Profile'),
      ];
}

class _NavItem {
  const _NavItem({required this.path, required this.label});
  final String path;
  final String label;
}

class _Logo extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      width: 32,
      height: 32,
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
          fontSize: 18,
        ),
      ),
    );
  }
}

class _TopNavLink extends StatelessWidget {
  const _TopNavLink({
    required this.label,
    required this.path,
    required this.isActive,
  });

  final String label;
  final String path;
  final bool isActive;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(right: AppTheme.padding2),
      child: TextButton(
        onPressed: () => context.go(path),
        style: TextButton.styleFrom(
          foregroundColor: isActive ? AppTheme.brand : AppTheme.textTertiary,
          backgroundColor: isActive
              ? AppTheme.brand.withValues(alpha: 0.1)
              : Colors.transparent,
        ),
        child: Text(label),
      ),
    );
  }
}

class _BottomNavItem extends StatelessWidget {
  const _BottomNavItem({
    required this.label,
    required this.path,
    required this.isActive,
    required this.onTap,
  });

  final String label;
  final String path;
  final bool isActive;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            _iconFor(path),
            size: 24,
            color: isActive ? AppTheme.brandLight : AppTheme.textBody,
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: 10,
              fontWeight: isActive ? AppTheme.fontWeightSemibold : AppTheme.fontWeightNormal,
              color: isActive ? AppTheme.brandLight : AppTheme.textBody,
            ),
          ),
        ],
      ),
    );
  }

  IconData _iconFor(String path) {
    return switch (path) {
      '/dashboard' => Icons.home_outlined,
      '/send' => Icons.payment_outlined,
      '/friends' => Icons.people_outline,
      '/transactions' => Icons.receipt_long_outlined,
      '/wallets' => Icons.account_balance_wallet_outlined,
      '/rates' => Icons.currency_exchange_outlined,
      '/settings' => Icons.person_outline,
      _ => Icons.circle_outlined,
    };
  }
}
