import { useColorScheme } from '@mui/material/styles';
import { IconButton } from '@mui/material';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';

/** Кнопка переключения светлой и тёмной темы. */
export function ThemeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();

  if (!mode) return null;

  const resolvedMode = mode === 'system' ? systemMode : mode;
  const isDark = resolvedMode === 'dark';

  return (
    <IconButton
      size="small"
      onClick={() => setMode(isDark ? 'light' : 'dark')}
      title={isDark ? 'Светлая тема' : 'Тёмная тема'}
      sx={{ color: 'text.secondary' }}
    >
      {isDark ? (
        <LightModeIcon sx={{ fontSize: 16 }} />
      ) : (
        <DarkModeIcon sx={{ fontSize: 16 }} />
      )}
    </IconButton>
  );
}
