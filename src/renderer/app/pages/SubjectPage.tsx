import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { File, Subject } from "../types/api";
import { Box, IconButton, Typography, CircularProgress } from "@mui/material";
import { FileList } from "../components/FileList";
import { PageHeader } from "../components/PageHeader";
import { Delete } from "@mui/icons-material";

export const SubjectPage = () => {
  const { id } = useParams<{ id: string }>();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    window.api.getSubjectByID(Number(id))
      .then(data => {
        setSubject(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load subject:', err);
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (!subject?.localPath) return;

    window.api.scanFolder(subject.localPath)
      .then(setFiles)
      .catch(err => {
        console.error('Failed to scan folder:', err);
        setFiles([]);
      });
  }, [subject?.localPath]);

  const handleDelete = async () => {
    if (!id) return;
    await window.api.deleteSubject(Number(id));
    navigate(-1);
  };

  if (loading) {
    return (
      <>
        <PageHeader title="Загрузка..." showBack />
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      </>
    );
  }

  if (!subject) {
    return (
      <>
        <PageHeader title="Предмет не найден" showBack />
        <Box sx={{ p: 4 }}>
          <Typography>Предмет с ID {id} не существует.</Typography>
        </Box>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={subject.name}
        showBack
        actions={
          <IconButton onClick={handleDelete}>
            <Delete />
          </IconButton>
        }
      />
      <Box sx={{ p: 4 }}>
        <Typography variant="body1" color="text.secondary">
          Преподаватель: {subject.teacher ?? 'не указан'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Семестр: {subject.semester ?? 'не указан'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Путь: {subject.localPath ?? 'не указан'}
        </Typography>

        <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
          Файлы
        </Typography>

        {files.length === 0 ? (
          <Typography color="text.secondary">
            {subject.localPath
              ? 'Папка пуста или недоступна'
              : 'Путь к папке не указан'}
          </Typography>
        ) : (
          <FileList items={files} />
        )}
      </Box>
    </>
  );
};
