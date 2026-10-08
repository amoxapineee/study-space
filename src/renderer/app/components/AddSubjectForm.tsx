import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Stack, Box, Typography
} from '@mui/material';

const PRESET_COLORS = [
  '#ef4444', // красный
  '#10b981', // зелёный
  '#3b82f6', // синий
  '#f59e0b', // оранжевый
  '#ec4899', // розовый
  '#84cc16', // лайм
  '#8b5cf6', // фиолетовый
  '#06b6d4', // голубой
];

interface AddSubjectFormProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: any) => void;
}

export function AddSubjectForm({ open, onClose, onCreate }: AddSubjectFormProps) {
  const [form, setForm] = useState({
    name: '',
    teacher: '',
    semester: '',
    localPath: '',
    color: PRESET_COLORS[0],
  });

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    onCreate(form);
    setForm({ name: '', teacher: '', semester: '', localPath: '', color: PRESET_COLORS[0] });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Новый предмет</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Название"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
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
          <TextField
            label="Путь к папке"
            value={form.localPath}
            onChange={e => setForm({ ...form, localPath: e.target.value })}
            placeholder="/home/user/subject"
          />

          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Цвет предмета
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
