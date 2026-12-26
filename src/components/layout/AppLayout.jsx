import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function AppLayout({ children }) {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <Link
        href="#main"
        sx={{
          position: 'absolute',
          left: 16,
          top: 8,
          zIndex: 'tooltip',
          p: 1.5,
          bgcolor: 'background.paper',
          '&:not(:focus)': { transform: 'translateY(-200%)' },
        }}
      >
        Skip to content
      </Link>
      <Navbar />
      <Container component="main" id="main" tabIndex={-1} maxWidth="xl" sx={{ flex: 1, outline: 'none' }}>
        {children ?? <Outlet />}
      </Container>
      <Footer />
      <ScrollRestoration />
    </Box>
  );
}
