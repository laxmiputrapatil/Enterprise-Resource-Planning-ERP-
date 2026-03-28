import React, { useCallback, useEffect, useRef, useState } from 'react';
import BlankCard from '../../../../shared/BlankCard';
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
import { useNavigate } from 'react-router';
import CustomFormLabel from '../../../../forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../../../forms/theme-elements/CustomSelect';
import { Add, Delete, Edit, Update } from '@mui/icons-material';
import toast from 'react-hot-toast';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../../api/apiCall';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 11;
const sId = 1;

const FeesTypePage = () => {
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [configs, setConfigs] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // Track if editing
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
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

  useEffect(() => {
    fetchBranches();
    fetchConfig(searchQuery, currentPage);
  }, [currentPage, searchQuery, hasMore]);

  // Branch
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

  // Program for fetching data with infinite lodaing...
  async function fetchConfig(query, page = 1) {
    // console.log('Triggered');

    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getFeesTypeDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('searchTerm', query);

    try {
      const response = await axiosInstance.post('studentAccounting/feesType', fd);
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

    fd.append('programType', isEditing ? 'updateFeesType' : 'addFeesType');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', name);
    fd.append('description', description);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    if (isEditing) {
      fd.append('id', editingId); // Append ID only if editing
    }

    try {
      const response = await axiosInstance.post('studentAccounting/feesType', fd);
      // console.log('Response from server:', response);
      toast.dismiss(loadingId);
      if (response.data?.code === 'Error') {
        toast.error(response.data.message);
      } else {
        toast.success(response.data.message);
      }
      setOpen(false);
      setEditingId(null);
      setSelectedBranch('');
      setName('');
      setConfigs([]);
      setHasMore(true);
      setCurrentPage(1);
      fetchConfig('', 1); // Refresh the list after submission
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

      const response = await axiosInstance.post('studentAccounting/feesType', fd);
      // console.log('Edit API Response:', response?.data);

      if (response?.data?.data?.length > 0) {
        const data = response.data.data[0];
        // console.log(data);
        setEditingId(configId);
        setSelectedBranch(data.branch_id || ''); // Ensure it's not undefined
        setName(data.name || ''); // Ensure it's not undefined
        setDescription(data.description || ''); // Ensure it's not undefined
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
    fd.append('programType', 'deleteFeesType');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', configId); // Append the student ID
    // console.log('Deleting student ID:', configId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('studentAccounting/feesType', fd);
      // console.log('Delete Response:', response.data);
      toast.dismiss(loadingId);
      toast.success(response.data.message);
      setDeleteModal(false);
      // Refresh the list after deletion
      setConfigs([]);
      setHasMore(true);
      setCurrentPage(1);
      fetchConfig('', 1);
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
          <Grid container spacing={1}>
            <TextField
              id=""
              label=""
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => {
                setConfigs([]);
                setCurrentPage(1);
                setHasMore(true);
                setSearchQuery(e.target.value || '');
              }}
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

            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

            {configs.map((config, index) => (
              <Grid
                ref={index === configs.length - 1 ? lastSubjectRef : null}
                key={config.id}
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
                          pt: { xs: '20px', sm: '24px', lg: '24px' }, // 10px padding-top only on xs
                          pr: { xs: '20px', sm: '24px', lg: '24px' }, // same for right
                          pb: { xs: '5px !important', sm: '24px', lg: '24px !important' }, // override padding-bottom on xs only
                          pl: { xs: '20px', sm: '24px', lg: '24px' }, // same for left
                        }}
                      >
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          gap={2}
                          sx={{ display: 'flex', justifyContent: 'space-between' }}
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                        >
                          {/* <Avatar alt="Remy Sharp" /> */}
                          <Box>
                            <Typography
                              marginBottom={1}
                              variant="h6"
                              textOverflow={'ellipsis'}
                              noWrap
                            >
                              {config.feesTypeName}
                            </Typography>
                            <Typography
                              marginBottom={1}
                              variant="h6"
                              textOverflow={'ellipsis'}
                              noWrap
                            >
                              {config.description}
                            </Typography>
                            <Typography
                              marginBottom={1}
                              variant="caption"
                              noWrap
                              fontWeight={600}
                              textOverflow={'ellipsis'}
                              sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                            >
                              {config.branchName}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                              display: { xs: 'block', sm: 'none' },
                              mb: -3,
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
                                    fullWidth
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
                                    color="error"
                                    fullWidth
                                    startIcon={<Delete />}
                                    onClick={() => {
                                      setDeleteItem(config.id);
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
          {!loading && configs.length === 0 && (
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

          {/* Delete Modal */}
          <Modal
            open={deleteModal}
            onClose={() => {
              setDeleteModal(false);
              setDeleteItem(null);
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: '80%', md: 400 }, // ✅ Responsive width
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 3, md: 4 },
                borderRadius: 2,
                maxHeight: { xs: '90vh', md: 'auto' }, // ✅ Prevent overflow on small screens
                overflowY: { xs: 'auto', md: 'visible' },
              }}
            >
              {/* Heading */}
              <Typography
                variant="h5"
                color="error"
                mb={2}
                textAlign={{ xs: 'center', md: 'left' }}
              >
                Confirm Delete!
              </Typography>

              <Typography variant="body1" color="error" textAlign={{ xs: 'center', md: 'left' }}>
                Are you sure you want to delete this record?
              </Typography>
              <Typography
                variant="body1"
                color="error"
                mb={2}
                textAlign={{ xs: 'center', md: 'left' }}
              >
                Records once deleted cannot be retrieved.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} justifyContent="center">
                <Button
                  fullWidth
                  color="error"
                  variant="contained"
                  onClick={() => handleDeleteConfig(deleteItem)}
                >
                  Delete
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => {
                    setDeleteModal(false);
                    setDeleteItem(null);
                  }}
                >
                  Cancel
                </Button>
              </Stack>
            </Box>
          </Modal>

          {/* Add / Edit Modal */}
          <Modal
            open={open}
            onClose={() => {
              setOpen(false);
              setSelectedBranch('');
              setName('');
              setDescription('');
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: '85%', md: 450 }, // ✅ Responsive width
                bgcolor: 'background.paper',
                boxShadow: 24,
                px: { xs: 2, md: 3 },
                py: { xs: 3, md: 3 },
                borderRadius: 2,
                maxHeight: { xs: '90vh', md: 'auto' }, // ✅ Prevent modal overflow on small screens
                overflowY: { xs: 'auto', md: 'visible' },
              }}
            >
              {/* Heading */}
              <Typography variant="h6" mb={2} textAlign={{ xs: 'center', md: 'left' }}>
                {editingId ? 'Edit Fees Type' : 'Add Fees Type'}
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
                    display: 'block',
                    maxWidth: '100%',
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
                      whiteSpace: 'normal', // wrap long branch names in dropdown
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
                name="name"
                margin="normal"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <TextField
                fullWidth
                label="Description"
                name="description"
                margin="normal"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <Box mt={2} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
                <Button
                  fullWidth
                  color="error"
                  variant="contained"
                  onClick={() => {
                    setOpen(false);
                    setSelectedBranch('');
                    setName('');
                    setDescription('');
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
                >
                  {editingId ? 'Update Fees Type' : 'Create Fees Type'}
                </Button>
              </Box>
            </Box>
          </Modal>

        </>
      )}
    </>
  );
};

export default FeesTypePage;
