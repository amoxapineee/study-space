import { ReactNode, useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  CircularProgress,
  Collapse,
} from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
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
import { Row } from '../components/Row';
import { errorMessage, useNotify } from '../notify';
import { openLink, openPath } from '../openExternal';

/** Заголовок секции внутри содержимого работы. */
function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        minHeight: 30,
        px: 1.5,
      }}
    >
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'text.secondary',
        }}
      >
        {title}
      </Typography>
      <Box sx={{ flex: 1 }} />
      {action}
    </Box>
  );
}

/** Короткая подпись для пустой секции. */
function EmptyNote({ text }: { text: string }) {
  return (
    <Typography sx={{ px: 1.5, py: 1, fontSize: 11.5 }} color="text.secondary">
      {text}
    </Typography>
  );
}

/**
 * Рекурсивное дерево папки работы.
 * Содержимое вложенной папки читается только при первом раскрытии.
 */
function FolderTree({
  items,
  selectedPath,
  onFileClick,
  level = 0,
}: {
  items: ScannedItem[];
  selectedPath?: string;
  onFileClick: (item: ScannedItem) => void;
  level?: number;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [children, setChildren] = useState<Record<string, ScannedItem[]>>({});

  const handleToggle = async (item: ScannedItem) => {
    const isExpanded = !!expanded[item.path];

    if (!isExpanded && !children[item.path]) {
      // Кешируем детей папки, чтобы не запрашивать их при каждом сворачивании.
      const result = await window.api.scanFolder(item.path);
      setChildren((prev) => ({
        ...prev,
        [item.path]: Array.isArray(result) ? result : [],
      }));
    }

    setExpanded((prev) => ({ ...prev, [item.path]: !isExpanded }));
  };

  return (
    <Box>
      {items.map((item) => (
        <Box key={item.path}>
          <Row
            indent={level}
            primary={item.name}
            title={item.name}
            selected={!item.isDirectory && item.path === selectedPath}
            start={
              item.isDirectory ? (
                expanded[item.path] ? (
                  <ExpandLess sx={{ fontSize: 16 }} />
                ) : (
                  <ExpandMore sx={{ fontSize: 16 }} />
                )
              ) : (
                <InsertDriveFileIcon sx={{ fontSize: 15 }} />
              )
            }
            end={
              <>
                <IconButton
                  size="small"
                  title="Открыть в системе"
                  onClick={(e) => {
                    e.stopPropagation();
                    openPath(item.path);
                  }}
                >
                  <OpenInNewIcon sx={{ fontSize: 14 }} />
                </IconButton>
                <IconButton
                  size="small"
                  title="Показать в папке"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.api.showItemInFolder(item.path);
                  }}
                >
                  <FolderOpenIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </>
            }
            onClick={() =>
              item.isDirectory ? handleToggle(item) : onFileClick(item)
            }
          />

          {item.isDirectory && (
            <Collapse in={!!expanded[item.path]} timeout="auto" unmountOnExit>
              {children[item.path]?.length > 0 ? (
                <FolderTree
                  items={children[item.path]}
                  selectedPath={selectedPath}
                  onFileClick={onFileClick}
                  level={level + 1}
                />
              ) : (
                <Typography
                  sx={{ pl: 3 + level * 1.5, py: 0.75, fontSize: 11 }}
                  color="text.secondary"
                >
                  Пусто
                </Typography>
              )}
            </Collapse>
          )}
        </Box>
      ))}
    </Box>
  );
}

