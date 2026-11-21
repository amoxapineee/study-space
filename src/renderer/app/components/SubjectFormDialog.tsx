import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Stack, Box, Typography,
} from '@mui/material';

const PRESET_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
];

interface SubjectFormDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: {
    title: string;
    teacher?: string;
    semester?: string;
    color?: string;
  }) => void;
}

export function SubjectFormDialog({ open, onClose, onCreate }: SubjectFormDialogProps) {
  const [form, setForm] = useState({
    title: '',
    teacher: '',
    semester: '',
    color: PRESET_COLORS[0],
  });

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    onCreate({
      title: form.title,
      teacher: form.teacher || undefined,
      semester: form.semester || undefined,
      color: form.color,
    });
    setForm({ title: '', teacher: '', semester: '', color: PRESET_COLORS[0] });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Новый предмет</DialogTitle>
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
            label="Преподаватель"
            value={form.teacher}
            onChange={e => setForm({ ...form, teacher: e.target.value })}
          />
          <TextField
            label="Семестр"
            value={form.semester}
            onChange={e => setForm({ ...form, semester: e.target.value })}
          />
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Цвет
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              {PRESET_COLORS.map(color => (
                <Box
                  key={color}
                  onClick={() => setForm({ ...form, color })}
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    bgcolor: color,
                    cursor: 'pointer',
                    border: form.color === color ? '3px solid #000' : '3px solid transparent',
                    transition: 'transform 0.1s',
                    '&:hover': { transform: 'scale(1.1)' },
                  }}
                />
              ))}
            </Stack>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button onClick={handleSubmit} variant="contained">Создать</Button>
      </DialogActions>
    </Dialog>
  );
}
