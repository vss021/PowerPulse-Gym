import Button from '@mui/material/Button';
import { Notice } from './Notice';

/** Failed request: says what the server said, and offers to try again. */
export function ErrorNotice({ title, query, heading }) {
  return (
    <Notice
      role="alert"
      heading={heading}
      title={title}
      action={(
        <Button variant="contained" loading={query.isFetching} onClick={() => query.refetch()}>Try again</Button>
      )}
    >
      {query.error.message}
    </Notice>
  );
}
