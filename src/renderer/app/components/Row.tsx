import { Box, SxProps, Theme, Typography } from '@mui/material';
import { ReactNode } from 'react';

interface RowProps {
  primary: ReactNode;
  secondary?: ReactNode;
  start?: ReactNode;
  end?: ReactNode;
  selected?: boolean;
  title?: string;
  indent?: number;
  onClick?: () => void;
  sx?: SxProps<Theme>;
}

/** Плотная строка списка: иконка, название, подпись и кнопки справа. */
export function Row({
  primary,
  secondary,
  start,
  end,
  selected = false,
  title,
  indent = 0,
  onClick,
  sx,
}: RowProps) {
  return (
    <Box
      onClick={onClick}
      title={title}
      sx={[
        {
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          minHeight: 36,
          mx: '4px',
          my: '4px',
          px: 1,
          pl: 1 + indent * 1.5,
          minWidth: 0,
          cursor: 'default',
          borderRadius: '5px',
          bgcolor: 'transparent',
          userSelect: 'none',
          '&:hover': { bgcolor: 'action.hover' },
        },
        selected && {
          bgcolor: 'action.selected',
          '&:hover': { bgcolor: 'action.selected' },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {start && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: 'text.secondary',
            flexShrink: 0,
          }}
        >
          {start}
        </Box>
      )}

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: 13,
            lineHeight: 1.35,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
          color="text.primary"
        >
          {primary}
        </Typography>
        {secondary && (
          <Typography
            sx={{
              fontSize: 11,
              lineHeight: 1.3,
              color: 'text.secondary',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {secondary}
          </Typography>
        )}
      </Box>

      {end && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.25,
            flexShrink: 0,
          }}
        >
          {end}
        </Box>
      )}
    </Box>
  );
}
