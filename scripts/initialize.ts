import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";

async function main() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  
  const program = anchor.workspace.Oracle;
  const ASSET_SYMBOL = "BTC";
  
  const [oracleStatePda] = PublicKey.findProgramAddressSync(
    [Buffer.from("oracle"), Buffer.from(ASSET_SYMBOL)],
    program.programId
  );
  
  console.log("Initializing oracle for", ASSET_SYMBOL);
  console.log("Oracle PDA:", oracleStatePda.toString());
  
  const tx = await program.methods
    .initializeOracle(ASSET_SYMBOL, new anchor.BN(5000000)) // $50,000.00
    .rpc();
  
  console.log("✅ Oracle initialized! Transaction:", tx);
  
  // Read the initialized data
  const oracleData = await program.account.oracleState.fetch(oracleStatePda);
  console.log("\n📊 Oracle Data:");
  console.log("  Asset:", oracleData.assetSymbol);
  console.log("  Price:", oracleData.price.toString());
  console.log("  Authority:", oracleData.authority.toString());
}

main();
