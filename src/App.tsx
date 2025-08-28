import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthContext } from './context/AuthContext';
import { useModalContext } from './context/ModalContext';
import { createProduct, updateProduct, NewProduct, UpdateProductPayload } from './api/productsApi';
import { updateInvoice, UpdateInvoicePayload } from './api/invoicesApi';

// Import Components
import ProtectedRoute from './components/ProtectedRoute';
import AddProductModal from './components/modals/AddProductModal';
import EditProductModal from './components/modals/EditProductModal';
import EditInvoiceModal from './components/modals/EditInvoiceModal';
import ImpersonationBanner from './components/ImpersonationBanner';

// Import All Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import Customers from './pages/Customers';
import Products from './pages/Products';
import Invoices from './pages/Invoices';
import CreateInvoice from './pages/CreateInvoice';
import ViewInvoice from './pages/ViewInvoice';
import Payments from './pages/Payments';
import AdminPayments from './pages/AdminPayments';
import AdminSettings from './pages/AdminSettings';

export default function App() {
  const { isAuthenticated, role } = useAuthContext();
  const {
    isAddProductModalOpen, isEditProductModalOpen, productToEdit,
    isEditInvoiceModalOpen, invoiceToEdit,
    closeModal, onModalSubmitSuccess
  } = useModalContext();

  const handleCreateProduct = (newProduct: NewProduct) => {
    createProduct(newProduct).then(() => {
      closeModal();
      onModalSubmitSuccess();
    }).catch(err => alert("Error: Could not create product."));
  };

  const handleUpdateProduct = (productId: number, updates: UpdateProductPayload) => {
    updateProduct(productId, updates).then(() => {
      closeModal();
      onModalSubmitSuccess();
    }).catch(err => alert("Error: Could not update product."));
  };

  const handleUpdateInvoice = (invoiceId: number, updates: UpdateInvoicePayload) => {
    updateInvoice(invoiceId, updates).then(() => {
      closeModal();
      onModalSubmitSuccess();
    }).catch(err => alert("Error: Could not update invoice."));
  };

  return (
    <Router>
      <ImpersonationBanner />
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <Register />} />
        <Route path="/*" element={<ProtectedRoute />}>
          <Route 
            index 
            element={
              (role === 'ROLE_ADMIN' || role === 'ROLE_ACCOUNT') 
              ? <Dashboard /> 
              : <CustomerDashboard />
            } 
          />
          <Route path="products" element={<Products />} />
          <Route 
            path="payments" 
            element={
              (role === 'ROLE_ADMIN' || role === 'ROLE_ACCOUNT') 
              ? <AdminPayments /> 
              : <Payments />
            } 
          />
          <Route path="invoices/:id" element={<ViewInvoice />} />
          {(role === 'ROLE_ADMIN' || role === 'ROLE_ACCOUNT') && (
            <>
              <Route path="invoices" element={<Invoices />} />
              <Route path="invoices/create" element={<CreateInvoice />} />
              <Route path="customers" element={<Customers />} />
            </>
          )}
          {role === 'ROLE_ADMIN' && (
            <Route path="admin-settings" element={<AdminSettings />} />
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>

      <AddProductModal open={isAddProductModalOpen} onClose={closeModal} onSubmit={handleCreateProduct} />
      <EditProductModal open={isEditProductModalOpen} onClose={closeModal} onSubmit={handleUpdateProduct} product={productToEdit} />
      <EditInvoiceModal open={isEditInvoiceModalOpen} onClose={closeModal} onSubmit={handleUpdateInvoice} invoice={invoiceToEdit} />
    </Router>
  );
}