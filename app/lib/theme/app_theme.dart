import 'package:flutter/material.dart';

/// GlobePay design tokens from FLUTTER_MIGRATION.md Section 3.
/// Use these everywhere instead of hardcoded colors/sizes.
class AppTheme {
  AppTheme._();

  // ----- Colors (Section 3.1) -----
  static const Color bg = Color(0xFF0E0C0A);
  static const Color bgCard = Color(0xFF1C1A17);
  static const Color bgSurface = Color(0xFF252220);
  static const Color bgInput = Color(0xFF141210);

  static const Color border = Color(0xFF2C2926);
  static const Color borderHover = Color(0xFF3C3733);

  static const Color brand = Color(0xFFE8722A);
  static const Color brandDark = Color(0xFFC85510);
  static const Color brandLight = Color(0xFFF09040);

  static const Color text = Color(0xFFFFFFFF);
  static const Color textSecondary = Color(0xFFF5F5F5);
  static const Color textTertiary = Color(0xFFE5E5E5);
  static const Color textBody = Color(0xFF9A9490);
  static const Color textDisabled = Color(0xFF6B6B6B);
  static const Color textMuted = Color(0xFF555250);

  static const Color success = Color(0xFF4ADE80);
  static const Color error = Color(0xFFE8722A);

  // ----- Gradients (Section 3.2) -----
  /// Brand gradient: 135deg, #C85510 → #E8722A (60%) → #F09040
  static const LinearGradient brandGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      Color(0xFFC85510),
      Color(0xFFE8722A),
      Color(0xFFF09040),
    ],
    stops: [0.0, 0.6, 1.0],
  );

  /// Ambient glow at top center
  static RadialGradient get ambientGlow => RadialGradient(
        center: Alignment.topCenter,
        radius: 1.2,
        colors: [
          Color.fromRGBO(180, 80, 20, 0.18),
          Colors.transparent,
        ],
      );

  // ----- Typography (Section 3.3) -----
  static const String fontFamily = 'Roboto';
  static const double fontSizeXs = 12;
  static const double fontSizeSm = 14;
  static const double fontSizeBase = 16;
  static const double fontSizeLg = 18;
  static const double fontSizeXl = 20;
  static const double fontSize2xl = 24;
  static const double fontSize3xl = 30;
  static const double fontSize4xl = 36;
  static const double fontSize5xl = 48;

  static const FontWeight fontWeightNormal = FontWeight.w400;
  static const FontWeight fontWeightMedium = FontWeight.w500;
  static const FontWeight fontWeightSemibold = FontWeight.w600;
  static const FontWeight fontWeightBold = FontWeight.w700;

  // ----- Spacing & Radii (Section 3.4) -----
  static const double radiusXl = 12;
  static const double radius2xl = 16;
  static const double radius3xl = 24;
  static const double radiusFull = 9999;

  static const double padding1 = 4;
  static const double padding2 = 8;
  static const double padding3 = 12;
  static const double padding4 = 16;
  static const double padding6 = 24;

  static const double gap1 = 4;
  static const double gap2 = 8;
  static const double gap3 = 12;
  static const double gap4 = 16;
  static const double gap6 = 24;

  // ----- Layout (Section 3.5) -----
  static const double navTopHeight = 56;
  static const double navBottomHeight = 64;
  static const double containerNarrow = 448;
  static const double containerActivity = 672;
  static const double containerDashboard = 1024;

  /// Responsive max width: no change for phones (width < 768).
  /// On tablets+ uses more width (up to largeCap or 95% of screen), never shrinks below designMax.
  static double responsiveMaxWidth(BuildContext context, double designMax, {double? largeCap}) {
    final w = MediaQuery.sizeOf(context).width;
    if (w < 768) return designMax;
    final cap = largeCap ?? designMax;
    final maxW = w * 0.95;
    final effective = cap < maxW ? cap : maxW;
    return effective > designMax ? effective : designMax;
  }

  // ----- ThemeData for MaterialApp -----
  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: bg,
      colorScheme: ColorScheme.dark(
        primary: brand,
        secondary: brandLight,
        surface: bgCard,
        error: error,
        onPrimary: text,
        onSecondary: text,
        onSurface: textBody,
        onError: text,
      ),
      fontFamily: fontFamily,
      appBarTheme: const AppBarTheme(
        backgroundColor: bg,
        foregroundColor: text,
        elevation: 0,
      ),
      cardTheme: CardThemeData(
        color: bgCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radius2xl),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: bgInput,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radiusXl),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radiusXl),
          borderSide: const BorderSide(color: border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radiusXl),
          borderSide: const BorderSide(color: brand),
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: padding4,
          vertical: padding3,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: brand,
          foregroundColor: text,
          padding: const EdgeInsets.symmetric(
            horizontal: padding6,
            vertical: padding3,
          ),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(radiusXl),
          ),
        ),
      ),
    );
  }
}
