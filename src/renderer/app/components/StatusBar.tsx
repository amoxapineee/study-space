import { useState } from 'react';
import { Box, Typography, IconButton, Menu, MenuItem } from '@mui/material';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import InsightsIcon from '@mui/icons-material/Insights';
import CheckIcon from '@mui/icons-material/Check';
import { useColorScheme } from '@mui/material/styles';
import { ThemeToggle } from './ThemeToggle';
import { AnalyticsDialog } from './AnalyticsDialog';
import { PALETTES } from '../theme';
import { useSettings } from '../settings';

/** Нижняя строка с аналитикой, выбором палитры и переключателем темы. */
export function StatusBar() {
  const paletteId = useSettings((state) => state.paletteId);
  const setPaletteId = useSettings((state) => state.setPaletteId);
  const { mode, systemMode } = useColorScheme();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);

  const resolvedMode = mode === 'system' ? systemMode : mode;

  return (
    <Box
      sx={{
        gridColumn: '1 / -1',
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        height: 28,
        px: 1.25,
        borderTop: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        flexShrink: 0,
      }}
    >
      <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
        study-space
      </Typography>
      <Box sx={{ flex: 1 }} />

      <IconButton
        title="Аналитика"
        onClick={() => setAnalyticsOpen(true)}
        sx={{ color: 'text.secondary' }}
      >
        <InsightsIcon sx={{ fontSize: 16 }} />
      </IconButton>

      <IconButton
        title="Тема оформления"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{ color: 'text.secondary' }}
      >
        <PaletteOutlinedIcon sx={{ fontSize: 16 }} />
      </IconButton>

      <ThemeToggle />

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        slotProps={{ paper: { sx: { minWidth: 190 } } }}
      >
        {Object.values(PALETTES).map((palette) => {
          const colors =
            resolvedMode === 'light' ? palette.light : palette.dark;

          return (
            <MenuItem
              key={palette.id}
              selected={palette.id === paletteId}
              onClick={() => {
                setPaletteId(palette.id);
                setAnchorEl(null);
              }}
              sx={{ gap: 1 }}
            >
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  bgcolor: colors.background,
                  border: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    bgcolor: colors.accent,
                  }}
                />
              </Box>
              <Typography sx={{ fontSize: 12, flex: 1 }}>
                {palette.label}
              </Typography>
              {palette.id === paletteId && (
                <CheckIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
              )}
            </MenuItem>
          );
        })}
      </Menu>

      <AnalyticsDialog
        open={analyticsOpen}
        onClose={() => setAnalyticsOpen(false)}
      />
    </Box>
  );
}
