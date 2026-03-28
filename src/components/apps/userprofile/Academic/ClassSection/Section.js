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
  Skeleton,
  InputLabel,
  FormControl,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { axiosInstance } from '../../../../../views/authentication/authForms/ApiInstance';
import CustomFormLabel from '../../../../forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../../../forms/theme-elements/CustomSelect';
import toast from 'react-hot-toast';
import { Add, Delete, Edit } from '@mui/icons-material';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 3;
const sId = 2;

const Section = () => {
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [branches, setBranches] = useState([]);
  const [sections, setSections] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [newSection, setNewSection] = useState({ name: '', branchName: '', capacity: '' });
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [hasMore, setHasMore] = useState(true);

  const [access, setAccess] = useState({});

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
    fetchSectionsData(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

  async function fetchSectionsData(page, query) {
    // console.log("Has More ", hasMore, "Loading ", loading);
    if (!hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getSectionDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('academic/sectionCurl', fd);
      // console.log(response);
      if (response.data && Array.isArray(response.data.data)) {
        setSections((prev) => (page === 1 ? response.data.data : [...prev, ...response.data.data]));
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

  // Add or Update
  async function handleSubmit(event) {
    event.preventDefault(); // Prevent default form submission
    const fd = new FormData();
    const isEditing = newSection.id ? true : false; // Check if updating or adding
    fd.append('programType', isEditing ? 'updateSection' : 'addSection');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', name);
    fd.append('capacity', capacity);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    if (isEditing) {
      fd.append('id', newSection.id); // Append ID only if editing
    }
    try {
      const response = await axiosInstance.post('academic/sectionCurl', fd);

      console.log('Response from server:', response.data.messages);
      if (response.data.success) {
        toast.success(response.data.message);
        setSelectedBranch('');
        setName('');
        setNewSection({ name: '', capacity: '', branchName: '', id: null }); // Reset newStudent state
        setCurrentPage(1);
        setOpen(false); // Close modal
        setHasMore(true);
        setSections([]); // Clear sections
        fetchSectionsData(1, '');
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

  const handleClose = () => {
    setOpen(false);
    setEditingId(null); // Reset edit state
    setSelectedBranch('');
    setName('');
  };

  async function handleEditSection(sectionId) {
    const fd = new FormData();
    fd.append('programType', 'getDetailsForUpdate');
    setEditingId(sectionId);
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', sectionId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('academic/sectionCurl', fd);
      if (response.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
        const sectionData = response.data.data[0];
        setNewSection({
          id: sectionId, // Store the ID
          name: sectionData.name,
          capacity: sectionData.capacity,
          branchName: sectionData.branch_id,
        });

        setSelectedBranch(sectionData.branch_id);
        setName(sectionData.name);
        setCapacity(sectionData.capacity);
        setOpen(true); // Open modal
      }
    } catch (error) {
      console.error('Error fetching sectionData :', error);
    }
  }

  async function handleDeleteConfig(sectionId) {
    const fd = new FormData();
    fd.append('programType', 'deleteSection');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', sectionId); // Append the student ID
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    // console.log('Deleting student ID:', sectionId);

    try {
      const response = await axiosInstance.post('academic/sectionCurl', fd);
      console.log('Delete Response:', response);

      if (response.data.type === 'success') {
        toast.success(response.data.message);
        // Refresh the list after deletion
        setHasMore(true);
        setCurrentPage(1);
        fetchSectionsData(1, ''); // Ensure search query persists
      } else {
        setSections([]); // Clear sections
        toast.error(response.data.message);
        setHasMore(true);
        setCurrentPage(1);
        fetchSectionsData(1, '');
      }
    } catch (error) {
      console.error('Error deleting student:', error);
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
              placeholder="Search"
              aria-label="Favorites"
              onChange={(e) => {
                setSections([]);
                setHasMore(true);
                setCurrentPage(1);
                setSearchQuery(e.target.value);
              }}
            />
            <Box ml="auto">
              {access?.is_add === '1' && (
                <Button
                  variant="text"
                  startIcon={<Add />}
                  color="primary"
                  onClick={() => {
                    setEditingId(null); // Ensure it's in "Add" mode
                    setSelectedBranch('');
                    setName('');
                    setCapacity('');
                    setOpen(true);
                  }}
                >
                  Add
                </Button>
              )}
            </Box>

            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

            {loading &&
              sections.length === 0 &&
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

            {sections.map((section, index) => (
              <Grid
                ref={index === sections.length - 1 ? lastSubjectRef : null}
                key={index}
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
                                {section.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                sx={{
                                  maxWidth: '100%',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  color: 'text.secondary',
                                }}
                              >
                                {section.branchName}
                              </Typography>
                            </Box>
                          </Box>

                          {/* Divider only on mobile */}
                          <Box
                            sx={{
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                              display: { xs: 'block', sm: 'none' }, // only on mobile
                              mb: -3, // small margin below line, so buttons aren’t too close
                            }}
                          />

                          {/* Buttons Section */}
                          <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                            justifyContent="center"
                            sx={{
                              width: { xs: '100%', sm: 'auto' },
                              marginLeft: { xs: 0, sm: 'auto' },
                              mt: { xs: 0, sm: 0 },
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                width: { xs: '100%', sm: 'auto' },
                                justifyContent: { xs: 'space-between', sm: 'unset' },
                                alignItems: 'center',
                                flexDirection: { xs: 'row', sm: 'row' },
                                mt: { xs: 2, sm: 0 }, // ✅ Add this line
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
                                    variant="text"
                                    sx={buttonStyle}
                                    startIcon={<Edit />}
                                    onClick={() => handleEditSection(section.id)}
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
                                    variant="text"
                                    sx={buttonStyle}
                                    startIcon={<Delete />}
                                    onClick={() => {
                                      setSelectedRow(section);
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
          {sections.length === 0 && (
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






          {/* Modal for adding new student */}
          {/* Modal for adding/editing section */}
          <Modal open={open} onClose={() => setOpen(false)} aria-labelledby="add-student-modal">
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: 400 }, // ✅ Mobile-friendly width
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2, sm: 4 }, // ✅ Compact padding on mobile
                borderRadius: 2,
                maxHeight: { xs: '90vh', sm: 'auto' }, // ✅ Prevent content overflow
                overflowY: 'auto', // ✅ Scrollable if too tall
              }}
            >
              <Typography variant="h6" mb={2}>
                {editingId ? 'Edit Section' : 'Add Section'}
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


              <TextField
                fullWidth
                label="Section Name *"
                name="name"
                margin="normal"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <TextField
                fullWidth
                label="Capacity *"
                name="capacity"
                id="capacity"
                margin="normal"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />

              <Box mt={2} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
                {/* ✅ Stack buttons vertically on mobile */}
                <Button fullWidth variant="contained" color="error" onClick={handleClose}>
                  Cancel
                </Button>
                <Button
                  fullWidth
                  startIcon={editingId ? <Edit /> : <Add />}
                  variant="contained"
                  color="primary"
                  onClick={handleSubmit}
                >
                  {editingId ? 'Update' : 'Create Section'}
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
                p: { xs: 2, sm: 4 },
                borderRadius: 2,
                border: 'none',
                outline: 'none',
                textAlign: { xs: 'center', sm: 'left' }, // ✅ Center text for mobile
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
                direction={{ xs: 'column', sm: 'row' }} // ✅ Stack buttons vertically on mobile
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
      )}
    </>
  );
};

export default Section;
