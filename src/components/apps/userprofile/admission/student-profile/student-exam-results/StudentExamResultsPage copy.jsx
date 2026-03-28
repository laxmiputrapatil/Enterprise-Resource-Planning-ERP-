import React, { useEffect, useState } from 'react';
import {
  Grid2 as Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Paper,
  Divider,
  Stack,
  CircularProgress,
} from '@mui/material';
import { useParams } from 'react-router';
import { hitApi } from '../../../../../../api/apiCall';
import { roundDecimal } from '../../../../../../utils/round-off/roundDeciaml';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';

const mId = 6;
const sId = 1;

function StudentExamResultsPage() {
  const { sid, eid } = useParams();
  const [fetchedBasicData, setFetchedBasicData] = useState({});
  const [fetchedData, setFetchedData] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [access, setAccess] = useState(null); // null = not loaded yet
  const [permissionsLoading, setPermissionsLoading] = useState(false);

  useEffect(() => {
    async function getAccessDetails() {
      setPermissionsLoading(true);
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      setPermissionsLoading(false);
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  useEffect(() => {
    async function fetchBasicDetails(stdId, enrId) {
      const fd = new FormData();
      fd.append('studentId', stdId);
      fd.append('enrollId', enrId);
      const res = await hitApi('admission/createAddmissionMain', 'getStudentDetailsAllInfo', fd);
      // console.log(res);

      if (res.success) {
        setFetchedBasicData(res.data[0]);
      } else {
        setFetchedBasicData(res.data[0]);
      }
    }
    sid && eid && fetchBasicDetails(sid, eid);
  }, [sid, eid]);

  useEffect(() => {
    async function getExamDetails(obj) {
      console.log(obj);
      setDataLoading(true);
      const fd = new FormData();
      fd.append('section', obj?.section_id);
      fd.append('class', obj?.class_id);
      fd.append('centerBranch', obj?.branch_id);
      fd.append('studentId', sid);
      // fd.forEach((v, k) => console.log(k, v));
      const res = await hitApi('exam/examCurl', 'getStudentExamDetails', fd);
      console.log(res);
      if (res.success) {
        setFetchedData(res.data);
        setDataLoading(false);
      } else {
        setFetchedData(res.data);
        setDataLoading(false);
      }
    }
    if (Object.keys(fetchedBasicData).length > 0) {
      getExamDetails(fetchedBasicData);
    }
  }, [fetchedBasicData]);

  // Loading For Accesss Fetching
  if (permissionsLoading || dataLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  // No Permission
  if ((!permissionsLoading || !dataLoading) && !Boolean(Number(access?.is_view))) {
    return (
      <Grid size={{ xs: 12 }}>
        <Stack alignItems="center" justifyContent="center">
          <img src={accessDenied} alt="" />
          <Typography variant="h1" color="error">
            Access Denied
          </Typography>
        </Stack>
      </Grid>
    );
  }

  return (
    <Grid container spacing={3}>
      {/* No Permission */}
      {!permissionsLoading && !dataLoading && access?.is_view === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {!permissionsLoading && !dataLoading && access?.is_view === '1' && (
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <ExamResultsList results={fetchedData} />
        </Grid>
      )}
      {/* No Data Message */}
      {!dataLoading && fetchedData?.length === 0 && access?.is_view === '1' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={NoData} alt="" width={350} />
            <Typography variant="h1" color="initial">
              No Record Found.
            </Typography>
          </Stack>
        </Grid>
      )}
    </Grid>
  );
}

export default StudentExamResultsPage;

const ExamResultsList = ({ results }) => {
  return (
    <Box>
      {results?.map((result, idx) => {
        const subjects = JSON.parse(result.sub_and_marks); // Parse JSON string
        return (
          <Paper key={result.id || idx} sx={{ p: 3, mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              Exam: {result.examName}
              {/* ({result.examStatus})  */} ( {result?.startDate.split('-').reverse().join('-')} )
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Total marks: <strong>{result.totalMarks}</strong> | Obtained marks:{' '}
              <strong>{result.obtainedMarks}</strong>
              {/* | Grade:{' '}
              <strong>
                <span
                  style={{
                    color: `${result.grade === 'F (Fail)' ? 'red' : '#000000'}`,
                  }}
                >
                  {result.grade}
                </span>
              </strong> */}
              {/* | Percentage: <strong>{roundDecimal(result.percentage)}%</strong> */}
            </Typography>
            <Divider sx={{ my: 2 }} />

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow
                    sx={{
                      // bgcolor: '#5d87ff'
                      // bgcolor: `${result.grade === 'F (Fail)' ? 'red' : '#5d87ff'}`,
                      bgcolor: `${'#5d87ff'}`,
                    }}
                  >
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
                  {subjects.map((subject, idx) => (
                    <TableRow
                      sx={{
                        bgcolor: idx % 2 !== 0 ? '#ecf2ff' : '#FFFFFF',
                        // idx % 2 !== 0
                        //   ? result.grade === 'F (Fail)'
                        //     ? '#FDEDE8'
                        //     : '#ecf2ff'
                        //   : '#FFFFFF',
                      }}
                      key={subject.subject}
                    >
                      <TableCell>
                        <Typography variant="body1" color="#000000">
                          {idx + 1}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" color="#000000">
                          {subject.subjectName}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" color="#000000">
                          {subject.marks}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" color="#000000">
                          {subject.minMarks}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" color="#000000">
                          {subject.obtainedMarks}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        );
      })}
    </Box>
  );
};
