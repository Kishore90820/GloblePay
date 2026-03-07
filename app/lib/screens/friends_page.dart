import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../api/api_client.dart';
import '../theme/app_theme.dart';

/// Friends screen (FLUTTER_MIGRATION.md 7.5): pending requests, add friend, your friends.
class FriendsPage extends StatefulWidget {
  const FriendsPage({super.key});

  @override
  State<FriendsPage> createState() => _FriendsPageState();
}

class _FriendsPageState extends State<FriendsPage> {
  List<Map<String, dynamic>> _requests = [];
  List<Map<String, dynamic>> _friends = [];
  bool _loading = true;
  String? _error;
  final _searchController = TextEditingController();
  Timer? _searchDebounce;
  List<Map<String, dynamic>> _searchResults = [];
  bool _searching = false;
  String? _addError;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchDebounce?.cancel();
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final reqRes = await friendsListRequests();
      final friendsRes = await friendsList();
      if (!mounted) return;
      setState(() {
        _requests = (reqRes['ok'] == true && reqRes['data'] != null)
            ? (reqRes['data'] as List<dynamic>).cast<Map<String, dynamic>>()
            : [];
        _friends = (friendsRes['ok'] == true && friendsRes['data'] != null)
            ? (friendsRes['data'] as List<dynamic>).cast<Map<String, dynamic>>()
            : [];
        _loading = false;
      });
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = e.toString();
          _loading = false;
        });
      }
    }
  }

  void _onSearchChanged(String q) {
    _searchDebounce?.cancel();
    if (q.trim().isEmpty) {
      setState(() {
        _searchResults = [];
        _searching = false;
        _addError = null;
      });
      return;
    }
    setState(() => _searching = true);
    _searchDebounce = Timer(const Duration(milliseconds: 300), () async {
      final res = await usersSearch(q.trim(), limit: 10);
      if (!mounted) return;
      setState(() {
        _searching = false;
        _searchResults = (res['ok'] == true && res['data'] != null)
            ? (res['data'] as List<dynamic>).cast<Map<String, dynamic>>()
            : [];
      });
    });
  }

  Future<void> _acceptRequest(String id) async {
    final res = await friendsAcceptRequest(id);
    if (!mounted) return;
    if (res['ok'] == true) {
      _load();
    }
  }

  Future<void> _rejectRequest(String id) async {
    final res = await friendsRejectRequest(id);
    if (!mounted) return;
    if (res['ok'] == true) {
      _load();
    }
  }

  Future<void> _sendRequest(String addresseeUserId) async {
    setState(() => _addError = null);
    final res = await friendsSendRequest({'addresseeUserId': addresseeUserId});
    if (!mounted) return;
    if (res['ok'] == true) {
      setState(() {
        _searchController.clear();
        _searchResults = [];
        _addError = null;
      });
      _load();
    } else {
      final err = res['error'] as Map<String, dynamic>?;
      setState(() => _addError = err?['message'] as String? ?? 'Could not send request');
    }
  }

  Future<void> _removeFriend(String userId) async {
    final res = await friendsRemove(userId);
    if (!mounted) return;
    if (res['ok'] == true) {
      _load();
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading && _requests.isEmpty && _friends.isEmpty) {
      return const Center(child: CircularProgressIndicator(color: AppTheme.brand));
    }
    if (_error != null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(_error!, style: const TextStyle(color: AppTheme.error)),
            const SizedBox(height: 16),
            TextButton(onPressed: _load, child: const Text('Retry')),
          ],
        ),
      );
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppTheme.padding4),
      child: Center(
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: AppTheme.responsiveMaxWidth(context, 640)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (_requests.isNotEmpty) ...[
                const Text(
                  'Pending requests',
                  style: TextStyle(
                    color: AppTheme.text,
                    fontSize: AppTheme.fontSizeLg,
                    fontWeight: AppTheme.fontWeightBold,
                  ),
                ),
                const SizedBox(height: AppTheme.gap3),
                ..._requests.map((r) => _PendingRequestTile(
                      request: r,
                      onAccept: () => _acceptRequest(r['id'] as String),
                      onReject: () => _rejectRequest(r['id'] as String),
                    )),
                const SizedBox(height: AppTheme.gap6),
              ],
              const Text(
                'Add friend',
                style: TextStyle(
                  color: AppTheme.text,
                  fontSize: AppTheme.fontSizeLg,
                  fontWeight: AppTheme.fontWeightBold,
                ),
              ),
              const SizedBox(height: AppTheme.gap2),
              TextField(
                controller: _searchController,
                onChanged: _onSearchChanged,
                decoration: const InputDecoration(
                  hintText: 'Search by name or @handle',
                  prefixIcon: Icon(Icons.search, color: AppTheme.textBody),
                ),
              ),
              if (_addError != null) ...[
                const SizedBox(height: AppTheme.gap2),
                Text(_addError!, style: const TextStyle(color: AppTheme.error, fontSize: AppTheme.fontSizeSm)),
              ],
              if (_searching)
                const Padding(
                  padding: EdgeInsets.all(AppTheme.padding4),
                  child: Center(child: CircularProgressIndicator(color: AppTheme.brand)),
                )
              else if (_searchResults.isNotEmpty) ...[
                const SizedBox(height: AppTheme.gap2),
                ..._searchResults.map((u) => _SearchResultTile(
                      user: u,
                      onTap: () => _sendRequest(u['id'] as String),
                    )),
              ],
              const SizedBox(height: AppTheme.gap6),
              const Text(
                'Your friends',
                style: TextStyle(
                  color: AppTheme.text,
                  fontSize: AppTheme.fontSizeLg,
                  fontWeight: AppTheme.fontWeightBold,
                ),
              ),
              const SizedBox(height: AppTheme.gap3),
              if (_friends.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(AppTheme.padding6),
                  child: Text('No friends yet. Add someone above.', style: TextStyle(color: AppTheme.textBody)),
                )
              else
                ..._friends.map((f) => _FriendTile(
                      friend: f,
                      onSend: () => context.go('/send?preselected=${f['id']}'),
                      onRemove: () => _removeFriend(f['id'] as String),
                    )),
            ],
          ),
        ),
      ),
    );
  }
}

