import { useEffect, useState } from 'react';
import {
  List, ListItemButton, ListItemIcon, ListItemText,
  Box, Typography, Divider, IconButton, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Button
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useSelection } from '../selection';
import { Subject } from '../types/api';
import { SubjectFormDialog } from '../components/SubjectFormDialog';

export function SubjectsPanel() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);

  const { selectedSubjectId, selectSubject } = useSelection();

  // Находим текущий предмет, чтобы проверить isDummy
  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);

  const loadSubjects = () => {
    window.api.getSubjects()
      .then(data => { setSubjects(data); setLoading(false); })
      .catch(err => { console.error(err); setLoading(false); });
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const handleCreate = (data: any) => {
    window.api.createSubject(data).then(() => loadSubjects());
  };

  const handleDelete = async () => {
    if (!selectedSubjectId) return;
    await window.api.deleteSubject(selectedSubjectId);
    setDeleteDialog(false);
    selectSubject(null);
    loadSubjects();
  };

  if (loading) {
    return (
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6">Предметы</Typography>
        <Box>
          {/* Показываем удаление только для обычных предметов */}
          {selectedSubject && !selectedSubject.isDummy && (
            <IconButton size="small" color="error" onClick={() => setDeleteDialog(true)}>
              <DeleteIcon />
            </IconButton>
          )}
          <IconButton size="small" onClick={() => setDialogOpen(true)}>
            <AddIcon />
          </IconButton>
        </Box>
      </Box>
      <Divider />

      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        <List dense>
          {subjects.map(subject => (
            <ListItemButton
              key={subject.id}
              selected={subject.id === selectedSubjectId}
              onClick={() => selectSubject(subject.id)}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: subject.color ?? '#3b82f6' }} />
              </ListItemIcon>
              <ListItemText
                primary={subject.title}
                secondary={subject.teacher}
                slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
              />
            </ListItemButton>
          ))}
        </List>
      </Box>

      <SubjectFormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onCreate={handleCreate} />

      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Удалить предмет?</DialogTitle>
        <DialogContent>
          <Typography>Предмет и все его работы, файлы и ссылки будут удалены.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Отмена</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Удалить</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
