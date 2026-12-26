import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { Link, useParams } from 'react-router-dom';
import { ErrorNotice } from '../../../components/ui/ErrorNotice';
import { Notice } from '../../../components/ui/Notice';
import { useDocumentTitle } from '../../../lib/useDocumentTitle';
import { ExerciseSummary } from '../components/ExerciseSummary';
import { ExerciseVideos } from '../components/ExerciseVideos';
import { SimilarExercises } from '../components/SimilarExercises';
import { useExercise } from '../hooks/useExercises';

function DetailSkeleton() {
  return (
    <Box
      role="status"
      aria-label="Loading exercise"
      sx={{ display: 'grid', gridTemplateColumns: { md: '5fr 6fr' }, gap: { xs: 4, md: 7 }, mt: { xs: 3, md: 6 } }}
    >
      <Skeleton variant="rectangular" sx={{ aspectRatio: '1', height: 'auto' }} />
      <Box>
        <Skeleton height={80} />
        <Skeleton height={32} />
        <Skeleton height={32} width="70%" />
        <Skeleton height={80} width="50%" />
      </Box>
    </Box>
  );
}

const isUnknown = (error) => error.code === 'NOT_FOUND' || error.code === 'VALIDATION_ERROR';

export function ExerciseDetailPage() {
  const { id } = useParams();
  const query = useExercise(id);
  const exercise = query.data;
  useDocumentTitle(exercise && `${exercise.name[0].toUpperCase()}${exercise.name.slice(1)}`);

  if (query.isPending) return <DetailSkeleton />;
  if (!exercise && isUnknown(query.error)) {
    return (
      <Notice
        heading="h1"
        title="Exercise not found"
        action={<Button component={Link} to="/#exercises" variant="contained">Browse exercises</Button>}
      >
        It may have been removed, or the address is mistyped.
      </Notice>
    );
  }
  if (!exercise) return <ErrorNotice heading="h1" title="This exercise could not be loaded" query={query} />;

  return (
    <>
      <ExerciseSummary key={id} exercise={exercise} />
      <ExerciseVideos name={exercise.name} />
      <SimilarExercises exercise={exercise} by="target" title="Target muscle" />
      <SimilarExercises exercise={exercise} by="equipment" title="Equipment" />
    </>
  );
}
