import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createInvoice, NewInvoiceItem } from '../api/invoicesApi';
import { getCustomers, Customer } from '../api/customersApi';
import { getProducts, Product } from '../api/productsApi';
import { Box, Button, TextField, MenuItem, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Stack } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

// Represents a line item in our UI state
interface LineItem extends Product {
  quantity: number;
}

export default function CreateInvoice() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Form state
  const [customerId, setCustomerId] = useState('');
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');

  useEffect(() => {
    getCustomers().then(setCustomers);
    getProducts().then(setProducts);
  }, []);

  const handleAddProduct = () => {
    const productToAdd = products.find(p => p.id === Number(selectedProductId));
    if (productToAdd && !lineItems.find(item => item.id === productToAdd.id)) {
      setLineItems([...lineItems, { ...productToAdd, quantity: 1 }]);
    }
  };

  const handleRemoveItem = (productId: number) => {
    setLineItems(lineItems.filter(item => item.id !== productId));
  };

  const handleQuantityChange = (productId: number, quantity: number) => {
    setLineItems(lineItems.map(item => 
      item.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
    ));
  };
  
  const calculateTotal = () => {
    return lineItems.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
  };

  const handleSubmit = async () => {
    if (!customerId || lineItems.length === 0) {
      alert("Please select a customer and add at least one product.");
      return;
    }
    const payloadItems: NewInvoiceItem[] = lineItems.map(item => ({
      productId: item.id,
      quantity: item.quantity,
    }));
    try {
      await createInvoice({ customerId: Number(customerId), paymentStatus: 'Due', items: payloadItems });
      navigate('/invoices');
    } catch (error) {
      alert("Error: Could not create the invoice.");
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Create New Invoice</Typography>
      <Paper sx={{ p: 3 }}>
        <TextField select label="Select Customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)} fullWidth required>
          {customers.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
        </TextField>

        <Stack direction="row" spacing={2} sx={{ my: 3 }}>
          <TextField select label="Select Product to Add" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} sx={{ flexGrow: 1 }}>
            {products.map((p) => <MenuItem key={p.id} value={p.id}>{p.name} - ${p.price.toFixed(2)}</MenuItem>)}
          </TextField>
          <Button variant="outlined" onClick={handleAddProduct}>Add Product</Button>
        </Stack>

        <Table>
          <TableHead>
            <TableRow><TableCell>Product</TableCell><TableCell>Quantity</TableCell><TableCell>Unit Price</TableCell><TableCell>Total</TableCell><TableCell></TableCell></TableRow>
          </TableHead>
          <TableBody>
            {lineItems.map(item => (
              <TableRow key={item.id}>
                <TableCell>{item.name}</TableCell>
                <TableCell>
                  <TextField type="number" value={item.quantity} onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value))} sx={{ width: '80px' }} />
                </TableCell>
                <TableCell>${item.price.toFixed(2)}</TableCell>
                <TableCell>${(item.price * item.quantity).toFixed(2)}</TableCell>
                <TableCell><IconButton onClick={() => handleRemoveItem(item.id)}><DeleteIcon /></IconButton></TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell colSpan={3} align="right"><Typography variant="h6">Total Amount:</Typography></TableCell>
              <TableCell><Typography variant="h6">${calculateTotal()}</Typography></TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <Box sx={{ mt: 3 }}><Button variant="contained" onClick={handleSubmit}>Save Invoice</Button></Box>
      </Paper>
    </Box>
  );
}