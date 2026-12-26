import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import dumbbell from '../../assets/icons/gym.png';
import { apiUrl } from '../../services/apiClient';

const cover = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' };

/**
 * Animated demonstration of an exercise. A GIF cannot be paused, so `paused`
 * covers it with its first frame. Shows a placeholder when there is no image.
 * Give it `key={id}` where the exercise can change in place.
 */
export function ExerciseImage({ id, alt, paused = false, onUnavailable, sx }) {
  const [failed, setFailed] = useState(false);
  const canvasRef = useRef(null);

  const keepFirstFrame = ({ currentTarget: image }) => {
    const canvas = canvasRef.current;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d')?.drawImage(image, 0, 0);
  };

  return (
    <Box
      // The GIFs have a white background, so their frame is white in both themes.
      sx={{ position: 'relative', aspectRatio: '1', bgcolor: '#fff', color: 'brand.ink', overflow: 'hidden', ...sx }}
    >
      {failed ? (
        <Box sx={{ ...cover, display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 1 }}>
          <img src={dumbbell} alt="" width={64} height={64} />
          <Typography variant="body2">No preview available</Typography>
        </Box>
      ) : (
        <>
          <Box
            component="img"
            src={apiUrl(`/exercises/${id}/image`)}
            alt={alt}
            loading="lazy"
            width={360}
            height={360}
            onLoad={keepFirstFrame}
            onError={() => {
              setFailed(true);
              onUnavailable?.();
            }}
            sx={{ ...cover, opacity: paused ? 0 : 1 }}
          />
          <Box component="canvas" ref={canvasRef} aria-hidden="true" sx={{ ...cover, visibility: paused ? 'visible' : 'hidden' }} />
        </>
      )}
    </Box>
  );
}
