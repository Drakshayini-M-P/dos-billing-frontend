import { NavLink } from 'react-router-dom';
import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider, Typography } from '@mui/material';
import { useAuthContext } from '../context/AuthContext';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory';
import PaymentIcon from '@mui/icons-material/Payment';
import ReceiptIcon from '@mui/icons-material/Receipt';
import PeopleIcon from '@mui/icons-material/People';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LogoutIcon from '@mui/icons-material/Logout';

export default function Sidebar() {
  const { role, logout } = useAuthContext();

  return (
    <Box sx={{ width: 240, flexShrink: 0, bgcolor: '#2c3e50', color: 'white', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ReceiptLongIcon sx={{ color: '#aeea00', fontSize: '40px', mr: 1.5 }} />
        <Typography variant="h6" component="div">
          DOS-billing
        </Typography>
      </Box>
      <Divider sx={{ bgcolor: 'grey.700' }} />
      <Box sx={{ flexGrow: 1 }}>
        <List>
          <ListItem disablePadding>
            <ListItemButton component={NavLink} to="/">
              <ListItemIcon sx={{ color: 'white' }}><DashboardIcon /></ListItemIcon>
              <ListItemText primary="Dashboard" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton component={NavLink} to="/products">
              <ListItemIcon sx={{ color: 'white' }}><InventoryIcon /></ListItemIcon>
              <ListItemText primary="Products" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton component={NavLink} to="/payments">
              <ListItemIcon sx={{ color: 'white' }}><PaymentIcon /></ListItemIcon>
              <ListItemText primary="Payments" />
            </ListItemButton>
          </ListItem>
          {(role === 'ROLE_ADMIN' || role === 'ROLE_ACCOUNT') && (
            <>
              <ListItem disablePadding>
                <ListItemButton component={NavLink} to="/invoices">
                  <ListItemIcon sx={{ color: 'white' }}><ReceiptIcon /></ListItemIcon>
                  <ListItemText primary="Invoices" />
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton component={NavLink} to="/customers">
                  <ListItemIcon sx={{ color: 'white' }}><PeopleIcon /></ListItemIcon>
                  <ListItemText primary="Customers" />
                </ListItemButton>
              </ListItem>
            </>
          )}
          {role === 'ROLE_ADMIN' && (
            <ListItem disablePadding>
              <ListItemButton component={NavLink} to="/admin-settings">
                <ListItemIcon sx={{ color: 'white' }}><AdminPanelSettingsIcon /></ListItemIcon>
                <ListItemText primary="Admin Settings" />
              </ListItemButton>
            </ListItem>
          )}
        </List>
      </Box>
      <Box>
        <Divider sx={{ bgcolor: 'grey.700' }} />
        <List>
          <ListItem disablePadding>
            <ListItemButton onClick={logout}>
              <ListItemIcon sx={{ color: 'white' }}><LogoutIcon /></ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );
}