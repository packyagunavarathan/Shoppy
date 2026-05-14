import { Link } from 'react-router-dom';
import { Container, Typography, Button, Stack } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';

export default function Forbidden403() {
  return (
    <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
      <Typography variant="h2" color="primary" fontWeight={800}>
        403
      </Typography>
      <Typography variant="h6" gutterBottom>
        Forbidden
      </Typography>
      <Typography color="text.secondary" paragraph>
        You do not have permission to access this page.
      </Typography>
      <Stack direction="row" spacing={2} justifyContent="center">
        <Button variant="contained" component={Link} to="/" startIcon={<HomeIcon />}>
          Back to store
        </Button>
      </Stack>
    </Container>
  );
}
