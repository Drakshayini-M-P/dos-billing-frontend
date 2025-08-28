import { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow, IconButton, Tabs, Tab, Stack } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { getInvoiceOverview, deleteInvoice, Invoice, InvoiceOverview } from '../api/invoicesApi';
import { useNavigate } from 'react-router-dom';
import ConfirmDialog from '../components/modals/ConfirmDialog';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import StatCard from '../components/StatCard';
import { useModalContext } from '../context/ModalContext';

ChartJS.register(ArcElement, Tooltip, Legend);

const getStatusChipColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'paid': return 'success.main';
    case 'draft': return 'warning.main';
    case 'due': return 'error.main';
    default: return 'grey.500';
  }
};

export default function Invoices() {
  const [overview, setOverview] = useState<InvoiceOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null);
  const { openEditInvoiceModal } = useModalContext();

  const fetchOverview = () => {
    setLoading(true);
    getInvoiceOverview()
      .then(setOverview)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const filteredInvoices = useMemo(() => {
    if (!overview) return [];
    if (filter === 'All') return overview.recentInvoices;
    return overview.recentInvoices.filter(inv =>
      filter === 'Paid' ? inv.paymentStatus === 'Paid' : inv.paymentStatus !== 'Paid'
    );
  }, [overview, filter]);

  const handleFilterChange = (event: React.SyntheticEvent, newValue: string) => {
    setFilter(newValue);
  };

  const handleDeleteClick = (invoice: Invoice) => {
    setInvoiceToDelete(invoice);
    setDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (invoiceToDelete) {
      deleteInvoice(invoiceToDelete.id)
        .then(() => { fetchOverview(); })
        .catch(err => alert("Error: Could not delete invoice."))
        .finally(() => {
          setDialogOpen(false);
          setInvoiceToDelete(null);
        });
    }
  };

  if (loading || !overview) {
    return <Typography>Loading invoice data...</Typography>;
  }

  const chartData = {
    labels: ['Paid', 'Unpaid/Due/Draft'],
    datasets: [{
      label: 'Invoice Status',
      data: [overview.paidInvoiceCount, overview.unpaidInvoiceCount],
      backgroundColor: ['#2ecc71', '#e74c3c'],
      borderColor: '#fff',
      borderWidth: 2,
    }],
  };
  const hasChartData = overview.paidInvoiceCount > 0 || overview.unpaidInvoiceCount > 0;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>Overview</Typography>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{ mb: 3 }} alignItems="stretch">
        <Stack spacing={3} sx={{ flexGrow: 1 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="stretch">
            <StatCard title="Total" amount={overview.totalAmount} invoiceCount={overview.totalInvoiceCount} />
            <StatCard title="Paid" amount={overview.paidAmount} invoiceCount={overview.paidInvoiceCount} />
            <StatCard title="Unpaid" amount={overview.unpaidAmount} invoiceCount={overview.unpaidInvoiceCount} />
          </Stack>
        </Stack>
        <Paper sx={{ p: 2, width: { xs: '100%', md: '33%' }, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Typography variant="h6">Invoice Status</Typography>
          {hasChartData ? (
            <Box sx={{ maxWidth: '250px', maxHeight: '250px', width: '100%', height: '100%' }}>
              <Doughnut data={chartData} options={{ responsive: true, maintainAspectRatio: true, plugins: { legend: { position: 'top' } } }} />
            </Box>
          ) : (
            <Typography sx={{ mt: 4 }}>No invoice data for chart.</Typography>
          )}
        </Paper>
      </Stack>
      <Paper>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Tabs value={filter} onChange={handleFilterChange}>
            <Tab label={`All Invoice (${overview.totalInvoiceCount})`} value="All" />
            <Tab label={`Paid (${overview.paidInvoiceCount})`} value="Paid" />
            <Tab label={`Pending (${overview.unpaidInvoiceCount})`} value="Pending" />
          </Tabs>
          <Button variant="contained" onClick={() => navigate('/invoices/create')}>
            Create Invoice
          </Button>
        </Box>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Inv. ID</TableCell>
              <TableCell>Client Name</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredInvoices.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">No invoices found for this filter.</TableCell></TableRow>
            ) : (
              filteredInvoices.map((invoice) => (
                <TableRow
                  key={invoice.id}
                  hover
                  onClick={() => navigate(`/invoices/${invoice.id}`)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>{invoice.invoiceId}</TableCell>
                  <TableCell>{invoice.customer?.name || 'N/A'}</TableCell>
                  <TableCell>{new Date(invoice.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>${(invoice.amount || 0).toLocaleString()}</TableCell>
                  <TableCell>
                    <Box sx={{ bgcolor: getStatusChipColor(invoice.paymentStatus), color: 'white', p: '2px 10px', borderRadius: '12px', display: 'inline-block', fontSize: '0.8rem' }}>
                      {invoice.paymentStatus}
                    </Box>
                  </TableCell>
                  <TableCell
                    align="right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <IconButton color="primary" onClick={() => openEditInvoiceModal(invoice, fetchOverview)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDeleteClick(invoice)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
      <ConfirmDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Invoice"
        message={`Are you sure you want to permanently delete invoice "${invoiceToDelete?.invoiceId}"?`}
      />
    </Box>
  );
}