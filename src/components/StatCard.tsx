import { Paper, Typography } from '@mui/material'; // <-- 'Box' has been removed from this line

interface StatCardProps {
  title: string;
  amount: number;
  invoiceCount: number;
}

export default function StatCard({ title, amount, invoiceCount }: StatCardProps) {
  return (
    // This component uses Paper and Typography, but not Box.
    <Paper sx={{ p: 2, flexGrow: 1 }}>
      <Typography color="text.secondary" sx={{ textTransform: 'uppercase' }}>{title}</Typography>
      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
        ${amount.toLocaleString('en-US')}
      </Typography>
      <Typography color="text.secondary">{invoiceCount} Invoice</Typography>
    </Paper>
  );
}