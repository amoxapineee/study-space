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
import { LinkItem } from '../types/api';
import { errorMessage } from '../notify';

interface LinkFormDialogProps {
  open: boolean;
  onClose: () => void;
  initial?: LinkItem | null;
  onSubmit: (data: {
    title: string;
    url: string;
    description?: string;
  }) => Promise<void> | void;
}

/** Один диалог для создания и редактирования ссылки. */
export function LinkFormDialog({
  open,
  onClose,
  initial,
  onSubmit,
}: LinkFormDialogProps) {
  const editing = Boolean(initial);
  const [form, setForm] = useState({ title: '', url: '', description: '' });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      title: initial?.title ?? '',
      url: initial?.url ?? '',
      description: initial?.description ?? '',
    });
    setError(null);
    setSubmitting(false);
  }, [open, initial]);

  const handleClose = () => {
    if (!submitting) onClose();
  };

  const handleSubmit = async () => {
    if (submitting) return;

    if (!form.title.trim() || !form.url.trim()) {
      setError('Введите название и URL');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        title: form.title.trim(),
        url: form.url.trim(),
        description: form.description.trim() || undefined,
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
        {editing ? 'Редактировать ссылку' : 'Новая ссылка'}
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
            label="URL"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            required
            placeholder="https://..."
          />
          <TextField
            label="Описание"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            multiline
            rows={2}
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
          {editing ? 'Сохранить' : 'Добавить'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
