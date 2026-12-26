import Button from '@mui/material/Button';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { Notice } from '../ui/Notice';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <Notice
      heading="h1"
      title="Page not found"
      action={<Button component={Link} to="/" variant="contained">Go to home page</Button>}
    >
      The address may be mistyped, or the page has moved.
    </Notice>
  );
}
