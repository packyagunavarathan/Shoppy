import { Box, Tab, Tabs, Chip } from '@mui/material';

export default function CategoryTabs({ categories, categoryId, onChange }) {
  const tabValue = categoryId === '' || categoryId == null ? 'all' : String(categoryId);

  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', px: 1 }}>
      <Tabs
        value={tabValue}
        onChange={(_, v) => onChange(v === 'all' ? '' : v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ minHeight: 48 }}
      >
        <Tab
          label={<Chip size="small" label="All" color={tabValue === 'all' ? 'primary' : 'default'} />}
          value="all"
          sx={{ minHeight: 48 }}
        />
        {categories.map((c) => (
          <Tab
            key={c.id}
            label={
              <Chip
                size="small"
                label={c.name}
                color={tabValue === String(c.id) ? 'primary' : 'default'}
              />
            }
            value={String(c.id)}
            sx={{ minHeight: 48 }}
          />
        ))}
      </Tabs>
    </Box>
  );
}
