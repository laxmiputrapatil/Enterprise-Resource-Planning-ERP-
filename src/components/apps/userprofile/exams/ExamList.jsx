import React, { useEffect, useState } from 'react';
import { hitApi } from '../../../../api/apiCall';
import {
  Box,
  Button,
  CardContent,
  CircularProgress,
  Modal,
  Stack,
  Typography,
  MenuItem,
  FormControl,
  Tooltip,
  IconButton,
  TextField,
  TableContainer,
  Table,
  TableBody,
  TableRow,
  TableCell,
  List,
  Select,
} from '@mui/material';
import { Add, Close, Delete, Download, Edit, ListAlt, Route } from '@mui/icons-material';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import Grid from '@mui/material/Grid2';
import BlankCard from '../../../shared/BlankCard';
import CustomFormLabel from '../../../forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../../forms/theme-elements/CustomSelect';
import { hitApi2 } from '../../../../api/apiCall2';
import { buttonStyle } from '../../../../utils/buttonStyle';

const data = [
  "Invalid mark 'COC' for student Roll 2024115 in subject 4.",
  "Invalid mark 'ab' for student Roll 2024121 in subject 4.",
  "Invalid mark 'ab' for student Roll 2024132 in subject 2.",
  "Invalid mark 'ab' for student Roll 2024171 in subject 1.",
  "Invalid mark 'ab' for student Roll 2024223 in subject 1.",
  'Student Not found for student Roll 2024246.',
  "Invalid mark 'COC' for student Roll 2024312 in subject 4.",
  "Invalid mark 'ab' for student Roll 2024321 in subject 4.",
  "Invalid mark 'ab' for student Roll 2024413 in subject 4.",
  "Invalid mark 'ab' for student Roll 2024441 in subject 1.",
  "Invalid mark 'ab' for student Roll 2024441 in subject 4.",
  "Invalid mark 'ab' for student Roll 2024443 in subject 4.",
];

