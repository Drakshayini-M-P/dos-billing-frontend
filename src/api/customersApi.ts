import axiosClient from './axiosClient';

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export type NewCustomer = Omit<Customer, 'id' | 'createdAt'>;
export type UpdateCustomerPayload = Omit<Customer, 'id' | 'createdAt'>; // For updates, all fields are usually sent

/**
 * Fetches all customers from the server.
 */
export const getCustomers = async (): Promise<Customer[]> => {
  try {
    const { data } = await axiosClient.get('/customers');
    return data;
  } catch (error) {
    console.error("Could not fetch customers:", error);
    return [];
  }
};

/**
 * Sends a request to create a new customer.
 */
export const createCustomer = async (customer: NewCustomer): Promise<Customer> => {
  const { data } = await axiosClient.post('/customers', customer);
  return data;
};

/**
 * Sends a request to update an existing customer.
 */
export const updateCustomer = async (customerId: number, updates: UpdateCustomerPayload): Promise<Customer> => {
  const { data } = await axiosClient.put(`/customers/${customerId}`, updates);
  return data;
};

/**
 * Sends a request to delete a customer.
 */
export const deleteCustomer = async (customerId: number): Promise<void> => {
  await axiosClient.delete(`/customers/${customerId}`);
};