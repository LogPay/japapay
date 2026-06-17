# 🌍 AfriPay Freelance

### *Instant Decentralized Payments & Escrow for African Talent*

**AfriPay Freelance** is a production-ready, full-stack fintech platform designed to enable African freelancers to receive international payments instantly, securely, and at virtually zero cost using the **Stellar Blockchain**. 

Built for hackathons and scalability, the application solves real-world border restrictions and payment blocks by implementing direct ledger settlements, secure multi-party escrows, live messaging gateways, automated PDF invoicing, and role-tailored dashboards.

---

## 💡 The Problem & The Solution

### The Friction in African Freelancing
- **High Fees**: Standard payment gateways charge up to **10% to 15%** in fees for international cross-border transfers.
- **Slow Settlements**: Freelancers often wait **3 to 7 business days** for bank clearance.
- **Contract Risk**: Clients fear sending upfront deposits, while freelancers fear completing work without secured funds.

### The AfriPay Advantage (Powered by Stellar)
- **Instant Settlements**: Transactions settle in **3 to 5 seconds** directly onto the Stellar blockchain.
- **Sub-Penny Fees**: Transaction costs are less than **0.00001 XLM** (fewer than a hundredth of a cent).
- **De-risked Contracts**: Fully managed **On-Chain Escrows** lock client funds at project startup and programmatically release them to freelancers upon client approval or admin dispute resolution.

---

## 🛠️ Key Product Features

### 1. Unified Billing Desk & Automated PDF Invoicing
- **Interactive Form**: Freelancers generate custom invoices specifying project name, description, amount in XLM, and due dates.
- **PDF Generation**: Dynamic generation of professional PDF invoices on-the-fly via backend `PDFKit` (features custom styling and Stellar payment instructions).
- **Direct Link Downloads**: One-click download endpoints for both clients and freelancers.

### 2. Multi-Party On-Chain Escrow System
- **Deposit Locking**: Clients secure the project contract by transferring XLM into the platform-managed escrow wallet.
- **Programmatic Release**: Upon project sign-off, the backend builds, signs, and submits a payout transaction transferring funds from the escrow to the freelancer's wallet.
- **Dispute Resolution Console**: Allows clients or freelancers to trigger disputes, locking the escrow status. Admins can review metadata and trigger a refund to the client or a payout to the freelancer.

### 3. Real-Time Chat Gateway
- **WebSockets Gates**: Fully interactive direct messaging between client and freelancer powered by Socket.IO.
- **Interactive Indicators**: Supports read receipts and live typing status updates ("Sarah Jenkins is typing...").

### 4. Role-Tailored Dashboards & Analytics
- **Freelancer Hub**: Displays Total Earnings, Pending Payments, and monthly revenue trends visualized using **Recharts**.
- **Client Center**: Outlines project expenditures, active escrows, outstanding invoices, and monthly spend charts.
- **Admin Desk**: Displays platform-wide transactions volumes, user registers, and handles the **dispute queue** for active escrow resolutions.

---

## 🚀 Stellar Blockchain Integration Architecture

The platform features a fully-functional blockchain layer operating on the **Stellar Testnet**:

```
[Client App] ──(Simulated Faucet Payment)──> [Stellar Testnet Ledger]
      │                                                ▲
      │ (Submits Transaction Hash)                     │ (Queries Horizon API)
      ▼                                                │
[NestJS API] ──────────────────────────────────────────┘
```

1. **Auto-Escrow Keypair Generation**: At startup, the backend automatically generates a temporary public/secret keypair for the platform escrow account if none is configured.
2. **Horizon Verification Engine**: Direct payments and escrow funding deposits are verified by querying Stellar Horizon Nodes. The backend verifies the transaction success, memo matching (linked to the invoice number), destination wallet address, and asset amounts.
3. **Friendbot XLM Faucet Integration**: Includes a built-in faucet client allowing developers and hackathon judges to fund any address with **10,000 Testnet XLM** instantly.

---

## ⚡ Stellar Channel Accounts: Concurrent Escrow Release Architecture

### The Problem: `tx_bad_seq` Under Concurrent Load

