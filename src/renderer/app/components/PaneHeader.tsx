import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

interface PaneHeaderProps {
  title: string;
  count?: number;
  actions?: ReactNode;
}

/** Заголовок колонки с названием, необязательным счетчиком и действиями. */
export function PaneHeader({ title, count, actions }: PaneHeaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.75,
        height: 36,
        px: 1.5,
        flexShrink: 0,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Typography
        component="h2"
        sx={{
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'text.secondary',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </Typography>
      {count !== undefined && (
        <Typography sx={{ fontSize: 11.5, color: 'text.disabled' }}>
          {count}
        </Typography>
      )}
      <Box sx={{ flex: 1 }} />
      {actions}
    </Box>
  );
}
