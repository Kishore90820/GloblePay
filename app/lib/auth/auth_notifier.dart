import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import 'models.dart';
import 'token_storage.dart';

/// Auth state: token + user. On 401, API client calls onUnauthorized → logout (FLUTTER_MIGRATION.md Section 5).
class AuthNotifier extends ChangeNotifier {
  AuthNotifier({TokenStorage? tokenStorage})
      : _tokenStorage = tokenStorage ?? TokenStorage();

  final TokenStorage _tokenStorage;

  bool _loading = false;
  String? _token;
  UserModel? _user;

  bool get loading => _loading;
  String? get token => _token;
  UserModel? get user => _user;
  bool get isLoggedIn => _token != null && _token!.isNotEmpty;

  /// Call once at app startup after AuthNotifier is created (e.g. in main or root widget).
  void registerApiAuth() {
    setApiAuth(
      getToken: () => _token,
      onUnauthorizedCallback: () {
        logout(skipNotify: false);
      },
    );
  }

  /// Load user from stored token (call on app start).
  Future<void> loadUser() async {
    if (_loading) return;
    _loading = true;
    notifyListeners();
    try {
      _token = await _tokenStorage.readToken();
      if (_token == null || _token!.isEmpty) {
        _user = null;
        _loading = false;
        notifyListeners();
        return;
      }
      final res = await authMe();
      if (res['ok'] == true && res['data'] != null) {
        _user = UserModel.fromJson(res['data'] as Map<String, dynamic>);
      } else {
        await _tokenStorage.clearToken();
        _token = null;
        _user = null;
      }
    } catch (_) {
      _user = null;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  /// Login with email and password.
  /// On success: stores token and user, returns null. On error: returns error message.
  Future<String?> login(String email, String password) async {
    if (_loading) return 'Please wait';
    _loading = true;
    notifyListeners();
    try {
      final res = await authLogin({'email': email, 'password': password});
      if (res['ok'] != true) {
        final err = res['error'] as Map<String, dynamic>?;
        return err?['message'] as String? ?? 'Login failed';
      }
      final data = res['data'] as Map<String, dynamic>?;
      if (data == null) return 'Invalid response';
      final accessToken = data['accessToken'] as String?;
      final userJson = data['user'] as Map<String, dynamic>?;
      if (accessToken == null || userJson == null) return 'Invalid response';
      _token = accessToken;
      await _tokenStorage.writeToken(accessToken);
      _user = UserModel.fromAuthUser(userJson);
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  /// Signup with body (email, password, handle, display_name?, country_code?, primary_currency?).
  /// On success: stores token and user, returns null. On error: returns error message.
  Future<String?> signup(Map<String, dynamic> body) async {
    if (_loading) return 'Please wait';
    _loading = true;
    notifyListeners();
    try {
      final res = await authSignup(body);
      if (res['ok'] != true) {
        final err = res['error'] as Map<String, dynamic>?;
        return err?['message'] as String? ?? 'Signup failed';
      }
      final data = res['data'] as Map<String, dynamic>?;
      if (data == null) return 'Invalid response';
      final accessToken = data['accessToken'] as String?;
      final userJson = data['user'] as Map<String, dynamic>?;
      if (accessToken == null || userJson == null) return 'Invalid response';
      _token = accessToken;
      await _tokenStorage.writeToken(accessToken);
      _user = UserModel.fromAuthUser(userJson);
      return null;
    } catch (e) {
      return e.toString();
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  /// Clear token and user. Call on logout; navigation to login is done by router (Part 3).
  Future<void> logout({bool skipNotify = false}) async {
    await _tokenStorage.clearToken();
    _token = null;
    _user = null;
    if (!skipNotify) notifyListeners();
  }
}
