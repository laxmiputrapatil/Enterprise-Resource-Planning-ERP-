import React, { useCallback, useEffect, useRef, useState } from 'react';
import BlankCard from '../../../../shared/BlankCard';
import {
  CardContent,
  Box,
  Stack,
  Avatar,
  Button,
  MenuItem,
  Typography,
  Modal,
  TextField,
  Pagination,
  Autocomplete,
  CircularProgress,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { axiosInstance } from '../../../../../views/authentication/authForms/ApiInstance';
import CustomFormLabel from '../../../../forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../../../forms/theme-elements/CustomSelect';
import { Add, Delete, Edit } from '@mui/icons-material';
import toast from 'react-hot-toast';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 3;
const sId = 4;

const AssignSubject = () => {
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [branches, setBranches] = useState([]); // State to store fetched branches
  const [selectedBranch, setSelectedBranch] = useState('');
  const [totalRows, setTotalRows] = useState(0);
  const [open, setOpen] = useState(false);
  const [assignedSubjects, setAssignedSubjects] = useState([]);
  const [editingId, setEditingId] = useState(null); // Track if editing
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState('');
  const [sections, setSections] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteRowData, setDeleteRowData] = useState({});

  const [access, setAccess] = useState({});
  // console.log(access);
  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      //
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  async function fetchBranches() {
    const fd = new FormData();
    fd.append('programType', 'getBranchDetailsAll');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('branch/branchCurl', fd);
      // console.log('Fetched Branches:', response?.data?.data);
      setBranches(response?.data?.data || []); // Set fetched branches
    } catch (error) {
      console.error('Error fetching token:', error);
      return null;
    }
  }

  async function fetchClasses(branchId) {
    if (!branchId) return; // ✅ Avoid calling API without a branchId
    const fd = new FormData();
    fd.append('programType', 'getClassDetailsOnChangeOfBranch');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branchId); // ✅ Corrected variable
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('academic/classCurl', fd);
      // console.log('Fetched classes:', response?.data?.data);
      setClasses(response?.data?.data || []); // ✅ Set fetched classes
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  }

  async function fetchSections(branchId, classID) {
    if (!branchId || !classID) return; // ✅ Avoid calling API without a branchId
    const fd = new FormData();
    fd.append('programType', 'getMultipleSectionDetailsOnChangeOfBranch');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch[]', branchId); // ✅ Corrected variable
    fd.append('class[]', classID); // ✅ Corrected variable
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('multiple/getMultipleDetails', fd);
      // console.log('Fetched sections:', response?.data?.data);
      setSections(response?.data?.data || []); // ✅ Set fetched classes
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  }

  async function fetchSubjects(branchId) {
    if (!branchId) return; // ✅ Avoid calling API without a branchId
    const fd = new FormData();
    fd.append('programType', 'getSubjectDetailsOnChangeOfBranch');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branchId); // ✅ Corrected variable
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('academic/subjectCurl', fd);
      // console.log('Fetched subjects:', response);
      setSubjects(response?.data?.data || []); // ✅ Set fetched classes
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  }

  useEffect(() => {
    if (selectedBranch) {
      fetchClasses(selectedBranch);
      fetchSubjects(selectedBranch);
    }
  }, [selectedBranch]);

  useEffect(() => {
    selectedClass;
    fetchSections(selectedBranch, selectedClass);
  }, [selectedBranch, selectedClass]);

  useEffect(() => {
    fetchBranches();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault(); // Prevent default form submission
    const fd = new FormData();
    const isEditing = editingId !== null; // Correct check for editing mode
    fd.append('programType', isEditing ? 'subjectAssignUpdate' : 'assignSubject');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('class', selectedClass);
    fd.append('section', selectedSection);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    // Ensure selectedSubjects is an array and iterate properly
    selectedSubjects.forEach((subjectId, index) => {
      fd.append(`subject[${index}]`, subjectId);
    });

    // console.log('Submitting the following data:');
    // for (let pair of fd.entries()) {
    //   console.log(pair[0] + ': ' + pair[1]);
    // }

    try {
      const response = await axiosInstance.post('academic/subjectAssignCurl', fd);
      console.log('Response from server:', response);

      if (response.data.type === 'success') {
        toast.success(response.data.message);
        setOpen(false); // Close modal
        setEditingId(null); // Reset editing mode
        setCurrentPage(1);
        setHasMore(true);
        setAssignedSubjects([]);
        fetchStudentsList(1, ''); // Refresh assigned subjects list
      } else {
        if (response.data.messages?.length > 0) {
          response.data.messages.forEach((element) => {
            toast.error(element);
          });
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  }

  async function handleEditClass(branch_id, class_id, section_id, session_id) {
    try {
      const fd = new FormData();
      fd.append('programType', 'getDetailsForUpdate');
      fd.append('authToken', authToken);
      fd.append('token', token);
      fd.append('branchId', branch_id);
      fd.append('classId', class_id);
      fd.append('sectionId', section_id);
      fd.append('session', session_id);
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');

      const response = await axiosInstance.post('academic/subjectAssignCurl', fd);
      // console.log('Edit API Response:', response?.data);

      if (response?.data?.success) {
        const details = response.data.data || [];

        if (details.length === 0) {
          console.error('No data found for editing.');
          return;
        }

        // Reset fields before setting new values
        setSelectedBranch('');
        setSelectedClass('');
        setSelectedSection('');
        setSelectedSubjects([]);
        setEditingId(null);

        // Set new values
        const subjectIds = details.map((sub) => sub.subject_id);
        const editId = details[0].id;
        setSelectedBranch(branch_id);
        setSelectedClass(class_id);
        setSelectedSection(section_id);
        setSelectedSubjects(subjectIds);
        setEditingId(editId);

        setOpen(true); // Open modal
      } else {
        console.error('Edit API returned an error:', response?.data?.message);
      }
    } catch (error) {
      console.error('Error fetching details:', error);
    }
  }

  async function handleDeleteConfig({ branch_id, class_id, section_id, session_id }) {
    const fd = new FormData();
    fd.append('programType', 'deleteSubjectAssign');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branch_id);
    fd.append('class', class_id);
    fd.append('section', section_id);
    fd.append('session', session_id);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    // console.log('Deleting  ID:', assignId);

    try {
      const response = await axiosInstance.post('academic/subjectAssignCurl', fd);
      console.log('Delete Response:', response);

      if (response.data.type === 'success') {
        toast.success(response.data.message);
        // Refresh the list after deletion
        setDeleteRowData({});
        setCurrentPage(1);
        setHasMore(true);
        setAssignedSubjects([]);
        fetchStudentsList(1, ''); // Refresh assigned subjects list
      } else {
        toast.error(response.data.message);
        setCurrentPage(1);
        setHasMore(true);
        setAssignedSubjects([]);
        fetchStudentsList(1, ''); // Refresh assigned subjects list
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  }

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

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

  async function fetchStudentsList(page, query) {
    console.log('here');
    if (loading || !hasMore) return;
    console.log('here2 ');
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getAssignedSubjectDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      const response = await hitApi('academic/subjectAssignCurl', 'getAssignedSubjectDetails', fd);
      console.log(response);
      if (response.data && Array.isArray(response.data)) {
        setAssignedSubjects((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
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
    fetchStudentsList(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

  return (
    <>
      {/* No Permission */}
      {access?.is_view === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {access?.is_view === '1' && (
        <>
          <Grid container spacing={1}>
            {/* <TextField
          id=""
          label=""
          placeholder='Search...'
          value={searchQuery}
          onChange={e => {
            setSearchQuery(e.target.value)
          }} /> */}
            <Box ml="auto">
              {access?.is_add === '1' && (
                <Button
                  variant="text"
                  startIcon={<Add />}
                  color="primary"
                  onClick={() => {
                    setEditingId(null); // Ensure it's in "Add" mode
                    setSelectedBranch('');
                    setSelectedClass('');
                    setSelectedSection('');
                    setSelectedSubjects([]);
                    setOpen(true);
                  }}
                >
                  Add
                </Button>
              )}
            </Box>

            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

            {assignedSubjects.map((assigned, idx) => (
              <Grid
                key={idx}
                size={{ xs: 12, md: 12, lg: 12 }}
                ref={idx === assignedSubjects.length - 1 ? lastSubjectRef : null}
                sx={{
                  '&:hover': {
                    backgroundColor: '#f0f0f0',
                    cursor: 'pointer',
                    transform: 'scale(1.02)',
                    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <Box>
                  <BlankCard>
                    <Box
                      sx={{
                        backgroundColor: idx % 2 === 0 ? 'white' : '#ECF2FF',
                      }}
                    >
                      <CardContent
                        sx={{
                          pt: { xs: '10px', sm: '24px', lg: '24px' }, // 10px padding-top only on xs
                          pr: { xs: '10px', sm: '24px', lg: '24px' }, // same for right
                          pb: { xs: '2px !important', sm: '24px', lg: '24px !important' }, // override padding-bottom on xs only
                          pl: { xs: '10px', sm: '24px', lg: '24px' }, // same for left
                        }}
                      >
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          justifyContent="space-between"
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                          spacing={2}
                          flexWrap="wrap"
                        >
                          {/* Left: Info */}
                          <Box flex={1} minWidth={0}>
                            <Typography
                              variant="h6"
                              // noWrap
                              sx={{
                                maxWidth: '100%',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {assigned.branchName}
                            </Typography>

                            <Typography
                              mt={1}
                              variant="caption"
                              noWrap
                              sx={{
                                maxWidth: '100%',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: 'block',
                              }}
                            >
                              <strong>Class:</strong> {assigned.className} &nbsp;&nbsp;
                              <strong>Section:</strong> {assigned.sectionName}
                            </Typography>

                            {assigned.subjects && assigned.subjects.length > 0 ? (
                              <Box mt={1}>
                                <Stack
                                  direction="row"
                                  flexWrap="wrap"
                                  gap={1} // Adds both row and column spacing
                                >
                                  {assigned.subjects.map((subject) => (
                                    <Typography
                                      key={subject.subject_id}
                                      variant="body2"
                                      sx={{
                                        background: '#f0f0f0',
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                      }}
                                    >
                                      {subject.subjectName}
                                    </Typography>
                                  ))}
                                </Stack>
                              </Box>
                            ) : (
                              <Typography variant="body2" color="error" mt={1}>
                                No subjects assigned
                              </Typography>
                            )}
                          </Box>

                          {/* Right: Buttons */}
                          <Box
                            sx={{
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                              display: { xs: 'block', sm: 'none' }, // only on mobile
                              mb: '-7px !important', // small margin below line, so buttons aren’t too close
                            }}
                          />
                          <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                            justifyContent="center"
                            sx={{
                              width: { xs: '100%', sm: 'auto' },
                              marginLeft: { xs: 0, sm: 'auto' },
                              mt: { xs: -2, sm: 0 },
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                width: { xs: '100%', sm: 'auto' },
                                justifyContent: { xs: 'space-between', sm: 'unset' },
                                alignItems: 'center',
                                flexDirection: { xs: 'row', sm: 'row' },
                              }}
                            >
                              {access?.is_edit === '1' && (
                                <Box
                                  sx={{
                                    width: { xs: '50%', sm: 'auto' },
                                    display: 'flex',
                                    justifyContent: { xs: 'center', sm: 'flex-end' },
                                  }}
                                >
                                  <Button
                                    sx={buttonStyle}
                                    startIcon={<Edit />}
                                    color="primary"
                                    onClick={() =>
                                      handleEditClass(
                                        assigned.branch_id,
                                        assigned.class_id,
                                        assigned.section_id,
                                        assigned.session_id,
                                      )
                                    }
                                  >
                                    Edit
                                  </Button>
                                </Box>
                              )}
                              {access?.is_edit === '1' && access?.is_delete === '1' && (
                                <Box
                                  sx={{
                                    width: '1px',
                                    height: '24px',
                                    bgcolor: 'rgba(0, 0, 0, 0.12)',
                                    alignSelf: 'center',
                                    mx: { xs: 0, sm: 1 },
                                  }}
                                />
                              )}
                              {access?.is_delete === '1' && (
                                <Box
                                  sx={{
                                    width: { xs: '50%', sm: 'auto' },
                                    display: 'flex',
                                    justifyContent: { xs: 'center', sm: 'flex-end' },
                                  }}
                                >
                                  <Button
                                    sx={buttonStyle}
                                    startIcon={<Delete />}
                                    color="error"
                                    onClick={() => {
                                      const rowData = {
                                        branch_id: assigned.branch_id,
                                        class_id: assigned.class_id,
                                        section_id: assigned.section_id,
                                        session_id: assigned.session_id,
                                      };

                                      setDeleteRowData(rowData);
                                      setDeleteModal(true);
                                    }}
                                  >
                                    Delete
                                  </Button>
                                </Box>
                              )}
                            </Box>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Box>
                  </BlankCard>
                </Box>
              </Grid>
            ))}
          </Grid>

          {/* No Data Message */}
          {!loading && assignedSubjects.length === 0 && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}

          {loading && (
            <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography align="center">Loading...</Typography>
            </Grid>
          )}


          {/* Server-side Pagination */}
          {/* <Box display="flex" justifyContent="center" mt={3}>
            <Pagination
              count={Math.ceil(totalRows / itemsPerPage)}
              page={currentPage}
              onChange={handlePageChange}
              color="primary"
            />
          </Box> */}

          {/* Modal for adding */}
          {/* Assign Subject Modal */}
          <Modal open={open} onClose={() => setOpen(false)} aria-labelledby="add-student-modal">
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: 400 }, // ✅ Full width on mobile, fixed on desktop
                maxHeight: { xs: '85vh', sm: 'none' }, // ✅ Prevent overflow on mobile
                overflowY: { xs: 'auto', sm: 'visible' }, // ✅ Scrollable only on mobile
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2.5, sm: 4 }, // ✅ Compact padding on mobile
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" mb={2}>
                {editingId ? 'Update Assign Subject' : 'Assign Subject'}
              </Typography>

              <CustomFormLabel htmlFor="branch-select">Select Branch *</CustomFormLabel>
              <CustomSelect
                id="branch"
                name="branch"
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                fullWidth
                variant="outlined"
                displayEmpty
                sx={{
                  '& .MuiSelect-select': {
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: 'block',
                    maxWidth: '100%',
                  },
                }}
              >
                <MenuItem value="" disabled>
                  Select a Branch *
                </MenuItem>
                {branches.map((branch) => (
                  <MenuItem
                    key={branch.id}
                    value={branch.id}
                    sx={{
                      whiteSpace: 'normal', // allows wrapping
                      wordBreak: 'break-word', // breaks long words
                    }}
                  >
                    {branch.name}
                  </MenuItem>
                ))}
              </CustomSelect>


              <CustomFormLabel htmlFor="class-select">Select Class *</CustomFormLabel>
              <CustomSelect
                id="class"
                name="class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                fullWidth
                variant="outlined"
                displayEmpty
                disabled={editingId !== null}
              >
                <MenuItem value="" disabled>
                  Select Class
                </MenuItem>
                {classes.map((clas) => (
                  <MenuItem key={clas.id} value={clas.id}>
                    {clas.name}
                  </MenuItem>
                ))}
              </CustomSelect>

              <CustomFormLabel htmlFor="section-select">Select Section *</CustomFormLabel>
              <CustomSelect
                id="section"
                name="section"
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                fullWidth
                variant="outlined"
                displayEmpty
                disabled={editingId !== null}
              >
                <MenuItem value="" disabled>
                  Select Section
                </MenuItem>
                {sections.map((section) => (
                  <MenuItem key={section.key} value={section.key}>
                    {section.label}
                  </MenuItem>
                ))}
              </CustomSelect>

              <CustomFormLabel htmlFor="subject-autocomplete">Select Subjects *</CustomFormLabel>
              <Autocomplete
                multiple
                id="subject-autocomplete"
                options={subjects}
                getOptionLabel={(option) => option.name}
                value={subjects.filter((subject) => selectedSubjects.includes(subject.id))}
                onChange={(event, newValue) => {
                  setSelectedSubjects(newValue.map((subject) => subject.id));
                }}
                renderInput={(params) => (
                  <TextField {...params} variant="outlined" placeholder="Select Subjects" />
                )}
              />

              <Box mt={2} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
                {/* ✅ Buttons stack vertically on mobile */}
                <Button fullWidth variant="contained" color="error" onClick={() => setOpen(false)}>
                  Cancel
                </Button>

                <Button
                  fullWidth
                  startIcon={editingId ? <Edit /> : <Add />}
                  variant="contained"
                  color="primary"
                  onClick={handleSubmit}
                >
                  {editingId ? 'Update Assign Subject' : 'Assign Subject'}
                </Button>
              </Box>
            </Box>
          </Modal>

          {/* Delete Modal */}
          <Modal
            open={deleteModal}
            onClose={() => setDeleteModal(false)}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: 400 }, // ✅ Mobile full width
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 3, sm: 4 }, // ✅ Slightly reduced padding for small screens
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

              <Stack
                mt={3}
                direction={{ xs: 'column', sm: 'row' }} // ✅ Stack vertically on mobile
                gap={2}
                justifyContent={{ sm: 'end' }}
              >
                <Button
                  onClick={() => {
                    setDeleteModal(false);
                    setDeleteRowData({});
                  }}
                  variant="text"
                  fullWidth={true} // ✅ Full width on mobile
                >
                  Cancel
                </Button>

                <Button
                  onClick={() => {
                    if (Object.keys(deleteRowData).length > 0) {
                      handleDeleteConfig(deleteRowData);
                      setDeleteModal(false);
                    }
                  }}
                  startIcon={<Delete />}
                  variant="text"
                  color="error"
                  fullWidth={true} // ✅ Full width on mobile
                >
                  Delete
                </Button>
              </Stack>
            </Box>
          </Modal>

        </>
      )}
    </>
  );
};

export default AssignSubject;
