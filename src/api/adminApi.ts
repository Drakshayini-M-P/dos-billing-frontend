import axiosClient from './axiosClient';

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'ADMIN' | 'ACCOUNT' | 'CUSTOMER';
}

export const getAllUsers = async (): Promise<User[]> => {
  const { data } = await axiosClient.get('/admin/users');
  return data;
};

export const updateUserRole = async (userId: number, role: string): Promise<User> => {
  const { data } = await axiosClient.put(`/admin/users/${userId}/role`, { role });
  return data;
};

// --- NEW FUNCTION ---
export const impersonateUser = async (userId: number): Promise<{ accessToken: string }> => {
  const { data } = await axiosClient.post(`/admin/users/${userId}/impersonate`);
  return data;
};