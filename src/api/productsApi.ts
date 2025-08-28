import axiosClient from './axiosClient';

// This interface must match the fields in your backend Product model
export interface Product {
  id: number;
  name: string;
  status: string;
  stock: number;
  price: number;
  createdAt: string;
}

// Type for creating a new product (id is not needed)
// CORRECTED: Added the 'export' keyword
export type NewProduct = Omit<Product, 'id' | 'createdAt'>;

// Type for updating an existing product
// CORRECTED: Added the 'export' keyword
export type UpdateProductPayload = Partial<Omit<Product, 'id' | 'createdAt'>>;


// API call to get all products
export const getProducts = async (): Promise<Product[]> => {
  const { data } = await axiosClient.get('/products');
  return data;
};

// API call to create a new product
export const createProduct = async (product: NewProduct): Promise<Product> => {
  const { data } = await axiosClient.post('/products', product);
  return data;
};

// API call to update an existing product
export const updateProduct = async (productId: number, updates: UpdateProductPayload): Promise<Product> => {
  const { data } = await axiosClient.put(`/products/${productId}`, updates);
  return data;
};

// API call to delete a product
export const deleteProduct = async (productId: number): Promise<void> => {
  await axiosClient.delete(`/products/${productId}`);
};