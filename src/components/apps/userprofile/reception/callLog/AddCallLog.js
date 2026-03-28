import React, { useEffect, useState } from 'react';
import ParentCard from '/src/components/shared/ParentCard';
import {
  Box,
  Button,
  MenuItem,
  FormControl,
  Alert,
  Grid2 as Grid,
  Stack,
  TextField,
} from '@mui/material';
import CustomFormLabel from '/src/components/forms/theme-elements/CustomFormLabel';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import CustomSelect from '/src/components/forms/theme-elements/CustomSelect';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import { Add, Edit } from '@mui/icons-material';

const AddCallLog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [callPurposes, setCallPurposes] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedPurpose, setSelectedPurpose] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: '',
    startTime: '',
    endTime: '',
    note: '',
    callType: '',
    date: '',
    followUpDate: '',
  });

  const authToken = localStorage.getItem('authToken');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchBranches();
    if (id) {
      fetchEditCallLog();
    }
  }, [id]);

  useEffect(() => {
    if (selectedBranch) {
      fetchCallPurpose(selectedBranch);
    }
  }, [selectedBranch]);

  async function fetchBranches() {
    const fd = new FormData();
    fd.append('programType', 'getBranchDetailsAll');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('branch/branchCurl', fd);
      setBranches(response?.data?.data || []);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  }

  async function fetchCallPurpose(branchId) {
    const fd = new FormData();
    fd.append('programType', 'getCallPurposeDetailsForSelect');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branchId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_callPurposeCurl', fd);
      if (Array.isArray(response?.data?.data)) {
        setCallPurposes(response.data.data);
      } else {
        setCallPurposes([]);
      }
    } catch (error) {
      console.error('Error fetching call purpose:', error);
      setCallPurposes([]);
    }
  }

  async function fetchEditCallLog() {
    const fd = new FormData();
    fd.append('programType', 'getDetailsForUpdate');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', id);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/callLogCurl', fd);
      const fetchedData = response?.data?.data?.[0]; // Assuming response structure

      if (fetchedData) {
        setFormData({
          name: fetchedData.name || '',
          mobileNumber: fetchedData.number || '',
          startTime: fetchedData.start_time || '',
          endTime: fetchedData.end_time || '',
          note: fetchedData.note || '',
          callType: fetchedData.call_type || '',
          date: fetchedData.date || '',
          followUpDate: fetchedData.follow_up || '',
        });

        setSelectedBranch(fetchedData.branch_id || '');
        setSelectedPurpose(fetchedData.purpose_id || '');
      }
    } catch (error) {
      console.error('Error fetching call log details:', error);
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const fd = new FormData();
    fd.append('programType', id ? 'updateCalLog' : 'addCallLog');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', formData.name);
    fd.append('purpose_id', selectedPurpose);
    fd.append('number', formData.mobileNumber);
    fd.append('start_time', formData.startTime);
    fd.append('end_time', formData.endTime);
    fd.append('note', formData.note);
    fd.append('call_type', formData.callType);
    fd.append('date', formData.date);
    fd.append('follow_up', formData.followUpDate);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    if (id) {
      fd.append('id', id);
    }

    try {
      const response = await axiosInstance.post('reception/callLogCurl', fd);
      console.log(response);
      console.log('Submitting Data:', Object.fromEntries(fd.entries()));
      if (response?.data?.success) {
        toast.success(response.data.message);
        navigate('/call-log');
      } else {
        if (response?.data?.messages?.length > 0) {
          response?.data?.messages.forEach((msg) => toast.error(msg));
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.error('Error submitting call log:', error);
      alert('Failed to submit call log. Please try again.');
    }
  };

  return (
    <div>
      <ParentCard
        title={id ? 'Update Call Log' : 'Add Call Log'}
      // footer={
      //   <Stack direction={'row'} justifyContent={'end'}>
      //     <Button
      //       variant="text"
      //       color="error"
      //       sx={{ mr: 1 }}
      //       onClick={() => navigate('/call-log')}
      //     >
      //       Cancel
      //     </Button>
      //     <Button
      //       startIcon={id ? <Edit /> : <Add />}
      //       variant="text"
      //       color="primary"
      //       onClick={handleSubmit}
      //     >
      //       {id ? 'Update' : 'Create Call Log'}
      //     </Button>
      //   </Stack>
      // }
      >
        <Alert severity="info">Call Log Info</Alert>
        <Grid container spacing={3} mb={3}>
          {/* Branch */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <CustomFormLabel>Select Branch *</CustomFormLabel>
            <CustomSelect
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
                    whiteSpace: 'normal', // allow multi-line wrap
                    wordBreak: 'break-word', // breaks long words
                  }}
                >
                  {branch.name}
                </MenuItem>
              ))}
            </CustomSelect>
          </Grid>


          {/* Calling Purpose */}
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <CustomFormLabel>Calling Purpose *</CustomFormLabel>
            <CustomSelect
              value={selectedPurpose}
              onChange={(e) => setSelectedPurpose(e.target.value)}
              fullWidth
              variant="outlined"
              displayEmpty
              disabled={!selectedBranch}
            >
              <MenuItem value="" disabled>
                Select Purpose *
              </MenuItem>
              {callPurposes.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.lable}
                </MenuItem>
              ))}
            </CustomSelect>
          </Grid>

          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <CustomFormLabel>Mobile Number *</CustomFormLabel>
            <CustomTextField
              placeholder="Enter Mobile Number *"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <CustomFormLabel>Time Slot</CustomFormLabel>
            <Grid container spacing={2}>
              <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
                <TextField
                  name="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>

              <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
                <TextField
                  name="endTime"
                  type="time"
                  value={formData.endTime}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <CustomFormLabel>Note</CustomFormLabel>
            <CustomTextField
              placeholder="Enter Note"
              name="note"
              value={formData.note}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <CustomFormLabel>Name *</CustomFormLabel>
            <CustomTextField
              placeholder="Enter Name *"
              name="name"
              value={formData.name}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <CustomFormLabel>Call Type *</CustomFormLabel>
            <CustomSelect
              name="callType"
              value={formData.callType}
              onChange={handleChange}
              fullWidth
              displayEmpty
            >
              <MenuItem value="" disabled>
                Select Call Type
              </MenuItem>
              <MenuItem value="1">Incoming</MenuItem>
              <MenuItem value="2">Outgoing</MenuItem>
            </CustomSelect>
          </Grid>

          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <CustomFormLabel>Date *</CustomFormLabel>
            <CustomTextField
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
            <CustomFormLabel>Follow Up Date</CustomFormLabel>
            <CustomTextField
              name="followUpDate"
              type="date"
              value={formData.followUpDate}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          {/* Actions */}
          <Box
            sx={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              width: '100%',
              px: 3,
              py: 2,
              zIndex: 999,
              backgroundColor: 'white',
            }}
          >
            <Stack direction="row" justifyContent="flex-end" spacing={1} flexWrap="wrap">
              <Button
                variant="contained"
                color="error"
                onClick={() => navigate('/call-log')}
                sx={{
                  flex: { xs: 1, sm: 'unset' }, // 50% on mobile, auto on desktop
                  minWidth: 0,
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
                  flex: { xs: 1, sm: 'unset' },
                  minWidth: 0,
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

export default AddCallLog;
