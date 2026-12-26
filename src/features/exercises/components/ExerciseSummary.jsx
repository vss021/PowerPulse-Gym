import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import bodyPartIcon from '../../../assets/icons/body-part.png';
import equipmentIcon from '../../../assets/icons/equipment.png';
import targetIcon from '../../../assets/icons/target.png';
import { ExerciseImage } from '../../../components/exercise/ExerciseImage';
import { FavouriteButton } from '../../../components/exercise/FavouriteButton';
import { addToWorkout, useWorkout } from '../../../stores/workout';

function Fact({ icon, label, value }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ width: 72, height: 72, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: 'brand.cream' }}>
        <img src={icon} alt="" width={36} height={36} style={{ objectFit: 'contain' }} />
      </Box>
      <Box>
        <Typography component="dt" variant="body2" sx={{ color: 'text.secondary' }}>{label}</Typography>
        <Typography component="dd" sx={{ m: 0, fontSize: '1.375rem', textTransform: 'capitalize' }}>{value}</Typography>
      </Box>
    </Box>
  );
}

function WorkoutButton({ exercise }) {
  const isAdded = useWorkout().some(({ id }) => id === exercise.id);
  return isAdded
    ? <Button component={Link} to="/workout" variant="outlined">In your workout: view</Button>
    : <Button variant="contained" onClick={() => addToWorkout(exercise)}>Add to workout</Button>;
}

export function ExerciseSummary({ exercise }) {
  const { id, name, bodyPart, target, equipment, secondaryMuscles, instructions, description, difficulty } = exercise;
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [pausedChoice, setPausedChoice] = useState(null);
  const [hasImage, setHasImage] = useState(true);
  const paused = pausedChoice ?? reducedMotion;

  return (
    <Box
      component="article"
      sx={{ display: 'grid', gridTemplateColumns: { md: 'minmax(0, 5fr) minmax(0, 6fr)' }, gap: { xs: 4, md: 7 }, mt: { xs: 3, md: 6 } }}
    >
      <Box>
        <ExerciseImage
          id={id}
          alt={`Demonstration of ${name}`}
          paused={paused}
          onUnavailable={() => setHasImage(false)}
          sx={{ borderTop: '4px solid', borderColor: 'brand.accent', borderBottomLeftRadius: 20 }}
        />
        {hasImage && (
          <Button
            startIcon={paused ? <PlayArrowIcon /> : <PauseIcon />}
            onClick={() => setPausedChoice(!paused)}
            sx={{ mt: 1 }}
          >
            {paused ? 'Play animation' : 'Pause animation'}
          </Button>
        )}
      </Box>
      <Box>
        <Typography variant="h1" sx={{ textTransform: 'capitalize', overflowWrap: 'anywhere' }}>{name}</Typography>
        <Typography sx={{ mt: 2 }}>
          {description || `Exercises keep you strong. This one targets your ${target || 'body'} and helps improve your mood and energy.`}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, my: 3 }}>
          <WorkoutButton exercise={exercise} />
          <FavouriteButton exercise={exercise} />
        </Box>
        <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr 1fr' }, gap: 2.5, m: 0 }}>
          {bodyPart && <Fact icon={bodyPartIcon} label="Body part" value={bodyPart} />}
          {target && <Fact icon={targetIcon} label="Target muscle" value={target} />}
          {equipment && <Fact icon={equipmentIcon} label="Equipment" value={equipment} />}
          {secondaryMuscles.length > 0 && (
            <Fact icon={targetIcon} label="Also works" value={secondaryMuscles.join(', ')} />
          )}
          {difficulty && <Fact icon={bodyPartIcon} label="Level" value={difficulty} />}
        </Box>
        {instructions.length > 0 && (
          <Box component="section" sx={{ mt: 4 }}>
            <Typography variant="h3" component="h2">How to do it</Typography>
            <Box component="ol" sx={{ mt: 1.5, pl: 3, display: 'grid', gap: 1 }}>
              {instructions.map((step, index) => <Typography component="li" key={index}>{step}</Typography>)}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
