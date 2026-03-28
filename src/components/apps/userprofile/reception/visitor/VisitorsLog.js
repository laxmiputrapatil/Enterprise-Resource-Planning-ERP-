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
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import { useNavigate } from 'react-router';
import { Add, Delete, Edit } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { hitApi } from '../../../../../api/apiCall';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';

const mId = 2;
const sId = 7;

const VisitorsLog = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [visitors, setVisitors] = useState([]);
  const [purposeData, setPurposeData] = useState([]);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const [selectedFromDate, setSelectedFromDate] = useState(() => {
    const today = new Date();
    const threeMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 3, today.getDate() + 1);
    return threeMonthsAgo.toISOString().split('T')[0];
  });
  const [selectedToDate, setSelectedToDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [selectedPurpose, setSelectedPurpose] = useState('');

  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true);

  const [access, setAccess] = useState({});

  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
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
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function fetchVisitorLog(fromDate, toDate, purposeID, page, query) {
    if (!hasMore && page !== 1) return;
    
    setLoading(true);
    const fd = new FormData();
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('fromDate', fromDate);
    fd.append('toDate', toDate);
    fd.append('purpose', purposeID || '');

    try {
      const response = await hitApi('reception/visitorLogCurl', 'getVisitorLogDetails', fd);
      
      if (response.data && Array.isArray(response.data)) {
        setVisitors((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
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
    setCurrentPage(1);
    setHasMore(true);
    fetchVisitorLog(selectedFromDate, selectedToDate, selectedPurpose, 1, searchQuery);
  }, [selectedFromDate, selectedToDate, selectedPurpose, searchQuery]);

  useEffect(() => {
    if (currentPage > 1) {
      fetchVisitorLog(selectedFromDate, selectedToDate, selectedPurpose, currentPage, searchQuery);
    }
  }, [currentPage]);

  const handleOpenViewModal = (visitor) => {
    setSelectedVisitor(visitor);
    setOpenViewModal(true);
  };

  const handleCloseViewModal = () => {
    setSelectedVisitor(null);
    setOpenViewModal(false);
  };

  async function handleDeleteConfig(studentId) {
    const fd = new FormData();
    fd.append('programType', 'deleteVisitorLog');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', studentId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    
    try {
      const response = await axiosInstance.post('reception/visitorLogCurl', fd);
      
      if (response.data.type === 'success') {
        toast.success(response.data.message);
        setDeleteModal(false);
        handleCloseViewModal();
        setCurrentPage(1);
        setHasMore(true);
        setVisitors([]);
        fetchVisitorLog(selectedFromDate, selectedToDate, selectedPurpose, 1, searchQuery);
        setSelectedRow(null);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  }

  async function fetchVisitingPurpose() {
    const fd = new FormData();
    const res = await hitApi(
      'reception/configReception_visitingCurl',
      'getVisitingPurposeForAll',
      fd,
    );

    if (res.success) {
      setPurposeData(res.data);
    } else {
      setPurposeData([]);
    }
  }

  useEffect(() => {
    fetchVisitingPurpose();
  }, []);

  return (
    <>
      {access.is_view === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      
      {access.is_view === '1' && (
        <>
          {/* Filters Section */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {/* Search Field */}
            <Grid size={{ xs: 12, md: 6, lg: 3 }}>
              <TextField
                size="small"
                fullWidth
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                }}
                placeholder="Search by name or number"
                label="Search"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            {/* Purpose Select */}
            <Grid size={{ xs: 12, md: 6, lg: 3 }}>
              <FormControl size="small" fullWidth>
                <InputLabel id="purpose-label">Select Purpose</InputLabel>
                <Select
                  size="small"
                  fullWidth
                  label="Select Purpose"
                  labelId="purpose-label"
                  value={selectedPurpose}
                  onChange={(e) => setSelectedPurpose(e.target.value)}
                >
                  <MenuItem value="">
                    <em>All Purposes</em>
                  </MenuItem>
                  {purposeData?.map((purpose) => (
                    <MenuItem key={purpose.id} value={purpose.id}>
                      {purpose.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            {/* Date Range Fields */}
            <Grid size={{ xs: 12, md: 12, lg: access?.is_add === '1' ? 4 : 5 }}>
              <Stack 
                spacing={2} 
                direction={isMobile ? 'column' : 'row'}
                alignItems={isMobile ? 'stretch' : 'center'}
              >
                <TextField
                  size="small"
                  fullWidth
                  type="date"
                  value={selectedFromDate}
                  onChange={(e) => setSelectedFromDate(e.target.value)}
                  name="fromDate"
                  label="Start Date"
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    inputProps: { 
                      max: selectedToDate,
                      style: { textAlign: 'left' }
                    }
                  }}
                />
                <TextField
                  size="small"
                  fullWidth
                  type="date"
                  name="toDate"
                  value={selectedToDate}
                  onChange={(e) => setSelectedToDate(e.target.value)}
                  label="End Date"
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    inputProps: { 
                      min: selectedFromDate,
                      style: { textAlign: 'left' }
                    }
                  }}
                />
              </Stack>
            </Grid>

            {/* Add Button */}
            {access?.is_add === '1' && (
              <Grid size={{ xs: 12, md: 12, lg: 2 }}>
                <Button
                  startIcon={<Add />}
                  fullWidth
                  variant="contained"
                  color="primary"
                  sx={{ 
                    height: '100%',
                    minHeight: '40px',
                    py: 1
                  }}
                  onClick={() => navigate('/add-visitor')}
                >
                  {isMobile ? 'Add' : 'Add Visitor'}
                </Button>
              </Grid>
            )}
          </Grid>

          {/* Visitors List */}
          <Grid container spacing={2}>
            {visitors.map((visitor, idx) => (
              <Grid
                ref={idx === visitors.length - 1 ? lastSubjectRef : null}
                key={visitor.id}
                size={{ xs: 12, md: 6, lg: 6 }}
              >
                <Box
                  onClick={() => handleOpenViewModal(visitor)}
                  sx={{
                    '&:hover': {
                      backgroundColor: 'action.hover',
                      cursor: 'pointer',
                      transform: 'translateY(-2px)',
                      boxShadow: 3,
                    },
                    transition: 'all 0.3s ease-in-out',
                    height: '100%',
                  }}
                >
                  <BlankCard sx={{ height: '100%' }}>
                    <CardContent>
                      <Stack direction="row" gap={2} alignItems="flex-start">
                        <Avatar 
                          alt={visitor.name} 
                          sx={{ width: 56, height: 56 }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography 
                                variant="h6" 
                                noWrap
                                sx={{ 
                                  fontWeight: 600,
                                  mb: 0.5
                                }}
                              >
                                {visitor.name}
                              </Typography>
                              <Typography 
                                variant="body2" 
                                color="text.secondary"
                                noWrap
                                sx={{ mb: 0.5 }}
                              >
                                {visitor.number}
                              </Typography>
                              <Typography 
                                variant="caption" 
                                color="text.secondary"
                                sx={{ 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  gap: 0.5 
                                }}
                              >
                                {visitor.branchName}
                              </Typography>
                            </Box>
                            <Box sx={{ textAlign: 'right', ml: 1 }}>
                              <Typography 
                                variant="body2" 
                                color="primary"
                                fontWeight="medium"
                              >
                                {visitor.date}
                              </Typography>
                              <Chip 
                                label={visitor.purposeName || 'N/A'} 
                                size="small" 
                                color="secondary"
                                sx={{ mt: 0.5 }}
                              />
                            </Box>
                          </Stack>
                        </Box>
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Box>
              </Grid>
            ))}

            {/* No Data Message */}
            {visitors.length === 0 && !loading && (
              <Grid size={{ xs: 12, md: 12, lg: 12 }}>
                <Stack alignItems={'center'} justifyContent={'center'} sx={{ py: 8 }}>
                  <img src={NoData} alt="No data" width={350} />
                  <Typography variant="h5" color="text.secondary" sx={{ mt: 2 }}>
                    No Visitors Found
                  </Typography>
                </Stack>
              </Grid>
            )}

            {loading && (
              <Grid size={{ xs: 12, md: 12, lg: 12 }}>
                <Typography align="center" sx={{ py: 3 }}>
                  Loading...
                </Typography>
              </Grid>
            )}
          </Grid>

          {/* Visitor Details Modal */}
          <Modal 
            open={openViewModal} 
            onClose={handleCloseViewModal}
            aria-labelledby="visitor-details-modal"
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: isMobile ? '95vw' : 600,
                maxWidth: '90vw',
                maxHeight: '90vh',
                overflowY: 'auto',
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 3,
                borderRadius: 2,
                '&::-webkit-scrollbar': { width: 0 },
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
              }}
            >
              <Typography variant="h5" component="h2" mb={3} fontWeight="600">
                Visitor Details
              </Typography>

              {selectedVisitor && (
                <Paper variant="outlined" sx={{ mb: 3 }}>
                  <TableContainer>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold', width: '40%' }}>Name</TableCell>
                          <TableCell>{selectedVisitor.name}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Contact Number</TableCell>
                          <TableCell>{selectedVisitor.number}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Visit Date</TableCell>
                          <TableCell>{selectedVisitor.date}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Time</TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Chip
                                label={`Entry: ${selectedVisitor.entry_time}`}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                              <Chip
                                label={`Exit: ${selectedVisitor.exit_time}`}
                                size="small"
                                color="secondary"
                                variant="outlined"
                              />
                            </Stack>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Token Number</TableCell>
                          <TableCell>
                            <Chip 
                              label={selectedVisitor.token_pass} 
                              color="primary" 
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Purpose</TableCell>
                          <TableCell>{selectedVisitor.purposeName || 'N/A'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Branch</TableCell>
                          <TableCell>{selectedVisitor.branchName || 'N/A'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold' }}>Notes</TableCell>
                          <TableCell>{selectedVisitor.note || 'N/A'}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              )}

              <Stack direction="row" spacing={1} justifyContent="flex-end">
                {access?.is_edit === '1' && (
                  <Button
                    startIcon={<Edit />}
                    variant="outlined"
                    color="primary"
                    onClick={() => navigate(`/add-visitor/${selectedVisitor?.id}`)}
                  >
                    Edit
                  </Button>
                )}
                {access?.is_delete === '1' && (
                  <Button
                    startIcon={<Delete />}
                    variant="outlined"
                    color="error"
                    onClick={() => {
                      setSelectedRow(selectedVisitor);
                      setDeleteModal(true);
                    }}
                  >
                    Delete
                  </Button>
                )}
              </Stack>
            </Box>
          </Modal>

          {/* Delete Confirmation Modal */}
          <Modal
            open={deleteModal}
            onClose={() => setDeleteModal(false)}
            aria-labelledby="delete-confirmation-modal"
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: isMobile ? '90vw' : 400,
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" component="h2" gutterBottom>
                Delete Visitor Record
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2, mb: 3 }}>
                Are you sure you want to delete this visitor record? This action cannot be undone.
              </Typography>
              <Stack direction="row" spacing={2} justifyContent="flex-end">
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
                  variant="contained"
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

export default VisitorsLog;