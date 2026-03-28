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
  Chip,
  Skeleton,
  TextField,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import { useNavigate } from 'react-router'; // Import useNavigate
import { Add, Delete } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { hitApi } from '../../../../../api/apiCall';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { convertTo12Hour } from '../../../../../utils/timeAmPm/convertTo12Hour';

const CallType = [
  { value: '0', label: 'Select' },
  { value: '1', label: 'Incoming' },
  { value: '2', label: 'Outgoing' },
];

const mId = 2;
const sId = 5;

const CallLog = () => {
  const navigate = useNavigate(); // Initialize navigation hook
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [students, setStudents] = useState([]); // State to store student data
  const [selectedCalllog, setSelectedCalllog] = useState(null);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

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
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      // const response = await getBranchData(fd);
      const response = await hitApi('reception/callLogCurl', 'getCallLogDetails', fd);
      if (response.data && Array.isArray(response.data)) {
        setStudents((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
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

  const handleOpenViewModal = (callLog) => {
    setSelectedCalllog(callLog); // Set selected call log details
    setOpenViewModal(true);
  };

  // Close Modal and reset state
  const handleCloseViewModal = () => {
    setSelectedCalllog(null);
    setOpenViewModal(false);
  };

  async function handleDeleteConfig(studentId) {
    const fd = new FormData();
    fd.append('programType', 'deleteCallLog');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', studentId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/callLogCurl', fd);
      // console.log('Delete Response:', response);
      if (response.data.type === 'success') {
        toast.success(response.data.message);
        setStudents((prevStudents) => prevStudents.filter((s) => s.id !== studentId));
        setDeleteModal(false);
        handleCloseViewModal();
        setSelectedRow(null);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    }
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
                setStudents([]);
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
                  onClick={() => navigate('/add-call-log')}
                >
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

            {students.map((student, idx) => (
              <Grid
                ref={idx === students.length - 1 ? lastSubjectRef : null}
                key={student.id}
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
                <Box onClick={() => handleOpenViewModal(student)} style={{ cursor: 'pointer' }}>
                  <BlankCard>
                    <CardContent>
                      <Stack direction={'row'} gap={2} alignItems="center">
                        <Avatar alt="Remy Sharp" />
                        <Box>
                          <Typography variant="h6" textOverflow={'ellipsis'} noWrap>
                            {student.name}
                          </Typography>
                          <Typography variant="caption" textOverflow={'ellipsis'} noWrap>
                            {student.number}
                          </Typography>
                          <Typography
                            variant="caption"
                            noWrap
                            textOverflow={'ellipsis'}
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                          >
                            {/* <IconMapPin size="14" /> */}
                            {student.branchName}
                          </Typography>
                        </Box>
                        <Box ml="auto">{student.date?.split('-').reverse().join('-')}</Box>
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Box>
              </Grid>
            ))}
          </Grid>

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

          {/* Details Modal */}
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
                Call Log Details
              </Typography>

              {selectedCalllog && (
                <Paper variant="outlined">
                  <TableContainer>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                          <TableCell>{selectedCalllog.name}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Number</TableCell>
                          <TableCell>{selectedCalllog.number}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Call Type</TableCell>
                          <TableCell>
                            {CallType.find((type) => type.value === selectedCalllog.call_type)
                              ?.label || 'Unknown'}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Timing</TableCell>
                          <TableCell>
                            <Chip
                              label={convertTo12Hour(selectedCalllog.start_time)}
                              sx={{ marginRight: '5px' }}
                              size="small"
                              color="primary"
                            />
                            <Chip
                              size="small"
                              label={convertTo12Hour(selectedCalllog.end_time)}
                              color="primary"
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                          <TableCell>
                            {selectedCalllog.date?.split('-').reverse().join('-')}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Follow Up</TableCell>
                          <TableCell>
                            {selectedCalllog.follow_up?.split('-').reverse().join('-')}
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Purpose</TableCell>
                          <TableCell>{selectedCalllog.purposeName || 'N/A'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Branch</TableCell>
                          <TableCell>{selectedCalllog.branchName || 'N/A'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Note</TableCell>
                          <TableCell>{selectedCalllog.note || 'N/A'}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              )}

              <Box mt={2} display="flex" gap={2}>
                {access?.is_edit === '1' && (
                  <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    sx={{ marginRight: '5px' }}
                    onClick={() => navigate(`/add-call-log/${selectedCalllog?.id}`)}
                  >
                    Edit
                  </Button>
                )}
                {access?.is_delete === '1' && (
                  <Button
                    fullWidth
                    color="error"
                    variant="contained"
                    style={{ marginLeft: '5px' }}
                    startIcon={<Delete />}
                    onClick={() => {
                      setSelectedRow(selectedCalllog);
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

export default CallLog;
