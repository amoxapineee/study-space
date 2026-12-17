import { useEffect, useRef, useState } from 'react';
import { Box, Typography, IconButton, CircularProgress } from '@mui/material';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import FitScreenIcon from '@mui/icons-material/FitScreen';
import Panzoom, {
  type PanzoomEventDetail,
  type PanzoomObject,
} from '@panzoom/panzoom';
import { FileItem } from '../types/api';
import { localFileUrl } from '../localUrl';

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 8;
const STEP = Math.log(1.25);

interface ImagePreviewProps {
  file: FileItem;
}

/** Просмотр изображения: кнопки и колесо меняют зум, panzoom отвечает за сдвиг. */
export function ImagePreview({ file }: ImagePreviewProps) {
  const areaRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const panzoomRef = useRef<PanzoomObject | null>(null);

  const [scale, setScale] = useState(1);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const area = areaRef.current;
    const content = contentRef.current;
    if (!area || !content) return;

    const panzoom = Panzoom(content, {
      minScale: MIN_ZOOM,
      maxScale: MAX_ZOOM,
      step: STEP,
      cursor: 'grab',
    });
    panzoomRef.current = panzoom;

    // panzoomchange обновляет процент в панели инструментов.
    const onScale = (event: Event) => {
      setScale((event as CustomEvent<PanzoomEventDetail>).detail.scale);
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      panzoom.zoomWithWheel(event);
    };

    content.addEventListener('panzoomchange', onScale);
    area.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      content.removeEventListener('panzoomchange', onScale);
      area.removeEventListener('wheel', onWheel);
      panzoom.destroy();
      panzoomRef.current = null;
    };
  }, []);

  // При смене файла сбрасываем зум, положение и состояния загрузки/ошибки.
  useEffect(() => {
    panzoomRef.current?.reset({ animate: false });
    setScale(1);
    setLoaded(false);
    setFailed(false);
  }, [file.filePath]);

  const zoomIn = () => panzoomRef.current?.zoomIn({ animate: false });
  const zoomOut = () => panzoomRef.current?.zoomOut({ animate: false });
  const reset = () => panzoomRef.current?.reset({ animate: false });

  return (
    <Box
      sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          px: 1.5,
          py: 0.25,
          flexShrink: 0,
        }}
      >
        <IconButton
          title="Уменьшить"
          disabled={scale <= MIN_ZOOM}
          onClick={zoomOut}
        >
          <RemoveIcon sx={{ fontSize: 16 }} />
        </IconButton>
        <Typography
          sx={{
            fontSize: 11,
            color: 'text.secondary',
            minWidth: 40,
            textAlign: 'center',
          }}
        >
          {Math.round(scale * 100)}%
        </Typography>
        <IconButton
          title="Увеличить"
          disabled={scale >= MAX_ZOOM}
          onClick={zoomIn}
        >
          <AddIcon sx={{ fontSize: 16 }} />
        </IconButton>
        <Box sx={{ flex: 1 }} />
        <IconButton title="Вписать и центрировать" onClick={reset}>
          <FitScreenIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>

      <Box
        ref={areaRef}
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          p: 1,
          position: 'relative',
          bgcolor: 'rgba(0, 0, 0, 0.12)',
        }}
      >
        {/* Контейнер всегда в DOM, чтобы panzoom не потерял узел после ошибки загрузки. */}
        <Box
          ref={contentRef}
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            visibility: loaded && !failed ? 'visible' : 'hidden',
          }}
        >
          <img
            src={localFileUrl(file.filePath)}
            alt={file.filename}
            draggable={false}
            onError={() => setFailed(true)}
            onLoad={() => setLoaded(true)}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              display: 'block',
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          />
        </Box>

        {failed && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <Typography sx={{ fontSize: 11.5 }} color="text.secondary">
              Не удалось открыть изображение
            </Typography>
          </Box>
        )}

        {!loaded && !failed && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <CircularProgress size={20} />
          </Box>
        )}
      </Box>
    </Box>
  );
}
