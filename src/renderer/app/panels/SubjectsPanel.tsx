import { useEffect, useState } from 'react';
import { Box, Typography, IconButton, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import InboxIcon from '@mui/icons-material/Inbox';
import { useSelection } from '../selection';
import { Subject } from '../types/api';
import { SubjectFormDialog } from '../components/SubjectFormDialog';
import { PaneHeader } from '../components/PaneHeader';
import { Row } from '../components/Row';
import { errorMessage, useNotify } from '../notify';

/** Колонка предметов: список, создание и постоянный пункт "Общие работы". */
export function SubjectsPanel() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const notify = useNotify((state) => state.notify);

  const { selectedSubjectId, selectSubject, revision } = useSelection();
  const realSubjects = subjects.filter((subject) => !subject.isDummy);
  const dummySubject = subjects.find((subject) => subject.isDummy);

  const loadSubjects = async () => {
    try {
      const data = await window.api.getSubjects();
      setSubjects(Array.isArray(data) ? data : []);
    } catch (err) {
      notify(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // revision меняется после редактирования/удаления из других панелей.
  useEffect(() => {
    void loadSubjects();
  }, [revision]);

  const handleCreate = async (data: {
    title: string;
    teacher?: string | null;
    semester?: string | null;
  }) => {
    // Сначала ждём сохранение, затем перечитываем список; ошибка уйдёт в диалог.
    await window.api.createSubject({
      title: data.title,
      teacher: data.teacher ?? undefined,
      semester: data.semester ?? undefined,
    });
    await loadSubjects();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <PaneHeader
        title="Предметы"
        count={realSubjects.length}
        actions={
          <IconButton
            size="small"
            title="Новый предмет"
            onClick={() => setDialogOpen(true)}
          >
            <AddIcon sx={{ fontSize: 18 }} />
          </IconButton>
        }
      />

      <Box sx={{ flex: 1, overflowY: 'auto', pt: 0.5, pb: 0.5 }}>
        {loading ? (
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress size={20} />
          </Box>
        ) : realSubjects.length === 0 ? (
          <Typography sx={{ p: 1.5, fontSize: 12 }} color="text.secondary">
            Нет предметов
          </Typography>
        ) : (
          realSubjects.map((subject) => (
            <Row
              key={subject.id}
              selected={subject.id === selectedSubjectId}
              primary={subject.title}
              secondary={
                [subject.teacher, subject.semester]
                  .filter(Boolean)
                  .join(' · ') || undefined
              }
              title={subject.title}
              onClick={() => selectSubject(subject)}
            />
          ))
        )}
      </Box>

      {/* Постоянный вход в материалы без предмета. */}
      {dummySubject && (
        <Box
          sx={{
            flexShrink: 0,
            borderTop: 1,
            borderColor: 'divider',
            pt: 0.5,
            pb: 0.5,
          }}
        >
          <Row
            selected={dummySubject.id === selectedSubjectId}
            primary="Общие работы"
            title="Работы и материалы без предмета"
            start={<InboxIcon sx={{ fontSize: 16 }} />}
            onClick={() => selectSubject(dummySubject)}
          />
        </Box>
      )}

      <SubjectFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleCreate}
      />
    </Box>
  );
}
