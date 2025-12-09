use anchor_lang::prelude::*;

#[account]
#[derive(InitSpace)]
pub struct OracleState {
    #[max_len(10)]
    pub asset_symbol: String,      // 4 + max 10 bytes
    pub price: u64,                 // 8 bytes
    pub last_updated: i64,          // 8 bytes
    pub authority: Pubkey,          // 32 bytes
    pub bump: u8,                   // 1 byte for PDA
}

impl OracleState {
    pub const MAX_SYMBOL_LEN: usize = 10;
}
