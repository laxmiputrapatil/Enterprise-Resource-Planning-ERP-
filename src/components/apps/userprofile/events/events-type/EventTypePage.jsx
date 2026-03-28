import React, { useCallback, useEffect, useRef, useState } from 'react';
import BlankCard from '../../../../shared/BlankCard';
import NoData from 'src/assets/NoData.jpg';
import {
  CardContent,
  Box,
  Stack,
  Button,
  Typography,
  TextField,
  Modal,
  MenuItem,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { axiosInstance } from '../../../../../views/authentication/authForms/ApiInstance';
import CustomFormLabel from '../../../../forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../../../forms/theme-elements/CustomSelect';
import { Add, Delete, Edit, Update } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { hitApi } from '../../../../../api/apiCall';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 10;
const sId = 2;

const EventTypePage = () => {
  // const navigate = useNavigate();
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [configs, setConfigs] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [name, setName] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // Track if editing
  const [searchQuery, setSearchQuery] = useState('');
  const [rowToDelete, setRowToDelete] = useState(null);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);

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
      fd.append('session', localStorage.getItem('sessionId') || '');
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
      const response = await axiosInstance.post('branch/branchCurl', fd);
      setBranches(response?.data?.data || []);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  }
  // console.log(configs.length);

  useEffect(() => {
    fetchBranches();
    fetchConfig(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

  // Program for fetching data with infinite lodaing...
  async function fetchConfig(page, query) {
    // console.log('Triggered');

    if (!hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getEventTypeDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    try {
      const response = await axiosInstance.post('events/eventType', fd);
      // console.log(response);
      if (response.data && Array.isArray(response.data.data)) {
        setConfigs((prev) => (page === 1 ? response.data.data : [...prev, ...response.data.data]));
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

  async function handleSubmit(event) {
    event.preventDefault(); // Prevent default form submission
    const loadingId = toast.loading('Processing...');
    const fd = new FormData();
    const isEditing = editingId ? true : false; // Check if updating or adding

    fd.append('programType', isEditing ? 'updateEventType' : 'addEventType');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', name);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    if (isEditing) {
      fd.append('id', editingId); // Append ID only if editing
    }

    // Logging the submitted data
    // console.log('Submitting the following data:');
    // for (let pair of fd.entries()) {
    //   console.log(pair[0] + ': ' + pair[1]);
    // }

    try {
      const response = await axiosInstance.post('events/eventType', fd);
      console.log('Response from server:', response);
      toast.dismiss(loadingId);
      if (response.data.success) {
        toast.success(response.data.message);
        setOpen(false);
        setEditingId(null);
        setSelectedBranch('');
        setName('');
        setCurrentPage(1);
        setHasMore(true);
        fetchConfig(currentPage); // Refresh the list after submission
      } else {
        if (response.data.messages?.length > 0) {
          response.data.messages?.forEach((ele) => toast.error(ele));
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error(response.data.message);
    }
  }

  async function handleEditConfig(configId) {
    try {
      const fd = new FormData();
      fd.append('programType', 'getDetailsForUpdate');
      fd.append('authToken', authToken);
      fd.append('token', token);
      fd.append('id', configId);
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');

      const response = await axiosInstance.post('events/eventType', fd);
      // console.log('Edit API Response:', response?.data);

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
    const loadingId = toast.loading('Procesing');
    const fd = new FormData();
    fd.append('programType', 'deleteEventType');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', configId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('events/eventType', fd);
      console.log('Delete Response:', response.data);
      toast.dismiss(loadingId);
      toast.success(response.data.message);
      setCurrentPage(1);
      setConfigs([]);
      setHasMore(true);
      fetchConfig(currentPage);
    } catch (error) {
      console.error('Error deleting student:', error);
      toast.error(response.data.message);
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
          <Grid container spacing={3}>
            <TextField
              onChange={(e) => {
                setHasMore(true);
                setCurrentPage(1);
                e.target.value && setSearchQuery(e.target.value);
              }}
              placeholder="Search"
              aria-label="Favorites"
            />
            <Box ml="auto">
              {access?.is_add === '1' && (
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  color="primary"
                  onClick={handleOpen}
                >
                  Add
                </Button>
              )}
            </Box>

            {configs.map((config, index) => (
              <Grid
                ref={index === configs.length - 1 ? lastSubjectRef : null}
                key={index}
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
                          {/* Name + Branch */}
                          <Stack direction="row" gap={2} alignItems="center" flexWrap="wrap">
                            <Box>
                              <Typography variant="h6" textOverflow="ellipsis">
                                {config.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                textOverflow="ellipsis"
                                sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                              >
                                {config.branchName}
                              </Typography>
                            </Box>
                          </Stack>

                          {/* Buttons: Always side-by-side */}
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
                                    onClick={() => handleEditConfig(config.id)}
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
                                    variant="text"
                                    color="error"
                                    startIcon={<Delete />}
                                    onClick={() => {
                                      setRowToDelete(config.id);
                                      setOpenDeleteModal(true);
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

          {configs?.length === 0 && !loading ? (
            <Grid
              item
              display="flex"
              flexDirection="column"
              justifyContent="center"
              alignItems="center"
              size={{ xs: 12, md: 12, lg: 12 }}
              sx={{ mt: 3 }}
            >
              <img src={NoData} alt="No Data" style={{ maxWidth: 400, height: 'auto' }} />
            </Grid>
          ) : (
            <>
              {loading && (
                <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
                  <Typography align="center">Loading...</Typography>
                </Grid>
              )}
            </>
          )}

          {/* Edit / Add Modal */}
          <Modal open={open} onClose={() => setOpen(false)}>
            <Box
              sx={{
                position: 'absolute',
                top: { xs: '50%', md: '50%' },
                left: { xs: '50%', md: '50%' },
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: '80%', md: 400 }, // ✅ responsive width
                maxWidth: '95%',
                bgcolor: 'background.paper',
                boxShadow: 24,
                px: { xs: 2, md: 3 },
                py: { xs: 3, md: 3 },
                borderRadius: 2,
                maxHeight: { xs: '90vh', md: 'auto' }, // ✅ prevent overflow
                overflowY: { xs: 'auto', md: 'visible' },
              }}
            >
              {/* Heading */}
              <Typography variant="h6" mb={2}>
                {editingId ? 'Edit Event Type' : 'Add Event Type'}
              </Typography>


              <CustomFormLabel htmlFor="branch-select">Select Branch</CustomFormLabel>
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
                    maxWidth: '100%',
                    display: 'block',
                  },
                }}
              >
                <MenuItem value="" disabled>
                  Select a Branch
                </MenuItem>
                {branches.map((branch) => (
                  <MenuItem
                    key={branch.id}
                    value={branch.id}
                    sx={{
                      whiteSpace: 'normal', // allow wrapping in dropdown
                      wordBreak: 'break-word',
                    }}
                  >
                    {branch.name}
                  </MenuItem>
                ))}
              </CustomSelect>


              <TextField
                fullWidth
                label="Name"
                margin="normal"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <Box mt={2} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
                <Button
                  fullWidth
                  variant="contained"
                  color="error"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  fullWidth
                  startIcon={editingId ? <Edit /> : <Add />}
                  variant="contained"
                  color="primary"
                  onClick={handleSubmit}
                >
                  {editingId ? 'Update' : 'Create'}
                </Button>
              </Box>
            </Box>
          </Modal>

          {/* Delete Modal */}
          <Modal
            open={openDeleteModal}
            onClose={() => {
              setRowToDelete(null);
              setOpenDeleteModal(false);
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: '80%', md: 400 }, // ✅ responsive width
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 3, md: 4 },
                borderRadius: 2,
                maxHeight: { xs: '90vh', md: 'auto' },
                overflowY: { xs: 'auto', md: 'visible' },
              }}
            >
              <Typography id="modal-modal-title" variant="h6" color="error" component="h2">
                Delete Record
              </Typography>
              <Typography id="modal-modal-description" color="error" sx={{ mt: 2 }}>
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
                    setOpenDeleteModal(false);
                    setRowToDelete(null);
                  }}
                  variant="outlined"
                  color="inherit"
                  fullWidth={true}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    handleDeleteConfig(rowToDelete);
                    setOpenDeleteModal(false);
                    setRowToDelete(null);
                  }}
                  startIcon={<Delete />}
                  variant="contained"
                  color="error"
                  fullWidth={true}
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

export default EventTypePage;
