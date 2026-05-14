import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import { api } from '../api/client';
import CategoryTabs from '../components/CategoryTabs';
import FilterSidebar from '../components/FilterSidebar';
import ProductCard from '../components/ProductCard';

const sortOptions = [
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Popular' },
];

export default function Home() {
  const { search } = useOutletContext();
  const [debouncedSearch, setDebouncedSearch] = useState(search || '');
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('newest');
  const [priceBounds, setPriceBounds] = useState([0, 5000]);
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [wishlistIds, setWishlistIds] = useState(() => new Set());
  const [bannerIndex, setBannerIndex] = useState(0);

  useEffect(() => {
    api
      .get('/products')
      .then((r) => {
        const prices = r.data.map((p) => Number(p.selling_price));
        const maxP = prices.length ? Math.max(...prices) : 1000;
        const hi = Math.max(50, Math.ceil(maxP / 10) * 10);
        setPriceBounds([0, hi]);
        setPriceRange([0, hi]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search || ''), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    api
      .get('/categories')
      .then((r) => setCategories(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const { data } = await api.get('/wishlist');
        setWishlistIds(new Set(data.map((w) => w.product_id)));
      } catch {
        setWishlistIds(new Set());
      }
    };
    loadWishlist();
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort, min_price: priceRange[0], max_price: priceRange[1] };
      if (categoryId) params.category_id = categoryId;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const { data } = await api.get('/products', { params });
      setProducts(data);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [categoryId, debouncedSearch, sort, priceRange]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const banners = useMemo(
    () => [
      { title: 'Big Winter Sale', subtitle: 'Up to 40% off electronics', bg: 'linear-gradient(90deg,#2874f0,#1c5fcc)' },
      { title: 'Fashion Fest', subtitle: 'Trending styles delivered fast', bg: 'linear-gradient(90deg,#fb641b,#e85a12)' },
      { title: 'Home & Living', subtitle: 'Upgrade your space today', bg: 'linear-gradient(90deg,#2874f0 0%,#fb641b 100%)' },
    ],
    []
  );

  useEffect(() => {
    const id = setInterval(() => setBannerIndex((i) => (i + 1) % banners.length), 5000);
    return () => clearInterval(id);
  }, [banners.length]);

  const onToggleWishlist = async (product) => {
    const id = product.id;
    const isOn = wishlistIds.has(id);
    try {
      if (isOn) {
        await api.delete(`/wishlist/${id}`);
        setWishlistIds((prev) => {
          const n = new Set(prev);
          n.delete(id);
          return n;
        });
      } else {
        await api.post(`/wishlist/${id}`);
        setWishlistIds((prev) => new Set(prev).add(id));
      }
    } catch {
      /* ignore */
    }
  };

  return (
    <Box>
      <Box
        sx={{
          color: 'common.white',
          py: { xs: 4, md: 6 },
          px: 2,
          background: banners[bannerIndex].bg,
          transition: 'background 0.6s ease',
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h4" fontWeight={800} gutterBottom>
            {banners[bannerIndex].title}
          </Typography>
          <Typography variant="subtitle1" sx={{ opacity: 0.95, maxWidth: 480 }}>
            {banners[bannerIndex].subtitle}
          </Typography>
          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
            {banners.map((_, i) => (
              <Box
                key={i}
                onClick={() => setBannerIndex(i)}
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  bgcolor: i === bannerIndex ? 'secondary.main' : 'grey.400',
                  cursor: 'pointer',
                }}
              />
            ))}
          </Box>
        </Container>
      </Box>

      <CategoryTabs categories={categories} categoryId={categoryId} onChange={setCategoryId} />

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            alignItems: { xs: 'stretch', md: 'flex-start' },
          }}
        >
          <FilterSidebar
            minPrice={priceBounds[0]}
            maxPrice={priceBounds[1]}
            priceRange={priceRange}
            onPriceRangeChange={setPriceRange}
            filterDrawerOpen={filterDrawerOpen}
            onFilterDrawerClose={() => setFilterDrawerOpen(false)}
            onOpenRequested={() => setFilterDrawerOpen(true)}
          />

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel id="sort-label">Sort by</InputLabel>
                <Select
                  labelId="sort-label"
                  label="Sort by"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  {sortOptions.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {loading ? (
              <Box display="flex" justifyContent="center" py={6}>
                <CircularProgress />
              </Box>
            ) : (
              <Grid container spacing={2}>
                {products.map((p) => (
                  <Grid item key={p.id} xs={12} sm={6} md={4} lg={3}>
                    <ProductCard
                      product={p}
                      wishlisted={wishlistIds.has(p.id)}
                      onToggleWishlist={onToggleWishlist}
                    />
                  </Grid>
                ))}
              </Grid>
            )}

            {!loading && products.length === 0 && (
              <Typography color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
                No products match your filters.
              </Typography>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
