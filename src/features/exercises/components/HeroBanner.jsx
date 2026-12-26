import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router-dom';
import banner from '../../../assets/images/banner.webp';

export function HeroBanner() {
  return (
    <Box
      component="section"
      sx={{
        display: 'grid',
        gridTemplateColumns: { md: '1.1fr 1fr' },
        alignItems: 'center',
        gap: { xs: 4, md: 6 },
        pt: { xs: 4, md: 3 },
      }}
    >
      <Box>
        <Typography sx={{ color: 'brand.accent', fontFamily: 'fontFamily', fontSize: '1.625rem', fontWeight: 700 }}>
          Fitness Club
        </Typography>
        <Typography variant="h1" sx={{ my: 2 }}>
          Sweat, Smile <br />
          And Repeat
        </Typography>
        <Typography sx={{ fontSize: '1.375rem' }}>
          Find the right exercise for every muscle, see how it is done, and build your own workout.
        </Typography>
        <Button component={Link} to="/#exercises" variant="contained" size="large" sx={{ mt: 4, fontSize: '1.25rem' }}>
          Explore exercises
        </Button>
        <Typography
          aria-hidden="true"
          sx={{
            display: { xs: 'none', lg: 'block' },
            mt: 4,
            color: 'brand.accent',
            opacity: 0.1,
            fontFamily: 'fontFamily',
            fontWeight: 600,
            fontSize: 'clamp(8rem, 12vw, 12rem)',
            lineHeight: 1,
          }}
        >
          Exercise
        </Typography>
      </Box>
      <Box
        component="img"
        src={banner}
        alt="Athlete in training clothes carrying a water bottle, gym bag and yoga mat"
        width={758}
        height={1007}
        fetchPriority="high"
        sx={{
          width: '100%',
          height: { xs: 300, sm: 420, md: 'min(78vh, 720px)' },
          objectFit: 'cover',
          objectPosition: '50% 12%',
          borderBottomLeftRadius: { xs: 40, md: 90 },
        }}
      />
    </Box>
  );
}
