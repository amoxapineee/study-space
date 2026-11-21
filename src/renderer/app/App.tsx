import { ThemeProvider, CssBaseline, createTheme } from '@mui/material';
import { ThreePanelLayout } from './ThreePanelLayout';
import { SubjectsPanel } from './panels/SubjectsPanel';
import { WorksPanel } from './panels/WorksPanel';
import { ContentPanel } from './panels/ContentPanel';

const theme = createTheme({
  colorSchemes: {
    light: true,
    dark: true,
  },
});

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ThreePanelLayout
        left={<SubjectsPanel />}
        center={<WorksPanel />}
        right={<ContentPanel />}
      />
    </ThemeProvider>
  );
}
