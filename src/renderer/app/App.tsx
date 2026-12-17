import { useMemo } from 'react';
import { ThemeProvider, CssBaseline, Snackbar } from '@mui/material';
import { ThreePanelLayout } from './ThreePanelLayout';
import { SubjectsPanel } from './panels/SubjectsPanel';
import { WorksPanel } from './panels/WorksPanel';
import { ContentPanel } from './panels/ContentPanel';
import { createAppTheme } from './theme';
import { useSettings } from './settings';
import { useNotify } from './notify';

/** Собирает тему, трехколоночный экран и общий Snackbar уведомлений. */
export function App() {
  const paletteId = useSettings((state) => state.paletteId);
  const theme = useMemo(() => createAppTheme(paletteId), [paletteId]);
  const message = useNotify((state) => state.message);
  const clearMessage = useNotify((state) => state.clear);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* Выбор хранится в Zustand, поэтому общий Snackbar рендерится здесь. */}
      <ThreePanelLayout
        left={<SubjectsPanel />}
        center={<WorksPanel />}
        right={<ContentPanel />}
      />
      <Snackbar
        open={message !== null}
        autoHideDuration={4000}
        onClose={clearMessage}
        message={message ?? ''}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </ThemeProvider>
  );
}
