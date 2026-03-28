import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getEmployeeData } from '../../../../../api/emolpyee';
import {
  Box,
  Button,
  CardContent,
  Grid2 as Grid,
  Modal,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Add, Delete, Edit } from '@mui/icons-material';
import BlankCard from '../../../../shared/BlankCard';
import { IconTrash } from '@tabler/icons';
import toast from 'react-hot-toast';
import { getSettingsData } from '../../../../../api/settings';
import { hitApi } from '../../../../../api/apiCall';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 7;
const sId = 2;

function SessionSettingsPage() {
  const [page] = useState(1);
  const [pageSize] = useState(5);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteSessionModal, setDeleteSessionModal] = useState(false);
  const [addSessionModal, setAddSessionModal] = useState(false);
  const [editSessionModal, setEditSessionModal] = useState(false);
  const [editDataRes1, setEditDataRes1] = useState(null);
  const [access, setAccess] = useState({});
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

  async function fetchSubjects(page, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getBranchDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      // const response = await getBranchData(fd);
      const response = await getEmployeeData(
        'settings/sessionSettingsCurl',
        'getSessionDetails',
        fd,
      );
      console.log(response);

      if (response.data && Array.isArray(response.data)) {
        setData((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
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
  }, [currentPage, searchQuery, hasMore]);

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

  // Delete Session
  const handleDelete = async (id) => {
    const loadingId = toast.loading('Processing...');
    const deleteSessionForm = new FormData();
    deleteSessionForm.append('id', id);
    const res = await getSettingsData(
      'settings/sessionSettingsCurl',
      'deleteSession',
      deleteSessionForm,
    );
    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setHasMore(true);
      setCurrentPage(1);
      fetchSubjects(page, '');
      setDeleteSessionModal(false);
    } else {
      toast.error(res.message);
    }
  };

  // Add Session
  async function handleAddSession(e) {
    e.preventDefault();
    const loadingId = toast.loading('Adding...');
    const addSessionForm = new FormData(e.target);
    addSessionForm.forEach((v, k) => console.log(k, v));
    const res = await getEmployeeData('settings/sessionSettingsCurl', 'addSession', addSessionForm);
    //

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setHasMore(true);
      setCurrentPage(1);
      fetchSubjects(page, '');
      setAddSessionModal(false);
    } else {
      toast.error(res.message);
    }
  }
  // Edit Res 1
  async function handleEditSessionRes1(id) {
    const editSessionForm1 = new FormData();
    editSessionForm1.append('id', id);
    const res = await getEmployeeData(
      'settings/sessionSettingsCurl',
      'getDetailsForUpdate',
      editSessionForm1,
    );
    setEditDataRes1(res.data[0]);
    setEditSessionModal(true);
  }

  async function handleEditSession(e) {
    e.preventDefault();
    setEditSessionModal(false);
    const loadingAlert = toast.loading('Updating...');
    const editDesignationForm = new FormData(e.target);
    const res = await getEmployeeData(
      'settings/sessionSettingsCurl',
      'updateSession',
      editDesignationForm,
    );
    //

    toast.dismiss(loadingAlert);
    if (res.success) {
      toast.success(res.message);
      setHasMore(true);
      setCurrentPage(1);
      fetchSubjects(page, '');
      setEditSessionModal(false);
    } else {
      toast.error(res.message);
    }
  }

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
  return (
    <Grid container spacing={1}>
      <TextField
        onChange={(e) => {
          setData([]);
          setHasMore(true);
          setCurrentPage(1);
          setSearchQuery(e.target.value);
        }}
        placeholder="Search"
        aria-label="Favorites"
      />
      <Box ml="auto">
        {access.is_add === '1' && (
          <Button
            startIcon={<Add />}
            variant="contained"
            color="primary"
            onClick={() => setAddSessionModal(true)}
          >
            Add
          </Button>
        )}
      </Box>

      <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
      <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

      {data?.map((dept, idx) => {
        return (
          <Grid
            ref={idx === data.length - 1 ? lastSubjectRef : null}
            key={dept.id}
            size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
            sx={{
              '&:hover': {
                backgroundColor: '#f0f0f0', // Example: Light gray background on hover
                cursor: 'pointer', // Example: Change cursor to pointer
                transform: 'scale(1.02)', // Example: Slight scale effect
                boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)', // Example: Subtle shadow
              },
              transition: 'all 0.2s ease', // Smooth transitions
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
                      pt: { xs: '20px', sm: '24px', lg: '24px' },
                      pr: { xs: '20px', sm: '24px', lg: '24px' },
                      pb: { xs: '1px !important', sm: '24px', lg: '24px !important' },
                      pl: { xs: '20px', sm: '24px', lg: '24px' },
                    }}
                  >
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      gap={1}
                      alignItems={{ xs: 'flex-start', sm: 'center' }}
                      justifyContent={'space-between'}
                    >
                      {/* School Year Display */}
                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={1}
                        fontWeight={600}
                        fontSize="1rem"
                      >
                        {(page - 1) * pageSize + idx + 1}. {dept?.school_year}
                      </Stack>

                      {/* Edit & Delete Buttons Below */}
                      <Box
                        sx={{
                          width: '100%',
                          height: '1px',
                          backgroundColor: 'rgba(0, 0, 0, 0.12)',
                          display: { xs: 'block', sm: 'none' },
                          mb: -4,
                        }}
                      />
                      <Stack
                        p={1}
                        direction="row"
                        gap={1}
                        alignItems="center"
                        justifyContent="center"
                        sx={{
                          width: { xs: '100%', sm: 'auto' },
                          marginLeft: { xs: 0, sm: 'auto' }, // Push to far right on desktop
                          mt: { xs: 2, sm: 0 }, // Margin top on mobile to give spacing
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
                          <Box
                            sx={{
                              width: { xs: '50%', sm: 'auto' },
                              display: 'flex',
                              justifyContent: { xs: 'center', sm: 'flex-end' },
                            }}
                          >
                            {access.is_edit === '1' && (
                              <Button
                                sx={buttonStyle}
                                color="primary"
                                onClick={() => handleEditSessionRes1(dept?.id)}
                                startIcon={<Edit />}
                              >
                                Edit
                              </Button>
                            )}
                          </Box>
                          <Box
                            sx={{
                              width: '1px',
                              height: '24px',
                              bgcolor: 'rgba(0, 0, 0, 0.12)',
                              alignSelf: 'center',
                            }}
                          />
                          <Box
                            sx={{
                              width: { xs: '50%', sm: 'auto' },
                              display: 'flex',
                              justifyContent: { xs: 'center', sm: 'flex-end' },
                            }}
                          >
                            {access.is_delete === '1' && (
                              <Button
                                sx={buttonStyle}
                                color="error"
                                onClick={() => {
                                  setSelectedRow(dept);
                                  setDeleteSessionModal(true);
                                }}
                                startIcon={<Delete />}
                              >
                                Delete
                              </Button>
                            )}
                          </Box>
                        </Box>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Box>
              </BlankCard>
            </Box>
          </Grid>
        );
      })}

      {/* Delete Modal */}
      <Modal
        open={deleteSessionModal}
        onClose={() => {
          setDeleteSessionModal(false);
          setSelectedRow(null);
        }}
        aria-labelledby="delete-modal-title"
        aria-describedby="delete-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 2, sm: 3, md: 4 },
            borderRadius: 2,
            width: { xs: '90%', sm: 400, md: 500 },
            maxWidth: 600,
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Typography id="delete-modal-title" variant="h6">
            Delete Record
          </Typography>
          <Typography id="delete-modal-description" sx={{ mt: 2 }}>
            Are you sure you want to delete this record? This action cannot be reverted.
          </Typography>

          <Stack mt={3} direction="row" gap={2} justifyContent="end" flexWrap="wrap">
            <Button
              onClick={() => {
                setDeleteSessionModal(false);
                setSelectedRow(null);
              }}
              variant="outlined"
              fullWidth={{ xs: true, sm: false }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleDelete(selectedRow?.id)}
              startIcon={<IconTrash width={18} />}
              variant="contained"
              color="error"
              fullWidth={{ xs: true, sm: false }}
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Modal>

      {/* Add Modal */}
      <Modal
        open={addSessionModal}
        onClose={() => {
          setAddSessionModal(false);
        }}
        aria-labelledby="add-modal-title"
        aria-describedby="add-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            px: { xs: 2, sm: 3 },
            py: { xs: 2, sm: 3 },
            borderRadius: 2,
            width: { xs: '90%', sm: 400 },
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Typography mb={2} id="add-modal-title" variant="h6">
            Add Session
          </Typography>

          <form onSubmit={handleAddSession}>
            <TextField fullWidth margin="normal" name="name" label="Session" variant="outlined" />

            <Stack mt={2} direction={{ xs: 'column', sm: 'row' }} gap={2}>
              <Button
                fullWidth
                variant="outlined"
                color="error"
                onClick={() => {
                  setAddSessionModal(false);
                }}
              >
                Cancel
              </Button>
              <Button fullWidth type="submit" variant="contained" startIcon={<Add />}>
                Create
              </Button>
            </Stack>
          </form>
        </Box>
      </Modal>

      {/* Edit Modal */}
      {editDataRes1 && (
        <Modal
          open={editSessionModal}
          onClose={() => {
            setEditSessionModal(false);
          }}
          aria-labelledby="edit-modal-title"
          aria-describedby="edit-modal-description"
        >
          <Box
            sx={{
              bgcolor: 'background.paper',
              boxShadow: 24,
              px: { xs: 2, sm: 3 },
              py: { xs: 2, sm: 3 },
              borderRadius: 2,
              width: { xs: '90%', sm: 400 },
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          >
            <Typography mb={2} id="edit-modal-title" variant="h6">
              Edit Record
            </Typography>

            <form onSubmit={handleEditSession}>
              <input type="hidden" name="id" value={editDataRes1?.id} />
              <TextField
                fullWidth
                margin="normal"
                name="name"
                defaultValue={editDataRes1?.school_year}
                label="Session"
                variant="outlined"
              />

              <Stack mt={2} direction={{ xs: 'column', sm: 'row' }} gap={2}>
                <Button
                  fullWidth
                  variant="outlined"
                  color="error"
                  onClick={() => {
                    setEditSessionModal(false);
                  }}
                >
                  Cancel
                </Button>
                <Button fullWidth type="submit" variant="contained">
                  Update
                </Button>
              </Stack>
            </form>
          </Box>
        </Modal>
      )}

    </Grid>
  );
}

export default SessionSettingsPage;
