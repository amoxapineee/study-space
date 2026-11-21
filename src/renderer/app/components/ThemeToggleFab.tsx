import { useColorScheme } from '@mui/material/styles';
import { Fab, Zoom } from '@mui/material';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';

export function ThemeToggleFab() {
  const { mode, setMode } = useColorScheme();

  if (!mode) return null;

  const isDark = mode === 'dark';

  return (
    <Zoom in={true}>
      <Fab
        color="primary"
        variant="circular"
        size="medium"
        onClick={() => setMode(isDark ? 'light' : 'dark')}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
          textTransform: 'none',
          boxShadow: 3,
        }}
      >
        {isDark ? <LightModeIcon /> : <DarkModeIcon />}
      </Fab>
    </Zoom>
  );
}
