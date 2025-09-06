export interface Shop {
  id: number;
  admin_id: number;
  shop_name: string;
  username: string;
  card_number: string;
  balance: number;
  created_at: string;
}

export interface User {
  id: number;
  shop_id: number;
  username: string;
  card_number: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: number;
  user_id: number;
  type: 'deposit' | 'withdraw';
  amount: number;
  fee: number;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
  username?: string;
  card_number?: string;
}

export interface AdminTransaction {
  id: number;
  admin_id: number;
  shop_id: number;
  type: 'transfer_to_shop' | 'transfer_from_shop';
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
  admin_name?: string;
  shop_name?: string;
}

export interface Admin {
  id: number;
  name: string;
  username: string;
  card_number: string;
  balance: number;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user_type: 'super_admin' | 'admin' | 'shop';
  user_id: number;
  name: string;
  username?: string;
  balance?: number;
  admin_id?: number;
  shop_name?: string;
  card_number?: string;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  card_number: string;
}

export interface TransactionRequest {
  user_id: number;
  amount: number;
}

export interface VolumeStats {
  totalDeposits: number;
  totalWithdrawals: number;
  netVolume: number;
}