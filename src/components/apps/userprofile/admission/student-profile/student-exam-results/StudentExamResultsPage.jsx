import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid2 as Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Button,
} from '@mui/material';
import { useState } from 'react';
import { useExamResults } from './useExamResults';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import WarningIcon from '@mui/icons-material/Warning';
import VisibilityIcon from '@mui/icons-material/Visibility';
import "./StudentExamResultsPage.css"



export default function StudentExamResultsPage() {
  const { permissions, examData, permissionsLoading, dataLoading } = useExamResults();
  const [selectedExamId, setSelectedExamId] = useState('all');

  if (permissionsLoading || dataLoading) {
    return <LoadingSpinner />;
  }

  if (permissions?.is_view === '0') {
    return <AccessDenied />;
  }

  if (!Array.isArray(examData) || examData.length === 0) {
    return <NoDataFound />;
  }

  const filteredData =
    selectedExamId === 'all'
      ? examData
      : examData.filter((exam) => String(exam.examId) === String(selectedExamId));

  const performanceData = calculatePerformanceData(filteredData);

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, lg: 8 }}>
        <Box mb={3}>
          <FormControl fullWidth>
            <InputLabel>Filter by Exam</InputLabel>
            <Select
              value={selectedExamId}
              label="Filter by Exam"
              onChange={(e) => setSelectedExamId(e.target.value)}
            >
              <MenuItem value="all">All Exams (Overall Performance)</MenuItem>
              {examData.map((exam) => (
                <MenuItem key={exam.examId} value={exam.examId}>
                  {exam.examName} - {safeDate(exam.startDate)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <ExamResultsList results={filteredData} onViewExam={(id) => setSelectedExamId(String(id))} />
      </Grid>

      <Grid size={{ xs: 12, lg: 4 }}>
        <StudentOverview
          performanceData={performanceData}
          examCount={filteredData.length}
          isFiltered={selectedExamId !== 'all'}
        />
      </Grid>
    </Grid>
  );
}

/** -------------------- Utils -------------------- **/

const GREEN = '#2e7d32';
const YELLOW = '#fbc02d';
const RED = '#d32f2f';

const safeNumber = (n, fallback = 0) => {
  const x = Number(n);
  return Number.isFinite(x) ? x : fallback;
};

const clamp100 = (v) => Math.min(100, Math.max(0, v));
const roundPct = (v) => Math.round(clamp100(safeNumber(v)));

const safeDate = (isoLike) => {
  if (!isoLike || typeof isoLike !== 'string') return '-';
  const parts = isoLike.split('-');
  return parts.length === 3 ? parts.reverse().join('-') : isoLike;
};

/** Calculate performance metrics for all subjects (safe, no NaN) */
const calculatePerformanceData = (examData) => {
  const subjectPerformance = {};

  (examData || []).forEach((exam) => {
    let subjects = [];
    try {
      subjects = JSON.parse(exam.sub_and_marks) || [];
    } catch {
      subjects = [];
    }

    subjects.forEach((subject) => {
      const maxMarks = safeNumber(subject.marks, 0);
      const obtained = safeNumber(subject.obtainedMarks, 0);
      const pct = maxMarks > 0 ? clamp100((obtained / maxMarks) * 100) : 0;
      const name = subject.subjectName || subject.subject || 'Unknown';

      if (!subjectPerformance[name]) {
        subjectPerformance[name] = {
          totalPercentage: 0,
          count: 0,
          totalObtained: 0,
          totalMax: 0,
        };
      }
      subjectPerformance[name].totalPercentage += pct;
      subjectPerformance[name].count += 1;
      subjectPerformance[name].totalObtained += obtained;
      subjectPerformance[name].totalMax += maxMarks;
    });
  });

  const subjects = Object.keys(subjectPerformance).map((subjectName) => {
    const data = subjectPerformance[subjectName];
    const avgPercentage = data.count > 0 ? data.totalPercentage / data.count : 0;

    return {
      name: subjectName,
      averagePercentage: clamp100(avgPercentage),
      totalObtained: safeNumber(data.totalObtained, 0),
      totalMax: safeNumber(data.totalMax, 0),
      examCount: safeNumber(data.count, 0),
    };
  });

  subjects.sort((a, b) => b.averagePercentage - a.averagePercentage);

  const overallPercentage =
    subjects.length > 0
      ? subjects.reduce((sum, s) => sum + s.averagePercentage, 0) / subjects.length
      : 0;

  const strongest = subjects.length > 0 ? subjects[0] : null;
  const weakest = subjects.length > 0 ? subjects[subjects.length - 1] : null;

  return {
    subjects,
    overallPercentage: clamp100(overallPercentage),
    strongest,
    weakest,
  };
};

/** Use ONLY green, yellow, red for status */
const getPerformanceStatus = (percentage, isStrongest, isWeakest) => {
  const pct = clamp100(safeNumber(percentage, 0));

  if (isStrongest) return { label: 'Strongest', color: GREEN };
  if (isWeakest) return { label: 'Needs Focus', color: RED };

  if (pct >= 85) return { label: 'Excellent', color: GREEN };
  if (pct >= 50) return { label: 'Average', color: YELLOW };
  return { label: 'Poor', color: RED };
};

const getOverallLevel = (percentage) => {
  const pct = clamp100(safeNumber(percentage, 0));
  if (pct >= 85) return { label: 'Excellent', color: GREEN };
  if (pct >= 50) return { label: 'Average', color: YELLOW };
  return { label: 'Needs Improvement', color: RED };
};

/** A clean circular progress with center label and a background track */
const RadialProgress = ({
  value = 0,
  size = 96,
  thickness = 6,
  color = '#1976d2',
  trackColor = '#e0e0e0',
  labelSecondary,
}) => {
  const pct = clamp100(safeNumber(value, 0));

  return (
    <Box position="relative" display="inline-flex">
      {/* Track */}
      <CircularProgress
        variant="determinate"
        value={100}
        size={size}
        thickness={thickness}
        sx={{ color: trackColor }}
      />
      {/* Foreground */}
      <CircularProgress
        variant="determinate"
        value={pct}
        size={size}
        thickness={thickness}
        sx={{
          color,
          position: 'absolute',
          left: 0,
        }}
      />
      {/* Center labels */}
      <Box
        sx={{
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          textAlign: 'center',
          px: 1,
        }}
      >
        <Typography variant="subtitle1" fontWeight="bold" lineHeight={1}>
          {roundPct(pct)}%
        </Typography>
        {labelSecondary && (
          <Typography variant="caption" color="text.secondary">
            {labelSecondary}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

/** -------------------- Right-side: Student Overview -------------------- **/
const StudentOverview = ({ performanceData, examCount, isFiltered }) => {
  const { subjects, overallPercentage, strongest, weakest } = performanceData;
  const overallLevel = getOverallLevel(overallPercentage);

  return (
    <Stack spacing={3}>
      {/* Overall Performance */}
      <Card elevation={3}>
        <CardContent>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            {isFiltered ? 'Exam Performance' : 'Overall Performance'}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" mb={2}>
            Based on {examCount} exam{examCount > 1 ? 's' : ''}
          </Typography>

          <Box display="flex" justifyContent="center" alignItems="center" my={2}>
            <RadialProgress
              value={overallPercentage}
              size={120}
              thickness={6}
              color={overallLevel.color}
            />
          </Box>

          <Box textAlign="center">
            <Chip
              label={overallLevel.label}
              sx={{
                bgcolor: overallLevel.color,
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '0.9rem',
              }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Subject-wise Circular Progress Grid */}
      <Card elevation={3}>
        <CardContent>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            Subject Performance
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" mb={2}>
            Aggregated scores across all exams
          </Typography>

          {subjects.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No subject scores available.
            </Typography>
          ) : (
            <Box
              sx={{

                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 2,
              }}
            >
              {subjects.map((subject) => {
                const isStrongest = strongest && subject.name === strongest.name;
                const isWeakest = weakest && subject.name === weakest.name;
                const status = getPerformanceStatus(
                  subject.averagePercentage,
                  isStrongest,
                  isWeakest
                );

                return (
                  <Box
                    key={subject.name}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      p: 1.25,
                      borderRadius: 2,
                      bgcolor: '#fafafa',
                      border: '1px solid #eee',
                    }}
                  >
                    <RadialProgress
                      value={subject.averagePercentage}
                      size={86}
                      thickness={5}
                      color={status.color}
                      // labelSecondary={subject.name}
                    />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                        <Typography variant="body2" fontWeight={700} noWrap>
                          {subject.name}
                        </Typography>
                        {isStrongest && <EmojiEventsIcon sx={{ fontSize: 16, color: GREEN }} />}
                        {isWeakest && <WarningIcon sx={{ fontSize: 16, color: RED }} />}
                      </Box>

                      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                        <Chip
                          label={status.label}
                          size="small"
                          sx={{
                            bgcolor: status.color,
                            color: '#fff',
                            fontWeight: 'bold',
                            fontSize: '0.7rem',
                            height: 20,
                          }}
                        />
                        <Typography variant="body2" fontWeight="bold" color={status.color}>
                          {roundPct(subject.averagePercentage)}%
                        </Typography>
                      </Box>

                      <Typography variant="caption" color="text.secondary" display="block">
                        {safeNumber(subject.totalObtained)}/{safeNumber(subject.totalMax)} marks •{' '}
                        {safeNumber(subject.examCount)} exam
                        {safeNumber(subject.examCount) > 1 ? 's' : ''}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Insights & Recommendations */}
      <Card elevation={3}>
        <CardContent>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            Performance Summary
          </Typography>

          {/* Strongest Subject */}
          {strongest && (
            <Box mt={2} p={2} sx={{ bgcolor: '#e8f5e9', borderRadius: 2 }}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <EmojiEventsIcon sx={{ color: GREEN, fontSize: 22 }} />
                <Typography variant="subtitle2" fontWeight="bold" color={GREEN}>
                  Strongest Subject
                </Typography>
              </Box>
              <Typography variant="body2" ml={4}>
                <strong>{strongest.name}</strong> with {roundPct(strongest.averagePercentage)}% average
              </Typography>
            </Box>
          )}

          {/* Weakest Subject */}
          {weakest && (
            <Box mt={2} p={2} sx={{ bgcolor: '#ffebee', borderRadius: 2 }}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <WarningIcon sx={{ color: RED, fontSize: 22 }} />
                <Typography variant="subtitle2" fontWeight="bold" color={RED}>
                  Needs Attention
                </Typography>
              </Box>
              <Typography variant="body2" ml={4}>
                <strong>{weakest.name}</strong> with {roundPct(weakest.averagePercentage)}% average
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

    </Stack>
  );
};

/** -------------------- Supporting Components -------------------- **/

const LoadingSpinner = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
    <CircularProgress />
  </Box>
);

const AccessDenied = () => (
  <Grid size={{ xs: 12 }}>
    <Stack alignItems="center" justifyContent="center">
      <img src={accessDenied} alt="Access Denied" />
      <Typography variant="h1" color="error">
        Access Denied
      </Typography>
    </Stack>
  </Grid>
);

const NoDataFound = () => (
  <Grid size={{ xs: 12, md: 12, lg: 12 }}>
    <Stack alignItems={'center'} justifyContent={'center'}>
      <img src={NoData} alt="No Data" width={350} />
      <Typography variant="h1" color="initial">
        No Record Found.
      </Typography>
    </Stack>
  </Grid>
);

/** Left side list with "View" button on the right */
const ExamResultsList = ({ results, onViewExam }) => {
  return (
    <Box>
      {(results || []).map((result, idx) => {
        let subjects = [];
        try {
          subjects = JSON.parse(result.sub_and_marks) || [];
        } catch {
          subjects = [];
        }

        return (
          <Paper key={result.id || idx} sx={{ p: 3, mb: 4 }} elevation={2}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ m: 0 }}>
                Exam: {result.examName} ({safeDate(result?.startDate)})
              </Typography>

              <Button
                variant="outlined"
                startIcon={<VisibilityIcon sx={{ fontSize: { xs: 16, sm: 18 } }} />}
                onClick={() => onViewExam(result.examId)}
                sx={{
                  whiteSpace: 'nowrap',
                  fontSize: { xs: '0.7rem', sm: '0.85rem' }, // smaller text on mobile
                  px: { xs: 1, sm: 2 }, // reduce horizontal padding on mobile
                  py: { xs: 0.3, sm: 0.5 }, // reduce vertical padding on mobile
                  minHeight: { xs: 28, sm: 36 }, // smaller height on mobile
                }}
              >
                View
              </Button>

            </Box>

            <Typography variant="body2" color="text.secondary">
              Total marks: <strong>{safeNumber(result.totalMarks)}</strong> | Obtained marks:{' '}
              <strong>{safeNumber(result.obtainedMarks)}</strong>
            </Typography>
            <Divider sx={{ my: 2 }} />

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#5d87ff' }}>
                    <TableCell>
                      <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                        #
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                        Subject
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                        Max Marks
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                        Min Marks
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                        Obtained
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {subjects.map((subject, i) => {
                    const name = subject.subjectName || subject.subject || 'Unknown';
                    return (
                      <TableRow
                        sx={{
                          bgcolor: i % 2 !== 0 ? '#ecf2ff' : '#FFFFFF',
                        }}
                        key={`${name}-${i}`}
                      >
                        <TableCell>
                          <Typography variant="body1" color="#000000">
                            {i + 1}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body1" color="#000000">
                            {name}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body1" color="#000000">
                            {safeNumber(subject.marks)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body1" color="#000000">
                            {safeNumber(subject.minMarks)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body1" color="#000000">
                          {subject.obtainedMarks === "Absent" ? "Absent" : safeNumber(subject.obtainedMarks)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        );
      })}
    </Box>
  );
};
