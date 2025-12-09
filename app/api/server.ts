import express from "express";
import { OracleClient } from "../client";
import * as anchor from "@coral-xyz/anchor";
import { Connection, Keypair } from "@solana/web3.js";
import axios from "axios";

const app = express();
app.use(express.json());

const ASSET_SYMBOL = "BTC";
const RPC_URL = "http://127.0.0.1:8899";

// Initialize connection and program
const connection = new Connection(RPC_URL, "confirmed");
const wallet = anchor.Wallet.local();
const provider = new anchor.AnchorProvider(connection, wallet, {});
anchor.setProvider(provider);

const program = anchor.workspace.Oracle;
const oracleClient = new OracleClient(program, wallet.payer);

// Fetch external price (CoinGecko API)
async function fetchExternalPrice(asset: string): Promise<number> {
  try {
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd`
    );
    const price = response.data.bitcoin.usd;
    // Convert to integer (multiply by 100 for 2 decimal precision)
    return Math.floor(price * 100);
  } catch (error) {
    console.error("Error fetching price:", error);
    throw error;
  }
}

app.post("/update-oracle", async (req, res) => {
  try {
    const externalPrice = await fetchExternalPrice(ASSET_SYMBOL);
    
    const tx = await oracleClient.updatePrice(ASSET_SYMBOL, externalPrice);
    
    res.json({
      success: true,
      transaction: tx,
      price: externalPrice,
      asset: ASSET_SYMBOL,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.get("/oracle-status", async (req, res) => {
  try {
    const onChainData = await oracleClient.readPrice(ASSET_SYMBOL);
    const externalPrice = await fetchExternalPrice(ASSET_SYMBOL);
    
    res.json({
      onChainPrice: onChainData.price.toString(),
      externalPrice: externalPrice,
      lastUpdated: new Date(onChainData.lastUpdated.toNumber() * 1000).toISOString(),
      asset: onChainData.assetSymbol,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Oracle API running on port ${PORT}`);
});
