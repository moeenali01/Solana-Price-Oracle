# Solana Price Oracle - Pricefeed

A decentralized price oracle built on Solana using the Anchor framework. This project fetches real-time Bitcoin prices from CoinGecko and stores them on-chain, providing a reliable price feed for DeFi applications.

## 📋 Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Deployment Guide](#deployment-guide)
- [Usage](#usage)
- [API Reference](#api-reference)

## ✨ Features

- **On-chain Price Storage**: Store cryptocurrency prices on Solana blockchain
- **Real-time Price Updates**: Fetch current BTC prices from CoinGecko API
- **RESTful API**: Express.js server for easy interaction with the oracle
- **Authority Control**: Only authorized wallets can update prices
- **TypeScript Client**: Type-safe client library for oracle interactions

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher): [Download](https://nodejs.org/)
- **Rust** (v1.70 or higher): [Install](https://www.rust-lang.org/tools/install)
- **Solana CLI** (v1.18 or higher): [Install](https://docs.solana.com/cli/install-solana-cli-tools)
- **Anchor Framework** (v0.31.1): [Install](https://www.anchor-lang.com/docs/installation)
- **Yarn** package manager: `npm install -g yarn`

### Verify Installations

```bash
node --version
rustc --version
solana --version
anchor --version
yarn --version
```

## 📁 Project Structure

```
pricefeed/
├── programs/
│   └── pricefeed/
│       ├── src/
│       │   ├── lib.rs          # Main program logic
│       │   └── state.rs        # Oracle state definition
│       └── Cargo.toml
├── app/
│   ├── api/
│   │   └── server.ts           # Express API server
│   └── client/
│       └── index.ts            # TypeScript oracle client
├── scripts/
│   └── initialize.ts           # Oracle initialization script
├── tests/
│   └── pricefeed.ts           
├── target/
│   ├── deploy/                
│   ├── idl/                  
│   └── types/                 
├── Anchor.toml              
├── Cargo.toml                
└── package.json              
```

## 📦 Installation

### 1. Clone the Repository

```bash
cd "Solana Contracts/Price Oracles/pricefeed"
```

### 2. Install Dependencies

```bash
# Install Node.js dependencies
yarn install

# Or using npm
npm install
```

### 3. Build the Program

```bash
anchor build
```

This will:
- Compile the Rust program
- Generate IDL (Interface Definition Language) files
- Create TypeScript type definitions
- Output compiled program to `target/deploy/`

## ⚙️ Configuration

### 1. Set Up Solana Wallet

#### Create a New Wallet (if you don't have one)

```bash
solana-keygen new --outfile ~/oracle-keypair.json
```

#### Or Use Existing Wallet

```bash
# Set your keypair path
solana config set --keypair ~/oracle-keypair.json
```

### 2. Configure Solana CLI for Localnet

```bash
solana config set --url localhost
```

Verify configuration:
```bash
solana config get
```

Expected output:
```
Config File: /Users/moeen/.config/solana/cli/config.yml
RPC URL: http://localhost:8899 
WebSocket URL: ws://localhost:8900/ (computed)
Keypair Path: /Users/moeen/oracle-keypair.json 
Commitment: confirmed
```

### 3. Update Anchor.toml

The `Anchor.toml` file should be configured as follows:

```toml
[provider]
cluster = "localnet"
wallet = "~/oracle-keypair.json"

[programs.localnet]
pricefeed = "FhJUJ2XGFD1kH7bG6mTnnP4rJ8Yw86SCxywfxkXWm3L6"
```

**Note**: The program ID is auto-generated. If you need to change it:

```bash
anchor keys list
# Copy the program ID and update Anchor.toml and programs/pricefeed/src/lib.rs
```

## 🚀 Deployment Guide

### Step 1: Start Local Validator

Open a **new terminal** and start the Solana test validator:

```bash
solana-test-validator
```

**Important**: Keep this terminal running. The validator must stay active for all subsequent steps.

Expected output:
```
Ledger location: test-ledger
Log: test-ledger/validator.log
⠁ Initializing...
Identity: ...
Genesis Hash: ...
Version: ...
Shred Version: ...
```

### Step 2: Airdrop SOL (New Terminal)

In a **new terminal**, airdrop SOL to your wallet for transaction fees:

```bash
# Check your wallet address
solana address

# Airdrop 5 SOL
solana airdrop 5

# Verify balance
solana balance
```

Expected output:
```
5 SOL
```

### Step 3: Deploy the Program

```bash
cd "/Users/moeen/Desktop/Solana Contracts/Price Oracles/pricefeed"
anchor deploy
```

Expected output:
```
Deploying cluster: localnet
Upgrade authority: /Users/moeen/oracle-keypair.json
Deploying program "pricefeed"...
Program path: /Users/moeen/Desktop/Solana Contracts/Price Oracles/pricefeed/target/deploy/pricefeed.so...
Program Id: FhJUJ2XGFD1kH7bG6mTnnP4rJ8Yw86SCxywfxkXWm3L6

Deploy success
```

### Step 4: Initialize the Oracle

Run the initialization script to create the oracle account:

```bash
npx ts-node scripts/initialize.ts
```

**Note**: Make sure to set the `ANCHOR_WALLET` environment variable if needed:

```bash
ANCHOR_WALLET=~/oracle-keypair.json npx ts-node scripts/initialize.ts
```

Expected output:
```
🚀 Initializing Oracle...
Program ID: FhJUJ2XGFD1kH7bG6mTnnP4rJ8Yw86SCxywfxkXWm3L6
Authority: A2DZ2Ma2oabkYim8YsmMuN5R7rSnQyUk6gB3H3g1Jtqu
Oracle PDA: H5Ab2mwJi1h93eRH1QU6qqZXtemdSXxufLADAMeNfRWk

✅ Oracle initialized successfully!
Transaction: 3QC334Jjnrkwy9FMHYh1rrdq2zwrJRiEvwB8Abt3Y2GU...
```

### Step 5: Verify Deployment

Check if the oracle account was created:

```bash
solana account H5Ab2mwJi1h93eRH1QU6qqZXtemdSXxufLADAMeNfRWk
```

Expected output:
```
Public Key: H5Ab2mwJi1h93eRH1QU6qqZXtemdSXxufLADAMeNfRWk
Balance: 0.00138504 SOL
Owner: FhJUJ2XGFD1kH7bG6mTnnP4rJ8Yw86SCxywfxkXWm3L6
Executable: false
...
```

## 🎯 Usage

### Running the API Server

The API server provides RESTful endpoints to interact with the on-chain oracle.

#### Start the Server

```bash
ANCHOR_WALLET=~/oracle-keypair.json npm run api
```

Expected output:
```
Oracle API running on port 3000
```

**Keep this terminal running** to maintain the API server.

### API Endpoints

#### 1. Update Oracle Price

Fetches the current BTC price from CoinGecko and updates the on-chain oracle.

```bash
curl -X POST http://localhost:3000/update-oracle
```

**Response (Success)**:
```json
{
  "success": true,
  "transaction": "5kF7hX...",
  "price": 9392500,
  "asset": "BTC",
  "timestamp": "2025-12-10T12:34:56.789Z"
}
```
**Note**: Price is stored as an integer (multiply by 100). Example: `9392500` = $93,925.00



#### 2. Get Oracle Status

Retrieves current on-chain price and compares with external CoinGecko price.

```bash
curl http://localhost:3000/oracle-status
```

**Response**:
```json
{
  "onChainPrice": "9392500",
  "externalPrice": 9392500,
  "lastUpdated": "2025-12-10T12:34:56.789Z",
  "asset": "BTC"
}
```

### Using the TypeScript Client

You can also interact with the oracle programmatically:

```typescript
import * as anchor from "@coral-xyz/anchor";
import { OracleClient } from "./app/client";

// Setup
const connection = new anchor.web3.Connection("http://127.0.0.1:8899");
const wallet = anchor.Wallet.local();
const provider = new anchor.AnchorProvider(connection, wallet, {});
const program = anchor.workspace.Oracle;

// Create client
const client = new OracleClient(program, wallet.payer);

// Read current price
const data = await client.readPrice("BTC");
console.log("Current BTC Price:", data.price.toString());

// Update price (requires authority)
const tx = await client.updatePrice("BTC", 9500000);
console.log("Price updated:", tx);
```

## 📚 API Reference

### OracleClient Methods

#### `initializeOracle(assetSymbol: string, initialPrice: number)`

Creates a new oracle account for a specific asset.

**Parameters**:
- `assetSymbol`: Asset identifier (max 10 characters), e.g., "BTC"
- `initialPrice`: Initial price as integer (e.g., 5000000 for $50,000.00)

**Returns**: `PublicKey` of the created oracle PDA

#### `updatePrice(assetSymbol: string, newPrice: number)`

Updates the price for an existing oracle.

**Parameters**:
- `assetSymbol`: Asset identifier
- `newPrice`: New price as integer

**Returns**: Transaction signature

**Requirements**: Must be signed by the oracle authority

#### `readPrice(assetSymbol: string)`

Reads the current price data from the oracle.

**Parameters**:
- `assetSymbol`: Asset identifier

**Returns**: Oracle data object containing:
```typescript
{
  assetSymbol: string;
  price: BN;
  lastUpdated: BN;
  authority: PublicKey;
  bump: number;
}
```

```

## 📝 Environment Variables

Create a `.env` file for easier configuration:

```bash
ANCHOR_WALLET=~/oracle-keypair.json
RPC_URL=http://127.0.0.1:8899
PROGRAM_ID=FhJUJ2XGFD1kH7bG6mTnnP4rJ8Yw86SCxywfxkXWm3L6
```



#

**Happy Building! 🚀**

