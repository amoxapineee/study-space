import { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  CircularProgress,
  LinearProgress,
  Chip,
  TextField,
  MenuItem,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { AnalyticsData } from '../types/api';

interface AnalyticsDialogProps {
  open: boolean;
  onClose: () => void;
}

/** Карточка с одним показателем аналитики. */
function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <Box
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 1.5,
        p: 1.25,
        minWidth: 0,
      }}
    >
      <Typography
        sx={{
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'text.disabled',
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: 20,
          fontWeight: 600,
          lineHeight: 1.25,
          color: color ?? 'text.primary',
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

/** Заголовок раздела аналитики. */
function SectionTitle({ children }: { children: string }) {
  return (
    <Typography
      sx={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        color: 'text.secondary',
        mb: 0.5,
      }}
    >
      {children}
    </Typography>
  );
}

/** Popup общей аналитики и аналитики выбранного предмета. */
export function AnalyticsDialog({ open, onClose }: AnalyticsDialogProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | 'all'>('all');

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    // При каждом открытии начинаем с общей сводки.
    setSelectedSubjectId('all');

    window.api
      .getAnalytics()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : String(err));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  const totals = data?.totals;
  // Выбранный предмет фильтрует карточки, дедлайны и список работ.
  const selectedSubject =
    selectedSubjectId === 'all'
      ? null
      : (data?.subjects.find((subject) => subject.id === selectedSubjectId) ??
        null);
  const visibleSubjects = selectedSubject
    ? [selectedSubject]
    : (data?.subjects ?? []);
  const activeDeadlines = (data?.deadlines ?? [])
    .filter(
      (item) =>
        selectedSubjectId === 'all' || item.subjectId === selectedSubjectId,
    )
    .slice(0, 6);
  const visibleWorks = selectedSubject
    ? (data?.works ?? []).filter(
        (work) => work.subjectId === selectedSubject.id,
      )
    : [];
  const cards = !totals
    ? []
    : selectedSubject
      ? [
          { label: 'Работы', value: selectedSubject.works },
          {
            label: 'Выполнено',
            value: selectedSubject.done,
            color: 'success.main',
          },
          {
            label: 'Осталось',
            value: selectedSubject.remaining,
            color: selectedSubject.remaining > 0 ? 'warning.main' : undefined,
          },
          {
            label: 'Просрочено',
            value: selectedSubject.overdue,
            color: selectedSubject.overdue > 0 ? 'error.main' : undefined,
          },
          {
            label: 'Суммарный балл',
            value: selectedSubject.totalGrade,
            color: 'primary.main',
          },
        ]
      : [
          { label: 'Предметы', value: totals.subjects },
          { label: 'Работы', value: totals.works },
          { label: 'Выполнено', value: totals.done, color: 'success.main' },
          {
            label: 'Осталось',
            value: totals.remaining,
            color: totals.remaining > 0 ? 'warning.main' : undefined,
          },
          {
            label: 'Просрочено',
            value: totals.overdue,
            color: totals.overdue > 0 ? 'error.main' : undefined,
          },
        ];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          pb: 1,
        }}
      >
        Аналитика
        <Box sx={{ flex: 1 }} />
        <IconButton title="Закрыть" onClick={onClose}>
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ overflowX: 'hidden' }}>
        {loading && (
          <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress size={24} />
          </Box>
        )}

        {error && (
          <Typography sx={{ fontSize: 12 }} color="error.main">
            Не удалось загрузить аналитику: {error}
          </Typography>
        )}

        {!loading && !error && totals && data && (
          <>
            {data.subjects.length > 0 && (
              <TextField
                select
                size="small"
                label="Предмет"
                value={selectedSubjectId}
                onChange={(event) =>
                  setSelectedSubjectId(
                    event.target.value === 'all'
                      ? 'all'
                      : Number(event.target.value),
                  )
                }
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ minWidth: 220, mb: 1.5 }}
              >
                <MenuItem value="all">Все предметы</MenuItem>
                {data.subjects.map((subject) => (
                  <MenuItem key={subject.id} value={subject.id}>
                    {subject.title}
                  </MenuItem>
                ))}
              </TextField>
            )}

            {/* Сетка без горизонтального скролла: длинные заголовки обрезаются внутри колонок. */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                gap: 1,
              }}
            >
              {cards.map((card) => (
                <StatCard key={card.label} {...card} />
              ))}
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' },
                gap: 2.5,
                mt: 2.5,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <SectionTitle>
                  {selectedSubject ? 'Предмет' : 'По предметам'}
                </SectionTitle>

                {visibleSubjects.length === 0 ? (
                  <Typography
                    sx={{ py: 1.5, fontSize: 12 }}
                    color="text.secondary"
                  >
                    Нет предметов
                  </Typography>
                ) : (
                  visibleSubjects.map((subject) => (
                    <Box
                      key={subject.id}
                      sx={{
                        py: 1.1,
                        borderBottom: 1,
                        borderColor: 'divider',
                      }}
                    >
                      <Typography
                        noWrap
                        sx={{ fontSize: 12.5, fontWeight: 600, minWidth: 0 }}
                      >
                        {subject.title}
                      </Typography>

                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          mt: 0.75,
                        }}
                      >
                        <LinearProgress
                          variant="determinate"
                          color="success"
                          value={
                            subject.works > 0
                              ? (subject.done / subject.works) * 100
                              : 0
                          }
                          sx={{ flex: 1, height: 4, borderRadius: 2 }}
                        />
                        <Typography
                          sx={{
                            fontSize: 10.5,
                            color: 'text.secondary',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {subject.done}/{subject.works}
                        </Typography>
                        {subject.overdue > 0 && (
                          <Chip
                            size="small"
                            color="error"
                            label={`${subject.overdue} просроч.`}
                          />
                        )}
                        {subject.totalGrade > 0 && (
                          <Chip
                            size="small"
                            variant="outlined"
                            label={`сумма: ${subject.totalGrade}`}
                          />
                        )}
                      </Box>
                    </Box>
                  ))
                )}
              </Box>

              <Box sx={{ minWidth: 0 }}>
                <SectionTitle>Ближайшие дедлайны</SectionTitle>

                {activeDeadlines.length === 0 ? (
                  <Typography
                    sx={{ py: 1.5, fontSize: 12 }}
                    color="text.secondary"
                  >
                    Нет активных дедлайнов
                  </Typography>
                ) : (
                  activeDeadlines.map((item) => {
                    const deadline = new Date(item.deadline);
                    const overdue = deadline.getTime() < Date.now();

                    return (
                      <Box
                        key={item.id}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          py: 0.9,
                          borderBottom: 1,
                          borderColor: 'divider',
                        }}
                      >
                        <Box sx={{ minWidth: 36, textAlign: 'center' }}>
                          <Typography
                            sx={{
                              fontSize: 10,
                              color: 'text.disabled',
                              textTransform: 'uppercase',
                            }}
                          >
                            {deadline.toLocaleDateString('ru-RU', {
                              month: 'short',
                            })}
                          </Typography>
                          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                            {deadline.getDate()}
                          </Typography>
                        </Box>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography noWrap sx={{ fontSize: 12 }}>
                            {item.title}
                          </Typography>
                          <Typography
                            noWrap
                            sx={{ fontSize: 10.5, color: 'text.secondary' }}
                          >
                            {item.subjectTitle}
                          </Typography>
                        </Box>
                        {overdue && (
                          <Chip size="small" color="error" label="просроч." />
                        )}
                      </Box>
                    );
                  })
                )}
              </Box>
            </Box>

            {/* Подробный список работ имеет смысл только внутри выбранного предмета. */}
            {selectedSubject && (
              <Box sx={{ mt: 2.5, minWidth: 0 }}>
                <SectionTitle>Работы</SectionTitle>

                {visibleWorks.length === 0 ? (
                  <Typography
                    sx={{ py: 1.5, fontSize: 12 }}
                    color="text.secondary"
                  >
                    У предмета нет работ
                  </Typography>
                ) : (
                  visibleWorks.map((work) => {
                    const meta = [
                      work.deadline
                        ? `до ${new Date(work.deadline).toLocaleDateString('ru-RU')}`
                        : 'без дедлайна',
                      work.grade !== null
                        ? `оценка ${work.grade}`
                        : 'без оценки',
                    ].join(' · ');
                    const done = work.status === 'done';

                    return (
                      <Box
                        key={work.id}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          py: 0.9,
                          borderBottom: 1,
                          borderColor: 'divider',
                          minWidth: 0,
                        }}
                      >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography noWrap sx={{ fontSize: 12 }}>
                            {work.title}
                          </Typography>
                          <Typography
                            noWrap
                            sx={{ fontSize: 10.5, color: 'text.secondary' }}
                          >
                            {meta}
                          </Typography>
                        </Box>
                        <Chip
                          size="small"
                          label={done ? 'Выполнено' : 'В работе'}
                          color={done ? 'success' : 'default'}
                          variant={done ? 'filled' : 'outlined'}
                        />
                      </Box>
                    );
                  })
                )}
              </Box>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
