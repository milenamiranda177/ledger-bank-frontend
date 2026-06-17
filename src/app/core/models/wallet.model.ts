export type TransactionType = 'Debit' | 'Credit' | 'Transfer' ;

export interface Wallet {
  id: string;
  walletNumber: string;
  balance: number;
  currency: string;
  updatedAt: string;
  lastTransactionType: TransactionType;
}

export interface Transaction {
  id: string;
  walletId: string;
  amount: number;
  date: string;
  transactionType: TransactionType;
  description: string;
}

export interface TransferRequest {
  fromWalletId?: string;
  toWalletId?: string;
  amount: number;
  type: 'Debit' | 'Credit' | 'Transfer';
  description?: string;
}

export interface CreateWalletRequest {
  userId: string | number;
  walletNumber: string;
}
