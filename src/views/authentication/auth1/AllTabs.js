import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Modal,
  Select,
  Typography,
} from '@mui/material';
import { Grid2 as Grid } from '@mui/material';
import { Link, useNavigate } from 'react-router';

import icon1 from '../../../assets/images/svgs/icon-connect.svg';
import reception from '../../../assets/images/svgs/reception.svg';
import employee from '../../../assets/images/svgs/employee.svg';

import exams from '../../../assets/images/svgs/exams.svg';
import settings from '../../../assets/images/svgs/settings.svg';
import certificates from '../../../assets/images/svgs/certificates.svg';
import office from '../../../assets/images/svgs/office.svg';
import students from '../../../assets/images/svgs/students.svg';
import attendance from '../../../assets/images/svgs/attendance.svg';

import icon2 from '../../../assets/images/svgs/icon-user-male.svg';
import icon3 from '../../../assets/images/svgs/icon-briefcase.svg';
import icon6 from '../../../assets/images/svgs/icon-speech-bubble.svg';
import icon7 from '../../../assets/images/svgs/docs.png';
import icon8 from '../../../assets/images/svgs/delivery.png';
import icon9 from '../../../assets/images/svgs/security-gate.png';
import icon10 from '../../../assets/images/svgs/hostel.png';
import icon11 from '../../../assets/images/svgs/analysis.png';
import fees from '../../../assets/images/svgs/fees.png';
import overview from '../../../assets/images/svgs/overview.png';
import attendance2 from '../../../assets/images/svgs/immigration.png';
import homework from '../../../assets/images/svgs/homework.png';
import library from '../../../assets/images/svgs/stack-of-books.png';

import payroll from '../../../assets/images/svgs/salary.png';

import accounts from '../../../assets/images/svgs/accounts.png';

import reports from '../../../assets/images/svgs/report.png';
import events from '../../../assets/images/svgs/event-list.png';
import imports from '../../../assets/images/svgs/import.png';







import { getSettingsData } from '../../../api/settings';
import { getBranchData } from '../../../api/branchData';
import { hitApi } from '../../../api/apiCall';
import { axiosInstance } from '../../../api/apiInstance';





const AllTabs = () => {
  const [branchId] = useState(localStorage.getItem('currentBranchId'));
  const [session] = useState(localStorage.getItem('sessionId'));
  const [data1, setData1] = useState([]);
  const [data2, setData2] = useState([]);
  const [open, setOpen] = useState(false);
  const [showCloseBtn, setShowCloseBtn] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  const [icons] = useState([

    overview,
    reception,
    icon9,
    icon3,
    employee,

    icon2,
    exams,
    attendance2,
    fees,
    certificates,

    homework,
    icon8,
    icon10,
    library,
    payroll,

    accounts,
    icon7,
    attendance,
    reports,
    events,
    
    imports,
    icon6,
    settings,

  ]);

  const [menuItems, setMenuItems] = useState([]);

  const cardColors = [
    "#E3F2FD", // blue
    "#E8F5E9", // green
    "#FFF3E0", // orange
    "#F3E5F5", // purple
    "#E0F7FA", // cyan
    "#FCE4EC", // pink
    "#FFFDE7", // yellow
    "#EDE7F6", // indigo
    "#F1F8E9", // lime
    "#ECEFF1", // grey
    "#E8EAF6",
    "#E0F2F1",
  ];

useEffect(() => {
  const fetchMenu = async () => {
    try {
      // ✅ 1. Check localStorage first
      const storedMenu = localStorage.getItem('menuItems');

      if (storedMenu) {
        // ✅ 2. Use cached data
        const parsedMenu = JSON.parse(storedMenu);
        setMenuItems(parsedMenu);
        console.log("Loaded menu from localStorage");
        return;
      }

      // ❌ 3. If not present → call API
      const res = await hitApi('permission/menu', 'getMenuDetails', new FormData());

      if (res.success) {
        setMenuItems(res.data);

        // ✅ 4. Store in localStorage
        localStorage.setItem('menuItems', JSON.stringify(res.data));

        console.log("Menu stored in localStorage");
      } else {
        setMenuItems([]);
      }
    } catch (error) {
      console.error("Error fetching menu:", error);
      setMenuItems([]);
    }
  };

  fetchMenu();
}, []);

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
        // console.log(response);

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
    <Grid
      container
      spacing={4}
      alignItems="center"
      justifyContent="center"
      sx={{ marginTop: '20px' }}
    >
      {/* {topcards.map((topcard, i) => (
        <Grid item size={{ xs: 12, sm: 3, md: 2 }} key={i}>
          <Link to={topcard.route} style={{ textDecoration: 'none' }}>
            <Box
              sx={{
                backgroundColor: topcard.bgcolor,
                textAlign: 'center',
                p: 2,
                borderRadius: 2,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  backgroundColor: '#f0f0f0',
                  cursor: 'pointer',
                  transform: 'scale(1.05)',
                  boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
                },
              }}
            >
              <CardContent>
                <img src={topcard.icon} alt={topcard.title} width="50" />
                <Typography color="text.secondary" mt={1} variant="subtitle1" fontWeight={600}>
                  {topcard.title}
                </Typography>
              </CardContent>
            </Box>
          </Link>
        </Grid>
      ))} */}



      {menuItems?.slice(1)?.map((topcard, i) => (
        <Grid size={{ xs: 12, sm: 4, lg: 2 }} key={i}>
          <Link to={topcard.href}>
            <Box
              textAlign="center"
              sx={{
                backgroundColor: cardColors[i % cardColors.length],

                borderRadius: 2,
                transition: "all 0.3s ease",
                "&:hover": {
                  filter: "brightness(0.8)",
                  transform: "translateY(-4px)",
                  boxShadow: 3,
                },
              }}
            >
              <CardContent className="hoverCard">
                <img src={icons[i]} alt={icons[i]} width="50" />
                <Typography
                  // color={topcard.bgColor + '.main'}
                  color={'#000000'}
                  mt={1}
                  variant="subtitle1"
                  fontWeight={600}
                >
                  {topcard.title}
                </Typography>
                <Typography color={topcard.bgColor + '.main'} variant="h4" fontWeight={600}>
                  {topcard.digits}
                </Typography>
              </CardContent>
            </Box>
          </Link>
        </Grid>
      ))}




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
                <InputLabel id="branchLabel">
                  Branch <span style={{ color: 'red' }}>*</span>
                </InputLabel>
                <Select
                  labelId="branchLabel"
                  label="Branch"
                  name="branch"
                  value={selectedBranch}
                  onChange={(e) => {
                    const selectedItem = data1.find((item) => item.id === e.target.value);
                    console.log(selectedItem);

                    localStorage.setItem('currentBranchId', e.target.value);
                    localStorage.setItem('currentBranchName', selectedItem?.name);
                    setSelectedBranch(e.target.value);
                  }}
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
                  {data1?.map((branch) => (
                    <MenuItem
                      key={branch.id}
                      value={branch.id}
                      sx={{
                        whiteSpace: 'normal', // allows wrapping
                        wordBreak: 'break-word', // breaks long words
                      }}
                    >
                      {branch.name}
                    </MenuItem>
                  ))}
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
                Save
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
    </Grid>
  );
};

export default AllTabs;
