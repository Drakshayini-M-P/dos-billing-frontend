import { Navigate, Outlet } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { Box } from '@mui/material';
import Sidebar from './Sidebar';

// This is the new layout for all pages that appear AFTER login
const AppLayout = () => (
  <Box sx={{ display: 'flex' }}>
    <Sidebar />
    <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: '#f4f6f8' }}>
      <Outlet /> {/* This is where the Dashboard, Customers, etc., will be rendered */}
    </Box>
  </Box>
);

const ProtectedRoute = () => {
  const { isAuthenticated } = useAuthContext();

  // If the user is authenticated, render the AppLayout which contains the Sidebar and the page content.
  // Otherwise, redirect them to the /login page.
  return isAuthenticated ? <AppLayout /> : <Navigate to="/login" />;
};

export default ProtectedRoute;