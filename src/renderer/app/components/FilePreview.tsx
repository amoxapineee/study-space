import { useEffect, useState } from 'react';
import { Box, Typography, IconButton, CircularProgress } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { FileItem } from '../types/api';

interface FilePreviewProps {
  file: FileItem;
  onClose: () => void;
}

export function FilePreview({ file, onClose }: FilePreviewProps) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isText, setIsText] = useState(false);

  useEffect(() => {
    const ext = file.filename.split('.').pop()?.toLowerCase();
    const textExts = ['md', 'txt', 'json', 'js', 'ts', 'tsx', 'jsx', 'py', 'css', 'html', 'xml', 'yaml', 'yml', 'sh', 'c', 'cpp', 'h'];

    if (textExts.includes(ext ?? '')) {
      setIsText(true);
      setLoading(true);
      window.api.readFirstLines(file.filePath, 100)
        .then(res => {
          setContent(res.success ? res.content ?? '' : res.error ?? 'Ошибка');
          setLoading(false);
        });
    } else {
      setIsText(false);
    }
  }, [file]);

  const ext = file.filename.split('.').pop()?.toLowerCase();
  const isPdf = ext === 'pdf';
  const isImage = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext ?? '');

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Шапка превью */}
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="subtitle1" noWrap title={file.filename}>{file.filename}</Typography>
        <Box>
          <IconButton onClick={() => window.api.openPath(file.filePath)} title="Открыть в системе" size="small">
            <OpenInNewIcon fontSize="small" />
          </IconButton>
          <IconButton onClick={onClose} size="small"><CloseIcon fontSize="small" /></IconButton>
        </Box>
      </Box>

      {/* Контент превью */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {isText && (
          loading ? <CircularProgress /> :
          <Box sx={{ fontFamily: 'monospace', fontSize: 13, whiteSpace: 'pre-wrap' }}>
            {content}
          </Box>
        )}

        {/* Вместо PdfCanvas — заглушка */}
        {isPdf && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
            <Typography color="text.secondary">PDF-файл</Typography>
            <Typography variant="body2" color="text.secondary">Предпросмотр PDF в разработке</Typography>
          </Box>
        )}

        {isImage && (
          <Box sx={{ textAlign: 'center' }}>
            <img src={`local://${file.filePath}`} alt={file.filename} style={{ maxWidth: '100%', maxHeight: '100%' }} />
          </Box>
        )}

        {!isText && !isPdf && !isImage && (
          <Typography color="text.secondary">Предпросмотр для этого типа файлов недоступен.</Typography>
        )}
      </Box>
    </Box>
  );
}
