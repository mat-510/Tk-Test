
export enum VoucherType {
  TRADE = 'Trade',
  FUND = 'Fund',
  EXPENSE = 'Expense'
}

export interface Ledger {
  id: string;
  name: string;
  type: string;
  openingBalance: number;
}

export interface StockItem {
  id: string;
  name: string;
  parentAsset: string; 
  group: string; 
  openingQty: number;
  openingRate: number;
}

export interface Strategy {
  id: string;
  name: string;
}

export interface TradeLogic {
  id: string;
  name: string;
}

export interface TradeLine {
  id: string;
  type: 'Buy' | 'Sell';
  scriptId: string;
  qty: number;
  rate: number;
}

export interface ExpenseCharge {
  id: string;
  name: string;
  amount: number;
}

export interface Voucher {
  id: string;
  type: VoucherType;
  date: string;
  refNo: string;
  brokerId?: string;
  ledgerId?: string;
  status?: 'Hold' | 'Complete';
  subType?: 'Deposit' | 'Withdraw';
  strategyId?: string;
  rulesFollowed?: boolean;
  tradeLogic?: string;
  executionMode?: string; 
  plannedRR?: string;
  maxRRReached?: string;
  actualOutcome?: string;
  exitReason?: string;
  amount: number;
  transferToLedgerId?: string;
  narration?: string;
  lines?: TradeLine[];
  charges?: ExpenseCharge[];
  deletedAt?: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  timestamp: string;
  status: 'pending' | 'approved';
}

export interface WalletTransaction {
  id: string;
  date: string;
  type: 'Credit' | 'Debit';
  description: string;
  amount: number;
  referenceId?: string;
}

export type SubscriptionType = 'PAY_PER_DAY' | 'YEARLY';

export interface UserProfile {
  userId: string;
  email?: string;
  phoneNumber?: string;
  role?: 'admin' | 'user';
  passwordHash: string;
  planType?: 'FREE' | 'PRO';
  planExpiry?: string;
  trialUsed?: boolean;
  trialActive?: boolean;
  trialExpiry?: string;
  trialPromptShown?: boolean;
  expiryDate: string;
  trialExpiryDate: string;
  walletBalance: number;
  usageLimit: number;
  walletHistory: WalletTransaction[];
  referralCode: string;
  referredBy?: string;
  referralBalance: number;
  totalReferrals: number;
  referralEarnings: number;
  isBlocked?: boolean;
  totalPaidReferrals?: number;
  referralStage?: number;
  suspiciousActivityCount?: number;
  lastActivityDate?: string;
  joinedAt?: string;
}

export interface ReferralStage {
  min: number;
  max: number;
  percentage: number;
}

export interface ReferralPolicy {
  enabled: boolean;
  stages: ReferralStage[];
  percentage: number;
  recurringPercentage?: number;
  minPlanStatus: string;
  withdraw: {
    enabled: boolean;
    minReferrals: number;
    minBalance: number;
    manualApproval: true;
  };
}

export interface WithdrawRequest {
  id: string;
  userId: string;
  userDisplayName: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  paymentDetails: string;
  reviewedAt?: string;
}

export interface ReferralRecord {
  id: string;
  referrerId: string;
  referredId: string;
  date: string;
  amount: number;
  status: 'pending' | 'paid';
}

export interface RiskSettings {
  maxTrades: number;
  maxLoss: number;
  maxProfit: number;
  enabled: boolean;
}

export interface AppSettings {
  lockCompleted: boolean;
  brokerCharges: Record<string, any>;
  expenseTemplates: Record<string, ExpenseCharge[]>;
  selectedPeriod: string;
  globalCustomRange?: { start: string; end: string };
  googleDriveBackupEnabled: boolean;
  lastDriveBackup?: string;
  riskSettings: RiskSettings;
}

export interface AppState {
  user: UserProfile;
  ledgers: Ledger[];
  stockItems: StockItem[];
  strategies: Strategy[];
  tradeLogics: TradeLogic[];
  executionModes: Strategy[];
  vouchers: Voucher[];
  recycleBin: Voucher[];
  settings: AppSettings;
  stockGroups: string[];
  ledgerTypes: string[];
  savedChargeNames: string[];
}
