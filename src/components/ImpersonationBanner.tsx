import React from 'react'; // <-- Added import to be a valid module
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { useAuthContext } from '../context/AuthContext';

export default function ImpersonationBanner() {
  const { stopImpersonation, isImpersonating } = useAuthContext();

  if (!isImpersonating) {
    return null;
  }
  return (
    <AppBar position="static" color="warning" sx={{ mb: 2 }}>
      <Toolbar>
        <Typography sx={{ flexGrow: 1 }}>
          WARNING: You are currently impersonating another user.
        </Typography>
        <Button color="inherit" variant="outlined" onClick={stopImpersonation}>
          Return to Your Admin Account
        </Button>
      </Toolbar>
    </AppBar>
  );
}