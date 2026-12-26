import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

export function PageLoader() {
  return (
    <Box sx={{ minHeight: '60dvh', display: 'grid', placeItems: 'center' }}>
      <CircularProgress aria-label="Loading page" />
    </Box>
  );
}