class _PendingRequestTile extends StatelessWidget {
  const _PendingRequestTile({
    required this.request,
    required this.onAccept,
    required this.onReject,
  });

  final Map<String, dynamic> request;
  final VoidCallback onAccept;
  final VoidCallback onReject;

  @override
  Widget build(BuildContext context) {
    final requester = request['requester'] as Map<String, dynamic>?;
    final name = requester?['display_name'] ?? requester?['handle'] ?? 'Someone';
    final handle = requester?['handle'] ?? '';
    return Card(
      color: AppTheme.bgCard,
      margin: const EdgeInsets.only(bottom: AppTheme.gap2),
      child: Padding(
        padding: const EdgeInsets.all(AppTheme.padding4),
        child: Row(
          children: [
            Expanded(
              child: Text(
                '$name (@$handle) wants to be friends',
                style: const TextStyle(color: AppTheme.text),
              ),
            ),
            TextButton(onPressed: onAccept, child: const Text('Accept')),
            const SizedBox(width: AppTheme.gap2),
            TextButton(
              onPressed: onReject,
              child: const Text('Reject', style: TextStyle(color: AppTheme.error)),
            ),
          ],
        ),
      ),
    );
  }
}

class _SearchResultTile extends StatelessWidget {
  const _SearchResultTile({required this.user, required this.onTap});

  final Map<String, dynamic> user;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final name = user['display_name'] ?? user['handle'] ?? '?';
    final handle = user['handle'] ?? '';
    return ListTile(
      title: Text(name.toString(), style: const TextStyle(color: AppTheme.text)),
      subtitle: handle.isNotEmpty ? Text('@$handle', style: const TextStyle(color: AppTheme.textBody)) : null,
      trailing: FilledButton(onPressed: onTap, child: const Text('Add friend')),
    );
  }
}

class _FriendTile extends StatelessWidget {
  const _FriendTile({
    required this.friend,
    required this.onSend,
    required this.onRemove,
  });

  final Map<String, dynamic> friend;
  final VoidCallback onSend;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    final name = friend['display_name'] ?? friend['handle'] ?? '?';
    final handle = friend['handle'] ?? '';
    final initial = name.toString().isNotEmpty ? name.toString().substring(0, 1).toUpperCase() : '?';
    return Card(
      color: AppTheme.bgCard,
      margin: const EdgeInsets.only(bottom: AppTheme.gap2),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: AppTheme.bgSurface,
          child: Text(initial, style: const TextStyle(color: AppTheme.text, fontWeight: AppTheme.fontWeightBold)),
        ),
        title: Text(name.toString(), style: const TextStyle(color: AppTheme.text)),
        subtitle: handle.isNotEmpty ? Text('@$handle', style: const TextStyle(color: AppTheme.textBody)) : null,
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextButton(onPressed: onSend, child: const Text('Send')),
            TextButton(
              onPressed: onRemove,
              child: const Text('Remove', style: TextStyle(color: AppTheme.error)),
            ),
          ],
        ),
      ),
    );
  }
}
