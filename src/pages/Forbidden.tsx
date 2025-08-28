import { Box, Typography } from '@mui/material';
export default function Forbidden() {
  return (
    <Box sx={{ textAlign: 'center', mt: 8 }}>
      <Typography variant="h3">403 - Access Denied</Typography>
      <Typography>You do not have permission to view this page.</Typography>
    </Box>
  );
}