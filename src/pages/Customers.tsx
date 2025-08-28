import { useEffect, useState } from 'react';
import { getCustomers, createCustomer, updateCustomer, deleteCustomer, Customer, NewCustomer, UpdateCustomerPayload } from '../api/customersApi';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Stack, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ConfirmDialog from '../components/modals/ConfirmDialog';

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State for modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // State to hold the customer currently being edited or deleted
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  // State for the form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const fetchCustomers = () => {
    setLoading(true);
    getCustomers()
      .then(setCustomers)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const clearForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setSelectedCustomer(null);
  };

  // --- ADD LOGIC ---
  const handleOpenAddModal = () => setIsAddModalOpen(true);
  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    clearForm();
  };
  const handleAddSubmit = () => {
    const newCustomer: NewCustomer = { name, email, phone };
    createCustomer(newCustomer)
      .then(() => {
        handleCloseAddModal();
        fetchCustomers();
      })
      .catch(err => alert("Error: Could not create customer."));
  };

  // --- EDIT LOGIC ---
  const handleOpenEditModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setName(customer.name);
    setEmail(customer.email);
    setPhone(customer.phone);
    setIsEditModalOpen(true);
  };
  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    clearForm();
  };
  const handleEditSubmit = () => {
    if (!selectedCustomer) return;
    const updatedCustomer: UpdateCustomerPayload = { name, email, phone };
    updateCustomer(selectedCustomer.id, updatedCustomer)
      .then(() => {
        handleCloseEditModal();
        fetchCustomers();
      })
      .catch(err => alert("Error: Could not update customer."));
  };

  // --- DELETE LOGIC ---
  const handleOpenDeleteConfirm = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsConfirmOpen(true);
  };
  const handleCloseDeleteConfirm = () => {
    setIsConfirmOpen(false);
    setSelectedCustomer(null);
  };
  const handleDeleteConfirm = () => {
    if (!selectedCustomer) return;
    deleteCustomer(selectedCustomer.id)
      .then(() => {
        handleCloseDeleteConfirm();
        fetchCustomers();
      })
      .catch(err => alert("Error: Could not delete customer."));
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Customers</Typography>
        <Button variant="contained" onClick={handleOpenAddModal}>Add Customer</Button>
      </Stack>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} align="center">Loading customers...</TableCell></TableRow>
            ) : customers.length === 0 ? (
              <TableRow><TableCell colSpan={5} align="center">No customers found.</TableCell></TableRow>
            ) : (
              customers.map((customer) => (
                <TableRow key={customer.id} hover>
                  <TableCell>{customer.name}</TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>{new Date(customer.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell align="right">
                    <IconButton color="primary" onClick={() => handleOpenEditModal(customer)}><EditIcon /></IconButton>
                    <IconButton color="error" onClick={() => handleOpenDeleteConfirm(customer)}><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* --- MODALS --- */}
      {/* Add/Edit Modal (reused for both) */}
      <Dialog open={isAddModalOpen || isEditModalOpen} onClose={isEditModalOpen ? handleCloseEditModal : handleCloseAddModal}>
        <DialogTitle>{isEditModalOpen ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
        <DialogContent>
          <TextField autoFocus margin="dense" label="Name *" fullWidth value={name} onChange={(e) => setName(e.target.value)} />
          <TextField margin="dense" label="Email Address *" type="email" fullWidth value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField margin="dense" label="Phone Number" fullWidth value={phone} onChange={(e) => setPhone(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={isEditModalOpen ? handleCloseEditModal : handleCloseAddModal}>Cancel</Button>
          <Button onClick={isEditModalOpen ? handleEditSubmit : handleAddSubmit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={isConfirmOpen}
        onClose={handleCloseDeleteConfirm}
        onConfirm={handleDeleteConfirm}
        title="Delete Customer"
        message={`Are you sure you want to permanently delete the customer "${selectedCustomer?.name}"?`}
      />
    </Box>
  );
}