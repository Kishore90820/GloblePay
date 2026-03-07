/// User model from GET /me and auth login/signup response (FLUTTER_MIGRATION.md).
class UserModel {
  const UserModel({
    required this.id,
    required this.email,
    required this.handle,
    this.displayName,
    this.phone,
    this.role = 'USER',
    this.status = 'ACTIVE',
    this.countryCode,
    this.primaryCurrency,
    this.createdAt,
  });

  final String id;
  final String email;
  final String handle;
  final String? displayName;
  final String? phone;
  final String role;
  final String status;
  final String? countryCode;
  final String? primaryCurrency;
  final String? createdAt;

  static UserModel fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] as String,
      email: json['email'] as String,
      handle: json['handle'] as String,
      displayName: json['display_name'] as String?,
      phone: json['phone'] as String?,
      role: json['role'] as String? ?? 'USER',
      status: json['status'] as String? ?? 'ACTIVE',
      countryCode: json['country_code'] as String?,
      primaryCurrency: json['primary_currency'] as String?,
      createdAt: json['created_at'] as String?,
    );
  }

  /// From auth response (camelCase user object).
  static UserModel fromAuthUser(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] as String,
      email: json['email'] as String,
      handle: json['handle'] as String,
      displayName: json['display_name'] as String?,
      phone: json['phone'] as String?,
      role: json['role'] as String? ?? 'USER',
      status: json['status'] as String? ?? 'ACTIVE',
      countryCode: json['country_code'] as String?,
      primaryCurrency: json['primary_currency'] as String?,
      createdAt: json['created_at'] as String?,
    );
  }

  bool get isAdmin => role == 'ADMIN';
}
