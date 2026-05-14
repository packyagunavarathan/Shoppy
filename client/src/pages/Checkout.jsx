import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Stack,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Alert,
} from '@mui/material';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const placeOrder = async () => {
    if (!address.trim()) {
      setError('Please enter a delivery address.');
      return;
    }
    if (!items.length) return;
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        delivery_address: address.trim(),
        items: items.map((x) => ({ product_id: x.product.id, quantity: x.quantity })),
      };
      const { data } = await api.post('/orders', payload);
      clearCart();
      navigate('/order-confirmation', { state: { order: data }, replace: true });
    } catch (e) {
      setError(e.response?.data?.error || 'Could not place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (!items.length) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography gutterBottom>Your cart is empty.</Typography>
        <Button component={Link} to="/" variant="contained">
          Back to shop
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Checkout
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          Order summary
        </Typography>
        <List dense>
          {items.map(({ product, quantity }) => (
            <ListItem key={product.id}>
              <ListItemAvatar>
                <Avatar variant="rounded" src={product.image_url} />
              </ListItemAvatar>
              <ListItemText
                primary={product.name}
                secondary={`Qty ${quantity} × ₹${Number(product.selling_price).toFixed(2)}`}
              />
            </ListItem>
          ))}
        </List>
        <Typography variant="h6" align="right">
          Total: ₹{subtotal.toFixed(2)}
        </Typography>
      </Paper>
      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          Delivery address
        </Typography>
        <Stack spacing={2}>
          <TextField
            label="Full address"
            multiline
            minRows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            fullWidth
            required
          />
          <Button
            variant="contained"
            color="secondary"
            size="large"
            onClick={placeOrder}
            disabled={submitting}
          >
            {submitting ? 'Placing order…' : 'Place order'}
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}
