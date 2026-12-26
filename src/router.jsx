import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { NotFoundPage } from './components/layout/NotFoundPage';
import { PageLoader } from './components/layout/PageLoader';
import { RouteError } from './components/layout/RouteError';

const page = (load, name) => async () => ({ Component: (await load())[name] });

export const routes = [
  {
    element: <AppLayout />,
    errorElement: <AppLayout><RouteError /></AppLayout>,
    HydrateFallback: PageLoader,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, lazy: page(() => import('./features/exercises/pages/HomePage'), 'HomePage') },
          {
            path: 'exercise/:id',
            lazy: page(() => import('./features/exercises/pages/ExerciseDetailPage'), 'ExerciseDetailPage'),
          },
          { path: 'favourites', lazy: page(() => import('./features/favourites/FavouritesPage'), 'FavouritesPage') },
          { path: 'workout', lazy: page(() => import('./features/workout/WorkoutPage'), 'WorkoutPage') },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
