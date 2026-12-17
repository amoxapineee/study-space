import { Box } from '@mui/material';
import { useRef } from 'react';

interface ResizeHandleProps {
  onResize: (delta: number) => void;
}

/** Разделитель между колонками; тянется мышью. */
export function ResizeHandle({ onResize }: ResizeHandleProps) {
  const lastX = useRef<number | null>(null);

  return (
    <Box
      onPointerDown={(e) => {
        lastX.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
        document.body.style.userSelect = 'none';
      }}
      onPointerMove={(e) => {
        if (lastX.current === null) return;

        const delta = e.clientX - lastX.current;
        if (delta !== 0) {
          lastX.current = e.clientX;
          onResize(delta);
        }
      }}
      onPointerUp={(e) => {
        lastX.current = null;
        document.body.style.userSelect = '';
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      onPointerCancel={() => {
        lastX.current = null;
        document.body.style.userSelect = '';
      }}
      sx={{
        width: 4,
        flexShrink: 0,
        cursor: 'col-resize',
        position: 'relative',
        zIndex: 1,
        touchAction: 'none',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '1.5px',
          width: '1px',
          bgcolor: 'divider',
        },

        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '-3px',
          right: '-3px',
          cursor: 'col-resize',
        },
        '&:hover::before, &:active::before': {
          bgcolor: 'primary.main',
        },
      }}
    />
  );
}
