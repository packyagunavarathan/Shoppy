import { Link, useLocation, Navigate } from 'react-router-dom';
import { Container, Typography, Button, Paper, Stack, Divider } from '@mui/material';

export default function OrderConfirmation() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return <Navigate to="/orders" replace />;
  }

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom color="primary">
          Order confirmed
        </Typography>
        <Typography variant="body1" gutterBottom>
          Thank you! Your order <strong>#{order.id}</strong> has been placed.
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle2" color="text.secondary">
          Total paid
        </Typography>
        <Typography variant="h6" gutterBottom>
          ₹{Number(order.total_amount).toFixed(2)}
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Status: {order.status}
        </Typography>
        {order.delivery_address && (
          <Typography variant="body2" sx={{ mt: 1 }}>
            Deliver to: {order.delivery_address}
          </Typography>
        )}
        {order.items?.length > 0 && (
          <Stack spacing={0.5} sx={{ mt: 2 }}>
            <Typography variant="subtitle2">Items</Typography>
            {order.items.map((i) => (
              <Typography key={i.id || `${i.product_id}-${i.quantity}`} variant="body2">
                {i.product_name} × {i.quantity}
              </Typography>
            ))}
          </Stack>
        )}
        <Button component={Link} to="/orders" variant="contained" sx={{ mt: 3 }}>
          View my orders
        </Button>
      </Paper>
    </Container>
  );
}
