import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register, RegistrationPayload } from '../api/authApi';
import { Button, TextField, Container, Typography, Box } from '@mui/material';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<RegistrationPayload>({ name: '', phone: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(formData);
      // On success, redirect to the login page with a success message
      navigate('/login?registered=true');
    } catch (err: any) {
      setError(err.response?.data || 'Registration failed. Please try again.');
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h5">Sign Up</Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <TextField name="name" label="Full Name" required fullWidth margin="normal" onChange={handleChange} />
          <TextField name="email" label="Email Address" type="email" required fullWidth margin="normal" onChange={handleChange} />
          <TextField name="phone" label="Phone Number" fullWidth margin="normal" onChange={handleChange} />
          <TextField name="password" label="Password" type="password" required fullWidth margin="normal" onChange={handleChange} />
          {error && <Typography color="error">{error}</Typography>}
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }}>Sign Up</Button>
          <Link to="/login">Already have an account? Sign In</Link>
        </Box>
      </Box>
    </Container>
  );
}