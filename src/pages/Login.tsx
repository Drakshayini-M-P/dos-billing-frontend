import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Button, TextField, Container, Typography, ToggleButtonGroup, ToggleButton, Box } from '@mui/material';
import { useAuthContext } from '../context/AuthContext';

// CORRECTED: The function name is now a valid JavaScript identifier.
export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthContext();
  const [searchParams] = useSearchParams();

  const [selectedRole, setSelectedRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const isRegistered = searchParams.get('registered') === 'true';

  const handleRoleChange = (event: React.MouseEvent<HTMLElement> | null, newRole: string | null) => {
    if (newRole) {
      setSelectedRole(newRole);
      switch (newRole) {
        case 'admin': setEmail('admin@example.com'); setPassword('password'); break;
        case 'account': setEmail('account@example.com'); setPassword('password'); break;
        case 'customer': setEmail('customer@example.com'); setPassword('password'); break;
        default: setEmail(''); setPassword('');
      }
    }
  };

  useEffect(() => {
    handleRoleChange(null, 'admin');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError('Login failed. Please check your credentials.');
    }
  };

  return (
    <Container component="main" maxWidth="xs" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 4, boxShadow: 3, borderRadius: 2, bgcolor: 'background.paper', width: '100%' }}>
        <Typography component="h1" variant="h4" sx={{ mb: 1 }}>
          DOS-billing app
        </Typography>
        <Typography component="h2" variant="h6" color="text.secondary" sx={{ mb: 2 }}>
          Sign in to your account
        </Typography>
        {isRegistered && (
          <Typography color="success.main" sx={{ mb: 2, textAlign: 'center' }}>
            Registration successful! Please log in.
          </Typography>
        )}
        <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
          <TextField margin="normal" required fullWidth id="email" label="Email Address" name="email" value={email} onChange={e => setEmail(e.target.value)} />
          <TextField margin="normal" required fullWidth name="password" label="Password" type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} />
          <Typography variant="caption" color="text.secondary">Developer Shortcuts:</Typography>
          <ToggleButtonGroup color="primary" value={selectedRole} exclusive onChange={handleRoleChange} fullWidth sx={{ mb: 2 }}>
            <ToggleButton value="admin">Admin</ToggleButton>
            <ToggleButton value="account">Account</ToggleButton>
            <ToggleButton value="customer">Customer</ToggleButton>
          </ToggleButtonGroup>
          {error && <Typography color="error" align="center" sx={{ my: 1 }}>{error}</Typography>}
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 1, mb: 2 }}>
            Login
          </Button>
          <Box textAlign="center">
            <Link to="/register">Don't have an account? Sign Up</Link>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}