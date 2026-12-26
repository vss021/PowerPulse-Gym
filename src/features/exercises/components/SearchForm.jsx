import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { SEARCH_MAX_LENGTH } from '../../../../shared/catalog';

/** Give it `key={initialValue}` so it follows the URL (back button, clearing). */
export function SearchForm({ initialValue, onSearch }) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    // Emptying the box and searching again returns to the full list.
    if (!value.trim() && initialValue) {
      onSearch('');
      return;
    }
    if (!/[\p{L}\p{N}]/u.test(value)) {
      setError('Type a name, muscle, body part or equipment to search for.');
      return;
    }
    setError('');
    onSearch(value);
  };

  return (
    <Box
      component="form"
      role="search"
      noValidate
      onSubmit={submit}
      sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5, width: '100%', maxWidth: 900, mx: 'auto' }}
    >
      <TextField
        fullWidth
        type="search"
        label="Search exercises"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={Boolean(error)}
        helperText={error || 'For example “squat”, “biceps”, “chest” or “dumbbell”'}
        slotProps={{
          htmlInput: { maxLength: SEARCH_MAX_LENGTH, enterKeyHint: 'search' },
          formHelperText: { role: error ? 'alert' : undefined, sx: { fontSize: '1rem' } },
        }}
      />
      <Button type="submit" variant="contained" sx={{ height: 56, px: 5, fontSize: '1.125rem' }}>Search</Button>
    </Box>
  );
}
