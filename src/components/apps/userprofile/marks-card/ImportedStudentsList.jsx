import React, { useCallback, useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client'; // for React 18
import PageContainer from '../../../container/PageContainer';
import Breadcrumb from '../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
  Button,
  Grid2 as Grid,
  Stack,
  Typography,
  TextField,
  IconButton,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
} from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '../../../../api/apiCall';
import BlankCard from '../../../shared/BlankCard';
import { IconFileImport } from '@tabler/icons';
import { Add, ArrowBack, Close, Delete, Details, Download, Edit } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import NoData from 'src/assets/NoData.jpg';
import { generateMarksCardPDF } from 'src/utils/pdf-utils/pdfUtils'; // make sure path is correct
import PrintMarksCardContent from './PrintMarksCardContent';

function ImportedStudentsList() {
  return (
    <PageContainer title="Student Exam List" description="this is Student Exam List page">
      <Breadcrumb
        title="Student Exam List"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <StudentsListComponent />
        </Grid>
      </Grid>
    </PageContainer>
  );
}
export default ImportedStudentsList;

function StudentsListComponent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fetchedExamList, setFetchedExamList] = useState([]);
  const [isNoRecord, setIsNoRecord] = useState(false);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const [printableData, setPrintableData] = useState(null);

  // console.log(hasMore);

  async function fetchImportedStudentsList(examId, page, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('examId', examId);

    try {
      // const response = await getBranchData(fd);
      const response = await hitApi('importMarks/import', 'getImportedStudentDetails', fd);
      console.log(response);

      if (response.data && Array.isArray(response.data)) {
        setFetchedExamList((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
        setHasMore(response.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchImportedStudentsList(id, currentPage, searchQuery);
  }, [id, currentPage, searchQuery, hasMore]);

  const lastSubjectRef = useCallback(
    (node) => {
      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          // console.log("Intersected");
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  const printRef = useRef();

  const handleDownload = async (studentId) => {
    const toastId = toast.loading('Printing...');
    const fd = new FormData();
    fd.append('id', studentId);
    const res = await hitApi('importMarks/import', 'getStudentMarksCard', fd);

    if (res.success) {
      const studentData = res.data[0];
      // render hidden component
      setPrintableData(studentData); // set state
      setTimeout(async () => {
        if (printRef.current) {
          await generateMarksCardPDF(printRef.current, `${studentData.studentName}-MarksSheet.pdf`);
        }
        toast.dismiss(toastId);
      }, 300); // short delay to let the DOM update
    } else {
      toast.error('Failed to fetch student data');
      toast.dismiss(toastId);
    }
  };

  // const bulkDownload = async () => {
  //   if (fetchedExamList.length === 0) return toast.error('No students to download');

  //   toast.loading('Downloading all marks cards...');

  //   for (const student of fetchedExamList) {
  //     const fd = new FormData();
  //     fd.append('id', student.id);
  //     const res = await hitApi('importMarks/import', 'getStudentMarksCard', fd);

  //     if (res.success) {
  //       const studentData = res.data[0];

  //       // Create a container to render the card temporarily
  //       const container = document.createElement('div');
  //       container.style.position = 'absolute';
  //       container.style.left = '-9999px';
  //       document.body.appendChild(container);

  //       const tempRef = document.createElement('div');
  //       container.appendChild(tempRef);

  //       const root = ReactDOM.createRoot(tempRef);
  //       root.render(<PrintMarksCardContent data={studentData} />);

  //       // Give React a moment to render before snapshot
  //       await new Promise((res) => setTimeout(res, 500));

  //       await generateMarksCardPDF(tempRef, `${studentData.studentName}-MarksSheet.pdf`);

  //       root.unmount();
  //       container.remove();
  //     } else {
  //       toast.error(`Failed to download ${student.studentName}`);
  //     }
  //   }

  //   toast.dismiss();
  //   toast.success('All PDFs downloaded');
  // };

  return (
    <Grid container mt={2} spacing={2} p={2}>
      <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
        <Stack direction={'row'} justifyContent={'space-between'} alignItems={'end'}>
          <Button
            onClick={() => {
              navigate(-1);
            }}
            color="success"
            startIcon={<ArrowBack />}
          >
            Go Back
          </Button>
          {/* <Button onClick={() => { navigate('/marks-card/multiple-marks-sheet-download/' + id) }} startIcon={<Download />} >Download All</Button> */}
          {/* <Button variant="outlined" startIcon={<Download />} onClick={bulkDownload}>Download All</Button> */}

          <TextField
            id=""
            onChange={(e) => {
              setHasMore(true);
              setCurrentPage(1);
              setSearchQuery(e.target.value);
            }}
            label="Search..."
          />
        </Stack>
      </Grid>
      {fetchedExamList.length > 0 && (
        <TableContainer component={Paper}>
          <Table
          // stickyHeader
          >
            <TableHead sx={{ background: '#5d87ff' }}>
              <TableRow>
                <TableCell>
                  <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                    Sl No
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                    Student
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography
                    textAlign={'center'}
                    variant="body1"
                    color="#ffffff"
                    fontWeight={'bold'}
                  >
                    Part 1
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography
                    textAlign={'center'}
                    variant="body1"
                    color="#ffffff"
                    fontWeight={'bold'}
                  >
                    Part 2
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                    Grand Total
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                    Percentage
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                    Result
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body1" color="#ffffff" fontWeight={'bold'}>
                    Download
                  </Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {fetchedExamList.map((row, idx) => {
                const part1 = JSON.parse(row.part1);
                const part2 = JSON.parse(row.part2);
                const total = JSON.parse(row.total);

                return (
                  <TableRow
                    ref={idx === fetchedExamList.length - 1 ? lastSubjectRef : null}
                    sx={{ backgroundColor: idx % 2 !== 0 ? '#ecf2ff' : 'white' }}
                    key={idx}
                  >
                    <TableCell>
                      <Typography variant="body1" color="initial">
                        {row.slNo}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" color="initial">
                        <strong>{row.studentName}</strong>
                        <br />
                        Roll: {row.rollNo}
                        <br />
                        Enrollment: {row.enrollmentNo}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Table size="small">
                        <TableBody>
                          <TableRow>
                            <TableCell>
                              <Typography variant="body1" color="initial">
                                {part1.l1Name}
                              </Typography>
                            </TableCell>
                            <TableCell align="left">
                              <Typography variant="body1" color="initial">
                                {part1.l1Total}
                              </Typography>
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>
                              <Typography variant="body1" color="initial">
                                {part1.l2Name}
                              </Typography>
                            </TableCell>
                            <TableCell align="left">
                              <Typography variant="body1" color="initial">
                                {part1.l2Total}
                              </Typography>
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>
                              <Typography variant="body1" color="initial">
                                <strong>Total</strong>
                              </Typography>
                            </TableCell>
                            <TableCell align="left">
                              <Typography variant="body1" color="initial">
                                <strong>{part1.total}</strong>
                              </Typography>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body1" color="initial"></Typography>
                      <Table size="small">
                        <TableBody>
                          {['s1', 's2', 's3', 's4'].map((s) => (
                            <TableRow key={s}>
                              <TableCell>
                                <Typography variant="body1" color="initial">
                                  {part2[`${s}Name`]}
                                </Typography>
                              </TableCell>
                              <TableCell align="right">
                                <Typography variant="body1" color="initial">
                                  {part2[`${s}Total`]}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                          <TableRow>
                            <TableCell>
                              <Typography variant="body1" color="initial">
                                <strong>Total</strong>
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body1" color="initial">
                                <strong>{part2.total}</strong>
                              </Typography>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body1" color="initial">
                        {total.grandTotal}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body1" color="initial">
                        {parseFloat(total.percentage).toFixed(2)}%
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body1" color="initial">
                        {total.result}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <IconButton aria-label="" onClick={() => handleDownload(row?.id)}>
                        {/* <IconButton aria-label="" onClick={() => { navigate('/marks-card/imported-student-list/print-marks-sheet/' + row?.id) }}> */}
                        <Download />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {loading && (
        <Grid
          item
          size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
          display={'flex'}
          justifyContent={'center'}
          alignItems={'center'}
        >
          {/* Loading... */}
          <CircularProgress sx={{ margin: 'auto' }} />
        </Grid>
      )}
      {!hasMore && (
        <Grid
          item
          size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
          display={'flex'}
          justifyContent={'center'}
          alignItems={'center'}
        >
          <Typography variant="body1" color="initial">
            No more record
          </Typography>
        </Grid>
      )}

      {isNoRecord && (
        <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={NoData} alt="" width={350} />
            <Typography variant="h1" color="initial">
              No Record Found.
            </Typography>
          </Stack>
        </Grid>
      )}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        {printableData && (
          <div ref={printRef}>
            <PrintMarksCardContent data={printableData} />
          </div>
        )}
      </div>
    </Grid>
  );
}
