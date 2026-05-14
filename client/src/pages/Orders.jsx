import { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Stack,
  Chip,
  CircularProgress,
  Box,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { api } from '../api/client';

const statusColor = {
  Pending: 'warning',
  Shipped: 'info',
  Delivered: 'success',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my')
      .then((r) => setOrders(r.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        My orders
      </Typography>
      {orders.length === 0 && (
        <Typography color="text.secondary">You have no orders yet.</Typography>
      )}
      <Stack spacing={2}>
        {orders.map((o) => (
          <Card key={o.id} variant="outlined">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1}>
                <div>
                  <Typography fontWeight={600}>Order #{o.id}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {new Date(o.created_at).toLocaleString()}
                  </Typography>
                </div>
                <Chip label={o.status} color={statusColor[o.status] || 'default'} size="small" />
              </Stack>
              <Typography variant="h6" sx={{ mt: 1 }}>
                ₹{Number(o.total_amount).toFixed(2)}
              </Typography>
              <Accordion sx={{ mt: 1, boxShadow: 'none' }} disableGutters>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="body2">Items ({o.items?.length || 0})</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Stack spacing={0.5}>
                    {o.items?.map((i) => (
                      <Typography variant="body2" key={`${o.id}-${i.product_id}`}>
                        {i.product_name} × {i.quantity} @ ₹{Number(i.price_at_purchase).toFixed(2)}
                      </Typography>
                    ))}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Container>
  );
}
