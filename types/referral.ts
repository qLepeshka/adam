export type ReferralCodeResponse = {
  id?: number;
  user_id?: number;
  code: string;
  is_active?: boolean;
  created_at?: string;
};

export type ReferralValidationResponse = {
  valid: true;
  code: string;
  referrer_name: string;
};

export type BonusTransaction = {
  id: number;
  amount: number;
  type: string;
  description: string;
  balance_before: number;
  balance_after: number;
  created_at: string;
};

export type BonusPagination = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
};

export type BonusInfoResponse = {
  balance: number;
  transactions: BonusTransaction[];
  pagination: BonusPagination;
};
