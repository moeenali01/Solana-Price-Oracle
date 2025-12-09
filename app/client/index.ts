import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { Oracle } from "../../target/types/oracle";

const ASSET_SYMBOL = "BTC";

export class OracleClient {
  constructor(
    private program: Program<Oracle>,
    private authority: Keypair
  ) {}

  async initializeOracle(assetSymbol: string, initialPrice: number) {
    const [oracleStatePda] = PublicKey.findProgramAddressSync(
      [Buffer.from("oracle"), Buffer.from(assetSymbol)],
      this.program.programId
    );

    const tx = await this.program.methods
      .initializeOracle(assetSymbol, new anchor.BN(initialPrice))
      .signers([this.authority])
      .rpc();

    console.log(`Oracle initialized: ${tx}`);
    return oracleStatePda;
  }

  async updatePrice(assetSymbol: string, newPrice: number) {
    const [oracleStatePda] = PublicKey.findProgramAddressSync(
      [Buffer.from("oracle"), Buffer.from(assetSymbol)],
      this.program.programId
    );

    const tx = await this.program.methods
      .updatePrice(new anchor.BN(newPrice))
      .accountsPartial({
        oracleState: oracleStatePda,
        authority: this.authority.publicKey,
      })
      .signers([this.authority])
      .rpc();

    console.log(`Price updated: ${tx}`);
    return tx;
  }

  async readPrice(assetSymbol: string) {
    const [oracleStatePda] = PublicKey.findProgramAddressSync(
      [Buffer.from("oracle"), Buffer.from(assetSymbol)],
      this.program.programId
    );

    const oracleData = await this.program.account.oracleState.fetch(oracleStatePda);
    
    console.log({
      asset: oracleData.assetSymbol,
      price: oracleData.price.toString(),
      lastUpdated: new Date(oracleData.lastUpdated.toNumber() * 1000).toISOString(),
      authority: oracleData.authority.toString(),
    });

    return oracleData;
  }
}
