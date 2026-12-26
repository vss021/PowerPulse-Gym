import Box from '@mui/material/Box';

export function ExerciseGrid({ children, ...rest }) {
  return (
    <Box
      component="ul"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
        gap: { xs: 3, md: 5 },
        m: 0,
        p: 0,
        listStyle: 'none',
      }}
      {...rest}
    >
      {children}
    </Box>
  );
}
