import { useEffect, useState } from 'react';
import { getPayments, Payment } from '../api/paymentsApi';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

export default function AdminPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPayments().then(setPayments).finally(() => setLoading(false));
  }, []);

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>All Recorded Payments</Typography>
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Invoice ID</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Payment Date</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Method</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} align="center">Loading...</TableCell></TableRow>
            ) : payments.length === 0 ? (
              <TableRow><TableCell colSpan={5} align="center">No payments recorded.</TableCell></TableRow>
            ) : (
              payments.map((payment) => (
                <TableRow key={payment.id} hover>
                  <TableCell>#{payment.invoice.invoiceId}</TableCell>
                  <TableCell>{payment.invoice.customer?.name || 'N/A'}</TableCell>
                  <TableCell>{new Date(payment.paymentDate).toLocaleString()}</TableCell>
                  <TableCell>${(payment.amount || 0).toFixed(2)}</TableCell>
                  <TableCell>{payment.paymentMethod}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}