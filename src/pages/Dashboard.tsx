import { useState, useEffect } from 'react';
import { getDashboardData, DashboardData } from '../api/dashboardApi';
import { Container, Typography, Stack, Paper, Box, Table, TableHead, TableRow, TableCell, TableBody, Tabs, Tab } from '@mui/material';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

// Helper function for the status chip color
const getStatusChipColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'paid': return 'success.main';
    case 'draft': return 'warning.main';
    case 'due': return 'error.main';
    default: return 'grey.500';
  }
};

// Reusable component for the styled stat cards
const DashboardStatCard = ({ title, total, today }: { title: string, total: number, today: number }) => (
  <Paper 
    sx={{ 
      p: 2, 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      flexGrow: 1,
      bgcolor: '#8e44ad',
      color: 'white'
    }}
  >
    <Typography component="h2" variant="h6" sx={{ textTransform: 'uppercase' }}>{title}</Typography>
    <Typography component="p" variant="h4" sx={{ fontWeight: 'bold' }}>
      {total.toLocaleString()}
    </Typography>
    <Typography variant="body2">Total {title} Today: {today.toLocaleString()}</Typography>
  </Paper>
);

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const fetchedData = await getDashboardData();
        setData(fetchedData);
      } catch (err) {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return <Container><Typography>Loading dashboard...</Typography></Container>;
  }

  if (error) {
    return <Container><Typography color="error">{error}</Typography></Container>;
  }

  // Calculate chart data based on the fetched overview
  const chartData = {
    labels: ['Paid', 'Unpaid/Due/Draft'],
    datasets: [{
      label: '# of Invoices',
      data: [
        data?.paidInvoiceCount || 0,
        data?.unpaidInvoiceCount || 0
      ],
      backgroundColor: ['#2ecc71', '#e74c3c'],
      borderColor: ['#ffffff'],
      borderWidth: 2,
    }],
  };
  const hasChartData = (data?.paidInvoiceCount || 0) > 0 || (data?.unpaidInvoiceCount || 0) > 0;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      
      {/* --- Main Content Layout --- */}
      <Stack direction={{ xs: 'column', lg: 'row' }} spacing={4} sx={{ mb: 4 }}>
        
        {/* Left Side: Stat Cards and Recent Sells Table */}
        <Stack spacing={4} sx={{ flexGrow: 1, width: { xs: '100%', lg: '70%' } }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="stretch">
            <DashboardStatCard title="Total Invoice" total={data?.invoiceCount || 0} today={data?.invoicesToday || 0} />
            <DashboardStatCard title="Total Customer" total={data?.customerCount || 0} today={data?.customersToday || 0} />
            <DashboardStatCard title="Total Product" total={data?.productCount || 0} today={data?.productsToday || 0} />
          </Stack>
          
          <Paper>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={0}><Tab label="Recent Sells" /></Tabs>
            </Box>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Invoice ID</TableCell>
                  <TableCell>Customer Name</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data?.recentSells && data.recentSells.length > 0 ? (
                  data.recentSells.map((sell) => (
                    <TableRow key={sell.id}>
                      <TableCell>{sell.invoiceId}</TableCell>
                      <TableCell>{sell.customer?.name || 'N/A'}</TableCell>
                      <TableCell>${(sell.amount || 0).toFixed(2)}</TableCell>
                      <TableCell><Box sx={{ bgcolor: getStatusChipColor(sell.paymentStatus), /* ... */ }}>{sell.paymentStatus}</Box></TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={5} align="center">No recent sells found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        </Stack>

        {/* Right Side: Invoice Status Chart */}
        <Paper sx={{ p: 2, width: { xs: '100%', lg: '30%' }, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Typography variant="h6">Invoice Status</Typography>
          {hasChartData ? (
            <Box sx={{ mt: 2, width: '100%', maxWidth: '280px' }}>
              <Doughnut data={chartData} options={{ responsive: true, maintainAspectRatio: true }} />
            </Box>
          ) : (
            <Typography sx={{ mt: 4 }}>No invoice data for chart.</Typography>
          )}
        </Paper>

      </Stack>
    </Container>
  );
}