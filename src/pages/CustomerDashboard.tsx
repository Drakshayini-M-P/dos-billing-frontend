import { useEffect, useState } from 'react';
import { getInvoices, Invoice } from '../api/invoicesApi';
// CORRECTED: Imported 'Stack' and other necessary components
import { Box, Typography, Paper, Table, TableBody, TableCell, TableHead, TableRow, Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function CustomerDashboard() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getInvoices()
      .then(setInvoices)
      .finally(() => setLoading(false));
  }, []);

  const unpaidInvoices = invoices.filter(inv => inv.paymentStatus !== 'Paid').length;
  const paidInvoices = invoices.filter(inv => inv.paymentStatus === 'Paid').length;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>My Dashboard</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ mb: 3 }}>
        <Paper sx={{ p: 2, flexGrow: 1, textAlign: 'center' }}>
          <Typography variant="h6">Unpaid Invoices</Typography>
          <Typography variant="h4">{unpaidInvoices}</Typography>
        </Paper>
        <Paper sx={{ p: 2, flexGrow: 1, textAlign: 'center' }}>
          <Typography variant="h6">Paid Invoices</Typography>
          <Typography variant="h4">{paidInvoices}</Typography>
        </Paper>
      </Stack>

      <Paper>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">My Recent Invoices</Typography>
            <Button variant="contained" onClick={() => navigate('/payments')}>Pay an Invoice</Button>
        </Box>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Invoice ID</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} align="center">Loading your invoices...</TableCell></TableRow>
            ) : invoices.length === 0 ? (
              <TableRow><TableCell colSpan={4} align="center">You have no invoices yet.</TableCell></TableRow>
            ) : (
              invoices.slice(0, 5).map((invoice) => (
                <TableRow key={invoice.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/invoices/${invoice.id}`)}>
                  <TableCell>{invoice.invoiceId}</TableCell>
                  <TableCell>{new Date(invoice.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>${(invoice.amount || 0).toFixed(2)}</TableCell>
                  <TableCell>{invoice.paymentStatus}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}