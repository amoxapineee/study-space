import { useEffect, useState } from 'react';
import {
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  MenuItem,
  Box,
  Typography,
  IconButton,
} from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import ClearIcon from '@mui/icons-material/Clear';
import { Work } from '../types/api';
import { errorMessage } from '../notify';

export interface WorkFormData {
  title: string;
  deadline?: number | null;
  localPath?: string | null;
  status?: 'in_progress' | 'done' | null;
  grade?: number | null;
}

interface WorkFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: WorkFormData) => Promise<void> | void;
  initial?: Work | null;
}

const pad = (value: number) => String(value).padStart(2, '0');

/** Превращает Date в значение для input type="date" в локальном времени. */
function toDateInput(value: Date | null) {
  if (!value) return '';
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

/** Превращает строку даты из input в локальный timestamp; null означает отсутствие срока. */
function parseDateInput(value: string) {
  return value ? new Date(`${value}T00:00:00`).getTime() : null;
}

/** Один диалог для создания и редактирования работы. */
export function WorkFormDialog({
  open,
  onClose,
  onSubmit,
  initial,
}: WorkFormDialogProps) {
  const editing = Boolean(initial);

  const [form, setForm] = useState({
    title: '',
    deadline: '',
    localPath: '',
    status: 'in_progress' as 'in_progress' | 'done',
    grade: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    setForm(
      initial
        ? {
            title: initial.title,
            deadline: toDateInput(initial.deadline),
            localPath: initial.localPath ?? '',
            status: initial.status === 'done' ? 'done' : 'in_progress',
            grade: initial.grade?.toString() ?? '',
          }
        : {
            title: '',
            deadline: '',
            localPath: '',
            status: 'in_progress',
            grade: '',
          },
    );
    setError(null);
    setSubmitting(false);
  }, [open, initial]);

  const handleClose = () => {
    // Пока запрос в пути, закрытие диалога заблокировано.
    if (!submitting) onClose();
  };

  const handleSelectFolder = async () => {
    try {
      const folder = await window.api.selectFolder();
      if (folder) setForm({ ...form, localPath: folder });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;

    if (!form.title.trim()) {
      setError('Введите название работы');
      return;
    }

    let grade: number | null | undefined;
    if (editing && form.grade.trim()) {
      // Дублируем проверку формы, чтобы не отправлять заведомо неверную оценку.
      const parsed = Number(form.grade);
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > 100) {
        setError('Оценка должна быть целым числом от 0 до 100');
        return;
      }
      grade = parsed;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        title: form.title.trim(),
        deadline: parseDateInput(form.deadline),
        localPath: form.localPath.trim() || null,
        ...(editing
          ? {
              status: form.status,
              grade: grade ?? null,
            }
          : {}),
      });
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {editing ? 'Редактировать работу' : 'Новая работа'}
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {error}
          </Alert>
        )}
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Название"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            autoFocus
          />

          {editing && (
            <>
              <TextField
                select
                label="Статус"
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as 'in_progress' | 'done',
                  })
                }
              >
                <MenuItem value="in_progress">В работе</MenuItem>
                <MenuItem value="done">Выполнено</MenuItem>
              </TextField>

              <TextField
                label="Оценка"
                type="number"
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                slotProps={{ htmlInput: { min: 0, max: 100 } }}
              />
            </>
          )}

          <TextField
            label="Дедлайн"
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Папка работы (опционально)
            </Typography>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Button
                variant="outlined"
                startIcon={<FolderOpenIcon />}
                onClick={handleSelectFolder}
                sx={{ flexShrink: 0 }}
              >
                Выбрать папку
              </Button>
              {form.localPath && (
                <>
                  <Typography
                    variant="body2"
                    sx={{
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={form.localPath}
                  >
                    {form.localPath}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => setForm({ ...form, localPath: '' })}
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </>
              )}
            </Stack>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={submitting}>
          Отмена
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={submitting}
        >
          {editing ? 'Сохранить' : 'Создать'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
