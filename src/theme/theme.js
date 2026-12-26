import { createTheme } from '@mui/material/styles';

const UI_FONT = '"Josefin Sans", "Trebuchet MS", sans-serif';
const TEXT_FONT = '"Alegreya", Georgia, serif';

/*
  Brand palette. `accent` is the original #FF2625: at 3.7:1 on the page it is
  for large text, borders and artwork. `primary` is the shade of it that keeps
  4.5:1 for buttons and links.
*/
const light = {
  primary: { main: '#D01B1A', contrastText: '#FFFFFF' },
  background: { default: '#FFFAFB', paper: '#FFFFFF' },
  text: { primary: '#3A1212', secondary: '#6B4C4C' },
  divider: '#EBD9DA',
  brand: {
    accent: '#FF2625',
    tint: '#FFF3F4',
    pink: '#FFA9A9',
    yellow: '#FCC757',
    cream: '#FFF2DB',
    ink: '#3A1212',
    control: '#9A7879',
  },
};

const dark = {
  primary: { main: '#FF8280', contrastText: '#2A0A0A' },
  background: { default: '#1A1012', paper: '#271A1C' },
  text: { primary: '#FBEFEF', secondary: '#D3BDBE' },
  divider: '#46322F',
  brand: {
    accent: '#FF5150',
    tint: '#231618',
    pink: '#FFA9A9',
    yellow: '#FCC757',
    cream: '#FFF2DB',
    ink: '#3A1212',
    control: '#97797A',
  },
};

const heading = (min, max, weight = 700) => ({
  fontFamily: UI_FONT,
  fontWeight: weight,
  lineHeight: 1.15,
  fontSize: `clamp(${min}rem, ${min * 0.75}rem + 1.6vw, ${max}rem)`,
});

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'data-theme' },
  colorSchemes: { light: { palette: light }, dark: { palette: dark } },
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: UI_FONT,
    h1: heading(2.4, 3.5),
    h2: heading(1.75, 2.75),
    h3: heading(1.25, 1.5),
    body1: { fontFamily: TEXT_FONT, fontSize: '1.1875rem', lineHeight: 1.5 },
    body2: { fontFamily: TEXT_FONT, fontSize: '1.0625rem', lineHeight: 1.45 },
    button: { fontFamily: UI_FONT, fontSize: '1.0625rem', fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':focus-visible': { outline: '3px solid var(--mui-palette-primary-main)', outlineOffset: '2px' },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
          },
        },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          '&.Mui-focusVisible': { outline: '3px solid var(--mui-palette-primary-main)', outlineOffset: '2px' },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Josefin Sans sits high on its line; the extra top padding centres it.
      styleOverrides: { root: { minHeight: 44, lineHeight: 1.2, paddingTop: 9, paddingBottom: 5 } },
    },
    MuiIconButton: { styleOverrides: { root: { minWidth: 44, minHeight: 44 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--mui-palette-brand-control)' } },
      },
    },
  },
});
