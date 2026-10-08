import { Card, CardActionArea, CardContent, Typography, Box } from '@mui/material';
import { Link } from 'react-router-dom';

interface Subject {
  id: number;
  name: string;
  teacher: string | null;
  semester: string | null;
  color: string | null;
}

export function SubjectCard({ subject }: { subject: Subject }) {
  const color = subject.color ?? '#3b82f6';

  return (
    <Card
      sx={{
        height: '100%',
        bgcolor: color,
        background: `linear-gradient(135deg, ${color}22 0%, ${color}08 100%)`,
        borderLeft: `4px solid ${color}`,
        transition: 'transform 0.15s, box-shadow 0.15s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
    >
      <CardActionArea
        component={Link}
        to={`/subject/${subject.id}`}
        sx={{ height: '100%' }}
      >
        <CardContent>
          <Typography variant="h6" noWrap sx={{ fontWeight: 600 }}>
            {subject.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {subject.teacher ?? 'Без преподавателя'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {subject.semester ? `${subject.semester} семестр` : 'Семестр не указан'}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
