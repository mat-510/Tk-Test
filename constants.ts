
import { AppState, VoucherType } from './types';

export const DEFAULT_LEDGER_TYPES = ['Broker', 'Bank Account', 'Indirect Expense', 'Capital Account'];
export const DEFAULT_GROUPS = ['Equity', 'Equity F&O', 'Index F&O', 'Commodity'];

export const STANDARD_BROKER_CHARGES = [
  { id: 'chg_1', name: 'Brokerage', amount: 20 },
  { id: 'chg_2', name: 'Exchange Txn Charge', amount: 0 },
  { id: 'chg_3', name: 'STT', amount: 0 },
  { id: 'chg_4', name: 'SEBI Turnover Fees', amount: 0 },
  { id: 'chg_5', name: 'Stamp Duty', amount: 0 },
  { id: 'chg_6', name: 'GST (CGST+SGST)', amount: 0 }
];

export const DAILY_CHARGE = 25;
export const YEARLY_DAILY_CHARGE = 15;
export const YEARLY_PLAN_PRICE = 4500;
export const MIN_RECHARGE = 500;

export const RR_OPTIONS = ['1:1', '1:1.5', '1:2', '1:2.5', '1:3', '1:4', '1:5', 'Custom'];
export const EXIT_REASONS = ['Target Hit', 'Trailing SL Hit', 'Manual Exit', 'Time Exit', 'SL Hit', 'Breakeven', 'Custom'];

const trialDate = new Date();
trialDate.setDate(trialDate.getDate() + 7);

export const INITIAL_STATE: AppState = {
  user: {
    userId: 'Trader_99',
    passwordHash: '********',
    planType: 'FREE',
    planExpiry: '',
    trialUsed: false,
    trialActive: false,
    trialExpiry: '',
    trialPromptShown: false,
    expiryDate: '2026-03-31',
    trialExpiryDate: trialDate.toISOString().split('T')[0],
    walletBalance: 0,
    usageLimit: 1000,
    walletHistory: [],
    referralCode: 'TK-DEFAULT',
    referralBalance: 0,
    totalReferrals: 0,
    referralEarnings: 0,
    totalPaidReferrals: 0
  },
  ledgers: [
    { id: 'def_l1', name: 'Zerodha', type: 'Broker', openingBalance: 0 },
    { id: 'def_l2', name: 'Mstock', type: 'Broker', openingBalance: 0 },
    { id: 'def_l3', name: 'Dhan', type: 'Broker', openingBalance: 0 }
  ],
  stockItems: [
    { id: 'def_s1', name: 'Nifty Call Options', parentAsset: 'NIFTY F&O', group: 'Index F&O', openingQty: 0, openingRate: 0 },
    { id: 'def_s2', name: 'Nifty Put Options', parentAsset: 'NIFTY F&O', group: 'Index F&O', openingQty: 0, openingRate: 0 },
    { id: 'def_s3', name: 'Reliance Industries', parentAsset: 'RELIANCE', group: 'Equity', openingQty: 0, openingRate: 0 },
    { id: 'def_s4', name: 'Tata Steel', parentAsset: 'TATA STEEL', group: 'Equity', openingQty: 0, openingRate: 0 }
  ],
  strategies: [
    { id: 'def_st1', name: 'Intraday Scalping' },
    { id: 'def_st2', name: 'Swing Trading' },
    { id: 'def_st3', name: 'Option Selling' }
  ],
  tradeLogics: [
    { id: 'log_1', name: 'Price Action Breakout' },
    { id: 'log_2', name: 'Support / Resistance Reversal' },
    { id: 'log_3', name: 'EMA / MA Crossover' },
    { id: 'log_4', name: 'Volume Spread Analysis' },
    { id: 'log_5', name: 'News Driven Momentum' }
  ],
  executionModes: [
    { id: 'mode_1', name: 'LONG' },
    { id: 'mode_2', name: 'SHORT' }
  ],
  vouchers: [],
  recycleBin: [],
  settings: {
    lockCompleted: true,
    brokerCharges: {},
    selectedPeriod: 'ALL',
    expenseTemplates: {
      'def_l1': STANDARD_BROKER_CHARGES,
      'def_l2': STANDARD_BROKER_CHARGES,
      'def_l3': STANDARD_BROKER_CHARGES
    },
    googleDriveBackupEnabled: false,
    riskSettings: {
      maxTrades: 3,
      maxLoss: 5000,
      maxProfit: 10000,
      enabled: false
    }
  },
  stockGroups: DEFAULT_GROUPS,
  ledgerTypes: DEFAULT_LEDGER_TYPES,
  savedChargeNames: ['Brokerage', 'STT', 'Stamp Duty', 'SEBI Turnover Fees', 'Exchange Txn Charge', 'GST (CGST+SGST)', 'Mobile Bill', 'Internet', 'Electricity', 'Rent', 'Stationary']
};
