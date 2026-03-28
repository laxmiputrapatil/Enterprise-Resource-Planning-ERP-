import React, { useEffect, useState } from 'react';
import {
  IconButton,
  Box,
  AppBar,
  useMediaQuery,
  Toolbar,
  styled,
  Stack,
  Modal,
  Typography,
  Grid2 as Grid,
  FormControl,
  InputLabel,
  Select,
  Button,
  MenuItem,
} from '@mui/material';
import PropTypes from 'prop-types';
import { useSelector, useDispatch } from 'react-redux';
import { toggleSidebar, toggleMobileSidebar } from 'src/store/customizer/CustomizerSlice';
import { IconMenu2 } from '@tabler/icons';
import Profile from './Profile';
import { Edit } from '@mui/icons-material';
import { getBranchData } from '../../../../api/branchData';
import { getSettingsData } from '../../../../api/settings';
import SearchField from './SearchField';
import { useNavigate } from 'react-router';

const Header = () => {
  const navigate = useNavigate();
  const [branchId, setBranchId] = useState(localStorage.getItem('currentBranchId'));
  const [session, setSession] = useState(localStorage.getItem('sessionId'));
  const [data1, setData1] = useState([]);
  const [data2, setData2] = useState([]);
  const [open, setOpen] = useState(false);
  const [showCloseBtn, setShowCloseBtn] = useState(true);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const lgDown = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  // drawer
  const customizer = useSelector((state) => state.customizer);
  const dispatch = useDispatch();

  const AppBarStyled = styled(AppBar)(({ theme }) => ({
    boxShadow: 'none',
    background: theme.palette.background.paper,
    justifyContent: 'center',
    backdropFilter: 'blur(4px)',
    [theme.breakpoints.up('lg')]: {
      minHeight: customizer.TopbarHeight,
    },
  }));
  const ToolbarStyled = styled(Toolbar)(({ theme }) => ({
    width: '100%',
    color: theme.palette.text.secondary,
  }));

  // const handleClose = () => {
  //   setOpen(false);
  //   window.location.reload();
  // }

const handleClose = () => {
  setOpen(false);

  setBranchId(localStorage.getItem('currentBranchId'));
  setSession(localStorage.getItem('sessionId'));

  navigate('/all-tabs'); // navigate after saving
};

  useEffect(() => {
    setBranchId(localStorage.getItem('currentBranchId'));
    setSession(localStorage.getItem('sessionId'));
  }, [branchId, session]); // Depend on changes in state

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
        console.log('API Response:', res); // Debugging step
        if (res.code === 403) {
          localStorage.clear();
          navigate('/auth/login');
        }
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

  // useEffect(() => {
  //   if (selectedBranch !== null && selectedSession !== null) {
  //     setShowCloseBtn(true);
  //   } else {
  //     setShowCloseBtn(false);
  //   }
  // }, [selectedBranch, selectedSession])

  useEffect(() => {
    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
      navigate('/auth/login');
    }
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

        const currentYear = response?.data?.find((ele) => ele.value === current);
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
    <AppBarStyled position="sticky" color="default">
      <ToolbarStyled>
        {/* ------------------------------------------- */}
        {/* Toggle Button Sidebar */}
        {/* ------------------------------------------- */}
        <IconButton
          color="inherit"
          aria-label="menu"
          onClick={lgUp ? () => dispatch(toggleSidebar()) : () => dispatch(toggleMobileSidebar())}
        >
          <IconMenu2 size="20" />
        </IconButton>
        {/* ------------------------------------------- */}
        {/* Search Dropdown */}
        {/* ------------------------------------------- */}
        {/* <Search /> */}
        <SearchField />
        {/* {lgUp ? (
          <>
            <Navigation />
          </>
        ) : null} */}

        <Box flexGrow={1} />
        <Stack spacing={1} direction="row" alignItems="center">
          {lgDown ? null : (
            <>
              <Typography variant="body1" color="#000">
                {localStorage.getItem('currentBranchName')}
              </Typography>
              &nbsp; &nbsp; &nbsp;
              <Typography variant="body1" color="#000" fontWeight={'bold'}>
                ( {localStorage.getItem('currentSession')} )
              </Typography>
              &nbsp; &nbsp;
            </>
          )}

          <IconButton
            aria-label=""
            onClick={() => {
              setOpen(true);
            }}
          >
            <Edit fontSize="10px" />
          </IconButton>
          {/* <Branch /> */}
          {/* <Session /> */}
          {/* <Language /> */}
          {/* ------------------------------------------- */}
          {/* Ecommerce Dropdown */}
          {/* ------------------------------------------- */}
          {/* <Cart />
          {customizer.activeMode === 'light' ? (
            <IconButton size="large" color="inherit" onClick={() => dispatch(setDarkMode('dark'))}>
              <IconMoon size="21" stroke="1.5" />
            </IconButton>
          ) : (
            <IconButton size="large" color="inherit" onClick={() => dispatch(setDarkMode('light'))}>
              <IconSun size="21" stroke="1.5" />
            </IconButton>
          )} */}
          {/* ------------------------------------------- */}
          {/* End Ecommerce Dropdown */}
          {/* ------------------------------------------- */}
          {/* <Notifications /> */}
          {/* ------------------------------------------- */}
          {/* Toggle Right Sidebar for mobile */}
          {/* ------------------------------------------- */}
          {/* {lgDown ? <MobileRightSidebar /> : null} */}
          <Profile />
        </Stack>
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
          <Box
            sx={{
              width: { xs: '90%', sm: 400 }, // 90% width on mobile, fixed 400px on larger screens
              bgcolor: 'white',
              p: { xs: 2, sm: 3 }, // smaller padding on mobile, larger on desktop
              mx: 'auto', // centers horizontally
              mt: { xs: 8, sm: 10 }, // adjusts top margin for better mobile spacing
              borderRadius: 2,
              boxShadow: 24,
            }}
          >
            <Typography mb={2} id="modal-title" variant="h6">
              Required
            </Typography>

            <Grid container spacing={3}>
              {/* Branch */}
              <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                <FormControl fullWidth>
                  <InputLabel id="branchLabel">
                    Branch <span style={{ color: 'red' }}>*</span>
                  </InputLabel>
                  <Select
                    labelId="branchLabel"
                    value={selectedBranch || branchId}
                    onChange={(e) => {
                      e.stopPropagation();
                      setShowCloseBtn(false);
                      const selectedItem = data1.find((item) => item.id === e.target.value);
                      localStorage.setItem('currentBranchId', e.target.value);
                      localStorage.setItem('currentBranchName', selectedItem?.name);
                      setBranchId(e.target.value);
                      setSelectedBranch(e.target.value);
                    }}
                    label="Branch"
                    name="branch"
                    renderValue={(selected) => {
                      const selectedBranchItem = data1.find((b) => b.id === selected);
                      return (
                        <Typography
                          noWrap
                          sx={{
                            maxWidth: '100%',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={selectedBranchItem?.name}
                        >
                          {selectedBranchItem ? selectedBranchItem.name : 'Select Branch'}
                        </Typography>
                      );
                    }}
                    MenuProps={{
                      PaperProps: {
                        sx: {
                          maxHeight: 300,
                        },
                      },
                    }}
                  >
                    {data1?.map((branch) => (
                      <MenuItem
                        key={branch.id}
                        value={branch.id}
                        sx={{
                          maxWidth: '100%',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        title={branch.name}
                      >
                        {branch.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Session */}
              <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                <FormControl fullWidth>
                  <InputLabel id="sessionLabel">
                    Session <span style={{ color: 'red' }}>*</span>
                  </InputLabel>
                  <Select
                    labelId="sessionLabel"
                    label="Session"
                    onChange={(e) => {
                      e.stopPropagation();
                      setShowCloseBtn(false);
                      const selectedItem = data2.find((item) => item.id === e.target.value);
                      localStorage.setItem('sessionId', e.target.value);
                      localStorage.setItem('currentSession', selectedItem?.school_year);
                      setSession(e.target.value);
                      setSelectedSession(e.target.value);
                    }}
                    value={selectedSession || session}
                    name="session"
                  >
                    {data2.length > 0 &&
                      data2.map((sessionItem) => (
                        <MenuItem key={sessionItem.id} value={sessionItem.id}>
                          {sessionItem.school_year}
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
              </Grid>


              

              {/* Buttons */}
              <Grid item size={{ xs: 12 }}>
                <Stack direction="row" spacing={1} justifyContent="end">
                  {showCloseBtn && (
                    <Button
                      onClick={() => setOpen(false)}
                      variant="text"
                      color="success"
                      sx={{ mt: 2 }}
                    >
                      Close
                    </Button>
                  )}
                  <Button onClick={handleClose} variant="text" sx={{ mt: 2 }}>
                    Save
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </Box>
        </Modal>

      </ToolbarStyled>
    </AppBarStyled>
  );
};

Header.propTypes = {
  sx: PropTypes.object,
  toggleSidebar: PropTypes.func,
};

export default Header;
