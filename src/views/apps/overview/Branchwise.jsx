import React, { useState, useEffect } from 'react';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
  Card,
  Grid,
  FormControl,
  MenuItem,
  TextField,
  Typography,
  Select,
  CircularProgress,
} from '@mui/material';
import CustomFormLabel from '../../../components/forms/theme-elements/CustomFormLabel';
import Autocomplete from '@mui/material/Autocomplete';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '../../../api/apiCall';
import { getSettingsData } from '../../../api/settings';
import { getBranchData } from '../../../api/branchData';

const Branchwise = () => {
   const [selectedBranch, setSelectedBranch] = useState(null);
    const [selectedSession, setSelectedSession] = useState('');
  
    // API Data States
    const [branchOptions, setBranchOptions] = useState([]);
    const [sessionOptions, setSessionOptions] = useState([]);
    const [feesData, setFeesData] = useState(null);
    const [loading, setLoading] = useState({
      branch: false,
      session: false,
      fees: false
    });
  
    // Fetch Branches and Sessions on component mount
    useEffect(() => {
      fetchBranches();
      fetchSessions();
    }, []);
  
    // Fetch fees data when both branch and session are selected
    useEffect(() => {
      if (selectedBranch && selectedSession) {
        fetchFeesData();
      } else {
        setFeesData(null); // Reset data if selections are incomplete
      }
    }, [selectedBranch, selectedSession]);
  
    // API Functions
    const fetchBranches = async () => {
      setLoading(prev => ({ ...prev, branch: true }));
      try {
        const fd = new FormData();
        fd.append('programType', 'getBranchDetailsAll');
        const res = await getBranchData(fd);
  
        if (res.success) {
          setBranchOptions(res.data);
        } else {
          setBranchOptions([]);
          console.error('Failed to fetch branches');
        }
      } catch (error) {
        console.error('Error fetching branches:', error);
        setBranchOptions([]);
      } finally {
        setLoading(prev => ({ ...prev, branch: false }));
      }
    };
  
    const fetchSessions = async () => {
      setLoading(prev => ({ ...prev, session: true }));
      try {
        const res = await getSettingsData(
          'settings/sessionSettingsCurl',
          'getSessionDetailsForSelect',
          new FormData()
        );
  
        if (res.success) {
          setSessionOptions(res.data);
        } else {
          setSessionOptions([]);
          console.error('Failed to fetch sessions');
        }
      } catch (error) {
        console.error('Error fetching sessions:', error);
        setSessionOptions([]);
      } finally {
        setLoading(prev => ({ ...prev, session: false }));
      }
    };
  
    const fetchFeesData = async () => {
      setLoading(prev => ({ ...prev, fees: true }));
      try {
        const fd = new FormData();
        fd.append('programType', 'getFeesSummary');
        fd.append('authToken', localStorage.getItem('authToken'));
        fd.append('branchId', selectedBranch.id);
        fd.append('sessionId', selectedSession);
  
        const res = await hitApi('overview/student', 'getFeesSummary', fd);
        // console.log("Fees Summary Response:", res);
  
        // FIX: Check res.success and use res.type directly (not res.data)
        if (res.success && res.type) {
          setFeesData(res.type);
        } else {
          setFeesData(null);
          console.error('Failed to fetch fees data');
        }
      } catch (error) {
        console.error('Error fetching fees data:', error);
        setFeesData(null);
      } finally {
        setLoading(prev => ({ ...prev, fees: false }));
      }
    };
  
    // Handle branch change
    const handleBranchChange = (event, newValue) => {
      setSelectedBranch(newValue);
    };
  
    // Handle session change
    const handleSessionChange = (event) => {
      setSelectedSession(event.target.value);
    };
  
    // Format currency
    const formatCurrency = (amount) => {
      return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
    };
  
    // ✅ Updated Labels Only
    const cardData = feesData ? [
      {
        label: "Total Allowance", // changed
        value: formatCurrency(feesData.total_assigned),
        boxShadow: '0 4px 16px -6px #3cc9aa44',
        bgcolor: '#E3FFF7',
        color: 'black'
      },
      {
        label: "Total Collection", // changed
        value: formatCurrency(feesData.total_paid),
        boxShadow: '0 4px 16px -6px #b0c8e9',
        bgcolor: '#E3ECFF',
        color: 'black'
      }
    ] : [
      {
        label: "Total Allowance", // changed
        value: "₹0",
        boxShadow: '0 4px 16px -6px #3cc9aa44',
        bgcolor: '#E3FFF7',
        color: 'black'
      },
      {
        label: "Total Collection", // changed
        value: "₹0",
        boxShadow: '0 4px 16px -6px #b0c8e9',
        bgcolor: '#E3ECFF',
        color: 'black'
      }
    ];
  
    // ✅ Updated "Total Pending" to "Balance"
    const balance = {
      label: "Balance", // changed
      value: feesData ? formatCurrency(feesData.total_pending) : "₹0",
      boxShadow: '0 4px 16px -6px #F9BB56',
      bgcolor: '#FFF6E3',
      color: 'black'
    };
  
  
    return (
      <PageContainer title="Classwise" description="Classwise Fees summary">
        <Breadcrumb title="Fees Summary" subtitle={localStorage.getItem('currentBranchName') || ''}>
          <Box>
            <img src={breadcrumbImg} alt="Breadcrumb" width={'165px'} />
          </Box>
        </Breadcrumb>
  
        <Card sx={{ p: 3, mt: 3, backgroundColor: (theme) => theme.palette.grey[100] }}>
          <Grid container spacing={2}>
            {/* Branch Dropdown - Single Selection */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <CustomFormLabel sx={{ paddingTop: '0', marginTop: '0' }}>
                  Select Branch
                </CustomFormLabel>
                <Autocomplete
                  options={branchOptions}
                  getOptionLabel={(option) => option.name}
                  value={selectedBranch}
                  onChange={handleBranchChange}
                  loading={loading.branch}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      variant="outlined"
                      placeholder="Select Branch"
                      sx={{
                        '& .MuiInputBase-root': { height: '56px' }, // ✅ same height
                      }}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loading.branch ? <CircularProgress color="inherit" size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />
              </FormControl>
            </Grid>
  
            {/* Session Dropdown */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <CustomFormLabel sx={{ paddingTop: '0', marginTop: '0' }}>
                  Select Session
                </CustomFormLabel>
                <Select
                  value={selectedSession}
                  onChange={handleSessionChange}
                  displayEmpty
                  disabled={loading.session}
                  sx={{
                    height: '56px', // ✅ same height
                  }}
                >
                  <MenuItem value="">
                    <em>Select Session</em>
                  </MenuItem>
                  {sessionOptions.map((session) => (
                    <MenuItem key={session.id} value={session.id}>
                      {session.school_year}
                    </MenuItem>
                  ))}
                </Select>
                {loading.session && (
                  <CircularProgress size={20} sx={{ position: 'absolute', right: 40, top: '50%' }} />
                )}
              </FormControl>
            </Grid>
          </Grid>
  
          {/* Selected Values Display */}
  
        </Card>
  
        {/* Loading State */}
        {loading.fees && (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        )}
  
        {/* Message when selections are incomplete */}
        {!selectedBranch || !selectedSession ? (
          <Box sx={{ textAlign: 'center', my: 4 }}>
            <Typography variant="body1" color="text.secondary">
              Please select both Branch and Session to view fees summary
            </Typography>
          </Box>
        ) : null}
  
        {/* Cards Section - Show only when data is loaded */}
        {feesData && !loading.fees && (
          <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
            px: { xs: 2, md: 6 },
            py: 4,
            alignItems: 'center'
          }}>
            {/* Row 1: Assigned & Paid */}
            <Box sx={{
              display: 'flex',
              gap: 3,
              width: '100%',
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}>
              {cardData.map((card) => (
                <Card
                  key={card.label}
                  sx={{
                    flex: '1 1 330px',
                    minWidth: '240px',
                    maxWidth: '100%',
                    px: 4,
                    py: 3,
                    textAlign: 'center',
                    bgcolor: card.bgcolor,
                    boxShadow: card.boxShadow,
                    borderRadius: 2,
                    transition: 'box-shadow 0.2s',
                    '&:hover': {
                      boxShadow: card.boxShadow.replace('16px', '24px'),
                    }
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: card.color }}>
                    {card.label}
                  </Typography>
                  <Typography variant="h5" sx={{ color: card.color, fontWeight: 700 }}>
                    {card.value}
                  </Typography>
                </Card>
              ))}
            </Box>
  
            {/* Row 2: Pending Card Full Width */}
            <Box sx={{ width: '100%', mt: 2 }}>
              <Card
                sx={{
                  width: '100%',
                  px: 4,
                  py: 3,
                  textAlign: 'center',
                  bgcolor: balance.bgcolor,
                  boxShadow: balance.boxShadow,
                  borderRadius: 2,
                  transition: 'box-shadow 0.2s',
                  '&:hover': {
                    boxShadow: balance.boxShadow.replace('16px', '24px'),
                  }
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: balance.color }}>
                  {balance.label}
                </Typography>
                <Typography variant="h5" sx={{ color: balance.color, fontWeight: 700 }}>
                  {balance.value}
                </Typography>
              </Card>
            </Box>
          </Box>
        )}
      </PageContainer>
    );
  };
 

export default Branchwise;
