import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Button,
  Stack,
} from '@mui/material';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, setDrawerOpen } = useCart();

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Shopping cart
      </Typography>
      {items.length === 0 ? (
        <Typography color="text.secondary" paragraph>
          Your cart is empty.{' '}
          <Button component={Link} to="/" size="small">
            Continue shopping
          </Button>
        </Typography>
      ) : (
        <>
          <List>
            {items.map(({ product, quantity }) => (
              <ListItem key={product.id} alignItems="flex-start" divider>
                <ListItemAvatar>
                  <Avatar variant="rounded" src={product.image_url} sx={{ width: 64, height: 64 }} />
                </ListItemAvatar>
                <ListItemText
                  primary={product.name}
                  secondary={
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 1 }}>
                      <Typography variant="body2" color="primary">
                        ₹{Number(product.selling_price).toFixed(2)}
                      </Typography>
                      <Button size="small" onClick={() => updateQuantity(product.id, quantity - 1)}>
                        −
                      </Button>
                      <Typography>{quantity}</Typography>
                      <Button size="small" onClick={() => updateQuantity(product.id, quantity + 1)}>
                        +
                      </Button>
                      <Button size="small" color="error" onClick={() => removeItem(product.id)}>
                        Remove
                      </Button>
                    </Stack>
                  }
                />
              </ListItem>
            ))}
          </List>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2 }}>
            <Typography variant="h6">Total: ₹{subtotal.toFixed(2)}</Typography>
            <Stack direction="row" spacing={2}>
              <Button variant="outlined" onClick={() => setDrawerOpen(true)}>
                Quick view
              </Button>
              <Button variant="contained" color="secondary" component={Link} to="/checkout">
                Checkout
              </Button>
            </Stack>
          </Stack>
        </>
      )}
    </Container>
  );
}
