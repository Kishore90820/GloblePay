import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config/env.dart';

/// Callback invoked when API returns 401 on a non-auth path (token clear + redirect is caller's responsibility).
void Function()? onUnauthorized;

/// Base request: JSON, optional Bearer token, 401 → onUnauthorized (FLUTTER_MIGRATION.md Section 4).
Future<Map<String, dynamic>> _request(
  String path, {
  String method = 'GET',
  Map<String, String>? headers,
  Object? body,
  String? token,
}) async {
  final uri = Uri.parse('${Env.apiBaseUrl}$path');
  final reqHeaders = <String, String>{
    'Content-Type': 'application/json',
    ...?headers,
  };
  if (token != null && token.isNotEmpty) {
    reqHeaders['Authorization'] = 'Bearer $token';
  }

  final bodyStr = body != null ? jsonEncode(body) : null;
  final response = await switch (method.toUpperCase()) {
    'POST' => http.post(uri, headers: reqHeaders, body: bodyStr),
    'DELETE' => http.delete(uri, headers: reqHeaders),
    'PUT' => http.put(uri, headers: reqHeaders, body: bodyStr),
    _ => http.get(uri, headers: reqHeaders),
  }.timeout(const Duration(seconds: 30));

  final decoded = response.body.isEmpty
      ? <String, dynamic>{}
      : jsonDecode(response.body) as Map<String, dynamic>;

  if (!response.statusCode.toString().startsWith('2')) {
    if (response.statusCode == 401 &&
        path != '/auth/login' &&
        path != '/auth/signup') {
      onUnauthorized?.call();
    }
    final error = decoded['error'] as Map<String, dynamic>?;
    return {
      'ok': false,
      'error': error ?? {'code': 'UNKNOWN', 'message': response.reasonPhrase ?? 'Request failed'},
    };
  }
  return decoded;
}

/// Token getter passed in by auth layer.
String? Function()? _getToken;

void setApiAuth({
  required String? Function() getToken,
  required void Function() onUnauthorizedCallback,
}) {
  _getToken = getToken;
  onUnauthorized = onUnauthorizedCallback;
}

Future<Map<String, dynamic>> _api(
  String path, {
  String method = 'GET',
  Map<String, String>? headers,
  Object? body,
  bool useAuth = true,
}) async {
  final token = useAuth ? _getToken?.call() : null;
  return _request(path, method: method, headers: headers, body: body, token: token);
}

// --- Auth ---

Future<Map<String, dynamic>> authSignup(Map<String, dynamic> body) =>
    _api('/auth/signup', method: 'POST', body: body, useAuth: false);

Future<Map<String, dynamic>> authLogin(Map<String, dynamic> body) =>
    _api('/auth/login', method: 'POST', body: body, useAuth: false);

Future<Map<String, dynamic>> authMe() => _api('/me');

Future<Map<String, dynamic>> usersSearch(String q, {int limit = 10}) =>
    _api('/users/search?q=${Uri.encodeComponent(q)}&limit=$limit');

Future<Map<String, dynamic>> meWallets() => _api('/me/wallets');

Future<Map<String, dynamic>> meBalance([String? currency]) => _api(
      currency != null ? '/me/balance?currency=$currency' : '/me/balance',
    );

// --- Friends ---

Future<Map<String, dynamic>> friendsSendRequest(Map<String, dynamic> body) =>
    _api('/friends/requests', method: 'POST', body: body);

Future<Map<String, dynamic>> friendsListRequests() => _api('/friends/requests');

Future<Map<String, dynamic>> friendsAcceptRequest(String id) =>
    _api('/friends/requests/$id/accept', method: 'POST');

Future<Map<String, dynamic>> friendsRejectRequest(String id) =>
    _api('/friends/requests/$id/reject', method: 'POST');

Future<Map<String, dynamic>> friendsList() => _api('/friends');

Future<Map<String, dynamic>> friendsRemove(String userId) =>
    _api('/friends/$userId', method: 'DELETE');

// --- Payments ---

Future<Map<String, dynamic>> paymentsSend(
  Map<String, dynamic> body,
  String idempotencyKey,
) =>
    _api(
      '/payments/send',
      method: 'POST',
      headers: {'Idempotency-Key': idempotencyKey},
      body: body,
    );

Future<Map<String, dynamic>> paymentsGet(String id) => _api('/payments/$id');

Future<Map<String, dynamic>> transactionsList({
  int limit = 50,
  int offset = 0,
}) =>
    _api('/transactions?limit=$limit&offset=$offset');

// --- Admin ---

Future<Map<String, dynamic>> adminFreezeUser(String userId) =>
    _api('/admin/users/$userId/freeze', method: 'POST');

Future<Map<String, dynamic>> adminUnfreezeUser(String userId) =>
    _api('/admin/users/$userId/unfreeze', method: 'POST');

Future<Map<String, dynamic>> adminReversePayment(String paymentId) =>
    _api('/admin/payments/$paymentId/reverse', method: 'POST');

Future<Map<String, dynamic>> adminTransactions({
  int limit = 100,
  int offset = 0,
}) =>
    _api('/admin/transactions?limit=$limit&offset=$offset');

Future<Map<String, dynamic>> fraudFlags({
  int limit = 100,
  int offset = 0,
}) =>
    _api('/fraud/flags?limit=$limit&offset=$offset');

// --- FX ---

Future<Map<String, dynamic>> fxRates() =>
    _api('/fx/rates', useAuth: false);

Future<Map<String, dynamic>> fxConvert(String from, String to) =>
    _api(
      '/fx/convert?from=${Uri.encodeComponent(from)}&to=${Uri.encodeComponent(to)}',
      useAuth: false,
    );
