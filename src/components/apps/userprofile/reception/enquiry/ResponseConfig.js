import React, { useCallback, useEffect, useRef, useState } from 'react';
import BlankCard from '/src/components/shared/BlankCard';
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
  Skeleton,
} from '@mui/material';
import toast from 'react-hot-toast';
import Grid from '@mui/material/Grid2';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import CustomFormLabel from '/src/components/forms/theme-elements/CustomFormLabel';
import CustomSelect from '/src/components/forms/theme-elements/CustomSelect';
import { Add, Delete, Edit } from '@mui/icons-material';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';

const mId = 2;
const sId = 3;

const ResponseConfig = () => {
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [name, setName] = useState('');
  const [open, setOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [newStudent, setNewStudent] = useState({ id: null, name: '', branchName: '' });
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const observer = useRef(null); // Ref for infinite scroll observer
  const itemsPerPage = 10;
  const [searchQuery, setSearchQuery] = useState('');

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

  // Fetch branch details
  async function fetchBranches() {
    const fd = new FormData();
    fd.append('programType', 'getBranchDetailsAll');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('branch/branchCurl', fd);
      setBranches(response?.data?.data || []);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  }
  useEffect(() => {
    fetchBranches();
  }, []);

  async function fetchResponseConfig(page, query, isRefresh = false) {
    if (!hasMore) {
      return;
    }
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getResponseDetails');
    fd.append('authToken', localStorage.getItem('authToken'));
    fd.append('token', localStorage.getItem('token'));
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
      // console.log(response);
      if (response.data && Array.isArray(response.data.data)) {
        if (isRefresh) {
          setStudents(response.data.data); // ✅ Replace entire list
        } else {
          setStudents((prev) => [...prev, ...response.data.data]); // Append for infinite scroll
        }
        setHasMore(response.data.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchResponseConfig(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]); // Refetch when page changes

  // Handle Add or Edit Submission
  async function handleSubmit(event) {
    event.preventDefault();

    const fd = new FormData();
    const isEditing = !!newStudent.id;

    fd.append('programType', isEditing ? 'updateResponse' : 'addResponse');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', name);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    if (isEditing) {
      fd.append('id', newStudent.id);
    }

    // console.log('Submitting Data:', Object.fromEntries(fd.entries()));

    try {
      const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
      // console.log('Response from server:', response.data);
      if (response.data.success) {
        toast.success(response.data.message);
      } else {
        if (response?.data?.messages?.length > 0) {
          response?.data?.messages.forEach((msg) => toast.error(msg));
        } else {
          toast.error(response.data.message);
        }
      }
      setSelectedBranch('');
      setName('');
      setNewStudent({ id: null, name: '', branchName: '' });
      setOpen(false);
      refreshData(); // Refresh current page data
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  }

  // Handle Edit Action
  async function handleEditConfig(studentId) {
    const fd = new FormData();
    fd.append('programType', 'getDetailsForUpdate');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', studentId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
      if (response.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
        const studentData = response.data.data[0];

        setNewStudent({
          id: studentId,
          name: studentData.name,
          branchName: studentData.branch_id,
        });

        setSelectedBranch(studentData.branch_id);
        setName(studentData.name);
        setOpen(true);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  }

  async function handleDeleteConfig(studentId) {
    const fd = new FormData();
    fd.append('programType', 'deleteResponse');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', studentId); // Append the student ID
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    // console.log('Deleting student ID:', studentId);

    try {
      const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
      console.log('Delete Response:', response);
      toast.success(response.data.message);
      // Refresh the list after deletion
      refreshData();
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  }

  // Open modal for adding new student
  const handleOpen = () => {
    setNewStudent({ id: null, name: '', branchName: '' }); // Reset form
    setSelectedBranch('');
    setName('');
    setOpen(true);
  };

  // Infinite Scroll Observer
  const lastStudentRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function refreshData() {
    setStudents([]); // Clear the existing list
    setCurrentPage(1); // Reset pagination
    setHasMore(true); // Allow more data to be fetched
    fetchResponseConfig(currentPage, '', true); // ✅ Fetch fresh data immediately
  }

  const buttonStyle = {
    textTransform: 'none',
    color: 'text.primary',

    fontWeight: 500,

    borderRadius: 0,
    minWidth: '80px',
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: 'transparent',
      color: 'primary.main',
      boxShadow: 'none', // remove any shadow on hover/focus
    },
    '&:focus, &:active': {
      backgroundColor: 'transparent',
      color: 'primary.main',
      boxShadow: 'none', // remove any shadow on hover/focus
    },
  };

  return (
    <>
      {/* No permission */}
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
        <Grid container spacing={1}>
          <TextField
            size="small"
            onChange={(e) => {
              setStudents([]);
              setHasMore(true);
              setCurrentPage(1);
              setSearchQuery(e.target.value);
            }}
            placeholder="Search"
            aria-label="Favorites"
          />
          <Box ml="auto">
            {access.is_add === '1' && (
              <Button startIcon={<Add />} variant="text" color="primary" onClick={handleOpen}>
                Add
              </Button>
            )}
          </Box>

          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

          {/* 🔥 Show Skeleton Loader when loading */}
          {loading &&
            students.length === 0 &&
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

          {students.length > 0 ? (
            students.map((student, index) => (
              <Grid
                ref={index === students.length - 1 ? lastStudentRef : null}
                key={index}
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
                          {/* Avatar + Info */}
                          <Box display="flex" alignItems="center" gap={2} minWidth={0}>
                            <Avatar alt={student.name} />
                            <Box minWidth={0}>
                              <Typography
                                variant="h6"
                                // noWrap
                                sx={{
                                  maxWidth: '100%',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {student.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                // noWrap
                                sx={{
                                  maxWidth: '100%',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 0.5,
                                  color: 'text.secondary',
                                }}
                              >
                                {student.branchName}
                              </Typography>
                            </Box>
                          </Box>

                          {/* Separator line on mobile */}
                          <Box
                            sx={{
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                              display: { xs: 'block', sm: 'none' },
                              mb: -3,
                            }}
                          />

                          {/* Buttons */}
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
                                flexDirection: 'row',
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
                                    startIcon={<Edit />}
                                    onClick={() => handleEditConfig(student.id)}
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
                                    color="error"
                                    startIcon={<Delete />}
                                    onClick={() => {
                                      setSelectedRow(student);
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
      )}
      {/* No Data Message */}
      {students.length === 0 && (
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

      {/* Modal for Add/Edit */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', sm: 400 }, // responsive width
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 2.5, sm: 4 }, // smaller padding on mobile
            borderRadius: 2,
            maxHeight: { xs: '90vh', sm: 'none' }, // prevent overflow on small screens
            overflowY: { xs: 'auto', sm: 'visible' },
          }}
        >
          <Typography variant="h6" mb={2} textAlign={{ xs: 'center', sm: 'left' }}>
            {newStudent.id ? 'Edit Response' : 'Add Response'}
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
                  whiteSpace: 'normal',
                  wordBreak: 'break-word',
                }}
              >
                {branch.name}
              </MenuItem>
            ))}
          </CustomSelect>

          <CustomFormLabel htmlFor="branch-select" sx={{ mt: 2 }}>
            Response Name
          </CustomFormLabel>
          <CustomTextField
            fullWidth
            placeholder="Enter Response"
            label="Name"
            name="name"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Box mt={4} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
            <Button
              variant="contained"
              fullWidth
              color="error"
              onClick={() => setOpen(false)}
              sx={{ fontSize: { xs: '0.85rem', sm: '1rem' }, py: { xs: 1, sm: 1.5 } }}
            >
              Cancel
            </Button>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              onClick={handleSubmit}
              sx={{ fontSize: { xs: '0.85rem', sm: '1rem' }, py: { xs: 1, sm: 1.5 } }}
            >
              {newStudent.id ? 'Update' : 'Add'}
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
            width: { xs: '90%', sm: 400 },
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 2.5, sm: 4 },
            borderRadius: 2,
            border: 'none',
            outline: 'none',
            maxHeight: { xs: '90vh', sm: 'none' },
            overflowY: { xs: 'auto', sm: 'visible' },
          }}
        >
          <Typography
            id="modal-modal-title"
            variant="h6"
            component="h2"
            textAlign={{ xs: 'center', sm: 'left' }}
          >
            Delete Record
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2, textAlign: { xs: 'center', sm: 'left' } }}>
            Are you sure you want to delete this record? This action cannot be reverted.
          </Typography>
          <Stack
            mt={3}
            direction={{ xs: 'column', sm: 'row' }}
            gap={2}
            justifyContent={{ xs: 'center', sm: 'end' }}
          >
            <Button
              onClick={() => {
                setDeleteModal(false);
                setSelectwedRow(null);
              }}
              variant="text"
              fullWidth={false}
              sx={{
                fontSize: { xs: '0.85rem', sm: '1rem' },
                width: { xs: '100%', sm: 'auto' },
              }}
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
              fullWidth={false}
              sx={{
                fontSize: { xs: '0.85rem', sm: '1rem' },
                width: { xs: '100%', sm: 'auto' },
              }}
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Modal>

    </>
  );
};

export default ResponseConfig;
