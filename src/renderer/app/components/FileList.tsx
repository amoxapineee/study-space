import {
  List, ListItem, ListItemIcon, ListItemText
} from '@mui/material';
import FolderIcon from '@mui/icons-material/Folder';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { File } from '../types/api';

interface FileListProps {
  items: File[];
}

export function FileList({ items }: FileListProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <List dense>
      {items.map(item => (
        <ListItem key={item.path}>
          <ListItemIcon>
            {item.isDirectory ? <FolderIcon /> : <InsertDriveFileIcon />}
          </ListItemIcon>
          <ListItemText primary={item.name} />
        </ListItem>
      ))}
    </List>
  );
}
