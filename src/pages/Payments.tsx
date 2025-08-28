import { useEffect, useState, useMemo } from 'react';
import { createPayment, NewPaymentPayload } from '../api/paymentsApi';
import { getInvoices, Invoice } from '../api/invoicesApi';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Stack, MenuItem, IconButton, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ReceiptIcon from '@mui/icons-material/Receipt';
import PaymentIcon from '@mui/icons-material/Payment';

export default function Payments() {
  // --- STATE MANAGEMENT (Corrected with '=') ---
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  
  const [invoiceToPay, setInvoiceToPay] = useState<Invoice | null>(null);
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [notes, setNotes] = useState('');

  // --- DATA FETCHING ---
  const fetchInvoices = () => {
    setLoading(true);
    getInvoices()
      .then(setInvoices)
      .catch(err => console.error("Failed to fetch invoices:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  // --- DERIVED STATE ---
  const unpaidInvoices = useMemo(() => {
    return invoices.filter(inv => inv.paymentStatus !== 'Paid');
  }, [invoices]);

  // --- EVENT HANDLERS ---
  const handleOpenModal = (invoice: Invoice) => {
    setInvoiceToPay(invoice);
    setAmount(invoice.amount);
    setIsModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInvoiceToPay(null);
    setAmount('');
    setPaymentMethod('Credit Card');
    setNotes('');
  };

  const handleSubmit = () => {
    if (!invoiceToPay || !amount || amount <= 0) {
      alert("Invalid amount.");
      return;
    }
    const newPayment: NewPaymentPayload = { invoiceId: invoiceToPay.id, amount, paymentMethod, notes };
    createPayment(newPayment)
      .then(() => {
        handleCloseModal();
        fetchInvoices(); // Refresh the invoice list
      })
      .catch(err => alert("Error: Could not record payment."));
  };

  // --- RENDER ---
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>My Unpaid Invoices</Typography>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Invoice ID</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell>Amount Due</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} align="center">Loading invoices...</TableCell></TableRow>
            ) : unpaidInvoices.length === 0 ? (
              <TableRow><TableCell colSpan={4} align="center">You have no unpaid invoices. Great job!</TableCell></TableRow>
            ) : (
              unpaidInvoices.map((invoice) => (
                <TableRow key={invoice.id} hover>
                  <TableCell>{invoice.invoiceId}</TableCell>
                  <TableCell>{new Date(invoice.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>${(invoice.amount || 0).toFixed(2)}</TableCell>
                  <TableCell align="center">
                    <Tooltip title="View & Print Invoice">
                      <IconButton color="default" onClick={() => navigate(`/invoices/${invoice.id}`)}>
                        <ReceiptIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Make Payment">
                      <IconButton color="primary" onClick={() => handleOpenModal(invoice)}>
                        <PaymentIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* --- Add Payment Modal --- */}
      <Dialog open={isModalOpen} onClose={handleCloseModal} fullWidth maxWidth="sm">
        <DialogTitle>Record Payment for Invoice #{invoiceToPay?.invoiceId}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              disabled
              label="Amount Due"
              fullWidth
              value={`$${(invoiceToPay?.amount || 0).toFixed(2)}`}
            />
            <TextField 
              label="Payment Amount *" 
              type="number" 
              fullWidth 
              value={amount} 
              onChange={(e) => setAmount(Number(e.target.value))} 
            />
            <TextField 
              select 
              label="Payment Method" 
              fullWidth 
              value={paymentMethod} 
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <MenuItem value="Credit Card">Credit Card</MenuItem>
              <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
              <MenuItem value="Cash">Cash</MenuItem>
            </TextField>
            {paymentMethod === 'Credit Card' && (
              <TextField label="Card Transaction ID / Notes" fullWidth value={notes} onChange={(e) => setNotes(e.target.value)} />
            )}
            {paymentMethod === 'Bank Transfer' && (
              <TextField label="Bank Details / Reference #" fullWidth multiline rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">Save Payment</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}