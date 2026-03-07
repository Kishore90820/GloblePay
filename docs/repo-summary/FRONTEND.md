# Frontend summary (Flutter app)

## Entry and shell

- **Entry:** `app/lib/main.dart` — initializes `AuthNotifier`, registers API auth, loads user, runs `MaterialApp.router` with `AppTheme.darkTheme` and `createAppRouter(authNotifier)`.
- **Router:** `app/lib/router/app_router.dart` — GoRouter with auth redirect, layout, and routes below.

## Auth and API

- **`app/lib/auth/auth_notifier.dart`** — Auth state (user, isLoggedIn, isAdmin). Loads/stores JWT via `token_storage.dart`, sets `setApiAuth(getToken, onUnauthorized)` on `api_client.dart`.
- **`app/lib/auth/token_storage.dart`** — Persists token (e.g. shared_preferences).
- **`app/lib/auth/models.dart`** — User model (id, email, handle, displayName, primaryCurrency, isAdmin, etc.).
- **`app/lib/api/api_client.dart`** — All API calls; base URL from `Env.apiBaseUrl` (`app/lib/config/env.dart`). Uses Bearer token for authenticated calls; 401 on non-auth paths triggers `onUnauthorized`. Methods: auth (signup, login, me), usersSearch, meWallets, meBalance, friends*, paymentsSend, paymentsGet, transactionsList, admin*, fraudFlags, fxRates, fxConvert.

## Layout and nav

- **`app/lib/widgets/app_layout.dart`** — Shell: top nav (≥768px) or bottom nav (<768px), no app bar on narrow. Nav items: Home, Pay, Friends, Activity, Wallet, Rates, Profile; Admin link for admins. Body is `SafeArea(child)`.

## Routes and screens

| Path | Screen | Layout |
|------|--------|--------|
| `/`, `/login`, `/signup` | LoginPage, SignupPage | Full screen |
| `/dashboard` | DashboardPage | AppLayout |
| `/send` | PayPage | AppLayout |
| `/friends` | FriendsPage | AppLayout |
| `/transactions` | TransactionsPage | AppLayout |
| `/wallets` | WalletsPage | AppLayout |
| `/rates` | RatesPage | AppLayout |
| `/settings` | SettingsPage | AppLayout |
| `/admin/transactions` | AdminTransactionsPage | AppLayout (admin) |
| `/admin/fraud` | AdminFraudPage | AppLayout (admin) |
| `/admin/users` | AdminUsersPage | AppLayout (admin) |

Redirects: unauthenticated → `/login` (except login/signup); authenticated on login/signup → `/dashboard`; non-admin on `/admin/*` → `/dashboard`. 404 → PlaceholderScreen inside AppLayout.

## Theme and config

- **`app/lib/theme/app_theme.dart`** — Design tokens: colors (bg, brand, text, success, error), gradients, typography, spacing, radii. `responsiveMaxWidth(context, designMax, {largeCap})` for tablet width. `ThemeData.darkTheme` for MaterialApp.
- **`app/lib/config/constants.dart`** — `supportedCurrencies` list (USD, EUR, GBP, JPY, …).
- **`app/lib/config/env.dart`** — `Env.apiBaseUrl` (backend URL for API client).

## Screens (brief)

- **DashboardPage** — Balance card, Money In/Out, Activity feed (Friends/Global), Quick Send, Recent. On wide (≥768) uses full width (minus padding); two-column layout.
- **PayPage** — Send / Request tabs; steps: Select → Amount → Confirm; friend search; idempotency for send.
- **FriendsPage** — Pending requests, Add friend, list with Send.
- **TransactionsPage** — Activity title, Received/Sent summary, filter (All/Received/Sent), transaction list.
- **WalletsPage** — Wallets list, primary balance.
- **RatesPage** — From/To currency, swap, rate display, effective/source.
- **SettingsPage** — Profile (avatar, handle), balance/transactions/friends counts, recent activity, friends, preferences (push, private), Log out.
- **Admin*** — Transactions list, fraud flags list, freeze/unfreeze user by ID, reverse payment.

## Utils

- **`app/lib/utils/format.dart`** — Formatting (e.g. minor units to currency string, relative time).

## Run

- From repo root: `cd app && flutter run` (then pick device; Simulator must be open for iOS).
- Or open `app/ios/Runner.xcworkspace` in Xcode and run. Hot reload: `r`; hot restart: `R` (when using `flutter run`).
