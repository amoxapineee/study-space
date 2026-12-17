import { createTheme } from '@mui/material';

export type PaletteId =
  | 'nord'
  | 'catppuccin'
  | 'rose-pine'
  | 'gruvbox'
  | 'tokyo-night';

interface PaletteColors {
  background: string;
  surface: string;
  text: string;
  subtext: string;
  accent: string;
  secondary: string;
  green: string;
  yellow: string;
  red: string;
  divider: string;
}

/** Описание палитры: цвета для тёмной и светлой темы. */
interface PaletteDefinition {
  id: PaletteId;
  label: string;
  dark: PaletteColors;
  light: PaletteColors;
}

/** Все доступные палитры: id, название и цвета для двух режимов. */
export const PALETTES: Record<PaletteId, PaletteDefinition> = {
  nord: {
    id: 'nord',
    label: 'Nord',
    dark: {
      background: '#2E3440',
      surface: '#3B4252',
      text: '#ECEFF4',
      subtext: '#D8DEE9',
      accent: '#88C0D0',
      secondary: '#B48EAD',
      green: '#A3BE8C',
      yellow: '#EBCB8B',
      red: '#BF616A',
      divider: 'rgba(216, 222, 233, 0.10)',
    },
    light: {
      background: '#ECEFF4',
      surface: '#E5E9F0',
      text: '#2E3440',
      subtext: '#4C566A',
      accent: '#5E81AC',
      secondary: '#9C7C96',
      green: '#6E8F5A',
      yellow: '#C7A73C',
      red: '#BF616A',
      divider: 'rgba(46, 52, 64, 0.12)',
    },
  },
  catppuccin: {
    id: 'catppuccin',
    label: 'Catppuccin',
    dark: {
      background: '#1E1E2E',
      surface: '#313244',
      text: '#CDD6F4',
      subtext: '#A6ADC8',
      accent: '#89B4FA',
      secondary: '#CBA6F7',
      green: '#A6E3A1',
      yellow: '#F9E2AF',
      red: '#F38BA8',
      divider: 'rgba(205, 214, 244, 0.10)',
    },
    light: {
      background: '#EFF1F5',
      surface: '#E6E9EF',
      text: '#4C4F69',
      subtext: '#6C6F85',
      accent: '#1E66F5',
      secondary: '#8839EF',
      green: '#40A02B',
      yellow: '#DF8E1D',
      red: '#D20F39',
      divider: 'rgba(76, 79, 105, 0.12)',
    },
  },
  'rose-pine': {
    id: 'rose-pine',
    label: 'Rosé Pine',
    dark: {
      background: '#191724',
      surface: '#26233A',
      text: '#E0DEF4',
      subtext: '#908CAA',
      accent: '#C4A7E7',
      secondary: '#EBBCBA',
      green: '#9CCFD8',
      yellow: '#F6C177',
      red: '#EB6F92',
      divider: 'rgba(224, 222, 244, 0.10)',
    },
    light: {
      background: '#FAF4ED',
      surface: '#F2E9E1',
      text: '#575279',
      subtext: '#797593',
      accent: '#907AA9',
      secondary: '#D7827E',
      green: '#56949F',
      yellow: '#EA9D34',
      red: '#B4637A',
      divider: 'rgba(87, 82, 121, 0.12)',
    },
  },
  gruvbox: {
    id: 'gruvbox',
    label: 'Gruvbox',
    dark: {
      background: '#282828',
      surface: '#3C3836',
      text: '#EBDBB2',
      subtext: '#BDAE93',
      accent: '#83A598',
      secondary: '#D3869B',
      green: '#B8BB26',
      yellow: '#FABD2F',
      red: '#FB4934',
      divider: 'rgba(235, 219, 178, 0.10)',
    },
    light: {
      background: '#FBF1C7',
      surface: '#EBDBB2',
      text: '#3C3836',
      subtext: '#665C54',
      accent: '#458588',
      secondary: '#B16286',
      green: '#79740E',
      yellow: '#B57614',
      red: '#9D0006',
      divider: 'rgba(60, 56, 54, 0.12)',
    },
  },
  'tokyo-night': {
    id: 'tokyo-night',
    label: 'Tokyo Night',
    dark: {
      background: '#1A1B26',
      surface: '#24283B',
      text: '#C0CAF5',
      subtext: '#A9B1D6',
      accent: '#7AA2F7',
      secondary: '#BB9AF7',
      green: '#9ECE6A',
      yellow: '#E0AF68',
      red: '#F7768E',
      divider: 'rgba(192, 202, 245, 0.10)',
    },
    light: {
      background: '#E1E2E7',
      surface: '#D0D5E3',
      text: '#3760BF',
      subtext: '#6172B0',
      accent: '#2E7DE9',
      secondary: '#9854F1',
      green: '#587539',
      yellow: '#8C6C3E',
      red: '#F52A65',
      divider: 'rgba(55, 96, 191, 0.12)',
    },
  },
};

