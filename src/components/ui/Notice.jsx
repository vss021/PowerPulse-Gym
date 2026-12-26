import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/** Centred message for empty, error and not-found states. */
export function Notice({ title, heading = 'h3', action, children, ...rest }) {
  return (
    <Box sx={{ py: { xs: 5, md: 8 }, px: 2, textAlign: 'center' }} {...rest}>
      <Typography variant={heading === 'h1' ? 'h2' : 'h3'} component={heading}>{title}</Typography>
      <Typography sx={{ mt: 1, mb: 3, mx: 'auto', maxWidth: 520, color: 'text.secondary' }}>{children}</Typography>
      {action}
    </Box>
  );
}
