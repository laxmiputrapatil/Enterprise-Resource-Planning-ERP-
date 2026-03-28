import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import {
  Box,
  Divider,
  Typography,
  Modal,
  TextField,
  Grid,
  Button,
  CardContent,
  Stack,
  Chip,
  Paper,
  TableContainer,
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  MenuItem,
  Skeleton,
} from '@mui/material';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import BlankCard from '/src/components/shared/BlankCard';
import CustomSelect from '/src/components/forms/theme-elements/CustomSelect';
import CustomFormLabel from '/src/components/forms/theme-elements/CustomFormLabel';
import { Add, Delete } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { hitApi } from '../../../../../api/apiCall';

const statusOptions = [
  { value: '1', label: 'Active' },
  { value: '2', label: 'Partly closed' },
  { value: '3', label: 'Missed ' },
  { value: '4', label: 'Closed ' },
];

const mId = 2;
const sId = 1;

const AdmissionDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const authToken = localStorage.getItem('authToken');
  const token = localStorage.getItem('token');
  const [value, setValue] = useState('1');
  const [studentDetails, setStudentDetails] = useState(null);
  const [followUpList, setFollowUpList] = useState([]);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [selectedFollowUp, setSelectedFollowUp] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    next_date: new Date().toISOString().split('T')[0],
    response: '',
    note: '',
    status: '',
  });

  // Get today's date in DD-MM-YYYY format
  const todayDate = new Date().toLocaleDateString('en-GB');
  const [access, setAccess] = useState({});
  // console.log(' ', access);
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
    getFollowUpList();
    getDetails();
  }, [id]);

  async function getDetails() {
    setLoading(true); // 🔥 Start loading
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', id);
    fd.append('programType', 'getDetailsForUpdate');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const res = await axiosInstance.post('reception/admissionEnquiryCurl', fd);
      // console.log('details', res);
      if (res.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
        setStudentDetails(res.data.data[0]);
      } else {
        setStudentDetails(null);
      }
    } catch (error) {
      console.error('Error fetching details:', error);
      setStudentDetails(null);
    } finally {
      setLoading(false); // 🔥 Stop loading
    }
  }

  async function getFollowUpList() {
    setLoading(true); // 🔥 Start loading
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', id);
    fd.append('programType', 'followUpList');
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const res = await axiosInstance.post('reception/admissionEnquiryCurl', fd);
      // console.log('res', res);
      if (res.data && Array.isArray(res.data.data)) {
        setFollowUpList(res.data.data);
      } else {
        setFollowUpList([]);
      }
    } catch (error) {
      console.error('Error fetching follow-ups:', error);
      setFollowUpList([]);
    } finally {
      setLoading(false); // 🔥 Stop loading
    }
  }

  // Function to add follow-up
  async function addFollowUp() {
    // console.log('Submitting Follow-Up Data:', formData); // ✅ Console log form data

    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', id);
    fd.append('programType', 'addFollowUp');
    fd.append('date', formData.date);
    fd.append('next_date', formData.next_date);
    fd.append('response', formData.response);
    fd.append('note', formData.note);
    fd.append('status', formData.status);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const res = await axiosInstance.post('reception/admissionEnquiryCurl', fd);
      console.log('Response from server:', res.data); // ✅ Console log API response

      if (res.data.success) {
        toast.success(res.data.message);
        setOpenAddModal(false); // Close modal on success
        getFollowUpList(); // Refresh follow-up list
      } else {
        if (res?.data?.messages?.length > 0) {
          res?.data?.messages?.forEach((msg) => toast.error(msg));
        } else {
          toast.error(res.data.message);
        }
      }
    } catch (error) {
      console.error('Error adding follow-up:', error);
    }
  }

  async function deleteFollowUp(followUpId) {
    const fd = new FormData();
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', followUpId);
    fd.append('programType', 'deleteFollowUp');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const res = await axiosInstance.post('reception/admissionEnquiryCurl', fd);
      if (res.data.success) {
        toast.success(res.data.message);
        handleCloseViewModal();
        getFollowUpList(); // Refresh the follow-up list after successful deletion
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      console.error('Error deleting follow-up:', error);
    }
  }

  // Handle tab change
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const handleChange2 = (event) => {
    setStatus(event.target.value);
  };

  // Open modal for adding a new follow-up
  const handleOpenAddModal = () => setOpenAddModal(true);
  const handleCloseAddModal = () => {
    setFormData({
      date: '',
      next_date: '',
      response: '',
      note: '',
      status: '',
    });
    setOpenAddModal(false);
  };

  // Open modal for viewing details of a follow-up
  const handleOpenViewModal = (followUp) => {
    setSelectedFollowUp(followUp);
    setOpenViewModal(true);
  };
  const handleCloseViewModal = () => setOpenViewModal(false);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle select change
  const handleStatusChange = (event) => {
    setFormData((prev) => ({ ...prev, status: event.target.value }));
  };

  async function handleDeleteConfig(studentId) {
    const fd = new FormData();
    fd.append('programType', 'deleteEnquiry');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', studentId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    // console.log('Deleting student ID:', studentId);

    try {
      const response = await axiosInstance.post('reception/admissionEnquiryCurl', fd);
      console.log('Delete Response:', response);

      if (response.data.type === 'success') {
        toast.success(response.data.message);
        navigate('/enquiry');
      } else {
        toast.error(response.data.message);
        navigate('/enquiry');
      }
    } catch (error) {
      console.error('Error deleting student:', error);
    }
  }

  return (
    <>
      {/* <Typography variant="h6">Admission Details for ID: {id}</Typography> */}

      <TabContext value={value}>
        <Box>
          <TabList variant="scrollable" scrollButtons="auto" onChange={handleChange}>
            <Tab label="Details" value="1" />
            <Tab label="Follow-Ups" value="2" />
          </TabList>
        </Box>
        <Divider />

        <Box backgroundColor="" mt={2}>
          <TabPanel value="1">
            {!loading && studentDetails ? (
              <TableContainer component={Paper} sx={{ mt: 2 }}>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <strong>Enquiry Date:</strong>
                      </TableCell>
                      <TableCell>
                        {studentDetails?.date
                          ? studentDetails?.date?.split('-').reverse().join('-')
                          : 'N-A'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Name:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.name || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Gender:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.gender === '1' ? 'Male' : 'Female'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Date of birth:</strong>
                      </TableCell>
                      <TableCell>
                        {studentDetails?.birthday
                          ? studentDetails?.birthday?.split('-').reverse().join('-')
                          : 'N-A'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Father's Name:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.father_name || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Mother's Name:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.mother_name || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Mobile No:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.mobile_no || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Email:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.email || 'N/A'}</TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell>
                        <strong>Address:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.address || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Previous School:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.previous_school || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Response Type:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.response || 'N/A'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <strong>Note:</strong>
                      </TableCell>
                      <TableCell>{studentDetails?.note || 'N/A'}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <TableContainer component={Paper} sx={{ mt: 2 }}>
                <Table>
                  <TableBody>
                    {Array.from(new Array(5)).map((_, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Skeleton variant="text" width={100} height={24} />
                        </TableCell>
                        <TableCell>
                          <Skeleton variant="text" width={200} height={24} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            {access.is_delete === '1' && (
              <Stack justifyContent={'end'} direction={'row'}>
                <Button
                  sx={{ marginTop: '20px' }}
                  startIcon={<Delete />}
                  color="error"
                  onClick={() => {
                    setSelectedRow(studentDetails);
                    setDeleteModal(true);
                  }}
                >
                  Delete
                </Button>
              </Stack>
            )}
          </TabPanel>

          <TabPanel value="2">
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Follow Up List</Typography>
              <Button
                startIcon={<Add />}
                variant="text"
                color="primary"
                onClick={handleOpenAddModal}
              >
                Add Follow Up
              </Button>
            </Box>

            {/* 🔥 Show Skeleton Loader when loading */}
            {loading &&
              followUpList.length === 0 &&
              Array.from(new Array(5)).map((_, index) => (
                <Grid key={index} size={{ xs: 12, md: 12, lg: 12 }}>
                  <BlankCard>
                    <CardContent>
                      <Stack direction="row" gap={4} alignItems="center">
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

            <Grid container spacing={2}>
              {!loading && followUpList.length > 0 ? (
                followUpList.map((followUp, index) => (
                  <Grid item xs={12} key={index}>
                    <Box
                      onClick={() => handleOpenViewModal(followUp)}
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
                      <BlankCard sx={{ mb: 2, p: 2 }}>
                        <CardContent>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                              <Typography variant="h6">
                                Follow Up:{' '}
                                <Chip
                                  label={followUp.date?.split('-').reverse().join('-')}
                                  color="primary"
                                  sx={{ ml: 1 }}
                                />
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="h6">
                                Next Follow Up:{' '}
                                <Chip
                                  label={followUp.next_date?.split('-').reverse().join('-')}
                                  color="secondary"
                                />
                              </Typography>
                            </Box>
                          </Stack>
                          <Box mt={1}>
                            <Typography variant="body2">Response: {followUp.response}</Typography>
                          </Box>
                        </CardContent>
                      </BlankCard>
                    </Box>
                  </Grid>
                ))
              ) : (
                <Typography variant="body1" color="textSecondary">
                  No follow-up records found.
                </Typography>
              )}
            </Grid>
          </TabPanel>
        </Box>
      </TabContext>

      {/* Modal for Adding Follow Up */}
      <Modal open={openAddModal} onClose={handleCloseAddModal}>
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
          }}
        >
          <Typography variant="h6" mb={2}>
            Add Follow Up
          </Typography>

          {/* Start Date & Follow-Up Date Side-by-Side */}
          <Box display="flex" gap={2}>
            <TextField
              label="Start Date"
              type="date"
              fullWidth
              name="date"
              defaultValue={new Date().toISOString().split('T')[0]}
              value={formData.date}
              onChange={handleInputChange}
              InputLabelProps={{ shrink: true }}
              margin="dense"
            />
            <TextField
              label="Next Follow-Up Date"
              type="date"
              fullWidth
              name="next_date"
              value={formData.next_date}
              onChange={handleInputChange}
              InputLabelProps={{ shrink: true }}
              margin="dense"
            />
          </Box>

          <TextField
            label="Response"
            multiline
            rows={2}
            fullWidth
            name="response"
            value={formData.response}
            onChange={handleInputChange}
            margin="dense"
          />
          <TextField
            label="Note"
            multiline
            rows={2}
            fullWidth
            name="note"
            value={formData.note}
            onChange={handleInputChange}
            margin="dense"
          />

          <CustomFormLabel htmlFor="status">Select Status</CustomFormLabel>
          <CustomSelect
            id="status"
            name="status"
            value={formData.status}
            onChange={handleStatusChange}
            fullWidth
            variant="outlined"
            displayEmpty
          >
            <MenuItem value="" disabled>
              Select Status
            </MenuItem>
            {statusOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </CustomSelect>

          {/* Action Buttons */}
          {/* <Box mt={2} display="flex" justifyContent="space-between">
            <Button variant="outlined" onClick={handleCloseAddModal}>
              Cancel
            </Button>
            <Button variant="contained" color="primary" onClick={addFollowUp}>
              Submit
            </Button>
          </Box> */}
          <Box mt={2} display="flex" justifyContent="space-between" gap={2}>
            <Button variant="contained" color="error" onClick={handleCloseAddModal} fullWidth>
              Cancel
            </Button>
            <Button variant="contained" color="primary" onClick={addFollowUp} fullWidth>
              Submit
            </Button>
          </Box>
        </Box>
      </Modal>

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
            Follow-Up Details
          </Typography>

          <Paper variant="outlined">
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: '40%', fontWeight: 'bold' }}>
                      <Typography variant="h6">Field</Typography>
                    </TableCell>
                    <TableCell sx={{ width: '60%' }}>
                      <Typography variant="h6">Value</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedFollowUp && (
                    <>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold', width: '40%' }}>Created At</TableCell>
                        <TableCell sx={{ width: '60%' }}>{selectedFollowUp.created_at}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                        <TableCell>
                          {statusOptions.find((ele) => ele.value === selectedFollowUp.status).label}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Follow Up Date</TableCell>
                        <TableCell>{selectedFollowUp.date}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Next Follow Up</TableCell>
                        <TableCell>{selectedFollowUp.next_date}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Response</TableCell>
                        <TableCell>{selectedFollowUp.response}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Note</TableCell>
                        <TableCell>{selectedFollowUp.note || 'N/A'}</TableCell>
                      </TableRow>
                    </>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button sx={{ marginRight: '4px' }} variant="text" onClick={handleCloseViewModal}>
              Close
            </Button>
            <Button
              variant="text"
              color="error"
              onClick={() => deleteFollowUp(selectedFollowUp.id)}
            >
              Delete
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
  );
};

export default AdmissionDetails;
