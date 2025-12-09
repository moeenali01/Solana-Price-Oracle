use anchor_lang::prelude::*;

pub mod state;
use state::*;

declare_id!("FhJUJ2XGFD1kH7bG6mTnnP4rJ8Yw86SCxywfxkXWm3L6");

#[program]
pub mod oracle {
    use super::*;

    pub fn initialize_oracle(
        ctx: Context<InitializeOracle>,
        asset_symbol: String,
        initial_price: u64,
    ) -> Result<()> {
        require!(
            asset_symbol.len() <= OracleState::MAX_SYMBOL_LEN,
            OracleError::SymbolTooLong
        );

        let oracle = &mut ctx.accounts.oracle_state;
        let clock = Clock::get()?;

        oracle.asset_symbol = asset_symbol;
        oracle.price = initial_price;
        oracle.last_updated = clock.unix_timestamp;
        oracle.authority = ctx.accounts.authority.key();
        oracle.bump = ctx.bumps.oracle_state;

        msg!("Oracle initialized for {}", oracle.asset_symbol);
        Ok(())
    }

    pub fn update_price(
        ctx: Context<UpdatePrice>,
        new_price: u64,
    ) -> Result<()> {
        let oracle = &mut ctx.accounts.oracle_state;
        let clock = Clock::get()?;

        oracle.price = new_price;
        oracle.last_updated = clock.unix_timestamp;

        msg!("Price updated to {} at {}", new_price, clock.unix_timestamp);
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(asset_symbol: String)]
pub struct InitializeOracle<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + OracleState::INIT_SPACE,
        seeds = [b"oracle", asset_symbol.as_bytes()],
        bump
    )]
    pub oracle_state: Account<'info, OracleState>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UpdatePrice<'info> {
    #[account(
        mut,
        has_one = authority @ OracleError::Unauthorized,
    )]
    pub oracle_state: Account<'info, OracleState>,
    
    pub authority: Signer<'info>,
}

#[error_code]
pub enum OracleError {
    #[msg("Unauthorized: Only authority can update price")]
    Unauthorized,
    #[msg("Asset symbol too long")]
    SymbolTooLong,
}
