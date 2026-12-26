import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { ErrorNotice } from '../../../components/ui/ErrorNotice';
import { Notice } from '../../../components/ui/Notice';
import { useExerciseVideos } from '../hooks/useExercises';

const gridStyles = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
  gap: { xs: 3, md: 5 },
  m: 0,
  p: 0,
  listStyle: 'none',
};
const thumbnailStyles = { width: '100%', height: 'auto', aspectRatio: '16 / 9', objectFit: 'cover', borderTopLeftRadius: 20 };

function Video({ video }) {
  return (
    <li>
      <Link
        href={`https://www.youtube.com/watch?v=${video.id}`}
        target="_blank"
        rel="noreferrer"
        color="inherit"
        underline="hover"
        sx={{ display: 'block' }}
      >
        <Box
          component="img"
          src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
          alt=""
          width={480}
          height={270}
          loading="lazy"
          sx={{ ...thumbnailStyles, display: 'block', bgcolor: 'divider' }}
        />
        <Typography variant="h3" component="span" sx={{ display: 'block', mt: 1.5, overflowWrap: 'anywhere' }}>
          {video.title}
        </Typography>
        <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
          {video.channel ? `${video.channel}, on YouTube (new tab)` : 'On YouTube (new tab)'}
        </Typography>
      </Link>
    </li>
  );
}

export function ExerciseVideos({ name }) {
  const query = useExerciseVideos(name);

  return (
    <Box component="section" aria-labelledby="videos-title" sx={{ mt: { xs: 7, md: 12 } }}>
      <Typography id="videos-title" variant="h2" sx={{ mb: 4 }}>
        Watch{' '}
        <Box component="span" sx={{ color: 'brand.accent', textTransform: 'capitalize' }}>{name}</Box>
        {' '}exercise videos
      </Typography>
      {query.isPending && (
        <Box sx={gridStyles} role="status" aria-label="Loading videos">
          {[0, 1, 2].map((index) => <Skeleton key={index} variant="rectangular" sx={thumbnailStyles} />)}
        </Box>
      )}
      {query.isError && <ErrorNotice title="Videos could not be loaded" query={query} />}
      {query.data?.items.length === 0 && (
        <Notice title="No videos found">We could not find a video for this exercise.</Notice>
      )}
      {query.data?.items.length > 0 && (
        <Box component="ul" sx={gridStyles}>
          {query.data.items.map((video) => <Video key={video.id} video={video} />)}
        </Box>
      )}
    </Box>
  );
}
