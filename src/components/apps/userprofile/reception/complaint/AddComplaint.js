import React, { useEffect, useState } from 'react';
import ParentCard from '/src/components/shared/ParentCard';
import { Button, MenuItem, Grid2 as Grid, Stack, Select, Box } from '@mui/material';
import CustomFormLabel from '/src/components/forms/theme-elements/CustomFormLabel';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import { Add, Edit } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';

const options = [
  { value: 1, label: 'Assign To 1' },
  { value: 2, label: 'Assign To 2' },
  { value: 3, label: 'Assign To 3' },
];

const AddComplaint = () => {
  const { id } = useParams();
  const navigate = useNavigate(); // Initialize navigation hook

  const [authToken, setAuthToken] = useState(localStorage.getItem('authToken'));
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [branches, setBranches] = useState([]); // State to store fetched branches
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedAssign, setSelectedAssign] = useState('');
  const [selectedComplaintType, setSelectedComplaintType] = useState('');
  const [complaintTypes, setComplaints] = useState([]);
  const [employees, setEmployees] = useState([]); // State to store selected class
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: '',
    note: '',
    date: '',
  });

  console.log(employees);

  useEffect(() => {
    fetchBranches();
    if (id) {
      fetchEditComplaint();
    }
  }, [id]);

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

  async function fetchEmployees() {
    const fd = new FormData();
    // fd.append('programType', 'getEmployeeDetails');
    // fd.append('authToken', authToken);
    fd.append('role', 8);
    // fd.forEach((v, k) => console.log(k, v));
    try {
      // const response = await axiosInstance.post('employee/employeeCurl', fd);
      const response = await hitApi('employee/employeeCurl', 'getEmployeeDetails', fd);
      console.log(response);
      // Check if response.data.data is an array before setting state
      setEmployees(response?.data ?? []);
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  }

  async function fetchComplaintTypes(branchId) {
    const fd = new FormData();
    fd.append('programType', 'getComplaintTypeDetailsAll');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branchId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('reception/configReception_complaintTypeCurl', fd);
      console.log('API Response:', response);

      // ✅ Check if response.data.data is an array before setting state
      if (response.data && Array.isArray(response.data.data)) {
        setComplaints(response.data.data);
      } else {
        setComplaints([]); // Fallback to an empty array if response is not as expected
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
      setComplaints([]); // Ensure state is always an array to avoid `.map()` error
    }
  }

  useEffect(() => {
    if (selectedBranch) {
      fetchComplaintTypes(selectedBranch);
    }
  }, [selectedBranch]);

  async function fetchEditComplaint() {
    const fd = new FormData();
    fd.append('programType', 'getDetailsForUpdate');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', id);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/complaintCurl', fd);
      console.log('edit hhh', response);
      const fetchedData = response?.data?.data?.[0]; // Assuming response structure

      if (fetchedData) {
        setFormData({
          name: fetchedData.name || '',
          mobileNumber: fetchedData.number || '',
          note: fetchedData.note || '',
          date: fetchedData.date || '',
        });

        setSelectedBranch(fetchedData.branch_id || '');
        setSelectedComplaintType(fetchedData.type_id || '');
        setSelectedEmployee(fetchedData.assigned_id || ''); // Corrected this line
      }
    } catch (error) {
      console.error('Error fetching call log details:', error);
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('programType', id ? 'updateComplaint' : 'addComplaint');

    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', formData.name);
    fd.append('assigned_id', selectedEmployee);
    fd.append('type_id', selectedComplaintType);
    fd.append('number', formData.mobileNumber);
    fd.append('note', formData.note);
    fd.append('date', formData.date);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    if (id) {
      fd.append('id', id);
    }

    // if (!selectedBranch || !formData.name || !selectedComplaintType) {
    //   alert('Please fill all required fields.');
    //   return;
    // }

    try {
      const response = await axiosInstance.post('reception/complaintCurl', fd);
      console.log('API Response:', response.data);

      // if (response.data.type === 'success') {
      //   toast.success(response.data.message);
      //   navigate('/complaint');
      // } else {
      //   console.error('Error Response:', response.data);
      // }
      if (response.data.success) {
        toast.success(response.data.message);
        navigate(-1);
      } else {
        response.data.messages.forEach((element) => {
          toast.error(element);
        });
      }
    } catch (error) {
      console.error('API Request Failed:', error.response?.data || error.message);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div>
      <ParentCard
        title={id ? 'Update Complaint' : 'Add Complaint'}
      // footer={
      //   <Stack direction={'row'} justifyContent={'end'}>
      //     <Button
      //       variant="text"
      //       color="error"
      //       sx={{ mr: 1 }}
      //       onClick={() => navigate('/complaint')}
      //     >
      //       Cancel
      //     </Button>
      //     <Button
      //       startIcon={id ? <Edit /> : <Add />}
      //       variant="text"
      //       color="primary"
      //       onClick={handleSubmit}
      //     >
      //       {id ? 'Update' : 'Create Complaint'}
      //     </Button>
      //   </Stack>
      // }
      >
        <Grid container spacing={1}>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <CustomFormLabel>Select Branch *</CustomFormLabel>
            <Select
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
                    whiteSpace: 'normal', // allow multiline wrapping
                    wordBreak: 'break-word', // break very long words
                  }}
                >
                  {branch.name}
                </MenuItem>
              ))}
            </Select>
          </Grid>


          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <CustomFormLabel htmlFor="assigned_id">Assigned to *</CustomFormLabel>
            <Select
              id="staff"
              name="staff"
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              fullWidth
              variant="outlined"
              displayEmpty
            >
              <MenuItem value="" disabled>
                Select a Staff
              </MenuItem>
              {employees?.length > 0 &&
                employees?.map((employee) => (
                  <MenuItem key={employee?.id} value={employee?.id}>
                    {' '}
                    {/* Use branch.id instead of branch.name */}
                    {employee?.name}
                  </MenuItem>
                ))}
            </Select>
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <CustomFormLabel>Mobile Number *</CustomFormLabel>
            <CustomTextField
              placeholder="Enter Mobile Number"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <CustomFormLabel>Complaint Type</CustomFormLabel>
            <Select
              value={selectedComplaintType}
              onChange={(e) => setSelectedComplaintType(e.target.value)}
              fullWidth
              displayEmpty
            >
              <MenuItem value="" disabled>
                Select Complaint Type
              </MenuItem>

              {complaintTypes.map((complaintType) => (
                <MenuItem key={complaintType.id} value={complaintType.id}>
                  {complaintType.name}
                </MenuItem>
              ))}
            </Select>
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <CustomFormLabel>Complaint Name *</CustomFormLabel>
            <CustomTextField
              placeholder="Enter Complaint Name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <CustomFormLabel>Date *</CustomFormLabel>
            <CustomTextField
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <CustomFormLabel>Note</CustomFormLabel>
            <CustomTextField
              name="note"
              placeholder="Enter Note"
              type="text"
              value={formData.note}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Box
            sx={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              width: '100%',
              py: 2,
              px: 3,
              zIndex: 1000,
              bgcolor: 'background.paper',
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              justifyContent={{ xs: 'center', sm: 'flex-end' }}
              alignItems="center"
            >
              <Button
                variant="contained"
                color="error"
                onClick={() => navigate('/complaint')}
                sx={{
                  width: { xs: '50%', sm: 'auto' },
                }}
              >
                Cancel
              </Button>
              <Button
                startIcon={id ? <Edit /> : <Add />}
                variant="contained"
                color="primary"
                onClick={handleSubmit}
                sx={{
                  width: { xs: '50%', sm: 'auto' },
                }}
              >
                {id ? 'Update' : 'Create'}
              </Button>
            </Stack>
          </Box>
        </Grid>
      </ParentCard>
    </div>
  );
};

export default AddComplaint;