/** Колонка содержимого выбранной работы: файлы, ссылки и папка. */
export function ContentPanel() {
  const { selectedWorkId, selectedItem, selectItem, clearItem, revision } =
    useSelection();

  const [work, setWork] = useState<Work | null>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [folderItems, setFolderItems] = useState<ScannedItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [folderOpen, setFolderOpen] = useState(false);
  const [linkDialog, setLinkDialog] = useState(false);
  const notify = useNotify((state) => state.notify);

  // При смене работы или после мутации перечитываем работу и все её материалы.
  useEffect(() => {
    setFolderOpen(false);

    if (!selectedWorkId) {
      setWork(null);
      setFiles([]);
      setLinks([]);
      setFolderItems([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const load = async () => {
      try {
        const [w, f, l] = await Promise.all([
          window.api.getWorkById(selectedWorkId),
          window.api.getFilesByWork(selectedWorkId),
          window.api.getLinksByWork(selectedWorkId),
        ]);
        if (cancelled) return;

        setWork(w ?? null);
        setFiles(Array.isArray(f) ? f : []);
        setLinks(Array.isArray(l) ? l : []);

        if (w?.localPath) {
          const items = await window.api.scanFolder(w.localPath);
          if (!cancelled) {
            setFolderItems(Array.isArray(items) ? items : []);
          }
        } else {
          setFolderItems([]);
        }
      } catch (err) {
        if (!cancelled) notify(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [selectedWorkId, revision]);

  const selectedPath =
    selectedItem?.kind === 'file' ? selectedItem.file.filePath : undefined;

  const handleFolderFileClick = (item: ScannedItem) => {
    if (item.isDirectory) return;
    // Файл из папки не хранится в таблице files, поэтому создаём временный FileItem.
    selectItem({
      kind: 'file',
      file: {
        id: 0,
        workId: selectedWorkId ?? 0,
        filename: item.name,
        filePath: item.path,
      },
    });
  };

  const handleAttachFiles = async () => {
    if (!selectedWorkId) return;
    try {
      const newFiles = await window.api.attachFiles(selectedWorkId);
      setFiles((prev) => [...prev, ...newFiles]);
    } catch (err) {
      notify(errorMessage(err));
    }
  };

  const handleDeleteFile = async (file: FileItem) => {
    try {
      await window.api.deleteFile(file.id);
      setFiles((prev) => prev.filter((item) => item.id !== file.id));
      if (selectedPath === file.filePath) clearItem();
    } catch (err) {
      notify(errorMessage(err));
    }
  };

  const handleCreateLink = async (data: {
    title: string;
    url: string;
    description?: string;
  }) => {
    if (!selectedWorkId) return;
    const newLink = await window.api.createLink({
      workId: selectedWorkId,
      ...data,
    });
    setLinks((prev) => [...prev, newLink]);
  };

  const handleDeleteLink = async (link: LinkItem) => {
    try {
      await window.api.deleteLink(link.id);
      setLinks((prev) => prev.filter((item) => item.id !== link.id));
      if (selectedItem?.kind === 'link' && selectedItem.link.id === link.id) {
        clearItem();
      }
    } catch (err) {
      notify(errorMessage(err));
    }
  };

  const isFileSelected = (file: FileItem) =>
    selectedItem?.kind === 'file' &&
    selectedItem.file.filePath === file.filePath;

  const isLinkSelected = (link: LinkItem) =>
    selectedItem?.kind === 'link' && selectedItem.link.id === link.id;

  if (!selectedWorkId) return null;

  if (loading) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress size={20} />
      </Box>
    );
  }

  if (!work) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2,
        }}
      >
        <Typography sx={{ fontSize: 12 }} color="text.secondary">
          Работа не найдена
        </Typography>
      </Box>
    );
  }

  const displayTitle = work.isDummy ? 'Общие материалы' : work.title;

  return (
    <Box
      sx={{
        height: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          height: 36,
          px: 1.5,
          flexShrink: 0,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Typography
          noWrap
          title={displayTitle}
          sx={{ flex: 1, minWidth: 0, fontSize: 12.5, fontWeight: 600 }}
        >
          {displayTitle}
        </Typography>

        {work.localPath && (
          <IconButton
            title="Открыть папку в системе"
            onClick={() => openPath(work.localPath!)}
          >
            <FolderOpenIcon sx={{ fontSize: 16 }} />
          </IconButton>
        )}
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <Box sx={{ pt: 1.25, pb: 2 }}>
          <SectionHeader
            title={`Файлы · ${files.length}`}
            action={
              <Button
                startIcon={<AttachFileIcon sx={{ fontSize: 15 }} />}
                onClick={handleAttachFiles}
              >
                Прикрепить
              </Button>
            }
          />
          {files.length === 0 ? (
            <EmptyNote text="Нет прикреплённых файлов" />
          ) : (
            files.map((file) => (
              <Row
                key={file.id}
                primary={file.filename}
                secondary={file.filePath}
                title={file.filePath}
                selected={isFileSelected(file)}
                onClick={() => selectItem({ kind: 'file', file })}
                end={
                  <>
                    <IconButton
                      title="Показать в папке"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.api.showItemInFolder(file.filePath);
                      }}
                    >
                      <FolderOpenIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                    <IconButton
                      title="Открыть в системе"
                      onClick={(e) => {
                        e.stopPropagation();
                        openPath(file.filePath);
                      }}
                    >
                      <OpenInNewIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                    <IconButton
                      color="error"
                      title="Удалить из списка"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFile(file);
                      }}
                    >
                      <DeleteIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </>
                }
              />
            ))
          )}

          <Box sx={{ mt: 2 }}>
            <SectionHeader
              title={`Ссылки · ${links.length}`}
              action={
                <Button
                  startIcon={<AddLinkIcon sx={{ fontSize: 15 }} />}
                  onClick={() => setLinkDialog(true)}
                >
                  Добавить
                </Button>
              }
            />
            {links.length === 0 ? (
              <EmptyNote text="Нет ссылок" />
            ) : (
              links.map((link) => (
                <Row
                  key={link.id}
                  primary={link.title}
                  secondary={link.url}
                  title={link.url}
                  selected={isLinkSelected(link)}
                  onClick={() => selectItem({ kind: 'link', link })}
                  end={
                    <>
                      <IconButton
                        title="Открыть в браузере"
                        onClick={(e) => {
                          e.stopPropagation();
                          openLink(link.url);
                        }}
                      >
                        <OpenInNewIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                      <IconButton
                        color="error"
                        title="Удалить ссылку"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteLink(link);
                        }}
                      >
                        <DeleteIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </>
                  }
                />
              ))
            )}
          </Box>

          {work.localPath && (
            <Box sx={{ mt: 2 }}>
              <SectionHeader
                title="Папка"
                action={
                  <>
                    <IconButton
                      title="Открыть в системе"
                      onClick={() => openPath(work.localPath!)}
                    >
                      <OpenInNewIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                    <IconButton
                      title={folderOpen ? 'Свернуть' : 'Показать содержимое'}
                      onClick={() => setFolderOpen((open) => !open)}
                    >
                      {folderOpen ? (
                        <ExpandLess sx={{ fontSize: 18 }} />
                      ) : (
                        <ExpandMore sx={{ fontSize: 18 }} />
                      )}
                    </IconButton>
                  </>
                }
              />
              <Typography
                noWrap
                title={work.localPath}
                sx={{
                  px: 1.5,
                  pb: 0.5,
                  fontSize: 11,
                  color: 'text.secondary',
                }}
              >
                {work.localPath}
              </Typography>
              <Collapse in={folderOpen} timeout="auto" unmountOnExit>
                {folderItems.length === 0 ? (
                  <EmptyNote text="Папка пуста или недоступна" />
                ) : (
                  <FolderTree
                    items={folderItems}
                    selectedPath={selectedPath}
                    onFileClick={handleFolderFileClick}
                  />
                )}
              </Collapse>
            </Box>
          )}
        </Box>
      </Box>

      <LinkFormDialog
        open={linkDialog}
        onClose={() => setLinkDialog(false)}
        onSubmit={handleCreateLink}
      />
    </Box>
  );
}
