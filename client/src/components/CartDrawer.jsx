import {
  Drawer,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  IconButton,
  Typography,
  Button,
  Box,
  Stack,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const {
    items,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    subtotal,
  } = useCart();
  const navigate = useNavigate();

  const goCheckout = () => {
    setDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
      <Box sx={{ width: 360, maxWidth: '100vw', p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" gutterBottom>
          Your cart
        </Typography>
        <List dense sx={{ flex: 1, overflow: 'auto' }}>
          {items.length === 0 && (
            <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
              Cart is empty
            </Typography>
          )}
          {items.map(({ product, quantity }) => (
            <ListItem
              key={product.id}
              alignItems="flex-start"
              secondaryAction={
                <IconButton edge="end" onClick={() => removeItem(product.id)} aria-label="remove">
                  <DeleteOutlineIcon />
                </IconButton>
              }
            >
              <ListItemAvatar>
                <Avatar
                  variant="rounded"
                  src={product.image_url}
                  alt={product.name}
                  sx={{ width: 56, height: 56 }}
                />
              </ListItemAvatar>
              <ListItemText
                primary={product.name}
                secondary={
                  <>
                    <Typography variant="body2" color="primary" fontWeight={600}>
                      ₹{Number(product.selling_price).toFixed(2)} × {quantity}
                    </Typography>
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.5 }}>
                      <IconButton
                        size="small"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label="decrease"
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                      <Typography variant="body2">{quantity}</Typography>
                      <IconButton
                        size="small"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label="increase"
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </>
                }
              />
            </ListItem>
          ))}
        </List>
        <Box borderTop={1} borderColor="divider" pt={2}>
          <Stack direction="row" justifyContent="space-between" mb={2}>
            <Typography variant="subtitle1">Total</Typography>
            <Typography variant="h6" color="primary">
              ₹{subtotal.toFixed(2)}
            </Typography>
          </Stack>
          <Button
            variant="contained"
            color="secondary"
            fullWidth
            disabled={items.length === 0}
            onClick={goCheckout}
          >
            Proceed to checkout
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
}
