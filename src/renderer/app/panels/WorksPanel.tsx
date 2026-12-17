import { useEffect, useState } from 'react';
import { Box, Typography, IconButton, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import InboxIcon from '@mui/icons-material/Inbox';
import { useSelection } from '../selection';
import { Work } from '../types/api';
import {
  WorkFormDialog,
  type WorkFormData,
} from '../components/WorkFormDialog';
import { PaneHeader } from '../components/PaneHeader';
import { Row } from '../components/Row';
import { errorMessage, useNotify } from '../notify';

/** Подпись под работой: состояние и срок сдачи. */
function workSecondary(work: Work) {
  const parts: string[] = [];
  if (work.status === 'done') parts.push('выполнено');
  if (work.deadline) {
    parts.push(
      `до ${new Date(work.deadline).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
      })}`,
    );
  }
  return parts.length > 0 ? parts.join(' · ') : 'в работе';
}

/** Колонка работ выбранного предмета и вход в его общие материалы. */
export function WorksPanel() {
  const { selectedSubjectId, selectedWorkId, revision, selectWork } =
    useSelection();

  const [works, setWorks] = useState<Work[]>([]);
  const [dummyWork, setDummyWork] = useState<Work | null>(null);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const notify = useNotify((state) => state.notify);

  const loadWorks = async () => {
    if (!selectedSubjectId) return;
    setLoading(true);
    try {
      const [list, dummy] = await Promise.all([
        window.api.getWorksBySubject(selectedSubjectId),
        window.api.getDummyWork(selectedSubjectId),
      ]);
      setWorks(Array.isArray(list) ? list : []);
      setDummyWork(dummy ?? null);
    } catch (err) {
      notify(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Загружаем заново при смене предмета и после мутаций из других панелей.
  useEffect(() => {
    void loadWorks();
  }, [selectedSubjectId, revision]);

  const handleCreate = async (data: WorkFormData) => {
    if (!selectedSubjectId) return;
    await window.api.createWork({
      subjectId: selectedSubjectId,
      title: data.title,
      deadline: data.deadline ?? undefined,
      localPath: data.localPath ?? undefined,
    });
    await loadWorks();
  };

  if (!selectedSubjectId) return null;

  const dummySelected = dummyWork?.id === selectedWorkId;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <PaneHeader
        title="Работы"
        count={works.length}
        actions={
          <IconButton
            size="small"
            title="Новая работа"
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
        ) : works.length === 0 ? (
          <Typography sx={{ p: 1.5, fontSize: 12 }} color="text.secondary">
            Нет работ
          </Typography>
        ) : (
          works.map((work) => (
            <Row
              key={work.id}
              selected={work.id === selectedWorkId}
              primary={work.title}
              secondary={workSecondary(work)}
              title={work.title}
              onClick={() => selectWork(work)}
            />
          ))
        )}
      </Box>

      {/* Dummy-работа предмета всегда доступна как "Общие материалы". */}
      {dummyWork && (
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
            selected={dummySelected}
            primary="Общие материалы"
            title="Файлы и ссылки, не привязанные к работе"
            start={<InboxIcon sx={{ fontSize: 16 }} />}
            onClick={() => selectWork(dummyWork)}
          />
        </Box>
      )}

      <WorkFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleCreate}
      />
    </Box>
  );
}
