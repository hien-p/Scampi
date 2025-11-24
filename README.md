# Sui Wallet Cleanup

A lightweight, web-based utility to empower Sui users to identify, classify, and safely remove unwanted objects (spam NFTs) from their wallets.

## Features

- **Wallet Integration**: Connects with Suiet, Martian, Ethos, and other standard wallets.
- **Asset Discovery**: Scans wallet for non-coin objects (NFTs).
- **Classification Engine**:
  - **Legit**: Verified against a developer-maintained approved list.
  - **Scam**: Detected via Sui Guardians blocklists (packages, objects, domains).
  - **Suspicious**: Flagged by heuristic analysis (keywords like "Claim", "Reward", URL names).
- **Cleanup Actions**:
  - **Burn**: Batch transfer objects to the null address (`0x0...0`) using Programmable Transaction Blocks (PTBs).
  - **Hide**: Locally hide assets from the dashboard without on-chain interaction.
- **Community Voting**: (MVP) View and cast votes on package legitimacy (Legit vs Scam).

## Getting Started

### Prerequisites

- Node.js v18+
- pnpm or npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/sui-wallet-cleanup.git
   cd sui_wallet_cleanup
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser.

## Architecture

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS.
- **State Management**: TanStack Query (React Query).
- **Blockchain Interaction**: `@mysten/sui` SDK, `@mysten/dapp-kit`.
- **Security**: `dompurify` for metadata sanitization.

## Usage Guide

1. **Connect Wallet**: Click the "Connect Wallet" button.
2. **Scan**: The app automatically fetches your owned objects.
3. **Review**:
   - Check the status badges (Green Shield = Legit, Red Shield = Scam).
   - Use the filter tabs to view specific categories.
4. **Clean**:
   - Select unwanted items.
   - Click "Burn Selected".
   - Review the gas estimate in the modal.
   - Confirm the transaction in your wallet.

## Disclaimer

This tool is provided "as is". "Burning" assets transfers them to a null address, making them permanently irretrievable. Always verify the items you are selecting before confirming the transaction.
