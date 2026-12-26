import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useDocumentTitle } from '../../../lib/useDocumentTitle';
import { BodyPartPicker } from '../components/BodyPartPicker';
import { ExerciseResults } from '../components/ExerciseResults';
import { HeroBanner } from '../components/HeroBanner';
import { SearchForm } from '../components/SearchForm';
import { useExerciseFilters } from '../hooks/useExerciseFilters';

export function HomePage() {
  useDocumentTitle();
  const filters = useExerciseFilters();

  return (
    <>
      <HeroBanner />
      <Box component="section" aria-labelledby="search-title" sx={{ mt: { xs: 7, md: 10 } }}>
        <Typography id="search-title" variant="h2" sx={{ mb: 4, textAlign: 'center' }}>
          Awesome Exercises You <br /> Should Know
        </Typography>
        <SearchForm key={filters.q} initialValue={filters.q} onSearch={filters.search} />
        <Box sx={{ mt: 4 }}>
          <BodyPartPicker selected={filters.q ? null : filters.bodyPart} onSelect={filters.selectBodyPart} />
        </Box>
      </Box>
      <ExerciseResults filters={filters} />
    </>
  );
}
