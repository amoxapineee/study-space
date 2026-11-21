import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { ThemeToggleFab } from './components/ThemeToggleFab';

interface ThreePanelLayoutProps {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
}

export function ThreePanelLayout({ left, center, right }: ThreePanelLayoutProps) {
  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* левая панель — предметы */}
      <Box
        sx={{
          width: 240,
          borderRight: 1,
          borderColor: 'divider',
          overflowY: 'auto',
          flexShrink: 0,
          bgcolor: 'background.paper',
        }}
      >
        {left}
      </Box>

      {/* центральная панель — работы/конспекты */}
      <Box
        sx={{
          width: 320,
          borderRight: 1,
          borderColor: 'divider',
          overflowY: 'auto',
          flexShrink: 0,
          bgcolor: 'background.paper',
        }}
      >
        {center}
      </Box>

      {/* правая панель — контент */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          bgcolor: 'background.default',
        }}
      >
        {right}
      </Box>

      <ThemeToggleFab />
    </Box>
  );
}