/** Добавляет прозрачность к hex-цвету. */
function withAlpha(hex: string, alpha: number) {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Собирает палитру MUI из цветов выбранной темы и подбирает контрастный текст. */
function buildPalette(mode: 'dark' | 'light', colors: PaletteColors) {
  const contrast = mode === 'dark' ? colors.background : '#FFFFFF';
  const warningContrast = mode === 'dark' ? colors.background : '#1F1F1F';

  return {
    background: {
      default: colors.background,
      paper: colors.surface,
    },
    text: {
      primary: colors.text,
      secondary: colors.subtext,
      disabled: withAlpha(colors.text, 0.4),
    },
    primary: {
      main: colors.accent,
      contrastText: contrast,
    },
    secondary: {
      main: colors.secondary,
      contrastText: contrast,
    },
    success: {
      main: colors.green,
      contrastText: contrast,
    },
    warning: {
      main: colors.yellow,
      contrastText: warningContrast,
    },
    error: {
      main: colors.red,
      contrastText: contrast,
    },
    info: {
      main: colors.accent,
      contrastText: contrast,
    },
    divider: colors.divider,
    action: {
      active: colors.text,
      hover: withAlpha(colors.text, 0.05),
      selected: withAlpha(colors.accent, mode === 'dark' ? 0.16 : 0.14),
      focus: withAlpha(colors.accent, 0.24),
      disabled: withAlpha(colors.text, 0.3),
      disabledBackground: withAlpha(colors.text, 0.08),
    },
  };
}

/** Создаёт тему MUI с выбранной палитрой и общими настройками компонентов. */
export function createAppTheme(paletteId: PaletteId) {
  const palette = PALETTES[paletteId];

  return createTheme({
    colorSchemes: {
      dark: { palette: buildPalette('dark', palette.dark) },
      light: { palette: buildPalette('light', palette.light) },
    },
    typography: {
      fontFamily:
        'Inter, "Segoe UI", system-ui, -apple-system, "Helvetica Neue", sans-serif',
      fontSize: 13,
    },
    shape: {
      borderRadius: 6,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          'html, body, #root': {
            height: '100%',
          },
          body: {
            overflow: 'hidden',
          },
          '*::-webkit-scrollbar': {
            width: 8,
            height: 8,
          },
          '*::-webkit-scrollbar-thumb': {
            backgroundColor: 'rgba(128, 128, 128, 0.30)',
            borderRadius: 4,
          },
          '*::-webkit-scrollbar-track': {
            backgroundColor: 'transparent',
          },
        },
      },
      MuiButton: {
        defaultProps: { size: 'small' },
        styleOverrides: {
          root: {
            textTransform: 'none',
            minHeight: 28,
          },
        },
      },
      MuiIconButton: {
        defaultProps: { size: 'small' },
      },
      MuiChip: {
        styleOverrides: {
          root: { height: 22, fontSize: 11.5 },
          label: { paddingLeft: 8, paddingRight: 8 },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundImage: 'none',
          },
        },
      },
    },
  });
}
