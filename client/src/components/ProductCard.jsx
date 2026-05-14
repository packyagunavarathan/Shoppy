import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Rating from '@mui/material/Rating';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { useCart } from '../context/CartContext';

function stableRating(productId) {
  const n = Number(productId) || 0;
  return 3 + (n % 3) * 0.5;
}

function discountPercent(purchase, selling) {
  const p = Number(purchase);
  const s = Number(selling);
  if (!p || p <= 0 || s >= p) return 0;
  return Math.round(((p - s) / p) * 100);
}

export default function ProductCard({ product, wishlisted, onToggleWishlist }) {
  const { addItem } = useCart();
  const disc = discountPercent(product.purchase_price, product.selling_price);
  const rating = stableRating(product.id);

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }} elevation={2}>
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="img"
          height="160"
          image={product.image_url || 'https://via.placeholder.com/400x300?text=Product'}
          alt={product.name}
          sx={{ objectFit: 'cover' }}
        />
        {disc > 0 && (
          <Chip
            label={`${disc}% off`}
            size="small"
            color="secondary"
            sx={{ position: 'absolute', top: 8, left: 8, fontWeight: 700 }}
          />
        )}
        <IconButton
          size="small"
          sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'background.paper' }}
          onClick={() => onToggleWishlist(product)}
          aria-label="wishlist"
        >
          {wishlisted ? <FavoriteIcon color="error" /> : <FavoriteBorderIcon />}
        </IconButton>
      </Box>
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="subtitle2" noWrap title={product.name}>
          {product.name}
        </Typography>
        <Chip label={product.category_name} size="small" variant="outlined" sx={{ alignSelf: 'flex-start' }} />
        <Rating value={rating} precision={0.5} readOnly size="small" />
        <Stack direction="row" alignItems="baseline" spacing={1}>
          <Typography variant="h6" color="primary" fontWeight={700}>
            ₹{Number(product.selling_price).toFixed(2)}
          </Typography>
          <Typography
            variant="body2"
            sx={{ textDecoration: 'line-through', color: 'text.secondary' }}
          >
            ₹{Number(product.purchase_price).toFixed(2)}
          </Typography>
        </Stack>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          sx={{ mt: 'auto' }}
          onClick={() => addItem(product, 1)}
          disabled={product.stock <= 0}
        >
          {product.stock <= 0 ? 'Out of stock' : 'Add to cart'}
        </Button>
      </CardContent>
    </Card>
  );
}
