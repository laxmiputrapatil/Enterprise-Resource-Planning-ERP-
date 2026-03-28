import React, { useCallback, useEffect, useRef, useState } from 'react';
import BlankCard from '../../../../shared/BlankCard';
import {
  CardContent,
  Box,
  Stack,
  Button,
  MenuItem,
  Typography,
  Modal,
  TextField,
  Skeleton,
  Card,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { IconMapPin } from '@tabler/icons';
import { axiosInstance } from '../../../../../views/authentication/authForms/ApiInstance';
import CustomFormLabel from '../../../../forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../../../forms/theme-elements/CustomSelect';
import { Add, Delete, Edit } from '@mui/icons-material';
import toast from 'react-hot-toast';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../../api/apiCall';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 3;
const sId = 3;

const Subject = () => {
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [subjects, setSubjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const [branches, setBranches] = useState([]); // State to store fetched branches
  const [selectedBranch, setSelectedBranch] = useState('');
  const [subject, setSubject] = useState('');
  const [subjectAuthor, setSubjectAuthor] = useState('');
  const [subjectType, setSubjectType] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // Track if editing
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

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

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    fetchSubjects(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

  async function fetchSubjects(page, query) {
    if (!hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getSubjectDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('academic/subjectCurl', fd);
      if (response.data && Array.isArray(response.data.data)) {
        setSubjects((prev) => (page === 1 ? response.data.data : [...prev, ...response.data.data]));
        setHasMore(response.data.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }

  const lastSubjectRef = useCallback(
    (node) => {
      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function handleSubmit(event) {
    event.preventDefault(); // Prevent default form submission
    const fd = new FormData();
    const isEditing = editingId !== null; // Corrected condition
    fd.append('programType', isEditing ? 'updateSubject' : 'addSubject');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', subject);
    fd.append('subjectCode', subjectCode);
    fd.append('subjectAuthor', subjectAuthor);
    fd.append('subjectType', subjectType);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    if (isEditing) {
      fd.append('id', editingId); // Use correct ID
    }

    try {
      const response = await axiosInstance.post('academic/subjectCurl', fd);

      if (response.data.success) {
        // console.log('Response from server:', response);
        toast.success(response.data.message);
        // Reset form fields
        setEditingId(null); // Reset editing mode
        setSelectedBranch('');
        setSubject('');
        setSubjectCode('');
        setSubjectAuthor('');
        setSubjectType('');
        setSubjects([]);
        setOpen(false); // Close modal
        setHasMore(true);
        setCurrentPage(1);
        fetchSubjects(1, '');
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

  async function handleEditSubject(subjectId) {
    const fd = new FormData();
    fd.append('programType', 'getDetailsForUpdate');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', subjectId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    // console.log('Fetching details for Subject ID:', subjectId);

    try {
      const response = await axiosInstance.post('academic/subjectCurl', fd);
      console.log('Response:', response);

      if (response.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
        const subjectData = response.data.data[0];

        console.log('Subject Data:', subjectData);

        // Ensure subject types are fetched before setting the subject type

        setEditingId(subjectData.id);
        setSelectedBranch(subjectData.branch_id);
        setSubject(subjectData.name);
        setSubjectCode(subjectData.subject_code);
        setSubjectAuthor(subjectData.subject_author);
        setSubjectType(subjectData.subject_type);

        setOpen(true);
      }
    } catch (error) {
      console.error('Error fetching subject data:', error);
    }
  }

  async function handleDeleteSubject(subjectId) {
    if (subjectId === '') {
      console.error('Invalid subject ID:', subjectId);
      return;
    }

    const fd = new FormData();
    fd.append('programType', 'deleteSubject');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', subjectId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('academic/subjectCurl', fd);
      // console.log('Delete Response:', response.data);

      if (response.data?.success) {
        toast.success(response.data?.message);
        // ✅ Remove deleted subject from state without refetching
        setSubjects((prevSubjects) => prevSubjects.filter((subj) => subj.id !== subjectId));
      } else {
        toast.error(response.data?.message);
      }
    } catch (error) {
      console.error('Error deleting subject:', error);
    }
  }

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
            <TextField
              onChange={(e) => {
                setSubjects([]);
                setCurrentPage(1);
                setSearchQuery(e.target.value);
                setHasMore(true);
              }}
              placeholder="Search"
              aria-label="Favorites"
            />
            <Box ml="auto">
              {access?.is_add === '1' && (
                <Button
                  startIcon={<Add />}
                  variant="text"
                  color="primary"
                  onClick={() => {
                    setEditingId(null);
                    setSelectedBranch('');
                    setSubject('');
                    setSubjectAuthor('');
                    setSubjectCode('');
                    setOpen(true);
                  }}
                >
                  Add
                </Button>
              )}
            </Box>

            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

            {/* Loaders */}
            {loading &&
              subjects.length === 0 &&
              Array.from(new Array(5)).map((_, index) => (
                <Grid key={index} size={{ xs: 12, md: 12, lg: 12 }}>
                  <BlankCard>
                    <CardContent>
                      <Stack direction="row" gap={2} alignItems="center">
                        <Skeleton variant="circular" width={40} height={40} />
                        <Box>
                          <Skeleton variant="text" width={120} height={24} />
                          <Skeleton variant="text" width={80} height={16} />
                        </Box>
                        <Box ml="auto">
                          <Skeleton variant="text" width={100} height={20} />
                        </Box>
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Grid>
              ))}

            {subjects.length > 0 ? (
              subjects.map((subject, index) => (
                <Grid
                  ref={index === subjects.length - 1 ? lastSubjectRef : null}
                  key={subject.id}
                  sx={{
                    '&:hover': {
                      backgroundColor: '#f0f0f0', // Example: Light gray background on hover
                      cursor: 'pointer', // Example: Change cursor to pointer
                      transform: 'scale(1.02)', // Example: Slight scale effect
                      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)', // Example: Subtle shadow
                    },
                    transition: 'all 0.2s ease', // Smooth transitions
                  }}
                  size={{ xs: 12, md: 12, lg: 12 }}
                >
                  <Box>
                    <BlankCard>
                      <Box
                        sx={{
                          backgroundColor: index % 2 === 0 ? 'white' : '#ECF2FF',
                        }}
                      >
                        <CardContent
                          sx={{
                            pt: { xs: '20px', sm: '24px', lg: '24px' },
                            pr: { xs: '20px', sm: '24px', lg: '24px' },
                            pb: { xs: '5px !important', sm: '24px', lg: '24px !important' },
                            pl: { xs: '20px', sm: '24px', lg: '24px' },
                          }}
                        >
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            gap={2}
                            alignItems={{ xs: 'flex-start', sm: 'center' }}
                            flexWrap="wrap"
                          >
                            {/* Avatar + Name */}
                            <Box display="flex" alignItems="center" gap={2} minWidth={0}>
                              {/* <Avatar alt={subject.name} /> */}
                              <Box minWidth={0}>
                                <Typography
                                  variant="h6"
                                  noWrap
                                  sx={{
                                    maxWidth: '100%',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {subject.name}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    maxWidth: '100%',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                  }}
                                >
                                  {subject.branchName}
                                </Typography>
                              </Box>
                            </Box>

                            {/* Divider for mobile */}
                            <Box
                              sx={{
                                width: '100%',
                                height: '1px',
                                backgroundColor: 'rgba(0, 0, 0, 0.12)',
                                display: { xs: 'block', sm: 'none' },
                                mb: -3,
                              }}
                            />

                            {/* Action Buttons */}
                            <Stack
                              direction="row"
                              gap={1}
                              alignItems="center"
                              justifyContent="center"
                              sx={{
                                width: { xs: '100%', sm: 'auto' },
                                marginLeft: { xs: 0, sm: 'auto' },
                                mt: { xs: 2, sm: 0 },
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
                                      color="primary"
                                      fullWidth={true}
                                      startIcon={<Edit />}
                                      onClick={() => handleEditSubject(subject.id)}
                                    >
                                      Edit
                                    </Button>
                                  </Box>
                                )}

                                {/* Divider between buttons (mobile & desktop) */}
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
                                      color="error"
                                      fullWidth={true}
                                      startIcon={<Delete />}
                                      onClick={() => {
                                        setSelectedRow(subject);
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
              ))
            ) : (
              <Typography variant="body1">No students found</Typography>
            )}
          </Grid>

          {/* No Data Message */}
          {subjects.length === 0 && (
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


          {/* Modal for adding/editing Subject */}
          <Modal open={open} onClose={() => setOpen(false)} aria-labelledby="add-student-modal">
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: 400 }, // ✅ Mobile responsive width
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2, sm: 4 }, // ✅ Compact padding on mobile
                borderRadius: 2,
                maxHeight: { xs: '90vh', sm: 'auto' }, // ✅ Prevent modal overflow
                overflowY: 'auto', // ✅ Scrollable content for mobile
              }}
            >
              <Typography variant="h6" mb={2}>
                {editingId ? 'Edit Subject' : 'Add Subject'}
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


              <CustomFormLabel htmlFor="subject-type">Subject Type *</CustomFormLabel>
              <CustomSelect
                id="subject-type"
                name="subject_type"
                value={subjectType}
                onChange={(e) => setSubjectType(e.target.value)}
                fullWidth
                variant="outlined"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Select Subject Type
                </MenuItem>
                <MenuItem value="Theory">Theory</MenuItem>
                <MenuItem value="Practical">Practical</MenuItem>
                <MenuItem value="Optional">Optional</MenuItem>
                <MenuItem value="Mandatory">Mandatory</MenuItem>
              </CustomSelect>

              <TextField
                fullWidth
                label="Subject Name *"
                name="subject"
                id="subject"
                margin="normal"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />

              <TextField
                fullWidth
                label="Subject Code *"
                name="subjectCode"
                id="subjectCode"
                margin="normal"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
              />

              <TextField
                fullWidth
                label="Subject Author *"
                name="subjectAuthor"
                id="subjectAuthor"
                margin="normal"
                value={subjectAuthor}
                onChange={(e) => setSubjectAuthor(e.target.value)}
              />

              <Box mt={2} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
                {/* ✅ Stack buttons vertically on mobile */}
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
                  {editingId ? 'Update' : 'Create Subject'}
                </Button>
              </Box>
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
                width: { xs: '85%', sm: 400 }, // ✅ Responsive width
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2, sm: 4 }, // ✅ Smaller padding for phones
                borderRadius: 2,
                border: 'none',
                outline: 'none',
                textAlign: { xs: 'center', sm: 'left' }, // ✅ Centered content on mobile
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
                direction={{ xs: 'column', sm: 'row' }} // ✅ Vertical buttons on mobile
                gap={2}
                justifyContent={{ xs: 'center', sm: 'end' }}
              >
                <Button
                  onClick={() => {
                    setDeleteModal(false);
                    setSelectedRow(null);
                  }}
                  variant="text"
                >
                  Cancel
                </Button>

                <Button
                  onClick={() => {
                    if (selectedRow) {
                      handleDeleteSubject(selectedRow.id);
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
      )}
    </>
  );
};

export default Subject;
