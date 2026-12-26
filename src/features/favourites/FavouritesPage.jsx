import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router-dom';
import { ExerciseCard } from '../../components/exercise/ExerciseCard';
import { ExerciseGrid } from '../../components/exercise/ExerciseGrid';
import { Notice } from '../../components/ui/Notice';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { useFavourites } from '../../stores/favourites';

export function FavouritesPage() {
  useDocumentTitle('Favourites');
  const favourites = useFavourites();

  return (
    <>
      <Typography variant="h1" sx={{ mt: { xs: 4, md: 6 } }}>Favourites</Typography>
      <Typography sx={{ mt: 1, mb: 4, color: 'text.secondary' }}>Saved in this browser only.</Typography>
      {favourites.length === 0 ? (
        <Notice
          heading="h2"
          title="No favourites yet"
          action={<Button component={Link} to="/#exercises" variant="contained">Browse exercises</Button>}
        >
          Tap the heart on an exercise to keep it here.
        </Notice>
      ) : (
        <ExerciseGrid>
          {favourites.map((exercise) => (
            <li key={exercise.id}><ExerciseCard exercise={exercise} heading="h2" /></li>
          ))}
        </ExerciseGrid>
      )}
    </>
  );
}
