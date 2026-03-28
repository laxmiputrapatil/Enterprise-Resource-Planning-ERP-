import React, { useEffect, useState } from 'react';
import ParentCard from '../../../shared/ParentCard';
import {
  Alert,
  Button,
  MenuItem,
  FormControl,
  TextField,
  Paper,
  Stack,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { hitApi } from '../../../../api/apiCall';
import CustomFormLabel from '../../../forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../../forms/theme-elements/CustomSelect';
import Autocomplete from '@mui/material/Autocomplete';
import DeleteIcon from '@mui/icons-material/Delete';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router';
import { hitApi2 } from '../../../../api/apiCall2';

const AddExam = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [branch] = useState(localStorage.getItem('currentBranchId'));
  const [token] = useState(localStorage.getItem('token'));
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSections, setSelectedSections] = useState([]);
  const [examDetails, setExamDetails] = useState([]);
  const [examName, setExamName] = useState('');
  const [examDescription, setExamDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [editingId, setEditingId] = useState(null); // Add this state
  // console.log(id);

  useEffect(() => {
    fetchClasses();
    fetchDetails();
  }, []);

  useEffect(() => {
    if (selectedClass && selectedSections.length > 0) {
      fetchSubjects();
    }
  }, [selectedClass, selectedSections]); // Fetch subjects when class or sections change

  async function fetchClasses() {
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('branch', branch);
    fd.append('token', token);

    try {
      const response = await hitApi('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
      setClasses(response?.data || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  }

  async function fetchSections() {
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('branch[]', branch);
    fd.append('class[]', selectedClass);
    fd.append('token', token);

    // 'getSectionDetailsOnChangeOfBranch',
    // 'academic/sectionCurl',
    try {
      const response = await hitApi(
        'multiple/getMultipleDetails',
        'getMultipleSectionDetailsOnChangeOfBranch',
        fd,
      );
      // console.log(response);
      setSections(response?.data || []);
    } catch (error) {
      console.error('Error fetching sections:', error);
    }
  }

  async function fetchSubjects() {
    if (!selectedClass || selectedSections.length === 0) return;

    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('branch', branch);
    fd.append('class', selectedClass);
    fd.append('token', token);
    selectedSections.forEach((section) => {
      fd.append('section[]', section);
    });

    try {
      const response = await hitApi('exam_master/exam', 'getSubjectDetails', fd);
      console.log('Subjects API Response:', response);
      if (response?.data.length > 0) {
        const subjectsData = response?.data || [];

        // Preserve existing examDetails if available
        const updatedExamDetails = subjectsData.map((subject) => {
          const existingSubject = examDetails.find((ex) => ex.subjectId === subject.id);

          return {
            subjectId: subject.id,
            subjectName: subject.name,
            sections: [...selectedSections],
            marks: existingSubject?.marks || '', // Preserve value if available
            minMarks: existingSubject?.minMarks || '',
            examDate: existingSubject?.examDate || '',
            examTime: existingSubject?.examTime || '',
          };
        });

        setSubjects(subjectsData);
        setExamDetails(updatedExamDetails);
      } else {
        response?.data.length === 0 &&
          toast.success('No subjects found for the selected class and sections');
        return;
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  }

  const handleClassChange = (event) => {
    setSelectedClass(event.target.value);
    setSelectedSections([]); // Reset sections when class changes
    setSubjects([]); // Clear subjects
    setExamDetails([]); // Clear exam details
  };

  const handleSectionChange = (event) => {
    setSelectedSections(event.target.value);
  };

  const handleInputChange = (index, field, value) => {
    const updatedExamDetails = [...examDetails];
    updatedExamDetails[index][field] = value;
    setExamDetails(updatedExamDetails);
  };

  async function fetchDetails() {
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('branch', branch);
    fd.append('token', token);
    fd.append('id', id);

    try {
      const response = await hitApi2('exam_master/exam', 'getDetailsForUpdate', fd);
      console.log('edit', response);
      if (response.success) {
        const examData = response.data[0];
        setExamName(examData?.name);
        setExamDescription(examData?.description);
        setStartDate(examData?.startDate);
        setEndDate(examData?.endDate);
        setSelectedClass(examData?.classId);
        setEditingId(examData?.id); // Store editing ID
        // Set Sections
        setSelectedSections(examData?.sectionId.split(','));
        // Parse and Set Subjects
        const parsedSubjects = JSON.parse(examData?.subject);
        setExamDetails(
          parsedSubjects.map((subject) => ({
            subjectId: subject?.subject, // ID
            subjectName: subject?.subjectName, // Name
            marks: subject?.marks,
            minMarks: subject?.minMarks,
            examDate: subject?.examDate,
            examTime: subject?.examTime,
          })),
        );
      } else {
        toast.error(response.message);
        setTimeout(() => {
          navigate(-1);
        }, 2000);
      }
    } catch (error) {
      console.error('Error fetching exam details:', error);
    }
  }

  useEffect(() => {
    if (selectedClass) {
      fetchSections(); // Fetch sections first
    }
  }, [selectedClass]);

  // useEffect(() => {
  //   if (selectedClass && selectedSections.length > 0) {
  //     fetchSubjects(); // Fetch subjects after sections are set
  //   }
  // }, [selectedClass, selectedSections]);

  async function handleSubmit(event) {
    event.preventDefault(); // Prevent default form submission

    // Validation: Ensure required fields are filled
    if (!examName?.trim()) {
      toast.error('Exam Name is required.');
      return;
    }
    if (!examDescription?.trim()) {
      toast.error('Exam Description is required.');
      return;
    }
    if (!startDate) {
      toast.error('Start Date is required.');
      return;
    }
    if (!endDate) {
      toast.error('End Date is required.');
      return;
    }
    if (!selectedClass) {
      toast.error('Please select a Class.');
      return;
    }
    if (selectedSections.length === 0) {
      toast.error('Please select at least one Section.');
      return;
    }
    if (examDetails.length === 0) {
      toast.error('Please add at least one Subject.');
      return;
    }

    // Validate each subject's required fields
    for (let i = 0; i < examDetails.length; i++) {
      const subject = examDetails[i];
      if (!subject.marks) {
        toast.error(`Marks are required for ${subject.subjectName}`);
        return;
      }
      if (!subject.minMarks) {
        toast.error(`Minimum Marks are required for ${subject.subjectName}`);
        return;
      }
      if (!subject.examDate) {
        toast.error(`Exam Date is required for ${subject.subjectName}`);
        return;
      }
      if (!subject.examTime) {
        toast.error(`Exam Time is required for ${subject.subjectName}`);
        return;
      }
    }

    // Proceed with API call if validation passes
    const fd = new FormData();
    const isEditing = editingId !== null && editingId !== undefined;

    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branch);
    fd.append('examName', examName);
    fd.append('description', examDescription);
    fd.append('startDate', startDate);
    fd.append('endDate', endDate);
    if (isEditing) fd.append('id', editingId);

    fd.append('class', selectedClass);
    selectedSections.forEach((section) => {
      fd.append('section[]', section);
    });

    examDetails.forEach((subject) => {
      fd.append('subjects[]', subject.subjectId);
      fd.append('subjectName[]', subject.subjectName);
      fd.append('marks[]', subject.marks);
      fd.append('minMarks[]', subject.minMarks);
      fd.append('examDate[]', subject.examDate);
      fd.append('examTime[]', subject.examTime);
    });

    try {
      const requestType = isEditing ? 'updateExam' : 'createNewExam';
      const response = await hitApi('exam_master/exam', requestType, fd);
      // console.log(response);
      if (response.type === 'success') {
        toast.success(response.message);
        navigate('/exam-list');
        resetForm(); // Reset form after successful submission
      } else {
        response.messages?.forEach((msg) => toast.error(msg));
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  }

  // Function to reset the form
  const resetForm = () => {
    setSelectedClass('');
    setSelectedSections([]);
    setSubjects([]);
    setExamDetails([]);
    setExamName('');
    setExamDescription('');
    setStartDate('');
    setEndDate('');
    setEditingId(null);
  };

  const handleDeleteSubject = (index) => {
    const updatedExamDetails = [...examDetails];
    updatedExamDetails.splice(index, 1);
    setExamDetails(updatedExamDetails);
  };

  return (
    <div>
      <ParentCard
        title={editingId ? 'Update Exam' : 'Add Exam'}
        sx={{ backgroundColor: (theme) => theme.palette.grey[100] }}
        footer={
          <Stack gap={2} direction="row">
            <Button
              fullWidth
              onClick={() => {
                navigate(-1);
              }}
              variant="contained"
              color="error"
            >
              Cancel
            </Button>
            <Button fullWidth variant="contained" color="primary" onClick={handleSubmit}>
              {editingId ? 'Update' : 'Submit'}
            </Button>
          </Stack>
        }
      >
        <Alert sx={{ fontWeight: '1000', alignItems: 'center' }} severity="info">
          Select Class and Sections
        </Alert>

        {/* Class & Section Selection (Side by Side) */}
        <Grid container spacing={2} sx={{ mt: 2 }}>
          {/* Class Selection */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <CustomFormLabel sx={{ paddingTop: '0', marginTop: '0' }}>
                Select Class
              </CustomFormLabel>
              <CustomSelect
                fullWidth
                variant="outlined"
                displayEmpty
                value={selectedClass}
                onChange={handleClassChange}
              >
                <MenuItem value="" disabled>
                  Select a Class
                </MenuItem>
                {classes.map((cls) => (
                  <MenuItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </MenuItem>
                ))}
              </CustomSelect>
            </FormControl>
          </Grid>

          {/* Section Selection */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <CustomFormLabel sx={{ paddingTop: '0', marginTop: '0' }}>
                Select Sections
              </CustomFormLabel>
              <Autocomplete
                multiple
                options={sections}
                getOptionLabel={(option) => option.label}
                value={sections.filter((sec) => selectedSections?.includes(sec.key))}
                onChange={(event, newValue) => setSelectedSections(newValue.map((sec) => sec.key))}
                renderInput={(params) => (
                  <TextField {...params} variant="outlined" placeholder="Select Sections" />
                )}
              />
            </FormControl>
          </Grid>
        </Grid>

        {/* Subject Details */}
        {subjects.length > 0 && (
          <>
            <Alert sx={{ fontWeight: '1000', alignItems: 'center', mt: 2 }} severity="info">
              Enter Exam Details for Subjects
            </Alert>

            <TableContainer sx={{ mt: 2 }}>
              <Table>
                <TableHead sx={{ background: '#5d87ff' }}>
                  <TableRow>
                    <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                      <Typography variant="body1" fontWeight={'bold'} color="#ffffff">
                        #
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                      <Typography variant="body1" fontWeight={'bold'} color="#ffffff">
                        Subject
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                      <Typography variant="body1" fontWeight={'bold'} color="#ffffff">
                        Max Marks
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                      <Typography variant="body1" fontWeight={'bold'} color="#ffffff">
                        Min Marks
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                      <Typography variant="body1" fontWeight={'bold'} color="#ffffff">
                        Exam Date
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                      <Typography variant="body1" fontWeight={'bold'} color="#ffffff">
                        Exam Time
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body1" fontWeight={'bold'} color="#ffffff">
                        Delete
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {examDetails.map((subject, index) => (
                    <TableRow
                      sx={{
                        backgroundColor: index % 2 !== 0 ? '#ecf2ff' : 'white',
                      }}
                      key={index}
                    >
                      <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                        <Typography variant="body1" color="#000000">
                          {index + 1}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                        <Typography variant="body1" color="#000000">
                          {subject.subjectName}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ p: '0.25rem 0.5rem', 'min-width': '6rem' }}>
                        <TextField
                          fullWidth
                          type="number"
                          value={subject.marks}
                          onChange={(e) => handleInputChange(index, 'marks', e.target.value)}
                        />
                      </TableCell>
                      <TableCell sx={{ p: '0.25rem 0.5rem', 'min-width': '6rem' }}>
                        <TextField
                          fullWidth
                          type="number"
                          value={subject.minMarks}
                          onChange={(e) => handleInputChange(index, 'minMarks', e.target.value)}
                        />
                      </TableCell>
                      <TableCell sx={{ p: '0.25rem 0.5rem', 'min-width': '8rem' }}>
                        <TextField
                          fullWidth
                          type="date"
                          InputLabelProps={{ shrink: true }}
                          value={subject.examDate}
                          onChange={(e) => handleInputChange(index, 'examDate', e.target.value)}
                        />
                      </TableCell>
                      <TableCell sx={{ p: '0.25rem 0.5rem', 'min-width': '8rem' }}>
                        <TextField
                          fullWidth
                          type="time"
                          InputLabelProps={{ shrink: true }}
                          value={subject.examTime}
                          onChange={(e) => handleInputChange(index, 'examTime', e.target.value)}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <DeleteIcon
                          onClick={() => handleDeleteSubject(index)}
                          sx={{ cursor: 'pointer', color: 'red' }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* General Exam Details */}
            <Alert sx={{ fontWeight: '1000', alignItems: 'center', mt: 3 }} severity="info">
              Enter General Exam Details
            </Alert>
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={12} md={6}>
                <CustomFormLabel sx={{ paddingTop: '0', marginTop: '0' }}>
                  Exam Name
                </CustomFormLabel>
                <TextField
                  fullWidth
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <CustomFormLabel sx={{ paddingTop: '0', marginTop: '0' }}>
                  Exam Description
                </CustomFormLabel>
                <TextField
                  fullWidth
                  value={examDescription}
                  onChange={(e) => setExamDescription(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <CustomFormLabel sx={{ paddingTop: '0', marginTop: '0' }}>
                  Start Date
                </CustomFormLabel>
                <TextField
                  fullWidth
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <CustomFormLabel sx={{ paddingTop: '0', marginTop: '0' }}>End Date</CustomFormLabel>
                <TextField
                  fullWidth
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </Grid>
            </Grid>
          </>
        )}
      </ParentCard>
    </div>
  );
};

export default AddExam;
