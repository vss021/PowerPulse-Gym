import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Link as RouterLink } from 'react-router-dom';
import { ExerciseImage } from './ExerciseImage';
import { FavouriteButton } from './FavouriteButton';

const cardStyles = {
  position: 'relative',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  borderTop: '4px solid',
  borderColor: 'brand.accent',
  borderBottomLeftRadius: 20,
  overflow: 'hidden',
};

function Tag({ color, children }) {
  return (
    <Box
      component="span"
      sx={{
        px: 1.5,
        pt: 0.75,
        pb: 0.25,
        borderRadius: 5,
        bgcolor: color,
        color: 'brand.ink',
        fontFamily: 'fontFamily',
        fontSize: '0.9375rem',
        textTransform: 'capitalize',
      }}
    >
      {children}
    </Box>
  );
}

export function ExerciseCard({ exercise, heading = 'h3' }) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const { id, name, bodyPart, target } = exercise;

  return (
    <Paper
      component="article"
      elevation={0}
      sx={{
        ...cardStyles,
        transition: 'transform 150ms ease-out',
        '@media (hover: hover)': { '&:hover': { transform: 'scale(1.02)' } },
      }}
    >
      <ExerciseImage id={id} alt="" paused={reducedMotion} />
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {bodyPart && <Tag color="brand.pink">{bodyPart}</Tag>}
          {target && <Tag color="brand.yellow">{target}</Tag>}
        </Box>
        <Typography variant="h3" component={heading} sx={{ textTransform: 'capitalize', overflowWrap: 'anywhere' }}>
          {/* The link's ::after covers the card, so the whole card is clickable. */}
          <Link
            component={RouterLink}
            to={`/exercise/${id}`}
            color="inherit"
            underline="hover"
            sx={{ '&::after': { content: '""', position: 'absolute', inset: 0 } }}
          >
            {name}
          </Link>
        </Typography>
      </Box>
      <FavouriteButton
        exercise={exercise}
        sx={{ position: 'absolute', top: 8, right: 8, color: '#D01B1A', bgcolor: '#fff', '&:hover': { bgcolor: 'brand.cream' } }}
      />
    </Paper>
  );
}

export function ExerciseCardSkeleton() {
  return (
    <Paper elevation={0} aria-hidden="true" sx={cardStyles}>
      <Skeleton variant="rectangular" sx={{ aspectRatio: '1', height: 'auto' }} />
      <Box sx={{ p: 2 }}>
        <Skeleton width="60%" height={32} />
        <Skeleton width="85%" height={36} />
      </Box>
    </Paper>
  );
}
