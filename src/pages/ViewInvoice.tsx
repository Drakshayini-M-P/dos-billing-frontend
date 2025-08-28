import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getInvoiceById, Invoice, InvoiceItem } from '../api/invoicesApi';
import { Box, Typography, Paper, Button, Divider, Stack, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { useAuthContext } from '../context/AuthContext';

export default function ViewInvoice() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useAuthContext();
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    if (id) {
      getInvoiceById(Number(id))
        .then(setInvoice)
        .catch((err: any) => console.error("Failed to fetch invoice", err));
    }
  }, [id]);

  const handlePrint = () => {
    const printButtonGroup = document.getElementById('print-button-group');
    if (printButtonGroup) printButtonGroup.style.visibility = 'hidden';
    
    window.print();
    
    if (printButtonGroup) printButtonGroup.style.visibility = 'visible';
  };

  const handleBackClick = () => {
    if (role === 'ROLE_ADMIN' || role === 'ROLE_ACCOUNT') {
      navigate('/invoices');
    } else {
      navigate('/payments');
    }
  };

  if (!invoice) {
    return <Typography>Loading invoice...</Typography>;
  }

  const totalAmount = invoice.items && invoice.items.length > 0
    ? invoice.items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0)
    : invoice.amount;

  return (
    <Box>
      <Stack id="print-button-group" direction="row" spacing={2} sx={{ mb: 2, justifyContent: 'flex-end' }}>
        <Button variant="contained" onClick={handlePrint}>Print / Download PDF</Button>
        <Button onClick={handleBackClick}>Back to List</Button>
      </Stack>
      
      <Paper id="invoice-to-print" sx={{ p: 4 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h4" gutterBottom>INVOICE</Typography>
            <Typography variant="h6">#{invoice.invoiceId}</Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="h6">Your Company Name</Typography>
            <Typography>123 Main Street</Typography>
            <Typography>Anytown, USA 12345</Typography>
          </Box>
        </Stack>
        
        <Divider sx={{ my: 3 }} />

        <Stack direction="row" justifyContent="space-between">
          <Box>
            <Typography color="text.secondary">BILLED TO</Typography>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{invoice.customer?.name}</Typography>
            <Typography>{invoice.customer?.email}</Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography><strong>Date of Issue:</strong> {new Date(invoice.createdAt).toLocaleDateString()}</Typography>
            <Typography><strong>Status:</strong> {invoice.paymentStatus}</Typography>
          </Box>
        </Stack>

        <Table sx={{ mt: 4 }}>
          <TableHead>
            <TableRow>
              <TableCell>Item</TableCell>
              <TableCell align="right">Quantity</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="right">Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoice.items?.map((item: InvoiceItem) => (
              <TableRow key={item.id}>
                <TableCell>{item.product.name}</TableCell>
                <TableCell align="right">{item.quantity}</TableCell>
                <TableCell align="right">${(item.unitPrice || 0).toFixed(2)}</TableCell>
                <TableCell align="right">${((item.unitPrice || 0) * item.quantity).toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Box sx={{ width: '250px', textAlign: 'right' }}>
            <Typography variant="h5">Total: ${(totalAmount || 0).toFixed(2)}</Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}