import { useEffect, useState } from 'react';
import {
  Container, Typography, Grid, Fab, Box, CircularProgress
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { SubjectCard } from '../components/SubjectCard';
import { AddSubjectForm } from '../components/AddSubjectForm';
import { PageHeader } from '../components/PageHeader';

export function SubjectsListPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const loadSubjects = () => {
    window.api.getSubjects().then(data => {
      setSubjects(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const handleCreate = async (data: any) => {
    await window.api.createSubject(data);
    loadSubjects();
  };

  return (
    <>
      <PageHeader title='Предметы' />
      <Container sx={{ mt: 4, pb: 10 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <CircularProgress />
          </Box>
        ) : subjects.length === 0 ? (
          <Typography color="text.secondary">
            Пока нет предметов. Нажмите '+', чтобы добавить.
          </Typography>
        ) : (
          <Grid container spacing={2}>
            {subjects.map(subject => (
              <Grid size={6} key={subject.id}>
                <SubjectCard subject={subject} />
              </Grid>
            ))}
          </Grid>
        )}

        <Fab
          color="primary"
          sx={{ position: 'fixed', bottom: 24, right: 24 }}
          onClick={() => setDialogOpen(true)}
        >
          <AddIcon />
        </Fab>

        <AddSubjectForm
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onCreate={handleCreate}
        />
      </Container>
    </>
  );
}
