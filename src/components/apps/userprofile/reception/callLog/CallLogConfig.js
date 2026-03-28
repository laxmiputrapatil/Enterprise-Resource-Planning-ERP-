import React, { useCallback, useEffect, useRef, useState } from 'react';
import BlankCard from '/src/components/shared/BlankCard';
import {
  CardContent,
  Box,
  Stack,
  Avatar,
  Button,
  Typography,
  Modal,
  MenuItem,
  Skeleton,
  TextField,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import { useNavigate } from 'react-router'; // Import useNavigate
import CustomFormLabel from '/src/components/forms/theme-elements/CustomFormLabel';
import CustomSelect from '/src/components/forms/theme-elements/CustomSelect';
import { Add, Delete, Edit } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { hitApi } from '../../../../../api/apiCall';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 2;
const sId = 6;

const CallLogConfig = () => {
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [configs, setConfigs] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [name, setName] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // Track if editing
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 1;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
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
  }, []);

  async function fetchBranches() {
    try {
      const fd = new FormData();
      fd.append('programType', 'getBranchDetailsAll');
      fd.append('authToken', authToken);
      fd.append('token', token);
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');

      const response = await axiosInstance.post('branch/branchCurl', fd);
      setBranches(response?.data?.data || []);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  }
  useEffect(() => {
    fetchBranches();
  }, []);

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

  async function fetchSubjects(page, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      // const response = await getBranchData(fd);
      const response = await hitApi(
        'reception/configReception_callPurposeCurl',
        'getCallPurposeDetails',
        fd,
      );
      console.log(response);
      if (response.data && Array.isArray(response.data)) {
        setConfigs((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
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
    fetchSubjects(currentPage, searchQuery);
  }, [currentPage, searchQuery]);

  async function handleSubmit(event) {
    event.preventDefault();

    const fd = new FormData();
    const isEditing = !!editingId;
    fd.append('programType', isEditing ? 'updateCallPurpose' : 'addCallPurpose');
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
      const response = await axiosInstance.post('reception/configReception_callPurposeCurl', fd);
      // console.log(response);
      if (response.data.type === 'success') {
        toast.success(response.data.message);
        reload();
        setOpen(false);
        setEditingId(null);
        setSelectedBranch('');
        setName('');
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

  async function handleEditConfig(configId) {
    const fd = new FormData();
    fd.append('programType', 'getDetailsForUpdate');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', configId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_callPurposeCurl', fd);
      console.log('Edit API Response:', response?.data);

      if (response?.data?.data?.length > 0) {
        const data = response.data.data[0];
        setEditingId(configId);
        setSelectedBranch(data.branch_id || ''); // Ensure it's not undefined
        setName(data.name || ''); // Ensure it's not undefined
        setOpen(true);
      } else {
        console.error('No data found for editing.');
      }
    } catch (error) {
      console.error('Error fetching details:', error);
    }
  }

  async function handleDeleteConfig(configId) {
    const fd = new FormData();
    fd.append('programType', 'deleteCallPurpose');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', configId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('reception/configReception_callPurposeCurl', fd);
      if (response.data.type === 'success') {
        reload();
        toast.success(response.data.message);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error deleting config:', error);
    }
  }

  // Handle modal open/close
  const handleOpen = () => {
    setEditingId(null); // Ensure it's not in edit mode
    setSelectedBranch(''); // Reset branch selection
    setName(''); // Reset name field
    setOpen(true);
  };

  function reload() {
    setConfigs([]); // Clear previous data
    setHasMore(true);
    setCurrentPage(1);
    fetchSubjects(currentPage, '');
  }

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
        <>
          <Grid container spacing={1}>
            <TextField
              onChange={(e) => {
                setHasMore(true);
                setCurrentPage(1);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search"
              aria-label="Favorites"
            />{' '}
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
              configs.length === 0 &&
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
            {/* List */}
            {configs.map((config, idx) => (
              <Grid
                ref={idx === configs.length - 1 ? lastSubjectRef : null}
                key={idx}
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
                    <Box
                      sx={{
                        backgroundColor: idx % 2 === 0 ? 'white' : '#ECF2FF',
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
                          {/* Avatar + Info */}
                          <Box display="flex" alignItems="center" gap={2} minWidth={0}>
                            <Avatar alt="Remy Sharp" />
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
                                {config.name}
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
                                }}
                              >
                                {config.branchName}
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
                              mb: -3, // small margin below line, so buttons aren’t too close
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
                              mt: { xs: 2, sm: 0 },
                            }}
                          >
                            {/* Mobile layout override using inner wrapper */}
                            <Box
                              sx={{
                                display: 'flex',
                                width: { xs: '100%', sm: 'auto' },
                                justifyContent: { xs: 'space-between', sm: 'unset' },
                                alignItems: 'center',
                                flexDirection: { xs: 'row', sm: 'row' },
                              }}
                            >
                              {/* Edit Button - left center on mobile */}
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
                                    onClick={() => handleEditConfig(config.id)}
                                  >
                                    Edit
                                  </Button>
                                </Box>
                              )}

                              {/* Divider */}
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

                              {/* Delete Button - right center on mobile */}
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
                                      setSelectedRow(config);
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
          {configs.length === 0 && (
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

          {/* Add/Edit Call Log Modal */}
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
                maxHeight: { xs: '90vh', sm: 'none' }, // avoid modal overflow
                overflowY: { xs: 'auto', sm: 'visible' }, // enable scroll if needed
              }}
            >
              <Typography
                variant="h6"
                mb={2}
                textAlign={{ xs: 'center', sm: 'left' }}
              >
                {editingId ? 'Edit Call Log' : 'Add Call Log'}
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

              <CustomFormLabel htmlFor="call-log" sx={{ mt: 2 }}>
                Enter Call Log
              </CustomFormLabel>

              <CustomTextField
                fullWidth
                placeholder="Enter Call Log"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <Box
                mt={4}
                display="flex"
                flexDirection={{ xs: 'column', sm: 'row' }}
                gap={2}
              >
                <Button
                  fullWidth
                  variant="contained"
                  color="error"
                  onClick={() => setOpen(false)}
                  sx={{
                    fontSize: { xs: '0.85rem', sm: '1rem' },
                    py: { xs: 1, sm: 1.5 },
                  }}
                >
                  Cancel
                </Button>
                <Button
                  fullWidth
                  startIcon={editingId ? <Edit /> : <Add />}
                  variant="contained"
                  color="primary"
                  onClick={handleSubmit}
                  sx={{
                    fontSize: { xs: '0.85rem', sm: '1rem' },
                    py: { xs: 1, sm: 1.5 },
                  }}
                >
                  {editingId ? 'Update' : 'Create'}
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
              <Typography
                id="modal-modal-description"
                sx={{
                  mt: 2,
                  textAlign: { xs: 'center', sm: 'left' },
                }}
              >
                Are you sure you want to delete this record? This action cannot be
                reverted.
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
      )}
    </>
  );
};

export default CallLogConfig;
