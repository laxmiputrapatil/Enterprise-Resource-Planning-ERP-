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
import { IconMapPin } from '@tabler/icons';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import CustomFormLabel from '/src/components/forms/theme-elements/CustomFormLabel';
import CustomSelect from '/src/components/forms/theme-elements/CustomSelect';
import { Add, Delete, Edit } from '@mui/icons-material';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';

const mId = 2;
const sId = 2;

const ReferenceConfig = () => {
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [students, setStudents] = useState([]); // Student list
  const [open, setOpen] = useState(false); // Modal state
  const [newStudent, setNewStudent] = useState({ name: '', branchName: '' }); // New student details
  const [branches, setBranches] = useState([]); // State to store fetched branches
  const [selectedBranch, setSelectedBranch] = useState('');
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null); // Track if editing
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const observer = useRef(null); // Ref for infinite scroll observer
  const itemsPerPage = 2;
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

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
    fetchBranches();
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

  async function fetchReferenceConfig(page, query, isRefresh = false) {
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getReferenceDetails');
    fd.append('authToken', localStorage.getItem('authToken'));
    fd.append('token', localStorage.getItem('token'));
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);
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
    fetchReferenceConfig(page, searchQuery, page === 1); // ✅ If page = 1, refresh completely
  }, [page, searchQuery]);


  async function refreshData() {
    setStudents([]); // Clear the existing list
    setPage(1); // Reset pagination
    setHasMore(true); // Allow more data to be fetched
    await fetchReferenceConfig(1, searchQuery, true); // ✅ use correct variable
  }



  // Infinite Scroll Observer
  const lastStudentRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function handleSubmit(event) {
    event.preventDefault();
    const fd = new FormData();
    const isEditing = editingId !== null;

    fd.append('programType', isEditing ? 'updateReference' : 'addReference');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', name);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    if (isEditing) {
      fd.append('id', editingId);
    }

    try {
      const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);
      if (response.data.success) {
        toast.success(response.data.message);
        setOpen(false);
        setEditingId(null);
        refreshData(); // ✅ Ensure fresh data is loaded
      } else {
        if (response?.data?.messages?.length > 0) {
          response?.data?.messages.forEach((msg) => toast.error(msg));
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  }
  async function handleEditConfig(studentId) {
    const fd = new FormData();
    fd.append('programType', 'getReferenceDetailsForUpdate');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', studentId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);

      if (response.data?.data?.length > 0) {
        const studentData = response.data.data[0];

        setNewStudent({
          id: studentId,
          name: studentData.name,
          branchName: studentData.branch_id,
        });

        setSelectedBranch(studentData.branch_id);
        setName(studentData.name);
        setEditingId(studentId); // Set editing ID
        setOpen(true);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  }

  async function handleDeleteConfig(studentId) {
    const fd = new FormData();
    fd.append('programType', 'deleteReference');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', studentId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);
      if (response.data.type === 'success') {
        toast.success(response.data.message);
        refreshData(); // ✅ Ensure fresh data is loaded
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  }

  // Handle modal open/close
  const handleOpen = () => {
    setEditingId(null); // Ensure it's not in edit mode
    setSelectedBranch(''); // Reset branch selection
    setName(''); // Reset name field
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingId(null); // Reset edit state
    setSelectedBranch('');
    setName('');
  };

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
              setHasMore(true);
              setPage(1);
              setSearchQuery(e.target.value);
            }}
            placeholder="Search"
            aria-label="Favorites"
          />
          <Box ml="auto">
            {access?.is_add === '1' && (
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

          {students.map((student, index) => (
            <Grid
              ref={index === students.length - 1 ? lastStudentRef : null}
              key={student.id}
              size={{ xs: 12, md: 12, lg: 12 }}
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
              <BlankCard>
                <Box
                  sx={{
                    backgroundColor: index % 2 === 0 ? 'white' : '#ECF2FF',
                  }}
                >
                  <CardContent
                    sx={{
                      pt: { xs: '20px', sm: '24px', lg: '24px' }, // 10px padding-top only on xs
                      pr: { xs: '20px', sm: '24px', lg: '24px' }, // same for right
                      pb: { xs: '5px !important', sm: '24px', lg: '24px !important' }, // override padding-bottom on xs only
                      pl: { xs: '20px', sm: '24px', lg: '24px' }, // same for left
                    }}
                  >
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      gap={2}
                      alignItems={{ xs: 'flex-start', sm: 'center' }}
                      flexWrap="wrap"
                    >
                      {/* Avatar + Name (Always side by side) */}
                      <Box display="flex" alignItems="center" gap={2} minWidth={0}>
                        <Avatar alt={student.name} />
                        <Box minWidth={0}>
                          <Typography
                            variant="h6"
                            // noWrap
                            sx={{
                              maxWidth: { xs: '200px', sm: '200px' },
                              // overflow: 'hidden',
                              // textOverflow: 'ellipsis',
                            }}
                          >
                            {student.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            // noWrap
                            sx={{
                              maxWidth: { xs: '200px', sm: '200px' },
                              // overflow: 'hidden',
                              // textOverflow: 'ellipsis',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                            }}
                          >
                            {student.branchName}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Buttons */}
                      <Box
                        sx={{
                          width: '100%',
                          height: '1px',
                          backgroundColor: 'rgba(0, 0, 0, 0.12)',
                          display: { xs: 'block', sm: 'none' }, // only on mobile
                          mb: -4, // small margin below line, so buttons aren’t too close
                        }}
                      />

                      <Stack
                        direction="row"
                        gap={1}
                        alignItems="center"
                        justifyContent="center"
                        sx={{
                          width: { xs: '100%', sm: 'auto' },
                          marginLeft: { xs: 0, sm: 'auto' }, // Push to far right on desktop
                          mt: { xs: 2, sm: 0 },
                          mb: { xs: 0, sm: 0 }, // Margin top on mobile to give spacing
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
                                variant="contained"
                                color="primary"
                                startIcon={<Edit />}
                                onClick={() => handleEditConfig(student.id)}
                                sx={buttonStyle}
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
                                variant="contained"
                                color="error"
                                startIcon={<Delete />}
                                onClick={() => {
                                  setSelectedRow(student);
                                  setDeleteModal(true);
                                }}
                                sx={buttonStyle}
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
            </Grid>
          ))}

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
        </Grid>
      )}

      {/* Modal for adding new student */}
      <Modal open={open} onClose={() => setOpen(false)} aria-labelledby="add-student-modal">
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', sm: 400 }, // ✅ Full width on mobile
            maxHeight: { xs: '85vh', sm: 'none' }, // ✅ Limit height on mobile
            overflowY: { xs: 'auto', sm: 'visible' }, // ✅ Scrollable if overflowing
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 2.5, sm: 4 }, // ✅ Slightly reduced padding on small screens
            borderRadius: 2,
          }}
        >
          <Typography variant="h6" mb={2}>
            Add Reference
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

          <CustomFormLabel htmlFor="branch-select">Reference Name</CustomFormLabel>
          <CustomTextField
            fullWidth
            placeholder="Reference Name"
            name="name"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Box sx={{ mt: 4 }} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
            {/* ✅ Buttons stack vertically on mobile */}
            <Button fullWidth variant="contained" color="error" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              onClick={handleSubmit}
            >
              {editingId ? 'Update Reference' : 'Create Reference'}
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
            width: { xs: '90%', sm: 400 }, // ✅ Mobile: take most of screen width
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 3, sm: 4 }, // ✅ Reduced padding on small screens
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
                setSelectwedRow(null);
              }}
              variant="text"
              fullWidth={true} // ✅ Full width on mobile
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
              fullWidth={true} // ✅ Full width on mobile
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Modal>

    </>
  );
};

export default ReferenceConfig;
