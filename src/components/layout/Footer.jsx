import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import logo from '../../assets/images/Logo.png';

export function Footer() {
  return (
    <Box component="footer" sx={{ mt: 10, px: 3, py: 4, bgcolor: 'brand.tint', textAlign: 'center' }}>
      <Box
        component="img"
        src={logo}
        alt=""
        width={48}
        height={42}
        sx={(theme) => theme.applyStyles('dark', { bgcolor: 'brand.cream', borderRadius: 1, p: '3px' })}
      />
      <Typography sx={{ fontFamily: 'fontFamily', fontSize: '1.75rem', fontWeight: 600, mt: 1 }}>PowerPulse</Typography>
      <Typography sx={{ mt: 1 }}>
        Made by{' '}
        <Link href="https://vijay-s-portfolio.vercel.app/">Vijay Singh Saud</Link>
      </Typography>
    </Box>
  );
}
