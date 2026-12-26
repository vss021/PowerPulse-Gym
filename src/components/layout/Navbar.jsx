import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import { NavLink, Link as RouterLink } from 'react-router-dom';
import logo from '../../assets/images/Logo.png';
import { ThemeToggle } from './ThemeToggle';

const linkStyles = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 44,
  borderBottom: '3px solid transparent',
  color: 'text.primary',
  fontFamily: 'body1.fontFamily',
  fontSize: { xs: '1.0625rem', sm: '1.375rem' },
  '&:hover': { borderColor: 'divider' },
  '&.active': { borderColor: 'brand.accent' },
};

function NavItem({ to, end, children }) {
  return (
    <li>
      <Link component={NavLink} to={to} end={end} underline="none" sx={linkStyles}>{children}</Link>
    </li>
  );
}

export function Navbar() {
  return (
    <Container component="header" maxWidth="xl">
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: { xs: 2, sm: 5 },
          pt: { xs: 1.5, sm: 3 },
        }}
      >
        <RouterLink to="/" aria-label="PowerPulse home" style={{ display: 'inline-flex' }}>
          <Box
            component="img"
            src={logo}
            alt=""
            width={48}
            height={42}
            sx={(theme) => theme.applyStyles('dark', { bgcolor: 'brand.cream', borderRadius: 1, p: '3px' })}
          />
        </RouterLink>
        <Box
          component="nav"
          aria-label="Main"
          sx={{ order: { xs: 3, sm: 0 }, width: { xs: '100%', sm: 'auto' } }}
        >
          <Box
            component="ul"
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              columnGap: { xs: 2, sm: 4 },
              justifyContent: { xs: 'space-between', sm: 'flex-start' },
              listStyle: 'none',
              m: 0,
              p: 0,
            }}
          >
            <NavItem to="/" end>Home</NavItem>
            <li>
              <Link component={RouterLink} to="/#exercises" underline="none" sx={linkStyles}>Exercises</Link>
            </li>
            <NavItem to="/favourites">Favourites</NavItem>
            <NavItem to="/workout">Workout</NavItem>
          </Box>
        </Box>
        <Box sx={{ ml: 'auto' }}><ThemeToggle /></Box>
      </Box>
    </Container>
  );
}
