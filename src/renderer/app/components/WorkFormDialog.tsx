import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Stack, ToggleButton, ToggleButtonGroup,
  Box, Typography, IconButton,
} from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import ClearIcon from '@mui/icons-material/Clear';

interface WorkFormDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: {
    title: string;
    type: 'work' | 'note';
    deadline?: number;
    localPath?: string;
  }) => void;
  defaultType?: 'work' | 'note';
}

export function WorkFormDialog({
  open,
  onClose,
  onCreate,
  defaultType = 'work',
}: WorkFormDialogProps) {
  const [form, setForm] = useState({
    title: '',
    type: defaultType,
    deadline: '',
    localPath: '',
  });

  const handleSelectFolder = async () => {
    const folder = await window.api.selectFolder();
    if (folder) {
      setForm({ ...form, localPath: folder });
    }
  };

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    onCreate({
      title: form.title,
      type: form.type,
      deadline: form.deadline
        ? new Date(form.deadline).getTime()
        : undefined,
      localPath: form.localPath || undefined,
    });
    setForm({ title: '', type: defaultType, deadline: '', localPath: '' });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Новая работа</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Название"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            required
            autoFocus
          />

          <ToggleButtonGroup
            value={form.type}
            exclusive
            onChange={(_, v) => v && setForm({ ...form, type: v })}
            fullWidth
          >
            <ToggleButton value="work">Работа</ToggleButton>
            <ToggleButton value="note">Конспект</ToggleButton>
          </ToggleButtonGroup>

          <TextField
            label="Дедлайн"
            type="date"
            value={form.deadline}
            onChange={e => setForm({ ...form, deadline: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          {/* Селектор папки */}
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Папка работы (опционально)
            </Typography>
            <Stack direction="row" spacing={1} sx={{ alignItems:"center" }} >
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
        <Button onClick={onClose}>Отмена</Button>
        <Button onClick={handleSubmit} variant="contained">Создать</Button>
      </DialogActions>
    </Dialog>
  );
}
