import { useSearchParams } from 'react-router-dom';
import { BODY_PARTS, SEARCH_MAX_LENGTH } from '../../../../shared/catalog';

/**
 * Search, body part and page, kept in the URL so a view can be shared,
 * reloaded and reached with the back button. The provider cannot combine a
 * search with a body part, so setting one clears the other.
 */
export function useExerciseFilters() {
  const [params, setParams] = useSearchParams();

  const q = (params.get('q') ?? '').trim().slice(0, SEARCH_MAX_LENGTH);
  const requested = params.get('bodyPart');
  const bodyPart = !q && BODY_PARTS.includes(requested) ? requested : '';
  const pageNumber = Number(params.get('page'));
  const page = Number.isInteger(pageNumber) && pageNumber >= 1 && pageNumber <= 500 ? pageNumber : 1;

  const apply = (next) => setParams(
    Object.fromEntries(Object.entries(next).filter(([, value]) => value)),
    { preventScrollReset: true },
  );

  return {
    q,
    bodyPart,
    page,
    search: (value) => apply({ q: value.trim() }),
    selectBodyPart: (value) => apply({ bodyPart: value }),
    goToPage: (value) => apply({ q, bodyPart, page: value > 1 ? value : undefined }),
  };
}
