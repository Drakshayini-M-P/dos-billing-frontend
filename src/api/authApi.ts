import axiosClient from './axiosClient';

// --- LOGIN ---
export const login = async (email: string, password: string): Promise<{ accessToken: string }> => {
  const { data } = await axiosClient.post('/auth/login', { email, password });
  return data;
};

// --- REGISTER ---
export interface RegistrationPayload {
  name: string;
  phone: string;
  email: string;
  password: string;
}

export const register = async (payload: RegistrationPayload): Promise<any> => {
  const { data } = await axiosClient.post('/auth/register', payload);
  return data;
};