# Aura Demo — Portfolio Fintech Wallet

## Overview
A clearly-labeled portfolio demo mobile wallet built with React Native / Expo. Simulates a modern digital wallet UX (balance, send, request, add funds, activity history) without moving any real money. Not connected to any bank.

## Tech Stack
- Frontend: Expo Router (SDK 54), React Native, TypeScript
- Backend: FastAPI + Motor (MongoDB async)
- Storage: MongoDB (`users`, `transactions` collections)
- Session: AsyncStorage stores `user_id`

## Feature Set (v1)
- **Login (mock)** — enter email + optional name, backend creates user w/ $2,500 starting demo balance and seeds ~10 transactions.
- **Home Dashboard** — glassmorphism balance card over botanical texture, action row (Send / Request / Add Funds), recent activity list, prominent PORTFOLIO DEMO badge, eye-toggle to hide/show balance.
- **Send / Request Wizard** — 3 steps (recipient → keypad amount → confirm) with success screen and haptics.
- **Add Funds** — preset amount tiles ($100–$5,000), demo top-up records a `Demo Top-Up` transaction.
- **Activity** — grouped by Today / Yesterday / This week / This month / Earlier; horizontal chip filter (All / Sent / Received).
- **Transaction Detail** — counterparty, amount, status, reference, note.
- **Profile / Settings** — grouped account rows, demo notice, sign-out.

## API (all under `/api`)
- `POST /auth/login` → `User`
- `GET /users/{id}` → `User`
- `POST /users/{id}/add-funds` → `User`
- `GET /contacts` → `Contact[]`
- `POST /transactions` → `Transaction`
- `GET /users/{id}/transactions?direction=` → `Transaction[]`
- `GET /transactions/{id}` → `Transaction`

## Design
- Botanical/moss green (#5A7160) on warm off-white (#FDFDFA)
- Phosphor-style icons via `@expo/vector-icons` (Ionicons)
- Bottom tabs: Home / Activity / Profile
- Design guidelines at `/app/design_guidelines.json`

## Explicit Non-Goals
- Real bank integration
- Real payment processing
- Any impersonation of Cash App, Sutton Bank, Venmo, or other real financial products
