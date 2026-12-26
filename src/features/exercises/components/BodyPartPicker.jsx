import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { BODY_PARTS } from '../../../../shared/catalog';
import dumbbell from '../../../assets/icons/gym.png';
import { Carousel } from '../../../components/ui/Carousel';

export function BodyPartPicker({ selected, onSelect }) {
  return (
    <Carousel label="body parts">
      {['', ...BODY_PARTS].map((bodyPart) => {
        const isSelected = selected === bodyPart;
        return (
          <li key={bodyPart || 'all'}>
            <ButtonBase
              aria-pressed={isSelected}
              onClick={() => onSelect(bodyPart)}
              sx={{
                width: { xs: 140, md: 200 },
                height: { xs: 150, md: 210 },
                flexDirection: 'column',
                gap: { xs: 2, md: 4 },
                bgcolor: 'background.paper',
                color: 'text.primary',
                borderTop: '4px solid',
                borderColor: isSelected ? 'brand.accent' : 'transparent',
                borderBottomLeftRadius: 20,
                fontFamily: 'body1.fontFamily',
                fontSize: { xs: '1.25rem', md: '1.5rem' },
                fontWeight: 700,
                textTransform: 'capitalize',
                transition: 'transform 150ms ease-out',
                '@media (hover: hover)': { '&:hover': { transform: 'scale(1.03)' } },
              }}
            >
              <Box
                component="img"
                src={dumbbell}
                alt=""
                sx={[
                  { width: { xs: 48, md: 72 }, height: { xs: 48, md: 72 } },
                  (theme) => theme.applyStyles('dark', { bgcolor: 'brand.cream', borderRadius: 1, p: 0.75 }),
                ]}
              />
              {bodyPart || 'All'}
            </ButtonBase>
          </li>
        );
      })}
    </Carousel>
  );
}
