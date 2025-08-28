import axiosClient from './axiosClient';
import { Invoice } from './invoicesApi';

export interface DashboardData {
  customerCount: number;
  productCount: number;
  invoiceCount: number;
  invoicesToday: number;
  customersToday: number;
  productsToday: number;
  paidInvoiceCount: number;   // <-- Added back
  unpaidInvoiceCount: number; // <-- Added back
  recentSells: Invoice[];
}

export const getDashboardData = async (): Promise<DashboardData> => {
  const { data } = await axiosClient.get('/dashboard/data');
  return data;
};