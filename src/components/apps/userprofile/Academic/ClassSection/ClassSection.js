import React, { useCallback, useEffect, useRef, useState } from 'react';
import BlankCard from '../../../../shared/BlankCard';
import {
  CardContent,
  Box,
  Stack,
  Avatar,
  Button,
  Typography,
  TextField,
  Modal,
  MenuItem,
  Pagination,
  Skeleton,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { axiosInstance } from '../../../../../views/authentication/authForms/ApiInstance';
import { useNavigate } from 'react-router';
import CustomFormLabel from '../../../../forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../../../forms/theme-elements/CustomSelect';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import toast from 'react-hot-toast';
import { Add, Delete, Edit } from '@mui/icons-material';
import Autocomplete from '@mui/material/Autocomplete';
import Chip from '@mui/material/Chip';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 3;
const sId = 1;

//

const ClassSection = () => {
  const navigate = useNavigate();
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [classes, setClasses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [sections, setSections] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [classId, setClassId] = useState('');
  const [className, setClassName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState([]);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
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

  useEffect(() => {
    fetchClasses(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

  async function fetchClasses(page, query) {
    if (loading || !hasMore) return;
    // if (!hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getClassDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('academic/classCurl', fd);
      if (response.data.success && Array.isArray(response.data.data)) {
        setClasses((prev) => (page === 1 ? response.data.data : [...prev, ...response.data.data]));
        setHasMore(response.data.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false); // ✅ Always reset loading state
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

  async function fetchSectionsChange(branchId) {
    try {
      const fd = new FormData();
      fd.append('programType', 'getSectionDetailsOnChangeOfBranch');
      fd.append('authToken', authToken);
      fd.append('token', token);
      fd.append('branch', branchId);
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');

      const response = await axiosInstance.post('academic/sectionCurl', fd);
      console.log('Fetched Sections:', response); // Debugging log
      setSections(
        response?.data?.data.map((section) => ({
          id: section.key,
          name: section.label,
        })) || [],
      );
    } catch (error) {
      console.error('Error fetching sections:', error);
    }
  }

  const [pendingSections, setPendingSections] = useState([]); // Stores selected sections temporarily

  // Get Detals for Update
  async function handleEditClass(id) {
    try {
      const fd = new FormData();
      fd.append('programType', 'getDetailsForUpdate');
      fd.append('authToken', authToken);
      fd.append('token', token);
      fd.append('id', id);
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');

      const response = await axiosInstance.post('academic/classCurl', fd);
      console.log('Edit API Response:', response?.data);

      if (response?.data?.data?.length > 0) {
        const data = response.data.data[0];
        setEditingId(id);
        setSelectedBranch(data.class.branch_id || '');
        setClassName(data.class.name || '');
        setClassId(data.class.name_numeric || '');
        fetchSectionsChange(data.class.branch_id);

        // Convert API sections into proper format
        const apiSections = data.sections || [];
        const formattedSections = apiSections.map((sec) => ({
          id: sec.id,
          name: sec.sectionName,
        }));

        setSections(formattedSections); // Update available sections

        // Ensure sections are available before setting selection
        setTimeout(() => {
          console.log('Setting Selected Sections:', formattedSections);
          setSelectedSection(apiSections.map((sec) => sec.id)); // Store only IDs
        }, 300); // Small delay to ensure sections are available

        setOpen(true);
      } else {
        console.error('No data found for editing.');
      }
    } catch (error) {
      console.error('Error fetching details:', error);
    }
  }

  useEffect(() => {
    if (sections.length > 0 && pendingSections.length > 0) {
      setSelectedSection(pendingSections);
      setPendingSections([]); // Clear pending sections after setting them
    }
  }, [sections, pendingSections]);

  // Edit or Add
  async function handleSubmit(event) {
    event.preventDefault();

    const fd = new FormData();
    const isEditing = !!editingId;

    fd.append('programType', isEditing ? 'updateClass' : 'addClass');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', className);
    fd.append('name_numeric', classId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    selectedSection.forEach((sectionId, index) => {
      fd.append(`section[${index}]`, sectionId);
    });

    if (isEditing) {
      fd.append('id', editingId);
    }

    try {
      const response = await axiosInstance.post('academic/classCurl', fd);
      // console.log('Response from server:', response.data);

      if (response.data.success) {
        toast.success(response.data.message);
        setEditingId(null);
        setSelectedBranch('');
        setClassName('');

        setClassId('');
        setSelectedSection([]);

        // Reset pagination and fetch fresh data
        setClasses([]);
        setCurrentPage(1);
        setHasMore(true);
        fetchClasses(1, '');
        setOpen(false);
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

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  const handleSectionChange = (event) => {
    const { value } = event.target;
    // Ensure the value is always a flat array
    setSelectedSection(typeof value === 'string' ? value.split(',') : value);
  };

  async function handleDeleteClass(classId) {
    if (!classId) {
      console.error('Invalid subject ID:', classId);
      return;
    }

    const fd = new FormData();
    fd.append('programType', 'deleteClass');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', classId);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('academic/classCurl', fd);
      console.log('Delete Response:', response);
      toast.success(response.data.message);

      setClasses([]);
      setCurrentPage(1);
      setHasMore(true);
      fetchClasses(1, '');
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
          <Grid container spacing={2}>
            <TextField
              onChange={(e) => {
                setClasses([]);
                setHasMore(true);
                setCurrentPage(1);
                setSearchQuery(e.target.value);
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
                    setEditingId(null); // Ensure it's in "Add" mode
                    setSelectedBranch('');
                    setClassName('');
                    setClassId('');
                    setSelectedSection([]); // Reset sections
                    setOpen(true);
                  }}
                >
                  Add
                </Button>
              )}
            </Box>

            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

            {/* 🔥 Show Skeleton Loader when loading */}
            {loading &&
              classes.length === 0 &&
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

            {classes.map((classItem, index) => (
              <Grid
                ref={index === classes.length - 1 && classes.length > 0 ? lastSubjectRef : null}
                key={classItem?.class.id}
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
                          pt: { xs: '10px', sm: '24px', lg: '24px' },
                          pr: { xs: '10px', sm: '24px', lg: '24px' },
                          pb: { xs: '10px !important', sm: '24px', lg: '24px !important' },
                          pl: { xs: '10px', sm: '24px', lg: '24px' },
                        }}
                      >
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          gap={{ xs: 1, sm: 2 }} // ✅ reduced gap
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                          justifyContent="space-between"
                          flexWrap="wrap"
                        >
                          {/* Left side: Info */}
                          <Box
                            display="flex"
                            flexDirection="column"
                            gap={0.6} // ✅ tighter vertical gap
                            minWidth={0}
                            flex="1 1 auto"
                            width="100%"
                          >
                            <Box
                              display="flex"
                              alignItems="center"
                              gap={1.5}
                              flexWrap="wrap"
                              width="100%"
                            >
                              <Avatar
                                alt={classItem?.class.name}
                                sx={{
                                  width: 40,
                                  height: 40,
                                  flexShrink: 0,
                                }}
                              />

                              <Box flex="1" minWidth={0}>
                                <Typography
                                  variant="subtitle1"
                                  noWrap
                                  sx={{
                                    maxWidth: '100%',
                                    textOverflow: 'ellipsis',
                                    overflow: 'hidden',
                                    fontWeight: 600,
                                  }}
                                >
                                  {classItem?.class.name}
                                </Typography>

                                <Typography
                                  variant="body2"
                                  noWrap
                                  sx={{
                                    maxWidth: '100%',
                                    textOverflow: 'ellipsis',
                                    overflow: 'hidden',
                                    fontWeight: 'bold',
                                    color: 'text.primary',
                                  }}
                                >
                                  {classItem?.sections.map((ele) => ele?.sectionName).join(', ')}
                                </Typography>
                              </Box>
                            </Box>

                            <Typography
                              variant="caption"
                              sx={{
                                pl: '48px', // aligns with avatar
                                color: 'text.secondary',
                                textOverflow: 'ellipsis',
                                overflow: 'hidden',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {classItem?.class.branchName}
                            </Typography>
                          </Box>

                          {/* Divider for Mobile */}
                          <Box
                            sx={{
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                              display: { xs: 'block', sm: 'none' },
                              my: 0.5, // ✅ reduced vertical margin for compact look
                            }}
                          />

                          {/* Right side: Buttons */}
                          <Stack
                            direction="row"
                            gap={1}
                            alignItems="center"
                            justifyContent="center"
                            sx={{
                              width: { xs: '100%', sm: 'auto' },
                              marginLeft: { xs: 0, sm: 'auto' },
                              mt: { xs: 0.5, sm: 0 }, // ✅ reduced margin-top to tighten spacing
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                width: { xs: '100%', sm: 'auto' },
                                justifyContent: { xs: 'space-between', sm: 'unset' },
                                alignItems: 'center',
                                flexDirection: { xs: 'row', sm: 'row' },
                                mt: { xs: 0, sm: 0 }, // ✅ no extra space above buttons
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
                                    startIcon={<Edit />}
                                    onClick={() => handleEditClass(classItem?.class.id)}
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
                                    mx: { xs: 0.5, sm: 1 },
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
                                    startIcon={<Delete />}
                                    onClick={() => {
                                      setSelectedRow(classItem?.class);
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
                </Box>
              </Grid>
            ))}
          </Grid>

          {/* No Data Message */}
          {classes.length === 0 && (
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


          {/* Modal for Adding/Editing a Class */}
          <Modal open={open} onClose={() => setOpen(false)}>
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: 400 }, // ✅ 90% width on mobile, fixed 400px on desktop
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2, sm: 4 }, // ✅ Reduced padding on mobile
                borderRadius: 2,
                maxHeight: { xs: '90vh', sm: 'auto' }, // ✅ Prevent overflow on small screens
                overflowY: 'auto', // ✅ Scrollable on mobile
              }}
            >
              <Typography variant="h6" mb={2}>
                {editingId ? (
                  <>
                    Edit Class{' '}
                    <small style={{ color: 'red' }}>(Assigned class cannot be updated.)</small>
                  </>
                ) : (
                  'Add Class'
                )}
              </Typography>

              <CustomFormLabel htmlFor="branch-select">Select Branch *</CustomFormLabel>
              <CustomSelect
                id="branch"
                name="branch"
                value={selectedBranch}
                onChange={(e) => {
                  const branchId = e.target.value;
                  setSelectedBranch(branchId);
                  setSelectedSection([]); // reset selected sections
                  fetchSectionsChange(branchId); // 🔥 call sections API
                }}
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


              <CustomFormLabel htmlFor="class">Class Name *</CustomFormLabel>
              <CustomTextField
                fullWidth
                placeholder="Enter Class Name"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
              />

              <CustomFormLabel htmlFor="classId">Class ID</CustomFormLabel>
              <CustomTextField
                fullWidth
                placeholder="Enter ID"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
              />

              <CustomFormLabel htmlFor="sections">Select Sections *</CustomFormLabel>
              <Autocomplete
                multiple
                fullWidth
                options={sections}
                getOptionLabel={(option) => option.name}
                value={sections.filter((section) => selectedSection.includes(section.id))}
                onChange={(event, newValue) => {
                  setSelectedSection(newValue.map((item) => item.id));
                }}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip key={option.id} label={option.name} {...getTagProps({ index })} />
                  ))
                }
                renderInput={(params) => (
                  <TextField {...params} placeholder="Select Sections" variant="outlined" />
                )}
              />

              <Box mt={4} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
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
                  {editingId ? 'Update' : 'Create Class'}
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
                textAlign: { xs: 'center', sm: 'left' }, // ✅ Center text on mobile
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
                      handleDeleteClass(selectedRow.id);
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

export default ClassSection;
