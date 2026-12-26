import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../../components/ui/Notice';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { clearWorkout, startWorkoutOver, useWorkout } from '../../stores/workout';
import { WorkoutEntry } from './WorkoutEntry';

export function WorkoutPage() {
  useDocumentTitle('My workout');
  const entries = useWorkout();
  const [isConfirming, setIsConfirming] = useState(false);
  const doneCount = entries.filter(({ done }) => done).length;

  const clear = () => {
    clearWorkout();
    setIsConfirming(false);
  };

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto' }}>
      <Typography variant="h1" sx={{ mt: { xs: 4, md: 6 } }}>My workout</Typography>
      <Typography sx={{ mt: 1, mb: 3, color: 'text.secondary' }}>Saved in this browser only.</Typography>
      {entries.length === 0 ? (
        <Notice
          heading="h2"
          title="Your workout is empty"
          action={<Button component={Link} to="/#exercises" variant="contained">Browse exercises</Button>}
        >
          Open an exercise and choose “Add to workout”, then set your sets and reps here.
        </Notice>
      ) : (
        <>
          <Typography role="status" sx={{ mb: 2 }}>
            {doneCount === entries.length ? 'All done. Well worked!' : `${doneCount} of ${entries.length} done`}
          </Typography>
          <Box component="ul" aria-label="Workout exercises" sx={{ display: 'grid', gap: 2, m: 0, p: 0, listStyle: 'none' }}>
            {entries.map((entry, index) => (
              <WorkoutEntry
                key={entry.id}
                entry={entry}
                isFirst={index === 0}
                isLast={index === entries.length - 1}
              />
            ))}
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 3 }}>
            <Button variant="outlined" disabled={doneCount === 0} onClick={startWorkoutOver}>Start over</Button>
            <Button onClick={() => setIsConfirming(true)}>Clear workout</Button>
          </Box>
        </>
      )}
      <Dialog open={isConfirming} onClose={() => setIsConfirming(false)} aria-labelledby="clear-title">
        <DialogTitle id="clear-title">Clear your workout?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This removes {entries.length === 1 ? 'the exercise' : `all ${entries.length} exercises`} and their sets and reps.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsConfirming(false)}>Keep workout</Button>
          <Button variant="contained" onClick={clear}>Clear workout</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
