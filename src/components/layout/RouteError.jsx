import Button from '@mui/material/Button';
import { useEffect } from 'react';
import { useRouteError } from 'react-router-dom';
import { Notice } from '../ui/Notice';

export function RouteError() {
  const error = useRouteError();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Notice
      role="alert"
      heading="h1"
      title="This page could not be shown"
      action={<Button variant="contained" onClick={() => window.location.reload()}>Reload page</Button>}
    >
      Something went wrong while opening it. Your favourites and workout are safe.
    </Notice>
  );
}
