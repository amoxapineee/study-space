import { useEffect, useRef, useState } from 'react';
import { Box, Typography, IconButton, CircularProgress } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { localFileUrl } from '../localUrl';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

type LoadingTask = ReturnType<typeof pdfjsLib.getDocument>;
type PdfDocument = Awaited<LoadingTask['promise']>;

interface PdfPreviewProps {
  filePath: string;
}

/** Постраничный просмотр PDF через pdf.js с подгонкой страницы по ширине. */
export function PdfPreview({ filePath }: PdfPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const [document, setDocument] = useState<PdfDocument | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [width, setWidth] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let task: LoadingTask | null = null;

    setLoading(true);
    setError(false);
    setDocument(null);
    setNumPages(0);
    setPageNumber(1);

    // Загрузка документа отменяется и уничтожается при смене файла или закрытии.
    task = pdfjsLib.getDocument({ url: localFileUrl(filePath) });
    task.promise
      .then((pdf) => {
        if (cancelled) {
          task?.destroy();
          return;
        }
        setDocument(pdf);
        setNumPages(pdf.numPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
      task?.destroy();
    };
  }, [filePath]);

  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      // Ширина области нужна для перерисовки страницы при ресайзе.
      setWidth(entries[0]?.contentRect.width ?? 0);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!document || !canvasRef.current || width <= 0) return;

    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null =
      null;

    const renderPage = async () => {
      try {
        const page = await document.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.max(0.1, (width - 16) / baseViewport.width);
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = window.devicePixelRatio || 1;
        // Рисуем в физических пикселях, а размер canvas задаём в CSS-пикселях.
        canvas.width = Math.max(1, Math.floor(viewport.width * dpr));
        canvas.height = Math.max(1, Math.floor(viewport.height * dpr));
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        renderTask = page.render({
          canvas,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
        });
        await renderTask.promise;
      } catch (err: unknown) {
        const name = (err as { name?: string } | null)?.name;
        if (!cancelled && name !== 'RenderingCancelledException') {
          setError(true);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      // Отменяем старую отрисовку, если пользователь уже переключил страницу.
      renderTask?.cancel();
    };
  }, [document, pageNumber, width]);

  return (
    <Box
      sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}
    >
      {!error && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            px: 1.25,
            py: 0.5,
            flexShrink: 0,
          }}
        >
          <IconButton
            title="Предыдущая страница"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((page) => Math.max(1, page - 1))}
          >
            <ChevronLeftIcon sx={{ fontSize: 18 }} />
          </IconButton>
          <Typography
            sx={{
              fontSize: 11,
              color: 'text.secondary',
              minWidth: 40,
              textAlign: 'center',
            }}
          >
            {pageNumber} / {numPages || '—'}
          </Typography>
          <IconButton
            title="Следующая страница"
            disabled={pageNumber >= numPages}
            onClick={() =>
              setPageNumber((page) => Math.min(numPages, page + 1))
            }
          >
            <ChevronRightIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
      )}

      <Box
        ref={viewportRef}
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          p: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          bgcolor: 'rgba(0, 0, 0, 0.12)',
        }}
      >
        {loading && <CircularProgress size={20} sx={{ mt: 2 }} />}

        {error && (
          <Box sx={{ p: 1.5, maxWidth: 420, textAlign: 'center' }}>
            <Typography sx={{ fontSize: 12, color: 'error.main' }}>
              Не удалось открыть PDF
            </Typography>
            <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.5 }}>
              Файл не найден, удалён или повреждён.
            </Typography>
          </Box>
        )}

        <canvas
          ref={canvasRef}
          style={{
            display: loading || error ? 'none' : 'block',
            background: '#ffffff',
            boxShadow: '0 1px 4px rgba(0, 0, 0, 0.35)',
          }}
        />
      </Box>
    </Box>
  );
}
