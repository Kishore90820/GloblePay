import 'package:intl/intl.dart';

/// Format amount in minor units to display string (FLUTTER_MIGRATION.md Section 8).
/// [amountMinor] can be int or string (API returns balanceMinor as string).
String formatMinor(dynamic amountMinor, String currency) {
  final amount = (amountMinor is String
          ? (int.tryParse(amountMinor) ?? 0)
          : (amountMinor as int? ?? 0)) /
      100;
  return NumberFormat.currency(
    locale: 'en_US',
    name: currency,
    decimalDigits: 2,
  ).format(amount);
}

String formatDate(String iso) {
  final d = DateTime.parse(iso);
  return DateFormat('MMM d, yyyy h:mm a').format(d);
}

String formatDateShort(String iso) {
  final d = DateTime.parse(iso);
  return DateFormat('MMM d').format(d);
}

/// Relative time for activity feed, e.g. "2h ago", "1d ago".
String formatRelativeTime(String iso) {
  if (iso.isEmpty) return '';
  final d = DateTime.parse(iso);
  final now = DateTime.now();
  final diff = now.difference(d);
  if (diff.inDays > 0) return '${diff.inDays}d ago';
  if (diff.inHours > 0) return '${diff.inHours}h ago';
  if (diff.inMinutes > 0) return '${diff.inMinutes}m ago';
  return 'Just now';
}

String truncateId(String id) {
  if (id.isEmpty) return '';
  if (id.length <= 12) return id;
  return '${id.substring(0, 8)}...${id.substring(id.length - 4)}';
}

String truncate(String str, [int n = 8]) {
  if (str.isEmpty) return '';
  return str.length > n ? '${str.substring(0, n)}…' : str;
}
