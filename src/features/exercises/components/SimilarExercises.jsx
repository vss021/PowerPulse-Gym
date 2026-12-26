import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ExerciseCard, ExerciseCardSkeleton } from '../../../components/exercise/ExerciseCard';
import { Carousel } from '../../../components/ui/Carousel';
import { ErrorNotice } from '../../../components/ui/ErrorNotice';
import { Notice } from '../../../components/ui/Notice';
import { useExercises } from '../hooks/useExercises';

const itemStyles = { width: { xs: 240, md: 300 } };

/** `by` is "target" or "equipment"; `title` is its highlighted name. */
export function SimilarExercises({ exercise, by, title }) {
  const query = useExercises({ [by]: exercise[by], page: 1 }, { enabled: Boolean(exercise[by]) });
  const items = query.data?.items.filter(({ id }) => id !== exercise.id);
  const titleId = `similar-${by}`;

  if (!exercise[by]) return null;

  return (
    <Box component="section" aria-labelledby={titleId} sx={{ mt: { xs: 7, md: 12 } }}>
      <Typography id={titleId} variant="h2" sx={{ mb: 2 }}>
        Similar <Box component="span" sx={{ color: 'brand.accent' }}>{title}</Box> exercises
      </Typography>
      {query.isPending && (
        <Box role="status" aria-label="Loading similar exercises" sx={{ display: 'flex', gap: 4, py: 2, overflow: 'hidden' }}>
          {[0, 1, 2, 3].map((index) => (
            <Box key={index} sx={{ ...itemStyles, flexShrink: 0 }}><ExerciseCardSkeleton /></Box>
          ))}
        </Box>
      )}
      {query.isError && <ErrorNotice title="Similar exercises could not be loaded" query={query} />}
      {items?.length === 0 && <Notice title="Nothing similar yet">This is the only exercise of its kind.</Notice>}
      {items?.length > 0 && (
        <Carousel label={`similar ${title.toLowerCase()} exercises`}>
          {items.map((item) => (
            <Box component="li" key={item.id} sx={itemStyles}><ExerciseCard exercise={item} /></Box>
          ))}
        </Carousel>
      )}
    </Box>
  );
}