const ExamList = () => {
  const navigate = useNavigate();
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [branch] = useState(localStorage.getItem('currentBranchId'));
  const [loading, setLoading] = useState(false);
  const [exams, setExams] = useState([]);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [uploadedErrors, setUploadedErrors] = useState([]);

  useEffect(() => {
    fetchClasses();
    fetchExamList();
  }, []);

  useEffect(() => {
    fetchSections(selectedClass);
    setSelectedSection('');
  }, [selectedClass]);

  useEffect(() => {
    fetchExamList();
  }, [selectedClass, selectedSection]);

  async function fetchClasses() {
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('branch', branch);
    fd.append('token', token);

    try {
      const response = await hitApi('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
      if (response?.data) {
        setClasses(response.data);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  }

  async function fetchSections(classId) {
    if (!classId) return;
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('branch[]', branch);
    fd.append('token', token);
    fd.append('class[]', classId);

    try {
      const response = await hitApi(
        'multiple/getMultipleDetails',
        'getMultipleSectionDetailsOnChangeOfBranch',
        fd,
      );
      // console.log(response);
      if (response?.data) {
        setSections(response.data);
      }
    } catch (error) {
      console.error('Error fetching sections:', error);
    }
  }

  async function fetchExamList() {
    setLoading(true);
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branch);
    if (selectedClass) fd.append('class', selectedClass);
    if (selectedSection) fd.append('section', selectedSection);
    try {
      const response = await hitApi('exam_master/exam', 'getExamDetails', fd);
      // console.log(response);
      setExams(response?.data ?? []);
    } catch (error) {
      console.error('Error fetching exam data:', error);
      setExams([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchExamList();
  }, []);

  async function handleDeleteConfig(examId) {
    const fd = new FormData();

    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', examId);

    console.log('Deleting examId :', examId);

    try {
      const response = await hitApi('exam_master/exam', 'deleteExam', fd);
      console.log('Delete Response:', response);
      if (response.success) {
        toast.success(response.message);
        fetchExamList();
      } else {
        if (response.messages?.length > 0) {
          response.messages.forEach((ele) => toast.error(ele));
        } else {
          toast.error(response.message);
        }
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  }

  async function downloadStudentCSV(examId) {
    const fd = new FormData();
    fd.append('examId', examId);

    try {
      const response = await hitApi('exam_master/exam', 'getStudentDetails', fd);
      const allData = response.data;
      // console.log(allData);

      const paperDetailsRaw = allData.paperDetails;
      if (!paperDetailsRaw) {
        throw new Error('paperDetails is missing from the API response');
      }

      const paperDetails = JSON.parse(paperDetailsRaw);
      const subjectNames = paperDetails.map((p) => p.subjectName);

      // Set header row: student_id, studentName, <subjectNames>
      let csvRows = [['roll', 'studentName', ...subjectNames]];

      // For Time being Commented off

      for (let key in allData) {
        if (key === 'paperDetails') continue;

        const student = allData[key];
        if (student.studentName && student.roll) {
          // Fill with empty strings or actual marks if available
          const subjectValues = subjectNames.map(() => ''); // leave marks empty for now
          // csvRows.push([student.student_id, student.roll, student.studentName, ...subjectValues]);
          csvRows.push([student.roll, student.studentName, ...subjectValues]);
        }
      }

      // Convert array of arrays into CSV text
      const csvContent = csvRows
        .map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(','))
        .join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      // link.download = 'students_with_subject_columns.csv';
      link.download = `${response?.data[0]?.examName}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('❌ Failed to download:', error);
    }
  }

  async function handleImportStudents(examId, csvFiles) {
    setUploadedErrors(null);
    const fd = new FormData();
    fd.append('examId', examId);
    fd.append('file', csvFiles);
    fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi2('exam_master/exam', 'importMarks', fd);
    console.log(res);
    if (res.success) {
      toast.success(res.message);
      setShowImportModal(false);
    } else {
      setUploadedErrors(res.data);
      setShowImportModal(false);
      toast.error(res.message);
    }
  }

  return (
    <>
      <Grid container spacing={1}>
        {uploadedErrors?.length !== 0 && (
          <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
            <TableContainer
              sx={{
                position: 'relative',
                maxHeight: 200,
                overflowY: 'auto',
                scrollbarWidth: 'none',
                my: 2,
              }}
            >
              {/* Sticky Delete Button */}
              <Box
                sx={{
                  position: 'sticky',
                  top: 0,
                  right: 0,
                  zIndex: 2,
                  display: 'flex',
                  justifyContent: 'flex-end',
                  //   backgroundColor: 'white', // prevent overlap with table rows
                  p: 1, // optional padding
                }}
              >
                <Tooltip title="Clear List">
                  <IconButton
                    onClick={() => {
                      setUploadedErrors([]);
                    }}
                    color="error"
                  >
                    <Close />
                  </IconButton>
                </Tooltip>
              </Box>

              {/* Table and Rows */}
              <Table>
                <TableBody>
                  {uploadedErrors?.map((ele, idx) => (
                    <TableRow sx={{ bgcolor: idx % 2 !== 0 ? '#FDEDE8' : '#fff' }} key={idx}>
                      <TableCell sx={{ borderBottom: 'none' }}>
                        <Typography variant="body1" color="red">
                          {idx + 1}. {ele}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        )}
        {/* Left-aligned filters */}
        <Grid size={{ xs: 12, md: 12, lg: 6 }}>
          <Stack
            sx={{
              flexDirection: { xs: 'column', md: 'row', lg: 'row' },
            }}
            gap={2}
          >
            <FormControl size="small" sx={{ minWidth: 200 }}>
              {/* <CustomFormLabel>Select Class</CustomFormLabel> */}
              <Select
                size="small"
                value={selectedClass}
                fullWidth
                variant="outlined"
                displayEmpty
                onChange={(e) => setSelectedClass(e.target.value)}
              >
                <MenuItem value="" disabled>
                  Select a Class
                </MenuItem>
                {classes.map((cls) => (
                  <MenuItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 200 }}>
              {/* <CustomFormLabel>Select Section</CustomFormLabel> */}
              <Select
                size="small"
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                disabled={!selectedClass}
                fullWidth
                variant="outlined"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Select Section
                </MenuItem>
                {sections.map((sec) => (
                  <MenuItem key={sec.key} value={sec.key}>
                    {sec.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Grid>

        {/* Right-aligned Add Button */}
        <Grid sx={{ display: 'flex', justifyContent: 'flex-end' }} size={{ xs: 12, md: 12, lg: 6 }}>
          <Button
            onClick={() => navigate('/add-exam')}
            startIcon={<Add />}
            variant="text"
            color="primary"
          >
            Add
          </Button>
        </Grid>

        {loading ? (
          <Box display="flex" justifyContent="center" width="100%">
            <CircularProgress />
          </Box>
        ) : exams.length > 0 ? (
          exams.map((exam) => (
            <Grid
              key={exam.id}
              sx={{
                '&:hover': {
                  backgroundColor: '#f0f0f0',
                  cursor: 'pointer',
                  transform: 'scale(1.02)',
                  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                },
                transition: 'all 0.2s ease',
              }}
              size={{ xs: 12, md: 12, lg: 12 }}
            >
              <Box>
                <BlankCard>
                  <CardContent
                    sx={{
                      pt: { xs: '20px', sm: '24px', lg: '24px' }, // 10px padding-top only on xs
                      pr: { xs: '20px', sm: '24px', lg: '24px' }, // same for right
                      pb: { xs: '10px !important', sm: '24px', lg: '24px !important' }, // override padding-bottom on xs only
                      pl: { xs: '20px', sm: '24px', lg: '24px' }, // same for left
                    }}
                  >
                    <Stack
                      direction={{ xs: 'column', md: 'row' }}
                      spacing={2}
                      alignItems={{ xs: 'stretch', md: 'center' }}
                      justifyContent="space-between"
                    >
                      {/* Exam Info Section */}
                      <Box width={{ xs: '100%', md: 'auto' }}>
                        <Typography variant="h6" textOverflow="ellipsis" noWrap>
                          {exam.name || 'N/A'}
                        </Typography>
                        <Typography
                          variant="caption"
                          noWrap
                          textOverflow="ellipsis"
                          display="block"
                        >
                          {exam.className || 'N/A'}
                        </Typography>
                        <Typography
                          variant="caption"
                          noWrap
                          textOverflow="ellipsis"
                          display="block"
                        >
                          {exam.sectionNames || 'N/A'}
                        </Typography>
                      </Box>

                      {/* Action Buttons Section */}
                      <Stack
                        direction={{ xs: 'column', md: 'row' }} // ✅ Stack vertically on mobile
                        spacing={1}
                        width={{ xs: '100%', md: 'auto' }}
                        ml={{ md: 'auto' }}
                      >
                        <Tooltip title="Exam List in Detail">
                          <IconButton
                            color="primary"
                            aria-label=""
                            onClick={() => {
                              navigate('/detailed-exam-list/' + exam.id);
                            }}
                            sx={{ alignSelf: { xs: 'flex-end', md: 'center' } }}
                          >
                            <ListAlt />
                          </IconButton>
                        </Tooltip>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', md: 'row' },
                            alignItems: { xs: 'stretch', md: 'center' },
                            justifyContent: 'center',
                            width: { xs: '100%', md: 'auto' },
                            mt: { xs: 2, md: 0 },
                            gap: { xs: 1.5, md: 0 },
                          }}
                        >
                          <Box
                            sx={{
                              display: { xs: 'block', md: 'none' },
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                            }}
                          />
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="center"
                            width="100%"
                            spacing={0}
                          >
                            <Box sx={{ flex: 1 }}>
                              <Button
                                startIcon={<Download />}
                                color="info"
                                fullWidth
                                onClick={() => {
                                  setSelectedRow(exam);
                                  setShowImportModal(true);
                                }}
                                sx={{ ...buttonStyle, width: { md: 'auto' } }}
                              >
                                Import
                              </Button>
                            </Box>

                            <Box
                              sx={{
                                display: { xs: 'none', md: 'flex' },
                                width: '1px',
                                height: { xs: 'auto', md: '24px' },
                                backgroundColor: 'rgba(0,0,0,0.2)',
                                mx: { xs: 0.5, md: 1.5 },
                                alignSelf: { xs: 'stretch', md: 'center' },
                              }}
                            />
                            <Box sx={{ flex: 1 }}>
                              <Button
                                color="warning"
                                fullWidth
                                onClick={() => navigate(`/marks-entry/${exam.id}`)}
                                sx={{ ...buttonStyle, width: { md: 'auto' } }}
                              >
                                Marks
                              </Button>
                            </Box>
                          </Stack>

                          <Box
                            sx={{
                              display: { xs: 'none', md: 'block' },
                              width: '1px',
                              height: '24px',
                              backgroundColor: 'rgba(0,0,0,0.2)',
                              mx: 1.5,
                            }}
                          />
                          <Box
                            sx={{
                              display: { xs: 'block', md: 'none' },
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                            }}
                          />
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="center"
                            width="100%"
                            spacing={0}
                          >
                            <Box sx={{ flex: 1 }}>
                              <Button
                                fullWidth
                                color="primary"
                                startIcon={<Edit />}
                                onClick={() => navigate(`/add-exam/${exam.id}`)}
                                sx={{
                                  ...buttonStyle,
                                  width: { md: 'auto' },
                                }}
                              >
                                Edit
                              </Button>
                            </Box>

                            <Box
                              sx={{
                                display: { xs: 'none', md: 'flex' },
                                width: '1px',
                                height: { xs: 'none', md: '24px' },
                                backgroundColor: 'rgba(0,0,0,0.2)',
                                mx: { md: 1.5 },
                                alignSelf: { xs: 'stretch', md: 'center' },
                              }}
                            />

                            <Box sx={{ flex: 1 }}>
                              <Button
                                fullWidth
                                color="error"
                                startIcon={<Delete />}
                                onClick={() => {
                                  setSelectedRow(exam);
                                  setDeleteModal(true);
                                }}
                                sx={{
                                  ...buttonStyle,
                                  width: { md: 'auto' },
                                }}
                              >
                                Delete
                              </Button>
                            </Box>
                          </Stack>
                        </Box>
                      </Stack>
                    </Stack>
                  </CardContent>
                </BlankCard>
              </Box>
            </Grid>
          ))
        ) : (
          <Grid size={{ xs: 12 }}>
            <Typography variant="body1" textAlign="center" width="100%">
              No exams found.
            </Typography>
          </Grid>
        )}
      </Grid>

      {/* Import Modal */}
      <Modal
        open={showImportModal}
        onClose={() => {
          setShowImportModal(false);
          setSelectedRow(null);
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 400,
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            border: 'none',
            outline: 'none',
          }}
        >
          <Typography variant="h6" color="black">
            Import Exam
            <Tooltip title="Download Sample CSV file">
              <IconButton
                aria-label=""
                onClick={() => {
                  downloadStudentCSV(selectedRow.id);
                }}
              >
                <Download />
              </IconButton>
            </Tooltip>
          </Typography>
          <TextField
            margin="normal"
            type="file"
            onChange={(e) => setCsvFile(e.target.files[0])}
            label="Select Csv File"
            inputProps={{ accept: '.csv' }}
            InputLabelProps={{ shrink: true }}
          />
          <Button
            onClick={() => {
              handleImportStudents(selectedRow.id, csvFile);
            }}
            sx={{ float: 'right', marginTop: '1rem' }}
            disabled={!csvFile || !csvFile.name.endsWith('.csv')}
            startIcon={<Download />}
          >
            Import CSV
          </Button>
        </Box>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={deleteModal}
        onClose={() => {
          setDeleteModal(false);
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 400,
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            border: 'none',
            outline: 'none',
          }}
        >
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Delete Record
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2 }}>
            Are you sure you want to delete this record? This action cannot be reverted.
          </Typography>
          <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
            <Button
              onClick={() => {
                setDeleteModal(false);
                setSelectwedRow(null);
              }}
              variant="text"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedRow) {
                  handleDeleteConfig(selectedRow.id);
                  setDeleteModal(false);
                  setSelectedRow(null);
                }
              }}
              startIcon={<Delete />}
              variant="text"
              color="error"
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Modal>
    </>
  );
};

export default ExamList;
