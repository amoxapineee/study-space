import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Stack,
} from '@mui/material';

interface LinkFormDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: { title: string; url: string; description?: string }) => void;
}

export function LinkFormDialog({ open, onClose, onCreate }: LinkFormDialogProps) {
  const [form, setForm] = useState({ title: '', url: '', description: '' });

  const handleSubmit = () => {
    if (!form.title.trim() || !form.url.trim()) return;
    onCreate({
      title: form.title,
      url: form.url,
      description: form.description || undefined,
    });
    setForm({ title: '', url: '', description: '' });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Новая ссылка</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Название"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            required
            autoFocus
          />
          <TextField
            label="URL"
            value={form.url}
            onChange={e => setForm({ ...form, url: e.target.value })}
            required
            placeholder="https://..."
          />
          <TextField
            label="Описание"
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            multiline
            rows={2}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button onClick={handleSubmit} variant="contained">Добавить</Button>
      </DialogActions>
    </Dialog>
  );
}
