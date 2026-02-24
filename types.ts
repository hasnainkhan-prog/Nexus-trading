
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  country: string; // Default 'Pakistan'
  phoneNumber?: string; // New Field
  profilePicture?: string;
  joinDate: string;
  coursesEnrolled: string[]; // IDs
  isBlocked: boolean;
  subscriptionExpiry: string; // Date string for AI access
  
  // New Wallet & Referral Fields
  walletBalance: number;
  referralCode: string;
  referredBy?: string; // ID of referrer
  referralStats: {
    invited: number;
    purchased: number;
    rewardClaimed: boolean; // Tracks if the $50 bonus was paid
  };
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  price: number;
  rating: number; // 1-5
  thumbnail: string;
  modules: string[]; // List of module titles
  mediaUrl?: string; // Video or PDF link
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  isPublished: boolean;
}

export enum SignalStatus {
  ACTIVE = 'ACTIVE',
  HIT_TP = 'HIT_TP',
  HIT_SL = 'HIT_SL',
  CLOSED = 'CLOSED',
  EXPIRED = 'EXPIRED'
}

export enum SignalType {
  BUY = 'BUY',
  SELL = 'SELL'
}

export interface Signal {
  id: string;
  pair: string; // e.g., XAUUSD
  type: SignalType;
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2?: number;
  takeProfit3?: number;
  status: SignalStatus;
  timestamp: string;
  description?: string; // Notes
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userImage?: string;
  rating: number;
  text: string;
  image?: string;
  date: string;
  country: string;
  isApproved: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum PaymentType {
  SUBSCRIPTION = 'SUBSCRIPTION', // For Nexus AI
  COURSE = 'COURSE',
  INVESTMENT_DEPOSIT = 'INVESTMENT_DEPOSIT'
}

export interface Payment {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  type: PaymentType;
  itemId?: string; // Course ID or Plan ID or Investment ID
  status: PaymentStatus;
  transactionRef: string; // User submitted ID
  paymentMethod: string; // Easypaisa, Bank, etc.
  screenshotUrl?: string; // Base64 or URL
  date: string;
  adminNote?: string;
}

export interface PaymentSettings {
  easypaisa: {
    enabled: boolean;
    number: string;
    title: string;
    instructions: string;
  };
  jazzcash: {
    enabled: boolean;
    number: string;
    title: string;
    instructions: string;
  };
  bank: {
    enabled: boolean;
    bankName: string;
    accountNumber: string;
    accountTitle: string;
    iban: string;
    instructions: string;
  };
  usdt: {
    enabled: boolean;
    network: string; // TRC20
    address: string;
    instructions: string;
  };
}

export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'SPEND' | 'REWARD' | 'INVESTMENT_PROFIT' | 'INVESTMENT_LOSS';
  amount: number;
  description: string;
  date: string;
  status: 'COMPLETED' | 'PENDING' | 'REJECTED';
}

export enum WithdrawalMethod {
  BANK = 'BANK',
  CRYPTO = 'CRYPTO',
  ADDRESS = 'ADDRESS',
  EASYPAISA = 'EASYPAISA',
  JAZZCASH = 'JAZZCASH'
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  method: WithdrawalMethod;
  amount: number;
  details: {
    bankName?: string;
    accountNumber?: string;
    iban?: string;
    cnic?: string;
    walletAddress?: string; // Crypto
    fullAddress?: string; // Physical
    city?: string;
    postalCode?: string;
    fullName: string;
    mobileNumber?: string; // Easypaisa/Jazzcash
  };
  status: 'PENDING' | 'APPROVED' | 'SUCCESS' | 'REJECTED';
  date: string;
  source: 'WALLET' | 'INVESTMENT'; // Critical for separation
  adminNote?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  maxUses: number;
  usedCount: number;
  expiryDate: string;
  isActive: boolean;
  targetAudience: 'ALL' | 'NEW_USERS';
}

// --- INVESTMENT MODULE TYPES ---

export enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export interface InvestmentPlan {
  id: string;
  name: string;
  minDeposit: number;
  riskLevel: RiskLevel;
  expectedReturnRange: string; // e.g., "3% - 8%"
  description: string;
  features: string[];
}

export interface UserInvestment {
  id: string;
  userId: string;
  userName: string;
  planId: string;
  planName: string;
  amount: number; // Invested Amount
  date: string;
  status: 'pending' | 'approved' | 'completed' | 'rejected';
  
  // Money Management Fields - LIFETIME MODEL
  profit: number;
  companyFee: number;
  paymentProof: string;
  withdrawRequested: number;
  withdrawn: number;
  
  // Transaction Details
  paymentMethod?: string;
  transactionRef?: string;
  notes?: string;
}

export interface InvestmentTransaction {
  id: string;
  userId: string;
  investmentId: string;
  type: 'DEPOSIT' | 'PROFIT' | 'LOSS' | 'FEE' | 'WITHDRAWAL';
  amount: number;
  date: string;
  description: string;
}

export interface AdminStats {
  totalUsers: number;
  activePortfolios: number;
  totalAUM: number;
  totalProfitsDistributed: number;
  companyEarnings: number;
  pendingDeposits: number;
  pendingWithdrawals: number;
}

export interface Log {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  adminId?: string;
}