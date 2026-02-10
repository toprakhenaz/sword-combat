# Sword Combat

> **Launch a high-performance Tap-to-Earn (T2E) Telegram Mini App in minutes.**  
> ✅ **Outcome:** Production-ready game mechanics • ⏱️ **Setup:** < 5 min • 🔒 **Security:** Anti-cheat ready

## Why

### The Problem

- **Complex State Management:** Syncing energy, coins, and passive income rates in real-time is error-prone.
- **Telegram Integration:** Debugging "Web App" context and platform-specific quirks consumes weeks of dev time.
- **Engagement Loops:** Building addictive mechanics like Leagues, Daily Combos, and Streaks from scratch is slow.

### The Solution

- **Plug-and-Play Mechanics:** Pre-built systems for Tapping, Mining (Passive Income), Leagues, and Social Tasks.
- **Optimistic UI:** Instant feedback for users with background synchronization to Supabase for data integrity.
- **Scalable Architecture:** Built on Next.js 15 & Supabase to handle rapid user growth from day one.

**Best for:** Developers & Startups launching T2E tokens or community engagement games.  
**Not for:** Simple static websites or e-commerce stores.

## Features

- ✅ **Tap-to-Earn Core** — Energy-based tapping with visual effects, multi-tap, and turbo modes — 🎯 *Instant gratification loop*
- ✅ **Mining System** — Upgradeable cards (Equipment, Workers, etc.) for hourly passive income — 🎯 *Long-term retention*
- ✅ **7-Tier Leagues** — Progressive leveling from Wooden to Dragon rank with coin rewards — 🎯 *Gamified progression*
- ✅ **Social Tasks** — Task verification system for channel joins and external actions — 🎯 *Community growth*
- ✅ **Daily Rewards** — Streak system (Day 1-7) and Daily Combo hidden card mechanics — 🎯 *Daily Active User (DAU) booster*
- ✅ **Boosts & Power-ups** — Daily rockets, full energy refills, and multi-tap upgrades — 🎯 *Monetization ready*

## Quickstart

### Prerequisites

- Node.js >= 18
- Supabase Account
- Telegram Bot Token (optional for bot features)

### Install

1. **Clone the repository**

   ```bash
   git clone https://github.com/toprakhenaz/sword-combat.git
   cd sword-combat
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Configure Environment**

   ```bash
   cp .env.example .env.local
   ```

   *Fill in your `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.*

### Run

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

### Example Output

You should see the "Sword Coin" loading screen followed by the main game interface. Tapping the central button will decrease energy and increase coins.

## Usage

### Basic (Development)

Run the development server and test using Chrome's mobile view or Telegram Web App script injection.

### Production

- **Build:** `npm run build`
- **Deploy:** Vercel (Recommended) or any Node.js hosting.
- **Database:** Ensure RLS (Row Level Security) policies are enabled in Supabase for user data protection.

## Architecture

```mermaid
graph TD
    A[Client (Telegram WebApp)] -->|Actions (Tap/Upgrade)| B[Next.js App Router]
    B -->|Optimistic UI| A
    B -->|Sync Data| C[Supabase DB]
    C -->|Real-time Updates| B
    D[Telegram Bot API] -->|Auth/Notifications| B
```

- **Folder Structure:** `/app` (Routes), `/components` (UI), `/hooks` (Logic), `/lib` (Supabase/Utils), `/contexts` (State).

- **Key Decision:** Used `useUser` context for global state to minimize database reads while keeping the UI snappy.

## Testing & Quality

- Linting: `npm run lint`
- Type Checking: `tsc --noEmit`

## Security

Please report vulnerabilities to: `security@example.com`

## Contributing

PRs are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting.

## License

MIT License. See [LICENSE](LICENSE) for details.
