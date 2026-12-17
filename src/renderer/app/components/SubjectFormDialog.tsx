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
} from '@mui/material';
import { Subject } from '../types/api';
import { errorMessage } from '../notify';

interface SubjectFormDialogProps {
  open: boolean;
  onClose: () => void;
  initial?: Subject | null;
  onSubmit: (data: {
    title: string;
    teacher?: string | null;
    semester?: string | null;
  }) => Promise<void> | void;
}

/** Один диалог для создания и редактирования предмета. */
export function SubjectFormDialog({
  open,
  onClose,
  initial,
  onSubmit,
}: SubjectFormDialogProps) {
  const editing = Boolean(initial);
  const [form, setForm] = useState({
    title: '',
    teacher: '',
    semester: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      title: initial?.title ?? '',
      teacher: initial?.teacher ?? '',
      semester: initial?.semester ?? '',
    });
    setError(null);
    setSubmitting(false);
  }, [open, initial]);

  const handleClose = () => {
    if (!submitting) onClose();
  };

  const handleSubmit = async () => {
    if (submitting) return;

    if (!form.title.trim()) {
      setError('Введите название предмета');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Не закрываем форму до успешного ответа main: ошибка покажется в Alert.
      await onSubmit({
        title: form.title.trim(),
        teacher: form.teacher.trim() || null,
        semester: form.semester.trim() || null,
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
        {editing ? 'Редактировать предмет' : 'Новый предмет'}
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
          <TextField
            label="Преподаватель"
            value={form.teacher}
            onChange={(e) => setForm({ ...form, teacher: e.target.value })}
          />
          <TextField
            label="Семестр"
            value={form.semester}
            onChange={(e) => setForm({ ...form, semester: e.target.value })}
          />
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
