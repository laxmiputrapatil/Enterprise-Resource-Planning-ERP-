import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { getEmployeeData } from '../../../../../api/emolpyee';
import { getSettingsData } from '../../../../../api/settings';
import { buttonStyle } from '../../../../../utils/buttonStyle';

function RoleAndPermissionPage() {
  const [page] = useState(1);
  const [pageSize] = useState(5);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteRoleModal, setDeleteRoleModal] = useState(false);
  const [addRoleModal, setAddRoleModal] = useState(false);
  const [editRoleModal, setEditRoleModal] = useState(false);
  const [editDataRes1, setEditDataRes1] = useState(null);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

  async function fetchRoles(page) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    // fd.append('programType', 'getBranchDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', '');

    try {
      const response = await getEmployeeData('settings/roleCurl', 'getRoleDetailsAll', fd);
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
    fetchRoles(currentPage);
  }, [currentPage, hasMore]);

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

  // Delete Role
  const handleDelete = async (id) => {
    const loadingId = toast.loading('Processing...');
    const deleteRoleForm = new FormData();
    deleteRoleForm.append('id', id?.toString());
    const res = await getEmployeeData('settings/roleCurl', 'deleteRole', deleteRoleForm);
    //
    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setCurrentPage(1);
      setHasMore(true);
      fetchRoles(currentPage, '');
      setDeleteRoleModal(false);
    } else {
      toast.error(res.message);
    }
  };

  // Add Role
  async function handleAddRole(e) {
    e.preventDefault();
    const loadingId = toast.loading('Processing...');
    const createRoleForm = new FormData(e.target);
    const res = await getSettingsData('settings/roleCurl', 'addRole', createRoleForm);
    //
    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setCurrentPage(1);
      setData([]);
      setHasMore(true);
      fetchRoles(currentPage, '');
      setAddRoleModal(false);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }
  // Edit Res 1
  async function handleEditRoleRes1(id) {
    const editDesignationForm1 = new FormData();
    editDesignationForm1.append('id', id);
    const res = await getEmployeeData(
      'settings/roleCurl',
      'getDetailsForUpdate',
      editDesignationForm1,
    );
    setEditDataRes1(res.data[0]);
    setEditRoleModal(true);
  }
  // Edit Role
  async function handleEditRole(e) {
    e.preventDefault();
    const loadingId = toast.loading('Processing...');
    const editRoleForm = new FormData(e.target);

    const res = await getSettingsData('settings/roleCurl', 'updateRole', editRoleForm);
    // setEditingData(res.data);
    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setCurrentPage(1);
      setHasMore(true);
      setData([]); // Clear old results
      setDeleteRoleModal(false);
      setEditRoleModal(false);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }

  return (
    <Grid container spacing={1}>
      <TextField
        onChange={(e) => {
          setHasMore(true);
          setCurrentPage(1);
          setSearchQuery(e.target.value);
        }}
        placeholder="Search"
        aria-label="Favorites"
      />
      <Box ml="auto">
        <Button
          startIcon={<Add />}
          variant="contained"
          color="primary"
          onClick={() => setAddRoleModal(true)}
        >
          Add
        </Button>
      </Box>

      <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
      <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

      {data
        ?.filter((ele) => ele?.name?.toLowerCase().includes(searchQuery.toLowerCase()))
        ?.map((dept, idx) => {
          return (
            <Grid
              key={dept.id}
              ref={idx === data.length - 1 ? lastSubjectRef : null}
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
                        <Stack direction="column" gap={1}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                            fontWeight={600}
                            fontSize="1rem"
                          >
                            {(page - 1) * pageSize + idx + 1}. {dept?.name}
                          </Stack>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                            fontWeight={600}
                            fontSize="1rem"
                          >
                            &nbsp;&nbsp;&nbsp;&nbsp; System Role:{' '}
                            {dept?.is_system === '0' ? 'No' : 'Yes'}
                          </Stack>
                        </Stack>

                        {/* Buttons Below */}
                        <Box
                          sx={{
                            width: '100%',
                            height: '1px',
                            backgroundColor: 'rgba(0, 0, 0, 0.12)',
                            display: { xs: 'block', sm: 'none' },
                            mb: -6,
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
                            mt: { xs: 4, sm: 0 }, // Margin top on mobile to give spacing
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
                              <Button
                                color="primary"
                                sx={buttonStyle}
                                onClick={() => handleEditRoleRes1(dept?.id)}
                                startIcon={<Edit />}
                              >
                                {' '}
                                Edit
                              </Button>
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
                              <Button
                                sx={buttonStyle}
                                color="error"
                                onClick={() => {
                                  setSelectedRow(dept);
                                  setDeleteRoleModal(true);
                                }}
                                startIcon={<Delete />}
                              >
                                Delete
                              </Button>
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

      {loading && (
        <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
          <Typography align="center">Loading...</Typography>
        </Grid>
      )}


      {/* Delete Modal */}
      <Modal
        open={deleteRoleModal}
        onClose={() => {
          setDeleteRoleModal(false);
          setSelectedRow(null);
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            maxWidth: 600,
            margin: 'auto',
            mt: 5,
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Delete Record
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2 }}>
            Are you sure you want to delete this record? This action cannot be reverted.
          </Typography>
          <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
            <Button
              onClick={() => {
                setDeleteRoleModal(false);
                setSelectedRow(null);
              }}
              variant="text"
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleDelete(selectedRow?.id)}
              startIcon={<IconTrash width={18} />}
              variant="text"
              color="error"
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Modal>

      {/* Add Modal */}
      <Modal
        open={addRoleModal}
        onClose={() => {
          setAddRoleModal(false);
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            px: { xs: 2, md: 3 },
            py: { xs: 3, md: 3 },
            borderRadius: 2,
            width: { xs: '90%', sm: '85%', md: 450 }, // ✅ Responsive width
            maxWidth: '95%',
            margin: 'auto',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            maxHeight: { xs: '90vh', md: 'auto' }, // ✅ Prevent overflow on small screens
            overflowY: { xs: 'auto', md: 'visible' },
          }}
        >
          <Typography
            marginBottom={2}
            id="modal-modal-title"
            variant="h6"
            component="h2"
            textAlign={{ xs: 'center', md: 'left' }}
          >
            Add Role
          </Typography>

          <form onSubmit={handleAddRole}>
            <TextField
              fullWidth
              margin="normal"
              name="name"
              label="Role Name"
              variant="outlined"
            />

            <Stack
              marginTop={2}
              direction={{ xs: 'column', sm: 'row' }} // ✅ Stack vertically on mobile
              gap={2}
            >
              <Button
                fullWidth
                variant="contained"
                color="error"
                onClick={() => {
                  setAddRoleModal(false);
                }}
              >
                Cancel
              </Button>
              <Button
                fullWidth
                type="submit"
                variant="contained"
                startIcon={<Add />}
              >
                Create Role
              </Button>
            </Stack>
          </form>
        </Box>
      </Modal>

      {/* Edit Modal */}
      {editDataRes1 && (
        <Modal
          open={editRoleModal}
          onClose={() => {
            setEditRoleModal(false);
          }}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box
            sx={{
              bgcolor: 'background.paper',
              boxShadow: 24,
              px: { xs: 2, md: 3 },
              py: { xs: 3, md: 3 },
              borderRadius: 2,
              width: { xs: '90%', sm: '85%', md: 450 }, // ✅ Responsive width
              maxWidth: '95%',
              margin: 'auto',
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              maxHeight: { xs: '90vh', md: 'auto' },
              overflowY: { xs: 'auto', md: 'visible' },
            }}
          >
            <Typography
              marginBottom={2}
              id="modal-modal-title"
              variant="h6"
              component="h2"
              textAlign={{ xs: 'center', md: 'left' }}
            >
              Edit Record
            </Typography>

            <form onSubmit={handleEditRole}>
              <input type="hidden" name="id" value={editDataRes1?.id} />

              <TextField
                fullWidth
                margin="normal"
                name="name"
                defaultValue={editDataRes1?.name}
                label="Role Name"
                variant="outlined"
              />

              <Stack
                marginTop={2}
                direction={{ xs: 'column', sm: 'row' }} // ✅ Vertical on mobile
                gap={2}
              >
                <Button
                  fullWidth
                  variant="contained"
                  color="error"
                  onClick={() => {
                    setEditRoleModal(false);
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

export default RoleAndPermissionPage;