Every Stellar transaction must include a monotonically increasing **sequence number** tied to the source account. When a single platform escrow account is used as the source for all transactions, submitting multiple escrow releases simultaneously causes a critical failure:

```
Concurrent call A: loads sequence N → builds TX(N+1)
Concurrent call B: loads sequence N → builds TX(N+1)
                                        ↓
               Stellar Horizon rejects one: tx_bad_seq
```

This is a real-world scalability blocker for any freelance platform processing concurrent project completions.

### The Solution: Channel Account Pool

AfriPay implements the **Stellar Channel Accounts pattern** — a production-grade technique used by exchanges and payment processors on the Stellar network.

A pool of **3 independent channel accounts** is maintained. Each channel account holds its own sequence number and acts as the **transaction-level source** (fee payer + sequence manager). The **platform escrow account** is specified as the **operation-level source** (XLM asset holder and sender). Both accounts co-sign each transaction.

```
                    ┌─────────────────────────────┐
  Escrow Release 1  │ TX Source:   CHANNEL-1       │ ← unique sequence N1
  ─────────────────>│ Op Source:   ESCROW_WALLET   │ ← provides XLM
                    │ Signers:     CH-1 + ESCROW   │
                    └─────────────────────────────┘
  Escrow Release 2  ┌─────────────────────────────┐
  ─────────────────>│ TX Source:   CHANNEL-2       │ ← unique sequence N2
                    │ Op Source:   ESCROW_WALLET   │ ← provides XLM
                    │ Signers:     CH-2 + ESCROW   │
                    └─────────────────────────────┘
  Escrow Release 3  ┌─────────────────────────────┐
  ─────────────────>│ TX Source:   CHANNEL-3       │ ← unique sequence N3
                    │ Op Source:   ESCROW_WALLET   │ ← provides XLM
                    │ Signers:     CH-3 + ESCROW   │
                    └─────────────────────────────┘
                                   ↓
                    All 3 submit in parallel — ZERO conflicts
```

### Channel Pool Initialization

On server startup (`StellarService.onModuleInit`), the platform:
1. Reads up to 3 channel secret keys from environment variables (`STELLAR_CHANNEL_SECRET_KEY_1/2/3`).
2. Any missing channels are **auto-generated** (`StellarSdk.Keypair.random()`) and funded via **Stellar Testnet Friendbot** (10,000 XLM each).
3. Channels are selected **round-robin** for each escrow release.

### Configuration

```env
# Add to backend/.env to persist channel accounts across restarts:
STELLAR_CHANNEL_SECRET_KEY_1="S..."
STELLAR_CHANNEL_SECRET_KEY_2="S..."
STELLAR_CHANNEL_SECRET_KEY_3="S..."
```

### Admin Dashboard: Channel Monitor + Sandbox

The **Admin Operations Desk** includes a dedicated **Stellar Channels** tab that:
- Shows **live status** of all 3 channel accounts (public key, XLM balance, sequence number, health) — fetched directly from Stellar Horizon.
- Includes a **Concurrency Sandbox** panel where an Admin can fire N parallel escrow releases simultaneously and observe that all succeed without `tx_bad_seq` errors.

**API Endpoints:**
```
GET  /stellar/channels                       → Live channel pool status (Admin only)
POST /stellar/sandbox/concurrent-release     → Stress-test N concurrent releases (Admin only)
```

---

## ⚙️ Tech Stack & Architecture

The repository is organized as a clean monorepo containing two decoupled applications:

### Backend Architecture (`/backend`)
- **Framework**: NestJS (Modular structure: `Auth`, `Users`, `Invoices`, `Payments`, `Messages`, `Notifications`, `Analytics`)
- **Database Engine**: PostgreSQL connected via **Prisma ORM**
- **Security & Guards**: Passport.js with JWT Strategy, bcrypt password hashing, and Role-Based Guards
- **API Documentation**: Interactive **Swagger OpenAPI** setup
- **Real-Time Gateway**: Socket.IO WebSockets adapter

