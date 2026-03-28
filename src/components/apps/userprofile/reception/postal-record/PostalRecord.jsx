import React, { useCallback, useEffect, useRef, useState } from 'react';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import {
  Box,
  Button,
  CardContent,
  Grid2 as Grid,
  Modal,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import BlankCard from '/src/components/shared/BlankCard';
import PersonIcon from '@mui/icons-material/Person';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import LockIcon from '@mui/icons-material/Lock';
import { IconTrash, IconEdit } from '@tabler/icons';
import toast from 'react-hot-toast';
import { getReceptionData } from '/src/api/reception';
import { Link } from 'react-router';
import NoData from 'src/assets/NoData.jpg';
import { Add } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';

const recordType = [
  { value: '0', label: 'N/A' },
  { value: '1', label: 'Dispatch' },
  { value: '2', label: 'Receive' },
];
const TypeOptions = [
  { value: '0', label: 'Select' },
  { value: '1', label: 'Dispatch' },
  { value: '2', label: 'Receive' },
];

const mId = 2;
const sId = 4;

function PostalRecord() {
  const navigate = useNavigate(); // Initialize navigation hook
  const [detailsModal, setDetailsModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [selectedRow, setSelectedRow] = useState(null);
  const [fetchedPostalRecord, setFetchedPostalRecords] = useState([]); // State to store student data
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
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

  const getBackgroundColor = (isConfidential) => {
    if (isConfidential === '1') {
      return 'primary.main';
    } else {
      return 'red';
    }
  };

  async function handleDeletCallPurpose(id) {
    const loadingId = toast.loading('Deleting...');
    const fd = new FormData();
    fd.append('id', id);

    try {
      const res = await getReceptionData('reception/postalRecordCurl', 'deletePostalRecord', fd);

      if (res.success) {
        toast.dismiss(loadingId);
        setDeleteModal(false);
        toast.success(res.message);
        refreshData();
        setCurrentPage(1);
        setFetchedPostalRecords([]); // remove deleted item from the state
        // setFetchedPostalRecords((prevRecords) => prevRecords.filter((record) => record.id !== id));
        setSelectedRow(null); // Reset selected row
        fetchResponseConfig(1, '');
      } else {
        throw new Error(res.message);
      }
    } catch (error) {
      toast.dismiss(loadingId);
      toast.error(error.message || 'Failed to delete record.');
    }
  }

  // Infinite scroll observer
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

  async function fetchResponseConfig(page, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getPostalRecordDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('reception/postalRecordCurl', fd);
      // console.log(response);
      if (response.data && Array.isArray(response.data.data)) {
        setFetchedPostalRecords((prev) =>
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

  useEffect(() => {
    fetchResponseConfig(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

  async function refreshData() {
    setFetchedPostalRecords([]); // Clear the existing list
    setCurrentPage(1); // Reset pagination
    setHasMore(true); // Allow more data to be fetched
    fetchResponseConfig(1, searchQuery, true); // ✅ Fetch fresh data immediately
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
        <Grid container spacing={1}>
          <TextField
            size="small"
            onChange={(e) => {
              setHasMore(true);
              setCurrentPage(1);
              setFetchedPostalRecords([]);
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
                onClick={() => navigate('/postal-record-add')}
              >
                Add
              </Button>
            )}
          </Box>
          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          {/* 🔥 Show Skeleton Loader when loading */}
          {loading &&
            fetchedPostalRecord.length === 0 &&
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
          {fetchedPostalRecord.map((postal, index) => (
            <Grid
              ref={index === fetchedPostalRecord.length - 1 ? lastSubjectRef : null}
              onClick={() => {
                setDetailsModal(true);
                setSelectedRow(postal);
              }}
              key={postal.id}
              size={{ xs: 12, md: 12, lg: 12 }}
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
              <BlankCard sx={{ mb: 2 }}>
                <CardContent>
                  <Stack spacing={2}>
                    {/* Sender / Receiver */}
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      justifyContent="space-between"
                      alignItems={{ xs: 'flex-start', sm: 'center' }}
                      gap={2}
                    >
                      <Stack direction="row" spacing={4} flexWrap="wrap">
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <PersonIcon />
                          <ArrowForwardIcon sx={{ fontSize: '1rem' }} />
                          <Typography fontWeight={600}>{postal.sender_title}</Typography>
                        </Stack>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <PersonIcon />
                          <ArrowBackIcon sx={{ fontSize: '1rem' }} />
                          <Typography fontWeight={600}>{postal.receiver_title}</Typography>
                        </Stack>
                      </Stack>

                      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                        <Stack direction="row" spacing={1} alignItems="center">
                          <CalendarMonthIcon />
                          <Typography variant="body2">
                            {postal.date?.split('-').reverse().join('-')}
                          </Typography>
                        </Stack>
                        <Typography
                          variant="body2"
                          sx={{
                            backgroundColor: 'primary.main',
                            color: 'white',
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.75rem',
                          }}
                        >
                          {postal.confidential === '1' ? 'Confidential: Yes' : 'Confidential: No'}
                        </Typography>
                      </Stack>
                    </Stack>

                    {/* Branch */}
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <AccountBalanceIcon />
                      <Typography>{postal.branchName}</Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </BlankCard>
            </Grid>
          ))}
          {/* No Data Message */}
          {fetchedPostalRecord.length === 0 && (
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
          {/* Details Modal */}
          <Modal
            open={detailsModal}
            onClose={() => {
              setDetailsModal(false);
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
                width: 600,
                maxWidth: '90vw',
                maxHeight: '90vh', // Ensures modal does not overflow screen
                overflowY: 'auto', // Enables scrolling inside modal
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
                borderRadius: 2,
                border: 'none',
                outline: 'none',
                '&::-webkit-scrollbar': { width: 0 }, // Hides scrollbar (Chrome, Safari)
                msOverflowStyle: 'none', // Hides scrollbar (IE/Edge)
                scrollbarWidth: 'none', // Hides scrollbar (Firefox)
              }}
            >
              <Typography id="modal-modal-title" variant="h6" component="h2">
                Record Details
              </Typography>
              <Typography id="modal-modal-description" sx={{ mt: 2 }}>
                <Paper variant="outlined" sx={{ border: 'none' }}>
                  <TableContainer>
                    <Table>
                      <TableBody>
                        {selectedRow && (
                          <>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold', width: '40%' }}>
                                Sender Title
                              </TableCell>
                              <TableCell sx={{ width: '60%' }}>
                                {selectedRow.sender_title}
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Receiver Title</TableCell>
                              <TableCell>{selectedRow.receiver_title}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                              <TableCell>
                                {selectedRow.date?.split('-').reverse().join('-')}
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Address</TableCell>
                              <TableCell>{selectedRow.address}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Confidential</TableCell>
                              <TableCell>
                                {selectedRow.confidential === '0' ? 'No' : 'Yes'}
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Type</TableCell>
                              <TableCell>
                                {recordType.find((ele) => ele.value === selectedRow.type).label}
                              </TableCell>
                            </TableRow>
                            {selectedRow?.file && (
                              <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>File</TableCell>
                                <TableCell>{TableRow.file}</TableCell>
                              </TableRow>
                            )}
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Branch</TableCell>
                              <TableCell>{selectedRow.branchName}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Note</TableCell>
                              <TableCell>{selectedRow.note || 'N/A'}</TableCell>
                            </TableRow>
                          </>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              </Typography>
              <Stack mt={3} direction={'row'} gap={2}>
                {access?.is_delete === '1' && (
                  <Button
                    fullWidth
                    onClick={() => {
                      setDeleteModal(true);
                      setDetailsModal(false);
                    }}
                    startIcon={<IconTrash width={18} />}
                    variant="contained"
                    color="error"
                  >
                    Delete
                  </Button>
                )}
                {access?.is_edit === '1' && (
                  <Button
                    fullWidth
                    component={Link}
                    to={`/postal-record-edit/${selectedRow?.id}`}
                    startIcon={<IconEdit width={18} />}
                    variant="contained"
                  >
                    Edit
                  </Button>
                )}
              </Stack>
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
                    setSelectedRow(null); // ✅ Fix typo (was setSelectwedRow)
                  }}
                  variant="text"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDeletCallPurpose(selectedRow?.id)}
                  startIcon={<IconTrash width={18} />}
                  variant="text"
                  color="error"
                >
                  Delete
                </Button>
              </Stack>
            </Box>
          </Modal>
        </Grid>
      )}
    </>
  );
}

export default PostalRecord;
