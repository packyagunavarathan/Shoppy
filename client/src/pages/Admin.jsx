import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Container,
  Tabs,
  Tab,
  Typography,
  TextField,
  Button,
  Stack,
  Paper,
  MenuItem,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Select,
  FormControl,
  InputLabel,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { DataGrid } from '@mui/x-data-grid';
import { api } from '../api/client';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

function profitMargin(purchase, selling) {
  const p = Number(purchase);
  const s = Number(selling);
  if (!s) return 0;
  return Number((((s - p) / s) * 100).toFixed(1));
}

export default function Admin() {
  const [tab, setTab] = useState(0);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    image_url: '',
    category_id: '',
    purchase_price: '',
    selling_price: '',
    stock: '',
  });
  const [editId, setEditId] = useState(null);
  const [categoryName, setCategoryName] = useState('');

  const [orderDetail, setOrderDetail] = useState(null);

  const loadCategories = useCallback(() => {
    api.get('/categories').then((r) => setCategories(r.data));
  }, []);

  const loadProducts = useCallback(() => {
    setLoading(true);
    api
      .get('/products')
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false));
  }, []);

  const loadOrders = useCallback(() => {
    api.get('/orders').then((r) => setOrders(r.data));
  }, []);

  const loadSummary = useCallback(() => {
    api.get('/admin/summary').then((r) => setSummary(r.data));
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (tab === 0) loadSummary();
    if (tab === 1) loadProducts();
    if (tab === 2) loadCategories();
    if (tab === 3) loadOrders();
  }, [tab, loadSummary, loadProducts, loadCategories, loadOrders]);

  const resetProductForm = () => {
    setProductForm({
      name: '',
      description: '',
      image_url: '',
      category_id: categories[0]?.id || '',
      purchase_price: '',
      selling_price: '',
      stock: '',
    });
    setEditId(null);
  };

  useEffect(() => {
    if (categories.length && !productForm.category_id) {
      setProductForm((f) => ({ ...f, category_id: categories[0].id }));
    }
  }, [categories]);

  const saveProduct = async () => {
    const body = {
      name: productForm.name,
      description: productForm.description,
      image_url: productForm.image_url,
      category_id: Number(productForm.category_id),
      purchase_price: Number(productForm.purchase_price),
      selling_price: Number(productForm.selling_price),
      stock: Number(productForm.stock || 0),
    };
    if (editId) {
      await api.put(`/products/${editId}`, body);
    } else {
      await api.post('/products', body);
    }
    resetProductForm();
    loadProducts();
  };

  const startEdit = (row) => {
    setEditId(row.id);
    setProductForm({
      name: row.name,
      description: row.description || '',
      image_url: row.image_url || '',
      category_id: row.category_id,
      purchase_price: String(row.purchase_price),
      selling_price: String(row.selling_price),
      stock: String(row.stock),
    });
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    loadProducts();
  };

  const addCategory = async () => {
    if (!categoryName.trim()) return;
    await api.post('/categories', { name: categoryName.trim() });
    setCategoryName('');
    loadCategories();
  };

  const updateOrderStatus = async (orderId, status) => {
    await api.put(`/orders/${orderId}/status`, { status });
    loadOrders();
  };

  const productColumns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: 'Name', flex: 1, minWidth: 140 },
    { field: 'category_name', headerName: 'Category', width: 120 },
    {
      field: 'purchase_price',
      headerName: 'Purchase',
      width: 100,
      valueFormatter: (p) => `₹${Number(p.value).toFixed(2)}`,
    },
    {
      field: 'selling_price',
      headerName: 'Selling',
      width: 100,
      valueFormatter: (p) => `₹${Number(p.value).toFixed(2)}`,
    },
    {
      field: 'margin',
      headerName: 'Margin %',
      width: 90,
      valueGetter: (_, row) => profitMargin(row.purchase_price, row.selling_price),
    },
    { field: 'stock', headerName: 'Stock', width: 80 },
    {
      field: 'actions',
      headerName: '',
      width: 100,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row">
          <IconButton size="small" onClick={() => startEdit(params.row)} aria-label="edit">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => deleteProduct(params.row.id)} aria-label="delete">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const orderColumns = [
    { field: 'id', headerName: 'Order', width: 80 },
    { field: 'user_name', headerName: 'Customer', flex: 1, minWidth: 120 },
    {
      field: 'total_amount',
      headerName: 'Total',
      width: 110,
      valueFormatter: (p) => `₹${Number(p.value).toFixed(2)}`,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 160,
      renderCell: (params) => (
        <Select
          size="small"
          value={params.row.status}
          onChange={(e) => updateOrderStatus(params.row.id, e.target.value)}
        >
          <MenuItem value="Pending">Pending</MenuItem>
          <MenuItem value="Shipped">Shipped</MenuItem>
          <MenuItem value="Delivered">Delivered</MenuItem>
        </Select>
      ),
    },
    {
      field: 'created_at',
      headerName: 'Date',
      flex: 1,
      minWidth: 160,
      valueFormatter: (p) => new Date(p.value).toLocaleString(),
    },
    {
      field: 'items_btn',
      headerName: 'Items',
      width: 100,
      sortable: false,
      renderCell: (params) => (
        <Button size="small" onClick={() => setOrderDetail(params.row)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Admin panel
      </Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Dashboard" />
        <Tab label="Products" />
        <Tab label="Categories" />
        <Tab label="Orders" />
      </Tabs>

      {tab === 0 && summary && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">Total products</Typography>
                <Typography variant="h4">{summary.totalProducts}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">Total orders</Typography>
                <Typography variant="h4">{summary.totalOrders}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">Total revenue</Typography>
                <Typography variant="h4">₹{Number(summary.totalRevenue).toFixed(2)}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Paper sx={{ p: 2, height: 360 }}>
              <Typography variant="subtitle1" gutterBottom>
                Sales by category
              </Typography>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={summary.salesByCategory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip formatter={(v) => [`₹${Number(v).toFixed(2)}`, 'Revenue']} />
                  <Bar dataKey="revenue" fill="#2874f0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>
      )}

      {tab === 1 && (
        <Stack spacing={2}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              {editId ? `Edit product #${editId}` : 'Add product'}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Name"
                  value={productForm.name}
                  onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel id="cat">Category</InputLabel>
                  <Select
                    labelId="cat"
                    label="Category"
                    value={productForm.category_id || ''}
                    onChange={(e) => setProductForm((f) => ({ ...f, category_id: e.target.value }))}
                  >
                    {categories.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Description"
                  value={productForm.description}
                  onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))}
                  fullWidth
                  multiline
                  minRows={2}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Image URL"
                  value={productForm.image_url}
                  onChange={(e) => setProductForm((f) => ({ ...f, image_url: e.target.value }))}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <TextField
                  label="Purchase"
                  type="number"
                  value={productForm.purchase_price}
                  onChange={(e) => setProductForm((f) => ({ ...f, purchase_price: e.target.value }))}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <TextField
                  label="Selling"
                  type="number"
                  value={productForm.selling_price}
                  onChange={(e) => setProductForm((f) => ({ ...f, selling_price: e.target.value }))}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <TextField
                  label="Stock"
                  type="number"
                  value={productForm.stock}
                  onChange={(e) => setProductForm((f) => ({ ...f, stock: e.target.value }))}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12}>
                <Stack direction="row" spacing={1}>
                  <Button variant="contained" onClick={saveProduct} color="secondary">
                    {editId ? 'Update' : 'Add'} product
                  </Button>
                  {editId && (
                    <Button onClick={resetProductForm}>
                      Cancel edit
                    </Button>
                  )}
                </Stack>
              </Grid>
            </Grid>
          </Paper>
          {loading && <LinearProgress />}
          <Box sx={{ height: 520, width: '100%' }}>
            <DataGrid rows={products} columns={productColumns} pageSizeOptions={[10, 25]} initialState={{
              pagination: { paginationModel: { pageSize: 10 } },
            }} />
          </Box>
        </Stack>
      )}

      {tab === 2 && (
        <Paper sx={{ p: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
            <TextField
              label="New category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              fullWidth
            />
            <Button variant="contained" onClick={addCategory}>
              Add category
            </Button>
          </Stack>
          <List dense>
            {categories.map((c) => (
              <ListItem key={c.id}>
                <ListItemText primary={c.name} secondary={`ID ${c.id}`} />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {tab === 3 && (
        <Box sx={{ height: 560, width: '100%' }}>
          <DataGrid
            rows={orders}
            columns={orderColumns}
            getRowId={(r) => r.id}
            pageSizeOptions={[10, 25]}
            initialState={{
              pagination: { paginationModel: { pageSize: 10 } },
            }}
          />
        </Box>
      )}

      <Dialog open={Boolean(orderDetail)} onClose={() => setOrderDetail(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Order #{orderDetail?.id}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {orderDetail?.user_email}
          </Typography>
          <Typography variant="body2" gutterBottom>
            {orderDetail?.delivery_address}
          </Typography>
          <List dense>
            {orderDetail?.items?.map((i) => (
              <ListItem key={`${orderDetail.id}-${i.product_id}`}>
                <ListItemText
                  primary={i.product_name}
                  secondary={`Qty ${i.quantity} @ ₹${Number(i.price_at_purchase).toFixed(2)}`}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOrderDetail(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
