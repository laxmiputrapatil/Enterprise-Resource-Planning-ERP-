import React, { useEffect, useState } from 'react';
import ParentCard from '/src/components/shared/ParentCard';
import { Button, MenuItem, Alert, Grid, Stack, Box } from '@mui/material';
import CustomFormLabel from '/src/components/forms/theme-elements/CustomFormLabel';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import CustomSelect from '/src/components/forms/theme-elements/CustomSelect';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import { Add, Edit } from '@mui/icons-material';

const AddVisitor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [VisitingPurposes, setVisitingPurpose] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedPurpose, setSelectedPurpose] = useState('');
  const currentDate = new Date();
  const currentDateString = currentDate.toISOString().split('T')[0]; // YYYY-MM-DD
  const currentTimeString = currentDate.toLocaleTimeString('en-US', { hour12: false }); // HH:MM:SS
  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: '',
    entry_time: currentTimeString,
    exit_time: '',
    note: '',
    callType: '',
    date: currentDateString,
    followUpDate: '',
    number_of_visitor: '',
    id_number: '',
    token_pass: '',
  });

  const authToken = localStorage.getItem('authToken');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchBranches();
    if (id) {
      fetchEditVsiitorLog();
    }
  }, [id]);

  useEffect(() => {
    if (selectedBranch) {
      fetchVisitingPurpose(selectedBranch);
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

  async function fetchVisitingPurpose(branchId) {
    const fd = new FormData();
    fd.append('programType', 'getVisitingPurposeDetailsForSelect');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branchId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_visitingCurl', fd);
      console.log('fetched vis purpose', response);
      if (Array.isArray(response?.data?.data)) {
        setVisitingPurpose(response.data.data);
      } else {
        setCallPurposes([]);
      }
    } catch (error) {
      console.error('Error fetching call purpose:', error);
      setCallPurposes([]);
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  async function fetchEditVsiitorLog() {
    const fd = new FormData();
    fd.append('programType', 'getDetailsForUpdate');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('id', id);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/visitorLogCurl', fd);

      console.log('fetched details ', response);
      const fetchedData = response?.data?.data?.[0]; // Assuming response structure

      if (fetchedData) {
        setFormData({
          name: fetchedData.name || '',
          mobileNumber: fetchedData.number || '',
          entry_time: fetchedData.entry_time || '',
          exit_time: fetchedData.exit_time || '',
          note: fetchedData.note || '',
          number_of_visitor: fetchedData.number_of_visitor || '',
          id_number: fetchedData.id_number || '',
          token_pass: fetchedData.token_pass || '',
          date: fetchedData.date || '',
        });

        setSelectedBranch(fetchedData.branch_id || '');
        setSelectedPurpose(fetchedData.purpose_id || '');
      }
    } catch (error) {
      console.error('Error fetching call log details:', error);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('programType', id ? 'updateVisitorLog' : 'addVisitorLog');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', formData.name);
    fd.append('purpose_id', selectedPurpose);
    fd.append('number', formData.mobileNumber);
    fd.append('entry_time', formData.entry_time);
    fd.append('exit_time', formData.exit_time);
    fd.append('note', formData.note);
    fd.append('token_pass', formData.token_pass);
    fd.append('id_number', formData.id_number);
    fd.append('number_of_visitor', formData.number_of_visitor);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    fd.append('date', formData.date);
    if (id) {
      fd.append('id', id);
    }

    // for (let pair of fd.entries()) {
    //   console.log(pair[0] + ': ' + pair[1]);
    // }

    try {
      const response = await axiosInstance.post('reception/visitorLogCurl', fd);
      console.log(response);

      if (response.data.type === 'success') {
        toast.success(response.data.message);
        navigate('/visitor-log');
      } else {
        if (response?.data?.messages?.length > 0) {
          response?.data?.messages.forEach((msg) => toast.error(msg));
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.error('Error submitting visitor log:', error);
      toast.error(response.data.message);
    }
  };

  return (
    <div>
      <ParentCard
        title={id ? 'Update Visitor Log' : 'Add Visitor Log'}
        // footer={
        //   <Stack direction={'row'} justifyContent={'end'}>
        //     <Button
        //       variant="text"
        //       color="error"
        //       sx={{ mr: 1 }}
        //       onClick={() => navigate('/visitor-log')}
        //     >
        //       Cancel
        //     </Button>
        //     <Button
        //       startIcon={id ? <Edit /> : <Add />}
        //       variant="text"
        //       color="primary"
        //       onClick={handleSubmit}
        //     >
        //       {id ? 'Update' : 'Create Visitor Log'}
        //     </Button>
        //   </Stack>
        // }
      >
        <Alert severity="info">Visitor Log Info</Alert>
        <Grid container spacing={3} mb={3}>
          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>Select Branch *</CustomFormLabel>
            <CustomSelect
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              fullWidth
              variant="outlined"
              displayEmpty
            >
              <MenuItem value="" disabled>
                Select a Branch
              </MenuItem>
              {branches.map((branch) => (
                <MenuItem key={branch.id} value={branch.id}>
                  {branch.name}
                </MenuItem>
              ))}
            </CustomSelect>
          </Grid>

          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>Name *</CustomFormLabel>
            <CustomTextField
              placeholder="Enter Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>Date</CustomFormLabel>
            <CustomTextField
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>Number Of Visitor *</CustomFormLabel>
            <CustomTextField
              name="number_of_visitor"
              placeholder="No. of visitors"
              value={formData.number_of_visitor}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>Token/Pass</CustomFormLabel>
            <CustomTextField
              name="token_pass"
              placeholder="Enter Token/Pass"
              value={formData.token_pass} // Corrected
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>Visiting Purpose *</CustomFormLabel>
            <CustomSelect
              value={selectedPurpose}
              onChange={(e) => setSelectedPurpose(e.target.value)}
              fullWidth
              variant="outlined"
              displayEmpty
              disabled={!selectedBranch}
            >
              <MenuItem value="" disabled>
                Select Purpose
              </MenuItem>
              {VisitingPurposes.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </CustomSelect>
          </Grid>

          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>Mobile Number</CustomFormLabel>
            <CustomTextField
              name="mobileNumber"
              placeholder="Enter Mobile Number"
              value={formData.mobileNumber}
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>Time Slot *</CustomFormLabel>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <CustomTextField
                  name="entry_time"
                  type="time"
                  label="From *"
                  value={formData.entry_time}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={6}>
                <CustomTextField
                  name="exit_time"
                  type="time"
                  label="To *"
                  InputLabelProps={{ shrink: true }}
                  value={formData.exit_time}
                  onChange={handleChange}
                  fullWidth
                />
              </Grid>
            </Grid>
          </Grid>

          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>ID Number</CustomFormLabel>
            <CustomTextField
              name="id_number"
              placeholder="Enter ID"
              value={formData.id_number} // Corrected
              onChange={handleChange}
              fullWidth
            />
          </Grid>

          <Grid item lg={6} md={12} sm={12}>
            <CustomFormLabel>Note</CustomFormLabel>
            <CustomTextField
              placeholder="Enter Note"
              name="note"
              value={formData.note}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
        </Grid>

        <Box
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            width: '100%',
            backgroundColor: 'white',
            py: 2,
            px: 3,
            zIndex: 1000,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            justifyContent="flex-end"
            sx={{
              flexDirection: {
                xs: 'row', // keep row
              },
            }}
          >
            <Button
              variant="contained"
              color="error"
              onClick={() => navigate('/visitor-log')}
              sx={{
                width: {
                  xs: '50%', // full-width side-by-side on mobile
                  sm: 'auto', // do not change desktop view
                },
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
                width: {
                  xs: '50%',
                  sm: 'auto',
                },
              }}
            >
              {id ? 'Update' : 'Create'}
            </Button>
          </Stack>
        </Box>
      </ParentCard>
    </div>
  );
};

export default AddVisitor;
