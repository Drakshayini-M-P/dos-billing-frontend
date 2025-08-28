import axiosClient from './axiosClient';

// --- THIS IS THE CRITICAL FIX ---
// This interface now correctly matches the nested structure from the backend
export interface Payment {
  id: number;
  invoice: {
    id: number;
    invoiceId: string;
    customer?: {
      name: string;
    };
  };
  amount: number;
  paymentMethod: string;
  paymentDate: string;
}

// This payload is correct
export interface NewPaymentPayload {
  invoiceId: number;
  amount: number;
  paymentMethod: string;
  notes?: string;
}

export const getPayments = async (): Promise<Payment[]> => {
  const { data } = await axiosClient.get('/payments');
  return data;
};

export const createPayment = async (payload: NewPaymentPayload): Promise<Payment> => {
  const { data } = await axiosClient.post('/payments', payload);
  return data;
};