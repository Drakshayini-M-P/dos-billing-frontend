import axiosClient from './axiosClient';
import { Product } from './productsApi';

// Represents a single line item within an invoice
export interface InvoiceItem {
  id: number;
  product: Product;
  quantity: number;
  unitPrice: number;
}

// Represents a Customer object nested inside an Invoice
export interface InvoiceCustomer {
  name: string;
  email: string;
}

// The main Invoice interface, now with all necessary fields
export interface Invoice {
  id: number;
  invoiceId: string;
  customer?: InvoiceCustomer;
  amount: number;
  paymentStatus: string;
  createdAt: string;
  items?: InvoiceItem[];
}

// The interface for the overview page data
export interface InvoiceOverview {
  totalAmount: number;
  paidAmount: number;
  unpaidAmount: number;
  totalInvoiceCount: number;
  paidInvoiceCount: number;
  unpaidInvoiceCount: number;
  recentInvoices: Invoice[];
}

// Types for creating/updating invoices
export interface NewInvoiceItem { productId: number; quantity: number; }
export interface NewInvoicePayload { customerId: number; paymentStatus: string; items: NewInvoiceItem[]; }
export type UpdateInvoicePayload = { paymentStatus: string; };

// --- API FUNCTIONS ---

export const getInvoices = async (): Promise<Invoice[]> => {
  const { data } = await axiosClient.get('/invoices');
  return data;
};

export const getInvoiceById = async (invoiceId: number): Promise<Invoice> => {
  const { data } = await axiosClient.get(`/invoices/${invoiceId}`);
  return data;
};

export const getInvoiceOverview = async (): Promise<InvoiceOverview> => {
  const { data } = await axiosClient.get('/invoices/overview');
  return data;
};

export const createInvoice = async (payload: NewInvoicePayload): Promise<Invoice> => {
  const { data } = await axiosClient.post('/invoices', payload);
  return data;
};

export const updateInvoice = async (invoiceId: number, updates: UpdateInvoicePayload): Promise<Invoice> => {
  const { data } = await axiosClient.put(`/invoices/${invoiceId}`, updates);
  return data;
};

export const deleteInvoice = async (invoiceId: number): Promise<void> => {
  await axiosClient.delete(`/invoices/${invoiceId}`);
};