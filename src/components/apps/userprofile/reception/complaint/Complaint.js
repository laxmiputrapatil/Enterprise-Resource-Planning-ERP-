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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Skeleton,
  TextField,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { IconMapPin } from '@tabler/icons';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import { useNavigate } from 'react-router'; // Import useNavigate
import { Add, Delete } from '@mui/icons-material';
import toast from 'react-hot-toast';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';

const mId = 2;
const sId = 9;

const Complaint = () => {
  const navigate = useNavigate(); // Initialize navigation hook

  const [authToken, setAuthToken] = useState(localStorage.getItem('authToken'));
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [complaints, setComplaints] = useState([]); // State to store student data
  const [selectedComplaintType, setSelectedComplaintType] = useState(null);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const itemsPerPage = 5;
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

  async function fetchComplaints(page = 1) {
    setLoading(true); // 🔥 Start loading
    const fd = new FormData();
    fd.append('programType', 'getComplaintDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('reception/complaintCurl', fd);
      // console.log('API Response:', response);
      // await new Promise((resolve) => setTimeout(resolve, 2000));

      // ✅ Check if response.data.data is an array before setting state
      if (response.data && Array.isArray(response.data.data)) {
        setComplaints(
          (prevComplaints) =>
            page === 1 ? response.data.data : [...prevComplaints, ...response.data.data], // 🔥 Reset on page 1
        );
        setTotalRows(response.data.noOfRows || 0);
        setHasMore(response.data.data.length === itemsPerPage);
      } else {
        setComplaints([]); // Fallback to an empty array if response is not as expected
        setTotalRows(0);
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
      setComplaints([]); // Ensure state is always an array to avoid `.map()` error
    } finally {
      setLoading(false); // 🔥 Stop loading
    }
  }

  // Open modal for viewing details of a follow-up
  const handleOpenViewModal = (complaintType) => {
    setSelectedComplaintType(complaintType);
    setOpenViewModal(true);
  };
  const handleCloseViewModal = () => setOpenViewModal(false);

  async function handleDeleteConfig(complaintId) {
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', complaintId);
    fd.append('programType', 'deleteComplaint');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/complaintCurl', fd);
      // console.log(response);
      if (response.data.type === 'success') {
        toast.success(response.data.message);
        handleCloseViewModal(); // Close the modal
        fetchComplaints(currentPage); // Refresh the list
      } else {
        toast.error(response.data.message);
        fetchReferenceConfig(currentPage);
      }
    } catch (error) {
      console.error('Error deleting complaint:', error);
    }
  }

  async function fetchConfig(page, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getComplaintDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    try {
      const response = await axiosInstance.post('reception/complaintCurl', fd);
      // console.log(response);
      if (response.data && Array.isArray(response.data.data)) {
        setComplaints((prev) =>
          page === 1 ? response.data.data : [...prev, ...response.data.data],
        );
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

  useEffect(() => {
    fetchConfig(currentPage, searchQuery);
  }, [currentPage, searchQuery]);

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
              size="small"
              onChange={(e) => {
                setComplaints([]);
                setHasMore(true);
                setCurrentPage(1);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search..."
              aria-label="Favorites"
            />
            <Box ml="auto">
              {access?.is_add === '1' && (
                <Button
                  startIcon={<Add />}
                  variant="contained"
                  color="primary"
                  onClick={() => navigate('/add-complaint')}
                >
                  Add
                </Button>
              )}
            </Box>

            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
            <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

            {/* 🔥 Show Skeleton Loader when loading */}
            {loading &&
              complaints.length === 0 &&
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

            {complaints.map((complaint, index) => (
              <Grid
                ref={index === complaints.length - 1 ? lastSubjectRef : null}
                key={complaint.id}
                size={{ xs: 12, md: 12, lg: 12 }}
              >
                <Box
                  onClick={() => handleOpenViewModal(complaint)}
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
                  <BlankCard>
                    <CardContent>
                      <Stack direction="row" gap={2} alignItems="center">
                        <Avatar alt={complaint.name} />
                        <Box>
                          <Stack direction="row" spacing={2} alignItems="center">
                            <Typography variant="h6" textOverflow={'ellipsis'} noWrap>
                              {complaint.name}
                            </Typography>
                            <Typography variant="h6" textOverflow={'ellipsis'} noWrap>
                              {complaint.number}
                            </Typography>
                          </Stack>
                          <Typography
                            variant="caption"
                            noWrap
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                          >
                            <IconMapPin size="14" />
                            {complaint.branchName}
                          </Typography>
                        </Box>
                        {/* Date aligned to the right */}
                        <Box ml="auto">{complaint.date?.split('-').reverse().join('-')}</Box>
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Box>
              </Grid>
            ))}
          </Grid>

          {/* No Data Message */}
          {complaints.length === 0 && !loading && (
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
          {/* Modal for Viewing Follow Up Details */}
          <Modal open={openViewModal} onClose={handleCloseViewModal}>
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 600,
                maxWidth: '90vw',
                maxHeight: '90vh', // Ensures modal does not overflow screen
                overflowY: 'auto', // Enables scrolling inside modal
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
                borderRadius: 2,
                '&::-webkit-scrollbar': { width: 0 }, // Hides scrollbar (Chrome, Safari)
                msOverflowStyle: 'none', // Hides scrollbar (IE/Edge)
                scrollbarWidth: 'none', // Hides scrollbar (Firefox)
              }}
            >
              <Typography variant="h6" mb={2}>
                Complaint Details
              </Typography>

              <Paper variant="outlined">
                <TableContainer>
                  <Table>
                    {/* <TableHead>
                      <TableRow>
                        <TableCell sx={{ width: '40%', fontWeight: 'bold' }}>
                          <Typography variant="h6">Field</Typography>
                        </TableCell>
                        <TableCell sx={{ width: '60%' }}>
                          <Typography variant="h6">Value</Typography>
                        </TableCell>
                      </TableRow>
                    </TableHead> */}
                    <TableBody>
                      {selectedComplaintType && (
                        <>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                            <TableCell>{selectedComplaintType.name}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Number</TableCell>
                            <TableCell>{selectedComplaintType.number}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                            <TableCell>
                              {selectedComplaintType.date?.split('-')?.reverse().join('-')}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Complaint Type *</TableCell>
                            <TableCell>{selectedComplaintType.typeName}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Branch Name</TableCell>
                            <TableCell>{selectedComplaintType.branchName}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Note</TableCell>
                            <TableCell>{selectedComplaintType.note || 'N/A'}</TableCell>
                          </TableRow>
                        </>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>

              <Box mt={2} display="flex" justifyContent="flex-end">
                {access?.is_add === '1' && (
                  <Button
                    variant="contained"
                    color="primary"
                    sx={{ mr: 2 }}
                    onClick={() => navigate(`/add-complaint/${selectedComplaintType.id}`)}
                  >
                    Edit
                  </Button>
                )}
                {access?.is_delete === '1' && (
                  <Button
                    color="error"
                    style={{ marginLeft: '5px' }}
                    startIcon={<Delete />}
                    onClick={() => {
                      setSelectedRow(selectedComplaintType);
                      setDeleteModal(true);
                    }}
                  >
                    Delete
                  </Button>
                )}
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
                width: 400,
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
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
              <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
                <Button
                  onClick={() => {
                    setDeleteModal(false);
                    setSelectwedRow(null);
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

export default Complaint;
