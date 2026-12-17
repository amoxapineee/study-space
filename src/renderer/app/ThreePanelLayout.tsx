import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { StatusBar } from './components/StatusBar';
import { ResizeHandle } from './components/ResizeHandle';
import { PreviewPanel } from './panels/PreviewPanel';
import { useSelection } from './selection';
import { useColumnWidths } from './hooks/useColumnWidths';

interface ThreePanelLayoutProps {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
}

/**
 * Каркас экрана: колонки предметов, работ и содержимого плюс отдельное превью.
 * Пустые колонки не занимают место, а ширины регулируются разделителями.
 */
export function ThreePanelLayout({
  left,
  center,
  right,
}: ThreePanelLayoutProps) {
  const preview = useSelection((state) => state.preview);
  const selectedSubjectId = useSelection((state) => state.selectedSubjectId);
  const selectedWorkId = useSelection((state) => state.selectedWorkId);
  const { widths, resize } = useColumnWidths();

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateRows: 'minmax(0, 1fr) auto',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ display: 'flex', minWidth: 0, minHeight: 0 }}>
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            display: 'flex',
            overflowX: 'auto',
            overflowY: 'hidden',
          }}
        >
          {/* Колонка предметов видна всегда. */}
          <Box
            sx={{
              width: widths.subjects,
              flexShrink: 0,
              minHeight: 0,
              overflow: 'hidden',
            }}
          >
            {left}
          </Box>

          <ResizeHandle onResize={(delta) => resize('subjects', delta)} />

          {/* Работы появляются только после выбора предмета. */}
          {selectedSubjectId && (
            <>
              <Box
                sx={{
                  width: widths.works,
                  flexShrink: 0,
                  minHeight: 0,
                  overflow: 'hidden',
                }}
              >
                {center}
              </Box>

              <ResizeHandle onResize={(delta) => resize('works', delta)} />
            </>
          )}

          {/* Содержимое работы появляется после выбора работы. */}
          {selectedWorkId && (
            <>
              <Box
                sx={{
                  width: widths.contents,
                  flexShrink: 0,
                  minHeight: 0,
                  overflow: 'hidden',
                }}
              >
                {right}
              </Box>

              <ResizeHandle onResize={(delta) => resize('contents', delta)} />
            </>
          )}

          {/* Буфер забирает свободное место, чтобы колонки не растягивались. */}
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
            }}
          />
        </Box>

        {preview && (
          <>
            {/* Превью стоит отдельно от прокручиваемой области колонок. */}
            <ResizeHandle onResize={(delta) => resize('preview', -delta)} />
            <Box
              sx={{
                width: widths.preview,
                flexShrink: 0,
                minHeight: 0,
                overflow: 'hidden',
              }}
            >
              <PreviewPanel />
            </Box>
          </>
        )}
      </Box>

      <StatusBar />
    </Box>
  );
}
