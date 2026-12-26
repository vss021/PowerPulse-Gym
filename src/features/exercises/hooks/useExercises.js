import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { getExercise, listExercises, listVideos } from '../api/exercises.api';

const keys = {
  lists: ['exercises', 'list'],
  list: (filters) => ['exercises', 'list', filters],
  detail: (id) => ['exercises', 'detail', id],
  videos: (name) => ['videos', name],
};

/** `filters` takes `page` and at most one of q, bodyPart, target, equipment. */
export function useExercises(filters, { enabled = true, keepPrevious = false } = {}) {
  return useQuery({
    queryKey: keys.list(filters),
    queryFn: ({ signal }) => listExercises(filters, signal),
    placeholderData: keepPrevious ? keepPreviousData : undefined,
    enabled,
  });
}

export function useExercise(id) {
  const queryClient = useQueryClient();

  // Lists carry complete exercises, so opening one from a list needs no request.
  const findInLists = () => {
    for (const [key, data] of queryClient.getQueriesData({ queryKey: keys.lists })) {
      const exercise = data?.items.find((item) => item.id === id);
      if (exercise) return { exercise, updatedAt: queryClient.getQueryState(key).dataUpdatedAt };
    }
    return undefined;
  };

  return useQuery({
    queryKey: keys.detail(id),
    queryFn: ({ signal }) => getExercise(id, signal),
    initialData: () => findInLists()?.exercise,
    initialDataUpdatedAt: () => findInLists()?.updatedAt,
  });
}

export function useExerciseVideos(name) {
  return useQuery({
    queryKey: keys.videos(name),
    queryFn: ({ signal }) => listVideos(name, signal),
  });
}
