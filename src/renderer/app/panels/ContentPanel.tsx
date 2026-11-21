import { useEffect, useState } from 'react';
import {
  Box, Typography, Divider, Button, List, ListItem, ListItemText,
  ListItemButton, CircularProgress, Chip, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Collapse,
} from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import FolderIcon from '@mui/icons-material/Folder';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DeleteIcon from '@mui/icons-material/Delete';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import AddLinkIcon from '@mui/icons-material/AddLink';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { useSelection } from '../selection';
import { Work, FileItem, LinkItem, ScannedItem } from '../types/api';
import { LinkFormDialog } from '../components/LinkFormDialog';
import { FilePreview } from '../components/FilePreview';

// Компонент для рекурсивного отображения дерева папок
function FolderTree({
  items,
  onFileClick,
  onOpenExternal,
  level = 0
}: {
  items: ScannedItem[];
  onFileClick: (item: ScannedItem) => void;
  onOpenExternal: (path: string) => void;
  level?: number;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [children, setChildren] = useState<Record<string, ScannedItem[]>>({});

  const handleToggle = async (e: React.MouseEvent, item: ScannedItem) => {
    e.stopPropagation();
    const isExpanded = !!expanded[item.path];

    // Если раскрываем и еще не загружали — загружаем
    if (!isExpanded && !children[item.path]) {
      const result = await window.api.scanFolder(item.path);
      setChildren(prev => ({ ...prev, [item.path]: Array.isArray(result) ? result : [] }));
    }

    setExpanded(prev => ({ ...prev, [item.path]: !isExpanded }));
  };

  return (
    <List dense disablePadding>
      {items.map(item => (
        <Box key={item.path}>
          <ListItemButton
            onClick={(e) => item.isDirectory ? handleToggle(e, item) : onFileClick(item)}
            sx={{ pl: level * 2 + 2 }}
          >
            {item.isDirectory && (
              <IconButton size="small" onClick={(e) => handleToggle(e, item)} sx={{ mr: 0.5 }}>
                {expanded[item.path] ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
              </IconButton>
            )}
            {item.isDirectory ? (
              <FolderIcon sx={{ mr: 1, color: 'text.secondary' }} fontSize="small" />
            ) : (
              <InsertDriveFileIcon sx={{ mr: 1, color: 'text.secondary' }} fontSize="small" />
            )}
            <ListItemText primary={item.name} />
            <IconButton
              size="small"
              onClick={(e) => { e.stopPropagation(); onOpenExternal(item.path); }}
              title="Открыть в системе"
            >
              <OpenInNewIcon fontSize="small" />
            </IconButton>
          </ListItemButton>

          {item.isDirectory && (
            <Collapse in={expanded[item.path]} timeout="auto" unmountOnExit>
              {children[item.path]?.length > 0 ? (
                <FolderTree
                  items={children[item.path]}
                  onFileClick={onFileClick}
                  onOpenExternal={onOpenExternal}
                  level={level + 1}
                />
              ) : (
                <Box sx={{ pl: level * 2 + 6, py: 1 }}>
                  <Typography variant="caption" color="text.secondary">Пусто</Typography>
                </Box>
              )}
            </Collapse>
          )}
        </Box>
      ))}
    </List>
  );
}

export function ContentPanel() {
  const { selectedWorkId, selectWork } = useSelection();
  const [work, setWork] = useState<Work | null>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [folderItems, setFolderItems] = useState<ScannedItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [linkDialog, setLinkDialog] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

  // Заглушка для превью файла из папки (он не в БД, поэтому создаем псевдо FileItem)
  const handleFolderFileClick = (item: ScannedItem) => {
    if (item.isDirectory) return;
    setPreviewFile({
      id: 0, // временный ID
      workId: selectedWorkId || 0,
      filename: item.name,
      filePath: item.path,
      createdAt: new Date(),
    });
  };

  useEffect(() => {
    if (!selectedWorkId) {
      setWork(null); setFiles([]); setLinks([]); setFolderItems([]); setPreviewFile(null);
      return;
    }

    setLoading(true);
    setPreviewFile(null);

    Promise.all([
      window.api.getWorkById(selectedWorkId),
      window.api.getFilesByWork(selectedWorkId),
      window.api.getLinksByWork(selectedWorkId),
    ]).then(([w, f, l]) => {
      setWork(w ?? null);
      setFiles(Array.isArray(f) ? f : []);
      setLinks(Array.isArray(l) ? l : []);

      if (w?.localPath) {
        window.api.scanFolder(w.localPath).then(items => {
          setFolderItems(Array.isArray(items) ? items : []);
        });
      } else {
        setFolderItems([]);
      }
      setLoading(false);
    }).catch(err => { console.error(err); setLoading(false); });
  }, [selectedWorkId]);

  const handleDeleteWork = async () => { if (!selectedWorkId) return; await window.api.deleteWork(selectedWorkId); setDeleteDialog(false); selectWork(null); };
  const handleAttachFiles = async () => { if (!selectedWorkId) return; const newFiles = await window.api.attachFiles(selectedWorkId); setFiles([...files, ...newFiles]); };
  const handleDeleteFile = async (e: React.MouseEvent, fileId: number) => {
    e.stopPropagation();
    await window.api.deleteFile(fileId);
    setFiles(files.filter(f => f.id !== fileId));
    if (previewFile?.id === fileId) setPreviewFile(null);
  };
  const handleCreateLink = async (data: any) => { if (!selectedWorkId) return; const newLink = await window.api.createLink({ workId: selectedWorkId, ...data }); setLinks([...links, newLink]); };
  const handleDeleteLink = async (linkId: number) => { await window.api.deleteLink(linkId); setLinks(links.filter(l => l.id !== linkId)); };

  if (!selectedWorkId) return <Box sx={{ p: 4 }}><Typography color="text.secondary">Выберите работу</Typography></Box>;
  if (loading) return <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>;
  if (!work) return <Box sx={{ p: 4 }}><Typography color="text.secondary">Работа не найдена</Typography></Box>;

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

      {/* ЛЕВАЯ ЧАСТЬ */}
      <Box sx={{ flex: 1, p: 4, overflowY: 'auto', borderRight: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4">{work.title}</Typography>
          {!work.isDummy && (
            <IconButton color="error" onClick={() => setDeleteDialog(true)}>
              <DeleteIcon />
            </IconButton>
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 1, mb: 2, mt: 1 }}>
          <Chip label={work.status === 'done' ? 'Выполнено' : 'В работе'} color={work.status === 'done' ? 'success' : 'default'} />
          {work.deadline && <Chip label={`Дедлайн: ${new Date(work.deadline).toLocaleDateString()}`} color="warning" variant="outlined" />}
          {work.grade !== null && <Chip label={`Оценка: ${work.grade}`} color="primary" />}
        </Box>

        {work.localPath && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary">📁 {work.localPath}</Typography>
            <Button startIcon={<FolderOpenIcon />} onClick={() => window.api.openPath(work.localPath!)} sx={{ mt: 1, mb: 2 }}>Открыть папку</Button>

            <Typography variant="h6" sx={{ mb: 1 }}>Содержимое папки</Typography>
            {folderItems.length === 0 ? (
              <Typography color="text.secondary">Папка пуста или недоступна</Typography>
            ) : (
              <FolderTree
                items={folderItems}
                onFileClick={handleFolderFileClick}
                onOpenExternal={(path) => window.api.openPath(path)}
              />
            )}
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6">Прикреплённые файлы ({files.length})</Typography>
          <Button size="small" startIcon={<AttachFileIcon />} onClick={handleAttachFiles}>Прикрепить</Button>
        </Box>

        {files.length === 0 ? (
          <Typography color="text.secondary">Нет прикреплённых файлов</Typography>
        ) : (
          <List dense>
            {files.map(file => (
              <ListItem
                key={file.id}
                disablePadding
                sx={{
                  bgcolor: previewFile?.id === file.id ? 'action.selected' : 'transparent',
                  borderRadius: 1,
                }}
                secondaryAction={
                  <Box sx={{ display: 'flex' }}>
                    <IconButton size="small" onClick={() => window.api.openPath(file.filePath)} title="Открыть в системе">
                      <OpenInNewIcon fontSize="small" />
                    </IconButton>
                    <IconButton edge="end" size="small" color="error" onClick={(e) => handleDeleteFile(e, file.id)} title="Удалить">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                }
              >
                <ListItemButton onClick={() => setPreviewFile(file)}>
                  <ListItemText primary={file.filename} secondary={file.filePath} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6">Ссылки ({links.length})</Typography>
          <Button size="small" startIcon={<AddLinkIcon />} onClick={() => setLinkDialog(true)}>Добавить</Button>
        </Box>
        {links.length === 0 ? (
          <Typography color="text.secondary">Нет ссылок</Typography>
        ) : (
          <List dense>
            {links.map(link => (
              <ListItem
                key={link.id}
                secondaryAction={
                  <IconButton edge="end" size="small" color="error" onClick={() => handleDeleteLink(link.id)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                }
              >
                <ListItemButton onClick={() => window.api.openLink(link.url)}>
                  <ListItemText primary={link.title} secondary={link.url} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
      </Box>

      {/* ПРАВАЯ ЧАСТЬ */}
      <Box sx={{ flex: 1, bgcolor: 'background.default', overflow: 'hidden' }}>
        {previewFile ? (
          <FilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
        ) : (
          <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Typography color="text.secondary">Выберите файл для просмотра</Typography>
          </Box>
        )}
      </Box>

      {/* Диалоги */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Удалить работу?</DialogTitle>
        <DialogContent><Typography>Работа «{work.title}» и все её файлы и ссылки будут удалены.</Typography></DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Отмена</Button>
          <Button onClick={handleDeleteWork} color="error" variant="contained">Удалить</Button>
        </DialogActions>
      </Dialog>

      <LinkFormDialog open={linkDialog} onClose={() => setLinkDialog(false)} onCreate={handleCreateLink} />
    </Box>
  );
}
