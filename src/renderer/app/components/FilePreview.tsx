import { useEffect, useMemo, useState } from 'react';
import { Box, Typography, IconButton, CircularProgress } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { FileItem } from '../types/api';
import { highlightText } from '../highlight';
import { PdfPreview } from './PdfPreview';
import { ImagePreview } from './ImagePreview';
import { openPath } from '../openExternal';

interface FilePreviewProps {
  file: FileItem;
  onClose: () => void;
}

const IMAGE_EXTENSIONS = [
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  'svg',
  'bmp',
  'avif',
];

/** Стили для текста с токенами highlight.js. */
const CODE_SX = {
  m: 0,
  fontFamily:
    'ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, monospace',
  fontSize: 11.5,
  lineHeight: 1.5,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  '& .hljs-comment, & .hljs-quote': {
    color: 'text.disabled',
    fontStyle: 'italic',
  },
  '& .hljs-keyword, & .hljs-selector-tag, & .hljs-built_in, & .hljs-literal': {
    color: 'primary.main',
  },
  '& .hljs-string, & .hljs-attr, & .hljs-addition': {
    color: 'success.main',
  },
  '& .hljs-number, & .hljs-symbol, & .hljs-bullet, & .hljs-meta': {
    color: 'warning.main',
  },
  '& .hljs-title, & .hljs-section': {
    color: 'info.main',
  },
  '& .hljs-variable, & .hljs-params, & .hljs-type': {
    color: 'secondary.main',
  },
  '& .hljs-tag, & .hljs-name': {
    color: 'primary.main',
  },
  '& .hljs-deletion': {
    color: 'error.main',
  },
  '& .hljs-strong': {
    fontWeight: 700,
  },
  '& .hljs-emphasis': {
    fontStyle: 'italic',
  },
  '& .hljs-link': {
    textDecoration: 'underline',
  },
};

/**
 * Шапка превью файла и выбор способа просмотра:
 * PDF, изображение или текстовый файл через первые строки.
 */
export function FilePreview({ file, onClose }: FilePreviewProps) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [binary, setBinary] = useState(false);
  const [error, setError] = useState(false);

  const ext = file.filename.split('.').pop()?.toLowerCase();
  const isPdf = ext === 'pdf';
  const isImage = IMAGE_EXTENSIONS.includes(ext ?? '');
  const highlighted = useMemo(
    () => (content ? highlightText(content, ext) : null),
    [content, ext],
  );

  useEffect(() => {
    let cancelled = false;

    setContent(null);
    setBinary(false);
    setError(false);

    // Бинарные форматы и PDF показываются своими компонентами, текст читает main.
    if (isPdf || isImage) return;

    setLoading(true);
    window.api
      .readFirstLines(file.filePath, 200)
      .then((res) => {
        if (cancelled) return;

        // Нулевые байты в начале файла означают бинарное содержимое.
        if (res.binary) {
          setBinary(true);
          setLoading(false);
          return;
        }

        if (!res.success) {
          setError(true);
          setLoading(false);
          return;
        }

        setContent(res.content ?? '');
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [file.filePath, file.filename, ext, isPdf, isImage]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          height: 36,
          px: 1.25,
          borderBottom: 1,
          borderColor: 'divider',
          flexShrink: 0,
        }}
      >
        <Typography
          sx={{
            flex: 1,
            minWidth: 0,
            fontSize: 12.5,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
          title={file.filename}
        >
          {file.filename}
        </Typography>

        {/* Кнопки работают с файлом на диске и не меняют запись в базе. */}
        <IconButton
          title="Показать в папке"
          onClick={() => window.api.showItemInFolder(file.filePath)}
        >
          <FolderOpenIcon sx={{ fontSize: 15 }} />
        </IconButton>
        <IconButton
          title="Открыть в приложении по умолчанию"
          onClick={() => openPath(file.filePath)}
        >
          <OpenInNewIcon sx={{ fontSize: 15 }} />
        </IconButton>
        <IconButton title="Закрыть превью" onClick={onClose}>
          <CloseIcon sx={{ fontSize: 17 }} />
        </IconButton>
      </Box>

      {isPdf ? (
        <PdfPreview filePath={file.filePath} />
      ) : isImage ? (
        <ImagePreview file={file} />
      ) : (
        <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', p: 1.25 }}>
          {loading ? (
            <CircularProgress size={20} />
          ) : binary ? (
            <Typography sx={{ fontSize: 11.5 }} color="text.secondary">
              Похоже, это бинарный файл — предпросмотр недоступен.
            </Typography>
          ) : error ? (
            <Box>
              <Typography sx={{ fontSize: 11.5 }} color="error.main">
                Не удалось открыть файл
              </Typography>
              <Typography sx={{ mt: 0.5, fontSize: 11 }} color="text.secondary">
                Файл не найден, удалён или недоступен.
              </Typography>
            </Box>
          ) : highlighted ? (
            <Box
              component="pre"
              sx={CODE_SX}
              dangerouslySetInnerHTML={{ __html: highlighted }}
            />
          ) : (
            <Box component="pre" sx={CODE_SX}>
              {content}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
