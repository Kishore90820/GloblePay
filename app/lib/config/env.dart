/// API base URL for GlobePay backend.
/// Override via: flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1
class Env {
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:3000/api/v1',
  );
}
