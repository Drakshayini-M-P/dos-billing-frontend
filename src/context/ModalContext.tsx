import { createContext, useState, ReactNode, useContext } from 'react';
import { Product } from '../api/productsApi';
import { Invoice } from '../api/invoicesApi';

interface ModalContextType {
  // Add Product Modal
  isAddProductModalOpen: boolean;
  openAddProductModal: (onSuccess: () => void) => void;

  // Edit Product Modal
  isEditProductModalOpen: boolean;
  productToEdit: Product | null;
  openEditProductModal: (product: Product, onSuccess: () => void) => void;

  // Edit Invoice Modal
  isEditInvoiceModalOpen: boolean;
  invoiceToEdit: Invoice | null;
  openEditInvoiceModal: (invoice: Invoice, onSuccess: () => void) => void;

  // Generic functions to close any modal and handle success
  closeModal: () => void;
  onModalSubmitSuccess: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  // State for Add Product Modal
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  
  // State for Edit Product Modal
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  // State for Edit Invoice Modal
  const [isEditInvoiceModalOpen, setIsEditInvoiceModalOpen] = useState(false);
  const [invoiceToEdit, setInvoiceToEdit] = useState<Invoice | null>(null);

  // A generic callback function for when a modal form is successfully submitted
  const [onModalSubmitSuccess, setOnModalSubmitSuccess] = useState<() => void>(() => {});

  const openAddProductModal = (onSuccess: () => void) => {
    setOnModalSubmitSuccess(() => onSuccess);
    setIsAddProductModalOpen(true);
  };

  const openEditProductModal = (product: Product, onSuccess: () => void) => {
    setProductToEdit(product);
    setOnModalSubmitSuccess(() => onSuccess);
    setIsEditProductModalOpen(true);
  };

  const openEditInvoiceModal = (invoice: Invoice, onSuccess: () => void) => {
    setInvoiceToEdit(invoice);
    setOnModalSubmitSuccess(() => onSuccess);
    setIsEditInvoiceModalOpen(true);
  };

  const closeModal = () => {
    setIsAddProductModalOpen(false);
    setIsEditProductModalOpen(false);
    setIsEditInvoiceModalOpen(false);
    // Clear any data that was being edited
    setProductToEdit(null);
    setInvoiceToEdit(null);
  };

  return (
    <ModalContext.Provider value={{
      isAddProductModalOpen, openAddProductModal,
      isEditProductModalOpen, productToEdit, openEditProductModal,
      isEditInvoiceModalOpen, invoiceToEdit, openEditInvoiceModal,
      closeModal, onModalSubmitSuccess
    }}>
      {children}
    </ModalContext.Provider>
  );
};

export const useModalContext = () => {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error('useModalContext must be used within a ModalProvider');
  }
  return context;
};