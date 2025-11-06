export enum PaymentMethod {
  CASH = 'Cash',
  CARD = 'Card',
  UPI = 'UPI',
  ONLINE = 'Online',
  MEMBERSHIP_DEDUCTION = 'Membership Deduction'
}

export enum PaymentStatus {
  PENDING = 'Pending',
  COMPLETED = 'Completed',
  FAILED = 'Failed',
  REFUNDED = 'Refunded'
}

export interface Payment {
  payment_id: number;
  booking_id?: number;
  membership_id?: number;
  user_id: number;
  amount: number;
  payment_date: Date;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  transaction_reference?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreatePaymentDTO {
  booking_id?: number;
  membership_id?: number;
  user_id: number;
  amount: number;
  payment_method: PaymentMethod;
  payment_status?: PaymentStatus;
  transaction_reference?: string;
}
