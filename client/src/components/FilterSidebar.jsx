import { Box, Typography, Slider, Button, Drawer, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import FilterListIcon from '@mui/icons-material/FilterList';

export default function FilterSidebar({
  minPrice,
  maxPrice,
  priceRange,
  onPriceRangeChange,
  filterDrawerOpen,
  onFilterDrawerClose,
  onOpenRequested,
}) {
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));

  const body = (
    <Box sx={{ p: 2, width: isMdUp ? 260 : 'auto' }}>
      <Typography variant="subtitle2" gutterBottom>
        Price range
      </Typography>
      <Slider
        value={priceRange}
        onChange={(_, v) => onPriceRangeChange(v)}
        valueLabelDisplay="auto"
        min={minPrice}
        max={maxPrice}
        valueLabelFormat={(v) => `₹${v}`}
      />
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
        ₹{priceRange[0]} — ₹{priceRange[1]}
      </Typography>
    </Box>
  );

  if (isMdUp) {
    return (
      <Box
        sx={{
          position: 'sticky',
          top: 72,
          alignSelf: 'flex-start',
          borderRight: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          minHeight: 200,
        }}
      >
        {body}
      </Box>
    );
  }

  return (
    <>
      <Button
        startIcon={<FilterListIcon />}
        onClick={onOpenRequested}
        sx={{ mb: 2 }}
        variant="outlined"
        size="small"
      >
        Filters
      </Button>
      <Drawer anchor="left" open={filterDrawerOpen} onClose={onFilterDrawerClose}>
        {body}
        <Box px={2} pb={2}>
          <Button fullWidth variant="contained" onClick={onFilterDrawerClose}>
            Apply
          </Button>
        </Box>
      </Drawer>
    </>
  );
}
