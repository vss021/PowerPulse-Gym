import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { isWithinLimits, LIMITS, moveWorkoutEntry, removeFromWorkout, updateWorkoutEntry } from '../../stores/workout';

/** Keeps what is typed, saves it once valid, and restores the saved value on blur. */
function NumberField({ entry, field, label }) {
  const [draft, setDraft] = useState(null);
  const { min, max } = LIMITS[field];
  const value = draft ?? String(entry[field]);
  const isValid = isWithinLimits(field, Number(value));

  const change = (event) => {
    setDraft(event.target.value);
    const number = Number(event.target.value);
    if (isWithinLimits(field, number)) updateWorkoutEntry(entry.id, { [field]: number });
  };

  return (
    <TextField
      type="number"
      size="small"
      label={label}
      value={value}
      onChange={change}
      onBlur={() => setDraft(null)}
      error={!isValid}
      helperText={isValid ? undefined : `${min} to ${max}`}
      slotProps={{ htmlInput: { min, max, inputMode: 'numeric', 'aria-label': `${label} for ${entry.name}` } }}
      sx={{ width: 96 }}
    />
  );
}

export function WorkoutEntry({ entry, isFirst, isLast }) {
  const { id, name, target, done } = entry;

  return (
    <Paper
      component="li"
      elevation={0}
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 1.5,
        p: 1.5,
        borderLeft: '4px solid',
        borderColor: done ? 'divider' : 'brand.accent',
      }}
    >
      <Checkbox
        checked={done}
        onChange={(event) => updateWorkoutEntry(id, { done: event.target.checked })}
        slotProps={{ input: { 'aria-label': `${name} done` } }}
        sx={{ width: 44, height: 44 }}
      />
      <Box sx={{ flex: '1 1 180px', minWidth: 0 }}>
        <Link
          component={RouterLink}
          to={`/exercise/${id}`}
          color="inherit"
          sx={{ fontFamily: 'fontFamily', fontSize: '1.25rem', fontWeight: 600, textTransform: 'capitalize', overflowWrap: 'anywhere', textDecoration: done ? 'line-through' : undefined }}
        >
          {name}
        </Link>
        {target && (
          <Typography variant="body2" sx={{ color: 'text.secondary', textTransform: 'capitalize' }}>{target}</Typography>
        )}
      </Box>
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <NumberField entry={entry} field="sets" label="Sets" />
        <NumberField entry={entry} field="reps" label="Reps" />
      </Box>
      <Box sx={{ display: 'flex' }}>
        <IconButton aria-label={`Move ${name} up`} disabled={isFirst} onClick={() => moveWorkoutEntry(id, -1)}>
          <ArrowUpwardIcon />
        </IconButton>
        <IconButton aria-label={`Move ${name} down`} disabled={isLast} onClick={() => moveWorkoutEntry(id, 1)}>
          <ArrowDownwardIcon />
        </IconButton>
        <IconButton aria-label={`Remove ${name}`} onClick={() => removeFromWorkout(id)}>
          <DeleteIcon />
        </IconButton>
      </Box>
    </Paper>
  );
}
