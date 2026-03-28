import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { hitApi } from '../../../../api/apiCall';
import {
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  Divider,
  Box,
} from '@mui/material';
import toast from 'react-hot-toast';
import CustomFormLabel from '../../../forms/theme-elements/CustomFormLabel';
import CustomTextField from '../../../forms/theme-elements/CustomTextField';

const EnterMarks = () => {
  const { id } = useParams();
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [marksData, setMarksData] = useState([]);
  const [searchQuery, setSearchQuery] = useState(''); // 🔹 New state for search

  // Fetch student details
  async function fetchList(selectedStudentId = null) {
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('examId', id);

    try {
      const response = await hitApi('exam_master/exam', 'getStudentDetailsForMarksEnter', fd);
      // console.log('Fetched list:', response);

      if (response?.data?.length) {
        setStudents(response.data);

        // Try to retain the previously selected student
        const previousStudent = response.data.find(
          (student) => student.student_id === selectedStudentId,
        );
        handleStudentSelect(previousStudent || response.data[0]); // Default to first student if not found
      }
    } catch (error) {
      console.error('Error fetching student list:', error);
    }
  }

  useEffect(() => {
    fetchList();
  }, []);

  // Handle student selection
  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    const subjects = JSON.parse(student?.sub_and_marks || '[]');
    setMarksData(
      subjects.map((subject) => ({
        subjectId: subject.subject,
        subjectName: subject.subjectName,
        marks: subject.marks,
        minMarks: subject.minMarks,
        obtainedMarks: subject.obtainedMarks || '',
      })),
    );
  };

  const handleMarksChange = (index, field, value) => {
    const updatedMarks = [...marksData];
    updatedMarks[index][field] = value;
    setMarksData(updatedMarks);
  };

  const handleSubmit = async (goToNext = false) => {
    if (!selectedStudent) {
      toast.error('No student selected');
      return;
    }

    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('examId', id);
    fd.append('detailsId', selectedStudent?.id);

    marksData.forEach((subject) => {
      fd.append('subjects[]', subject.subjectId);
      fd.append('subjectName[]', subject.subjectName);
      fd.append('marks[]', subject.marks);
      fd.append('minMarks[]', subject.minMarks);
      fd.append('obtainedMarks[]', subject.obtainedMarks);
    });

    try {
      const response = await hitApi('exam_master/exam', 'addMarksToStudents', fd);
      // console.log('Submit Response:', response);

      if (response?.type === 'success') {
        toast.success(response?.message);

        if (goToNext) {
          await fetchList(selectedStudent.student_id); // Ensure list is updated
          handleNextStudent();
        } else {
          fetchList(selectedStudent.student_id);
        }
      } else {
        toast.error(response?.message);
      }
    } catch (error) {
      console.error('Error submitting marks:', error);
    }
  };

  // Function to move to the next student
  const handleNextStudent = () => {
    if (!selectedStudent) return;

    const currentIndex = students.findIndex((s) => s.student_id === selectedStudent.student_id);
    if (currentIndex !== -1 && currentIndex < students.length - 1) {
      handleStudentSelect(students[currentIndex + 1]);
    } else {
      // toast.info('This is the last student.');
      toast.success('This is the last student.');
    }
  };

  // 🔹 Filter students based on searchQuery
  const filteredStudents = students.filter(
    (student) =>
      student.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.roll.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  // console.log(students);

  const handleMarkAsAbsent = () => {
    const updatedMarks = marksData.map((subject) => ({
      ...subject,
      obtainedMarks: 'A',
    }));
    setMarksData(updatedMarks);
  };

  return (
    <Grid container spacing={3}>
      {/* Left Panel - Student List */}
      <Grid item xs={12} md={4}>
        {/* <Paper
          elevation={3}
          sx={{ padding: 3, maxHeight: '80vh', overflowY: 'auto', borderRadius: 3, bgcolor: 'primary.light' }}
        > */}
        <Paper
          elevation={3}
          sx={{
            padding: 3,
            maxHeight: '80vh',
            overflowY: 'auto',
            borderRadius: 3,
            // bgcolor: 'primary.light',
            // scrollbarWidth: 'none', // For Firefox
            // '&::-webkit-scrollbar': {
            //   display: 'none', // For Chrome, Safari, Edge
            // },
          }}
        >
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1976D2' }}>
            Students List
          </Typography>

          {/* Search Bar */}
          <CustomTextField
            variant="outlined"
            placeholder="🔍 Search by Student"
            fullWidth
            sx={{
              marginBottom: 2,
              borderRadius: 2,
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: '#1976D2' },
                '&:hover fieldset': { borderColor: '#1565C0' },
                '&.Mui-focused fieldset': { borderColor: '#0D47A1' },
              },
            }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {/* Student List */}
          <List>
            {filteredStudents.map((student) => (
              <React.Fragment key={student.student_id}>
                <ListItem
                  button
                  selected={selectedStudent?.student_id === student.student_id}
                  onClick={() => handleStudentSelect(student)}
                  sx={{
                    margin: '5px',
                    backgroundColor:
                      selectedStudent?.student_id === student.student_id
                        ? 'primary.light'
                        : 'transparent',
                    borderRadius: 2,
                    '&:hover': { backgroundColor: 'primary.light', transform: 'scale(1.02)' },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <ListItemText
                    primary={
                      <Typography sx={{ fontWeight: 'bold' }}>
                        {student.first_name} ({student.roll})
                      </Typography>
                    }
                    secondary={`Class: ${student.className} | Section: ${student.sectionName}`}
                  />
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
          </List>
        </Paper>
      </Grid>

      {/* Right Panel - Marks Entry Form */}
      <Grid item xs={12} md={8}>
        <Paper elevation={3} sx={{ padding: 3, borderRadius: 3, bgcolor: 'primary.light' }}>
          <Box display="flex" justifyContent="space-between" marginBottom={2}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1976D2' }}>
              Enter Marks
            </Typography>
            {marksData.length > 0 && (
              <Button
                variant="contained"
                color="error"
                onClick={handleMarkAsAbsent}
                sx={{ borderRadius: 2, padding: '10px 20px', fontWeight: 'bold' }}
              >
                Mark as Absent
              </Button>
            )}
          </Box>

          {selectedStudent ? (
            <>
              <Box sx={{ marginBottom: 2 }}>
                <Typography>
                  <strong>Name:</strong> {selectedStudent.first_name}
                </Typography>
                <Typography sx={{ marginTop: '3px' }}>
                  <strong>Class:</strong> {selectedStudent.className}
                </Typography>
                <Typography sx={{ marginTop: '3px' }}>
                  <strong>Section:</strong> {selectedStudent.sectionName}
                </Typography>
              </Box>

              {marksData.length > 0 ? (
                marksData.map((subject, index) => (
                  <Grid container spacing={2} key={index} sx={{ marginBottom: 1, marginTop: 1 }}>
                    <Grid item xs={3}>
                      <Typography sx={{ fontWeight: 'bold', color: '#388E3C' }}>
                        {subject.subjectName}
                      </Typography>
                    </Grid>
                    <Grid item xs={3}>
                      <TextField
                        label="Max Marks"
                        value={subject.marks}
                        fullWidth
                        disabled
                        variant="outlined"
                      />
                    </Grid>
                    <Grid item xs={3}>
                      <TextField
                        label="Min Marks"
                        value={subject.minMarks}
                        fullWidth
                        disabled
                        variant="outlined"
                      />
                    </Grid>
                    <Grid item xs={3}>
                      <TextField
                        label="Obtained Marks"
                        type="text"
                        value={subject.obtainedMarks}
                        onChange={(e) => handleMarksChange(index, 'obtainedMarks', e.target.value)}
                        fullWidth
                        variant="outlined"
                      />
                    </Grid>
                  </Grid>
                ))
              ) : (
                <Typography>No subjects available</Typography>
              )}

              {marksData.length > 0 && (
                <Box display="flex" justifyContent="flex-end" gap={2} marginTop={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={() => handleSubmit(false)}
                    sx={{ borderRadius: 2, padding: '10px 20px', fontWeight: 'bold' }}
                  >
                    Save
                  </Button>

                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={() => handleSubmit(true)}
                    sx={{ borderRadius: 2, padding: '10px 20px', fontWeight: 'bold' }}
                  >
                    Save & Next
                  </Button>
                </Box>
              )}
            </>
          ) : (
            <Typography>No student selected</Typography>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
};

export default EnterMarks;
