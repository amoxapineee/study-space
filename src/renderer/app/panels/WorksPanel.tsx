import { useEffect, useState } from 'react';
import {
  List, ListItemButton, ListItemText,
  Box, Typography, Tabs, Tab, Divider, IconButton, CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useSelection } from '../selection';
import { Work } from '../types/api';
import { WorkFormDialog } from '../components/WorkFormDialog';

export function WorksPanel() {
  const { selectedSubjectId, selectedTab, selectedWorkId, selectTab, selectWork } = useSelection();
  const [works, setWorks] = useState<Work[]>([]);
  const [notes, setNotes] = useState<Work[]>([]);
  const [dummyWork, setDummyWork] = useState<Work | null>(null);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const loadWorks = () => {
    if (!selectedSubjectId) return;
    setLoading(true);
    Promise.all([
      window.api.getWorksBySubject(selectedSubjectId),
      window.api.getNotesBySubject(selectedSubjectId),
      window.api.getDummyWork(selectedSubjectId),
    ]).then(([w, n, d]) => {
      setWorks(w);
      setNotes(n);
      setDummyWork(d ?? null);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadWorks();
  }, [selectedSubjectId]);

  const handleCreate = (data: any) => {
    if (!selectedSubjectId) return;
    window.api.createWork({ subjectId: selectedSubjectId, ...data }).then(() => loadWorks());
  };

  if (!selectedSubjectId) {
    return <Box sx={{ p: 2 }}><Typography color="text.secondary">Выберите предмет</Typography></Box>;
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6">
          {selectedTab === 'works' ? 'Работы' : selectedTab === 'notes' ? 'Конспекты' : 'Общее'}
        </Typography>
        {selectedTab !== 'dummy' && (
          <IconButton size="small" onClick={() => setDialogOpen(true)}>
            <AddIcon />
          </IconButton>
        )}
      </Box>

      <Tabs value={selectedTab} onChange={(_, v) => selectTab(v)} variant="fullWidth">
        <Tab label={`Работы (${works.length})`} value="works" />
        <Tab label={`Конспекты (${notes.length})`} value="notes" />
        <Tab label="Общее" value="dummy" />
      </Tabs>

      <Divider />

      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        {loading ? (
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}><CircularProgress size={24} /></Box>
        ) : selectedTab === 'dummy' ? (
          dummyWork ? (
            <List dense>
              <ListItemButton
                selected={dummyWork.id === selectedWorkId}
                onClick={() => selectWork(dummyWork.id)}
              >
                <ListItemText primary="Без работы" secondary="Несортированные материалы" />
              </ListItemButton>
            </List>
          ) : (
            <Typography sx={{ p: 2 }} color="text.secondary">Нет общих материалов</Typography>
          )
        ) : (
          (selectedTab === 'works' ? works : notes).length === 0 ? (
            <Typography sx={{ p: 2 }} color="text.secondary">Пусто</Typography>
          ) : (
            <List dense>
              {(selectedTab === 'works' ? works : notes).map(work => (
                <ListItemButton
                  key={work.id}
                  selected={work.id === selectedWorkId}
                  onClick={() => selectWork(work.id)}
                >
                  <ListItemText
                    primary={work.title}
                    secondary={work.status === 'done' ? '✅ Выполнено' : '⏳ В работе'}
                    slotProps={{ primary: { noWrap: true } }}
                  />
                </ListItemButton>
              ))}
            </List>
          )
        )}
      </Box>

      <WorkFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={handleCreate}
        defaultType={selectedTab === 'notes' ? 'note' : 'work'}
      />
    </Box>
  );
}
