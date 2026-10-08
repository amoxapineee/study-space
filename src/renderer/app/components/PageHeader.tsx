import { AppBar, Toolbar, Typography, IconButton, Box } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  showBack?: boolean;
  actions?: ReactNode;
}

export function PageHeader({ title, showBack = false, actions }: PageHeaderProps) {
  const navigate = useNavigate();

  return (
    <AppBar position="static" color="default" elevation={1}>
      <Toolbar>
        {showBack && (
          <IconButton
            edge="start"
            onClick={() => navigate(-1)}
            sx={{ mr: 1 }}
            aria-label="Назад"
          >
            <ArrowBackIcon />
          </IconButton>
        )}
        <Typography variant="h6" sx={{ flexGrow: 1 }} noWrap>
          {title}
        </Typography>
        {actions && <Box sx={{ display: 'flex', gap: 1 }}>{actions}</Box>}
      </Toolbar>
    </AppBar>
  );
}
