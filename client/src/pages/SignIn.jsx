import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Container, Paper, TextField, Button, Typography, Stack, Alert } from '@mui/material';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function SignIn() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated && user) {
      const dest =
        user.role === 'admin' ? '/admin' : from.startsWith('/admin') ? '/' : from;
      navigate(dest, { replace: true });
    }
  }, [isAuthenticated, user, navigate, from]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/signin', { email, password });
      login(data.token, data.user);
      navigate(data.user.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Sign in failed');
    }
  };

  if (isAuthenticated) return null;

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom fontWeight={700}>
          Sign in
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <form onSubmit={submit}>
          <Stack spacing={2}>
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
            />
            <Button type="submit" variant="contained" size="large" color="primary">
              Sign in
            </Button>
            <Typography variant="body2">
              New to Shopyy? <Link to="/signup">Create an account</Link>
            </Typography>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}
