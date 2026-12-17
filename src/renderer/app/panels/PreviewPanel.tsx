import { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import DeleteIcon from '@mui/icons-material/Delete';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useSelection } from '../selection';
import { FilePreview } from '../components/FilePreview';
import { SubjectFormDialog } from '../components/SubjectFormDialog';
import {
  WorkFormDialog,
  type WorkFormData,
} from '../components/WorkFormDialog';
import { LinkFormDialog } from '../components/LinkFormDialog';
import { errorMessage, useNotify } from '../notify';
import { openLink, openPath } from '../openExternal';

/** Подпись и значение в карточке предмета, работы или ссылки. */
function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ mb: 1 }}>
      <Typography
        sx={{
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'text.disabled',
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{ fontSize: 12, color: 'text.secondary', overflowWrap: 'anywhere' }}
      >
        {value}
      </Typography>
    </Box>
  );
}

/** Правая панель: превью выбранного предмета, работы, ссылки или файла. */
export function PreviewPanel() {
  const preview = useSelection((state) => state.preview);
  const clearPreview = useSelection((state) => state.clearPreview);
  const clearWork = useSelection((state) => state.clearWork);
  const clearSubject = useSelection((state) => state.clearSubject);
  const selectSubject = useSelection((state) => state.selectSubject);
  const selectWork = useSelection((state) => state.selectWork);
  const selectItem = useSelection((state) => state.selectItem);
  const bump = useSelection((state) => state.bump);

  const [deleteWorkOpen, setDeleteWorkOpen] = useState(false);
  const [deleteSubjectOpen, setDeleteSubjectOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const notify = useNotify((state) => state.notify);

  if (!preview) return null;

  if (preview.kind === 'file') {
    // Файл показывает собственную шапку и компонент просмотра.
    return <FilePreview file={preview.file} onClose={clearPreview} />;
  }

  const label =
    preview.kind === 'subject'
      ? 'Предмет'
      : preview.kind === 'work'
        ? 'Работа'
        : 'Ссылка';

  // Dummy-сущности нельзя редактировать, но ссылка редактируется всегда.
  const editable =
    preview.kind === 'link' ||
    (preview.kind === 'subject' && !preview.subject.isDummy) ||
    (preview.kind === 'work' && !preview.work.isDummy);

  const handleDeleteWork = async () => {
    if (preview.kind !== 'work') return;

    try {
      await window.api.deleteWork(preview.work.id);
      setDeleteWorkOpen(false);
      // После удаления работы выбор материала и самой работы больше не нужен.
      clearWork();
      bump();
    } catch (err) {
      notify(errorMessage(err));
    }
  };

  const handleDeleteSubject = async () => {
    if (preview.kind !== 'subject') return;

    try {
      await window.api.deleteSubject(preview.subject.id);
      setDeleteSubjectOpen(false);
      // Удаление предмета сбрасывает всю иерархию выбора.
      clearSubject();
      bump();
    } catch (err) {
      notify(errorMessage(err));
    }
  };

  const handleUpdateSubject = async (data: {
    title: string;
    teacher?: string | null;
    semester?: string | null;
  }) => {
    if (preview.kind !== 'subject') return;

    const updated = await window.api.updateSubject(preview.subject.id, data);
    // selectSubject с тем же id обновляет только preview, не сбрасывая колонки.
    selectSubject(updated);
    bump();
  };

  const handleUpdateWork = async (data: WorkFormData) => {
    if (preview.kind !== 'work') return;

    const updated = await window.api.updateWork(preview.work.id, data);
    selectWork(updated);
    bump();
  };

  const handleUpdateLink = async (data: {
    title: string;
    url: string;
    description?: string;
  }) => {
    if (preview.kind !== 'link') return;

    const updated = await window.api.updateLink(preview.link.id, data);
    selectItem({ kind: 'link', link: updated });
    bump();
  };

  return (
    <Box
      sx={{
        height: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          height: 36,
          px: 1.25,
          flexShrink: 0,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: 'text.secondary',
          }}
        >
          {label}
        </Typography>
        <Box sx={{ flex: 1 }} />
        {editable && (
          <IconButton title="Редактировать" onClick={() => setEditOpen(true)}>
            <EditOutlinedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        )}
        <IconButton title="Закрыть превью" onClick={clearPreview}>
          <CloseIcon sx={{ fontSize: 17 }} />
        </IconButton>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 1.5, py: 1.25 }}>
        {preview.kind === 'subject' && (
          <>
            <Typography
              sx={{ fontSize: 16, fontWeight: 600, overflowWrap: 'anywhere' }}
            >
              {preview.subject.isDummy ? 'Общие работы' : preview.subject.title}
            </Typography>

            <Box sx={{ mt: 2 }}>
              <DetailRow
                label="Преподаватель"
                value={preview.subject.teacher || '—'}
              />
              <DetailRow
                label="Семестр"
                value={preview.subject.semester || '—'}
              />
            </Box>

            {!preview.subject.isDummy && (
              <Box sx={{ mt: 2 }}>
                <Button
                  color="error"
                  startIcon={<DeleteIcon sx={{ fontSize: 15 }} />}
                  onClick={() => setDeleteSubjectOpen(true)}
                >
                  Удалить предмет
                </Button>
              </Box>
            )}
          </>
        )}

        {preview.kind === 'work' && (
          <>
            <Typography
              sx={{ fontSize: 16, fontWeight: 600, overflowWrap: 'anywhere' }}
            >
              {preview.work.isDummy ? 'Общие материалы' : preview.work.title}
            </Typography>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
              <Chip
                size="small"
                label={
                  preview.work.status === 'done' ? 'Выполнено' : 'В работе'
                }
                color={preview.work.status === 'done' ? 'success' : 'default'}
                variant={preview.work.status === 'done' ? 'filled' : 'outlined'}
              />
              {preview.work.deadline && (
                <Chip
                  size="small"
                  label={`Дедлайн: ${new Date(preview.work.deadline).toLocaleDateString()}`}
                  color="warning"
                  variant="outlined"
                />
              )}
              {preview.work.grade !== null && (
                <Chip
                  size="small"
                  label={`Оценка: ${preview.work.grade}`}
                  color="primary"
                  variant="outlined"
                />
              )}
            </Box>

            {preview.work.localPath && (
              <Box sx={{ mt: 2 }}>
                <DetailRow label="Папка" value={preview.work.localPath} />
                <Button
                  startIcon={<FolderOpenIcon sx={{ fontSize: 15 }} />}
                  onClick={() => openPath(preview.work.localPath!)}
                >
                  Открыть папку
                </Button>
              </Box>
            )}

            {!preview.work.isDummy && (
              <Box sx={{ mt: 2 }}>
                <Button
                  color="error"
                  startIcon={<DeleteIcon sx={{ fontSize: 15 }} />}
                  onClick={() => setDeleteWorkOpen(true)}
                >
                  Удалить работу
                </Button>
              </Box>
            )}
          </>
        )}

        {preview.kind === 'link' && (
          <>
            <Typography
              sx={{ fontSize: 16, fontWeight: 600, overflowWrap: 'anywhere' }}
            >
              {preview.link.title}
            </Typography>

            <Box sx={{ mt: 2 }}>
              <DetailRow label="URL" value={preview.link.url} />
              {preview.link.description && (
                <DetailRow label="Описание" value={preview.link.description} />
              )}
            </Box>

            <Button
              startIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
              onClick={() => openLink(preview.link.url)}
            >
              Открыть в браузере
            </Button>
          </>
        )}
      </Box>

      <Dialog open={deleteWorkOpen} onClose={() => setDeleteWorkOpen(false)}>
        <DialogTitle>Удалить работу?</DialogTitle>
        <DialogContent>
          <Typography>
            {preview.kind === 'work'
              ? `Работа «${preview.work.title}» и все её файлы и ссылки будут удалены из приложения.`
              : ''}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteWorkOpen(false)}>Отмена</Button>
          <Button onClick={handleDeleteWork} color="error" variant="contained">
            Удалить
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteSubjectOpen}
        onClose={() => setDeleteSubjectOpen(false)}
      >
        <DialogTitle>Удалить предмет?</DialogTitle>
        <DialogContent>
          <Typography>
            {preview.kind === 'subject'
              ? `Предмет «${preview.subject.title}» и все его работы, файлы и ссылки будут удалены из приложения.`
              : ''}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteSubjectOpen(false)}>Отмена</Button>
          <Button
            onClick={handleDeleteSubject}
            color="error"
            variant="contained"
          >
            Удалить
          </Button>
        </DialogActions>
      </Dialog>

      {preview.kind === 'subject' && (
        <SubjectFormDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          initial={preview.subject}
          onSubmit={handleUpdateSubject}
        />
      )}

      {preview.kind === 'work' && (
        <WorkFormDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          initial={preview.work}
          onSubmit={handleUpdateWork}
        />
      )}

      {preview.kind === 'link' && (
        <LinkFormDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          initial={preview.link}
          onSubmit={handleUpdateLink}
        />
      )}
    </Box>
  );
}
