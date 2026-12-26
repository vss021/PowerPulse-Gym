import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useEffect, useRef } from 'react';
import { ExerciseCard, ExerciseCardSkeleton } from '../../../components/exercise/ExerciseCard';
import { ExerciseGrid } from '../../../components/exercise/ExerciseGrid';
import { ErrorNotice } from '../../../components/ui/ErrorNotice';
import { Notice } from '../../../components/ui/Notice';
import { scrollBehavior } from '../../../lib/motion';
import { useExercises } from '../hooks/useExercises';

function titleFor({ q, bodyPart }) {
  if (q) return `Results for “${q}”`;
  if (bodyPart) return `${bodyPart[0].toUpperCase()}${bodyPart.slice(1)} exercises`;
  return 'All exercises';
}

/** Moves the reader to the results after they change a filter or the page. */
function useFocusOnChange(ref, value) {
  const previous = useRef(value);
  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  }, [ref, value]);
}

export function ExerciseResults({ filters }) {
  const { q, bodyPart, page, goToPage, selectBodyPart } = filters;
  const headingRef = useRef(null);
  const query = useExercises({ q, bodyPart, page }, { keepPrevious: true });
  const { data, isPending, isPlaceholderData } = query;

  useFocusOnChange(headingRef, `${q}|${bodyPart}|${page}`);

  const count = data?.items.length ?? 0;
  const showPager = data && (page > 1 || data.hasNext);

  return (
    <Box component="section" id="exercises" aria-labelledby="results-title" sx={{ mt: { xs: 5, md: 8 } }}>
      <Typography
        id="results-title"
        ref={headingRef}
        tabIndex={-1}
        variant="h2"
        sx={{ mb: 3, scrollMarginTop: 16, outline: 'none', overflowWrap: 'anywhere' }}
      >
        {titleFor(filters)}
      </Typography>
      <Typography role="status" sx={{ mb: 3, color: 'text.secondary' }}>
        {isPending || isPlaceholderData ? 'Loading exercises…' : null}
        {data && !isPlaceholderData && count > 0
          ? `Page ${page}, showing ${count} ${count === 1 ? 'exercise' : 'exercises'}`
          : null}
      </Typography>

      {isPending && (
        <ExerciseGrid aria-hidden="true">
          {Array.from({ length: 9 }, (_, index) => <li key={index}><ExerciseCardSkeleton /></li>)}
        </ExerciseGrid>
      )}

      {query.isError && !data && <ErrorNotice title="Exercises could not be loaded" query={query} />}

      {data && count === 0 && !isPlaceholderData && (
        page > 1 ? (
          <Notice
            title="There are no more exercises"
            action={<Button variant="contained" onClick={() => goToPage(1)}>Back to page 1</Button>}
          >
            You have reached the end of this list.
          </Notice>
        ) : (
          <Notice
            title="No exercises found"
            action={<Button variant="contained" onClick={() => selectBodyPart('')}>Show all exercises</Button>}
          >
            Try a shorter word, a muscle such as “biceps”, or equipment such as “dumbbell”.
          </Notice>
        )
      )}

      {count > 0 && (
        <Box aria-busy={isPlaceholderData} sx={{ opacity: isPlaceholderData ? 0.5 : 1, transition: 'opacity 150ms' }}>
          <ExerciseGrid>
            {data.items.map((exercise) => <li key={exercise.id}><ExerciseCard exercise={exercise} /></li>)}
          </ExerciseGrid>
        </Box>
      )}

      {showPager && (count > 0 || page === 1) && (
        <Box
          component="nav"
          aria-label="Result pages"
          sx={{ mt: 6, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: { xs: 1.5, sm: 3 } }}
        >
          <Button variant="outlined" disabled={page <= 1 || isPlaceholderData} onClick={() => goToPage(page - 1)}>
            Previous
          </Button>
          <Typography component="span">Page {page}</Typography>
          <Button variant="outlined" disabled={!data.hasNext || isPlaceholderData} onClick={() => goToPage(page + 1)}>
            Next
          </Button>
        </Box>
      )}
    </Box>
  );
}
