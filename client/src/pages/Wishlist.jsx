import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  CircularProgress,
  Box,
  Stack,
  Chip,
  Button,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  const load = () =>
    api
      .get('/wishlist')
      .then((r) => setItems(r.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const remove = async (productId) => {
    await api.delete(`/wishlist/${productId}`);
    setItems((prev) => prev.filter((x) => x.product_id !== productId));
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Wishlist
      </Typography>
      {items.length === 0 ? (
        <Typography color="text.secondary">
          Nothing saved yet. <Button component={Link} to="/" size="small">Browse products</Button>
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {items.map((p) => (
            <Grid item key={p.product_id} xs={12} sm={6} md={4}>
              <Card>
                <Box sx={{ position: 'relative' }}>
                  <CardMedia component="img" height="160" image={p.image_url} alt={p.name} sx={{ objectFit: 'cover' }} />
                  <IconButton
                    size="small"
                    sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper' }}
                    onClick={() => remove(p.product_id)}
                    aria-label="remove from wishlist"
                  >
                    <FavoriteIcon color="error" />
                  </IconButton>
                </Box>
                <CardContent>
                  <Typography variant="subtitle1" noWrap>
                    {p.name}
                  </Typography>
                  <Chip label={p.category_name} size="small" sx={{ my: 1 }} />
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" color="primary">
                      ₹{Number(p.selling_price).toFixed(2)}
                    </Typography>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() =>
                        addItem(
                          {
                            id: p.product_id,
                            name: p.name,
                            image_url: p.image_url,
                            selling_price: p.selling_price,
                            purchase_price: p.purchase_price,
                            stock: p.stock,
                            category_name: p.category_name,
                          },
                          1
                        )
                      }
                    >
                      Add to cart
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
