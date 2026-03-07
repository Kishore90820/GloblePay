import 'package:flutter/material.dart';

import '../theme/app_theme.dart';

/// Placeholder screen for Part 3; replace with real screen in later parts.
class PlaceholderScreen extends StatelessWidget {
  const PlaceholderScreen(this.label, {super.key});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Text(
        label,
        style: TextStyle(
          color: AppTheme.textBody,
          fontSize: AppTheme.fontSizeLg,
        ),
      ),
    );
  }
}
