import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import IconButton from '@mui/material/IconButton';
import { toggleFavourite, useFavourites } from '../../stores/favourites';

export function FavouriteButton({ exercise, sx }) {
  const isFavourite = useFavourites().some(({ id }) => id === exercise.id);

  return (
    <IconButton
      color="primary"
      aria-pressed={isFavourite}
      aria-label={`Favourite ${exercise.name}`}
      onClick={() => toggleFavourite(exercise)}
      sx={sx}
    >
      {isFavourite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
    </IconButton>
  );
}
