import React, { useEffect, useState } from 'react';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
  Button,
  Modal,
  styled,
  Typography,
  Grid2 as Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import TopCards from '../components/dashboards/modern/TopCards';
import { getBranchData } from '../api/branchData';
import { getSettingsData } from '../api/settings';
import PageContainer from '../components/container/PageContainer';

const Reception = () => {
  const [branchId] = useState(localStorage.getItem('currentBranchId'));
  const [session] = useState(localStorage.getItem('sessionId'));
  const [data1, setData1] = useState([]);
  const [data2, setData2] = useState([]);
  const [open, setOpen] = useState(false);
  const [showCloseBtn, setShowCloseBtn] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    window.location.reload();
  };

  useEffect(() => {
    if (branchId === '000' || session === '000') {
      setOpen(true);
    }
  }, [branchId]);

  useEffect(() => {
    const fetchBranchList = async () => {
      const fd2 = new FormData();
      fd2.append('programType', 'getBranchDetailsAll');
      fd2.append('authToken', localStorage.getItem('authToken') || '');

      try {
        const res = await getBranchData(fd2);
        // console.log('API Response:', res); // Debugging step

        // Ensure we correctly extract the array from the response
        const branches = Array.isArray(res?.data) ? res.data : [];
        setData1(branches);
      } catch (error) {
        console.error('Error fetching branches:', error);
        setData1([]); // Ensure we always set an array to prevent map errors
      }
    };

    fetchBranchList();
  }, []);

  useEffect(() => {
    if (selectedBranch !== null && selectedSession !== null) {
      setShowCloseBtn(true);
    } else {
      setShowCloseBtn(false);
    }
  }, [selectedBranch, selectedSession]);

  useEffect(() => {
    const fetchAcademicYears = async () => {
      try {
        const response = await getSettingsData(
          'settings/sessionSettingsCurl',
          'getSessionDetailsForSelect',
          new FormData(),
        );

        setData2(response?.data || []);

        // const storedSession = localStorage.getItem('currentSession');
        const storedSession = localStorage.getItem('sessionId');

        const current = storedSession ? Number(storedSession) : response.currentSession;

        const currentYear = response.data.find((ele) => ele.value === current);
        if (currentYear) {
          setCurrentSession(current);
          setSelectedYear(currentYear.school_year);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchAcademicYears();
  }, []);

  return (
    <PageContainer title="Reception" description="this is Reception page">
      <Breadcrumb title="Reception" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <TopCards />
      {/* <Button onClick={handleOpen} variant="contained">Open Modal</Button> */}

      <Modal
        open={open}
        onClose={(event, reason) => {
          if (reason !== 'backdropClick') {
            handleClose();
          }
        }}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <Box sx={{ width: 400, bgcolor: 'white', p: 3, m: 'auto', mt: 10, borderRadius: 2 }}>
          <Typography mb={2} id="modal-title" variant="h6">
            Required
          </Typography>
          <Grid container spacing={3}>
            <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
              <FormControl fullWidth margin="">
                <InputLabel id="genderLabel">
                  Branch <span style={{ color: 'red' }}>*</span>{' '}
                </InputLabel>
                <Select
                  labelId="genderLabel"
                  onChange={(e) => {
                    const selectedItem = data1.find((item) => item.id === e.target.value);
                    console.log(selectedItem);

                    localStorage.setItem('currentBranchId', e.target.value);
                    localStorage.setItem('currentBranchName', selectedItem?.name);
                    setSelectedBranch(e.target.value);
                  }}
                  label="Branch"
                  name="branch"
                >
                  {data1?.map((branch) => {
                    return (
                      <MenuItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            </Grid>
            {/* Session */}
            <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
              <FormControl fullWidth margin="">
                <InputLabel id="genderLabel">
                  Session <span style={{ color: 'red' }}>*</span>{' '}
                </InputLabel>
                <Select
                  labelId="genderLabel"
                  label="Session "
                  onChange={(e) => {
                    const selectedItem = data2.find((item) => item.id === e.target.value);
                    console.log(selectedItem);
                    localStorage.setItem('sessionId', e.target.value);
                    localStorage.setItem('currentSession', selectedItem?.school_year);
                    setSelectedSession(e.target.value);
                  }}
                  name="session"
                >
                  {data2.length > 0 &&
                    data2?.map((branch) => {
                      return (
                        <MenuItem key={branch.id} value={branch.id}>
                          {branch.school_year}
                        </MenuItem>
                      );
                    })}
                </Select>
              </FormControl>
            </Grid>
            <Grid
              item
              display={!showCloseBtn ? 'none' : ''}
              size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
            >
              <Button onClick={handleClose} variant="contained" sx={{ mt: 2, float: 'right' }}>
                Close
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
    </PageContainer>
  );
};

export default Reception;