### Frontend Client (`/frontend`)
- **Core Library**: React 19 & TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS v4 (Glassmorphic cards, harmonized purple/blue gradients)
- **Routing**: React Router v7 with Private Route Guards
- **State Queries**: TanStack Query (React Query) & Axios
- **Analytics**: Recharts Area & Trend Charts

---

## 💻 Local Setup & Installation

### 1. Database & Cache Services

#### Option A: Running on Docker (Standard)
Start the Postgres database and Redis containers from the root directory:
```bash
docker compose up -d
```

#### Option B: Zero-Dependency SQLite Fallback (Quickest for Judges)
If Docker is not running on your machine, you can run the platform entirely using SQLite:
1. Open the [schema.prisma](file:///c:/Users/rahma/OneDrive/Documents/Rahman's Works/japapay/backend/prisma/schema.prisma) file.
2. Change the database provider to `sqlite` and database URL:
   ```prisma
   datasource db {
     provider = "sqlite"
     url      = "file:./dev.db"
   }
   ```
3. Update `DATABASE_URL` in [backend/.env](file:///c:/Users/rahma/OneDrive/Documents/Rahman's Works/japapay/backend/.env):
   ```env
   DATABASE_URL="file:./dev.db"
   ```

---

### 2. Backend Initialization

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Run Prisma schema synchronization to initialize tables (and generate client):
   ```bash
   npx prisma db push
   ```
4. Run the seed script to populate test data, mock messages, and invoices:
   ```bash
   npx prisma db seed
   ```
5. Launch the development server:
   ```bash
   npm run start:dev
   ```

- **NestJS Server URL**: `http://localhost:3000`
- **Swagger Documentation**: `http://localhost:3000/api/docs`

---

### 3. Frontend Run

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Launch the Vite client:
   ```bash
   npm run dev
   ```

- **Web Portal URL**: `http://localhost:5173`

---

## 🧪 Hackathon Demo Scenario Guide

Log in using the seed accounts below to test out different workflows:

| Role | Test Username / Email | Password |
|---|---|---|
| **Admin Operations** | `admin@afripay.com` | `Password123` |
| **Freelancer Talent** | `freelancer@afripay.com` | `Password123` |
| **Client Hiring** | `client@afripay.com` | `Password123` |

### Try These Scenarios:

#### Scenario A: Direct Stellar Payments
1. Log in as **Client** (`client@afripay.com`).
2. Go to **Invoices** from the sidebar, and select the outstanding invoice (`INV-2026-002`).
3. Click **Pay Direct** and then **Sign & Pay (Simulate)**.
4. Watch the on-screen log build, fund, and submit a real transaction to the **Stellar Testnet**.
5. Once success is declared, the invoice status changes to **PAID** instantly.

#### Scenario B: Escrow Lock & Release
1. Select another invoice and click **Fund Escrow**. Watch the funds lock into the platform escrow wallet.
2. Go to the **Freelancer Hub** (`freelancer@afripay.com`) to verify you received a notification that the escrow is funded.
3. Switch back to the **Client Hub** and click **Approve & Release**. The backend will sign and submit the on-chain payout transaction from the platform escrow wallet to the freelancer's wallet.

#### Scenario C: Raise & Resolve Dispute
1. Fund the escrow for a project. 
2. As a Client, click **Raise Dispute**.
3. Log in as **Admin** (`admin@afripay.com`). Go to the **Disputes Queue**, review the dispute, and click **Release to Freelancer** or **Refund to Client** to resolve the block.

#### Scenario D: Stellar Channel Accounts Monitor & Sandbox
1. Log in as **Admin** (`admin@afripay.com`).
2. Go to the **Admin Desk** and click the **⚡ Stellar Channels** tab.
3. Click **Refresh Status** to fetch live channel account pool status from Stellar Horizon — observe balances, sequence numbers, and health of all 3 channel accounts.
4. In the **Concurrency Sandbox**, set the count to **3** and click **Run 3 Concurrent Releases**.
5. Observe that all 3 releases succeed simultaneously with distinct transaction hashes — demonstrating that the channel account pool eliminates `tx_bad_seq` sequence number conflicts under concurrent load.
