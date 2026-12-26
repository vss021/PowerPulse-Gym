import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import { useRef } from 'react';
import { scrollBehavior } from '../../lib/motion';

/** Horizontally scrolling list: swipe, Tab through it, or use the arrows. */
export function Carousel({ label, children }) {
  const listRef = useRef(null);

  const scroll = (direction) => {
    const list = listRef.current;
    list.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: scrollBehavior() });
  };

  return (
    <Box>
      <Box
        component="ul"
        ref={listRef}
        aria-label={label}
        sx={{
          display: 'flex',
          gap: { xs: 2, md: 4 },
          m: 0,
          px: 1,
          py: 2,
          listStyle: 'none',
          overflowX: 'auto',
          scrollSnapType: 'x proximity',
          scrollbarWidth: 'thin',
          '& > li': { flex: '0 0 auto', scrollSnapAlign: 'start', scrollMarginInline: '8px' },
        }}
      >
        {children}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <IconButton color="primary" aria-label={`Scroll ${label} back`} onClick={() => scroll(-1)}>
          <ChevronLeftIcon fontSize="large" />
        </IconButton>
        <IconButton color="primary" aria-label={`Scroll ${label} forward`} onClick={() => scroll(1)}>
          <ChevronRightIcon fontSize="large" />
        </IconButton>
      </Box>
    </Box>
  );
}
