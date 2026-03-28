import {
  Autocomplete,
  Grid2 as Grid,
  Paper,
  Stack,
  Typography,
  TextField,
  Chip,
  Button,
  IconButton,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { getBranchData } from '../../../../../api/branchData';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { getAcadamicData } from '../../../../../api/acadamic';
import { hitApi } from '../../../../../api/apiCall';
import { Add } from '@mui/icons-material';
import { Link } from 'react-router';
import accessDenied from 'src/assets/access-denied.png';
import { axiosInstance } from '../../../../../api/apiInstance';

const mId = 11;
const sId = 5;

function GetFeesAllocationListPage() {
  const [selectedBranch, setSelectedBranch] = useState([]);
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [fetchedBranchList, setFetchedBranchList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [fetchedStudentsList, setFetchedStudentsList] = useState([]);
  const [access, setAccess] = useState({});

  const [ipAllowed, setIpAllowed] = useState(true);
  const [ipLoading, setIpLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    try {
      const fd = new FormData();
      fd.append("programType", "getDetailsForUpdate");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("id", localStorage.getItem("staffId") || "");

      const response = await axiosInstance.post("employee/employeeCurl", fd);

      if (response?.data?.data?.length) {
        const user = response.data.data[0];

        // Clean allowed IP list
        const allowedIps = JSON.parse(user.allowed_ips || "[]").map(ip =>
          ip.replace(/^(https?:\/\/)/, "").replace(/\/$/, "").trim()
        );

        // Get current public IP
        const ipRes = await fetch("https://api.ipify.org?format=json");
        const ipData = await ipRes.json();
        const currentIp = ipData.ip.trim();

        // console.log("Current Real IP:", currentIp);
        // console.log("Allowed IPs:", allowedIps);

        const isAllowed = allowedIps.includes(currentIp);

        setIpAllowed(isAllowed);
      }

    } catch (error) {
      console.error(error);
      setIpAllowed(false);
    } finally {
      setIpLoading(false);
    }
  }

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

  // Load Branch List
  useEffect(() => {
    const storedBranch = localStorage.getItem('currentBranchId');
    async function getBranchList() {
      const fd2 = new FormData();
      fd2.append('programType', 'getBranchDetailsAll');
      fd2.append('authToken', localStorage.getItem('authToken') || '');
      const res = await getBranchData(fd2);
      const defaultBranch = res.data?.find((ele) => ele.id === storedBranch);
      setSelectedBranch([defaultBranch]);
      setFetchedBranchList(res.data || []);
    }
    getBranchList();
  }, []);

  // Load Class List
  useEffect(() => {
    async function getClassList(selectedBranch) {
      const fd = new FormData();
      selectedBranch.forEach((element) => {
        fd.append('branch[]', element.id);
      });
      const res1 = await getAcadamicData(
        'multiple/getMultipleDetails',
        'getMultipleClassDetailsOnChangeOfBranch',
        fd,
      );
      if (res1.success) {
        setFetchedClassList(res1.data);
      } else {
        setFetchedClassList([{ value: '', label: 'No Record Found' }]);
      }
    }
    selectedBranch && getClassList(selectedBranch);
  }, [selectedBranch]);

  // Load Section List
  async function getSectionList(selectedBranch, classIds) {
    const fd = new FormData();
    selectedBranch.forEach((element) => {
      fd.append('branch[]', element.id);
    });
    classIds.forEach((cls) => fd.append('class[]', cls.key));
    const res = await getAcadamicData(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    setFetchedSectionList(res.success ? res.data : [{ id: '', name: 'No Record Found' }]);
  }

  useEffect(() => {
    selectedClass.length > 0 && getSectionList(selectedBranch, selectedClass);
  }, [selectedBranch, selectedClass]);

  // Fetch Student List
  async function fetchStudentList(branchId, classId, sectionId) {
    const fd = new FormData();
    branchId.forEach((ele) => fd.append('branch[]', ele.id));
    classId.forEach((ele) => fd.append('class[]', ele.key));
    sectionId.forEach((ele) => fd.append('section[]', ele.key));
    const res = await hitApi('studentAccounting/feeAllocation', 'getFeeAllocationDetails', fd);
    if (res.success) {
      setFetchedStudentsList(res.data);
    } else {
      setFetchedStudentsList([]);
    }
  }

  useEffect(() => {
    if (selectedClass.length > 0 && selectedSection.length > 0) {
      fetchStudentList(selectedBranch, selectedClass, selectedSection);
    } else {
      setFetchedStudentsList([]); // clear students only
    }
  }, [selectedBranch, selectedClass, selectedSection]);

  function getStatus(totalAllocatedFees, totalPaidFees, totalDiscountsAtPayment) {
    const status =
      Number(totalPaidFees) === 0
        ? 'Unpaid'
        : Number(totalPaidFees) + Number(totalDiscountsAtPayment) ===
          Number(totalAllocatedFees)
          ? 'Full Paid'
          : 'Partly Paid';
    return status;
  }

  if (ipLoading) {
    return (
      <Grid container justifyContent="center" alignItems="center" height="60vh">
        <Typography variant="h5">Checking Access...</Typography>
      </Grid>
    );
  }

  if (!ipAllowed) {
    return (
      <Grid container justifyContent="center" alignItems="center" height="60vh">
        <Stack alignItems="center" spacing={2}>
          <img src={accessDenied} width={200} alt="Forbidden" />
          <Typography variant="h4" color="error">
            Forbidden - IP Not Allowed
          </Typography>
        </Stack>
      </Grid>
    );
  }



  return (
    <>
      {/* No Permission */}
      {access?.is_view === '0' && (
        <Grid size={{ xs: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'} sx={{ p: 2 }}>
            <img src={accessDenied} alt="" style={{ maxWidth: '100%', height: 'auto' }} />
            <Typography variant="h1" color="error" sx={{ fontSize: { xs: '1.5rem', md: '2.125rem' }, textAlign: 'center' }}>
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}

      {access?.is_view === '1' && (
        <Grid container spacing={2}>
          {/* Left Side Filters */}
          <Grid item size={{ xs: 12, md: 4, lg: 4 }}>
            <Paper elevation={3} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
              <Grid container spacing={2}>
                {/* Branch */}
                <Grid item size={{ xs: 12 }}>
                  <Autocomplete
                    multiple
                    fullWidth
                    options={fetchedBranchList}
                    getOptionLabel={(option) => option?.name}
                    value={selectedBranch || []}
                    onChange={(e, newValue) => {
                      setSelectedBranch(newValue);
                    }}
                    filterSelectedOptions
                    renderInput={(params) => (
                      <CustomTextField {...params} placeholder="Select Branch" />
                    )}
                  />
                </Grid>

                {/* Class and Section - Stack vertically on mobile */}
                <Grid item size={{ xs: 12 }}>
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    {/* Class */}
                    <Autocomplete
                      multiple
                      options={fetchedClassList}
                      getOptionLabel={(option) => option?.label}
                      value={selectedClass}
                      onChange={(e, newValue) => {
                        setSelectedClass(newValue);
                        setSelectedSection([]);
                        setFetchedSectionList([]); // optional reset
                        setSelectedStudents([]);
                      }}
                      filterSelectedOptions
                      renderInput={(params) => (
                        <CustomTextField {...params} placeholder="Select Classes" />
                      )}
                      sx={{
                        width: '100%',
                      }}
                    />

                    {/* Section */}
                    <Autocomplete
                      multiple
                      options={fetchedSectionList}
                      groupBy={(option) => option.className || 'Others'}
                      getOptionLabel={(option) => option?.label}
                      value={selectedSection}
                      onChange={(e, newValue) => {
                        setSelectedStudents([]);
                        setSelectedSection(newValue);
                      }}
                      filterSelectedOptions
                      renderInput={(params) => (
                        <CustomTextField {...params} placeholder="Select Sections" />
                      )}
                      sx={{
                        width: '100%',
                      }}
                    />
                  </Stack>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Right Side Student List */}
          <Grid
            item
            size={{ xs: 12, md: 8, lg: 8 }}
            sx={{
              height: { xs: 'auto', md: '65vh' },
              overflowY: { xs: 'visible', md: 'auto' },
              scrollbarWidth: 'none',
              maxHeight: { xs: 'none', md: '65vh' }
            }}
            px={{ xs: 0, md: 1 }}
          >
            <Grid position={'relative'} container spacing={2}>
              <Grid
                bgcolor={'white'}
                position={'sticky'}
                top={0}
                left={0}
                right={0}
                zIndex={999}
                item
                size={{ xs: 12 }}
                sx={{ p: 1 }}
              >
                <TextField
                  fullWidth
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search..."
                  size="small"
                />
              </Grid>

              {fetchedStudentsList
                ?.filter(
                  (row) =>
                    (row.studentName || '').toLowerCase().includes(searchTerm?.toLowerCase()) ||
                    (row.father_name || '').toLowerCase().includes(searchTerm?.toLowerCase()),
                )
                .map((ele, idx) => (
                  <Grid item key={idx} size={{ xs: 12 }}>
                    <Paper
                      elevation={3}
                      sx={{
                        p: { xs: 2, md: 3 },
                        borderRadius: 2,
                        width: '100%',
                        transition: '0.3s',
                        '&:hover': {
                          boxShadow: 6,
                          transform: { xs: 'none', md: 'scale(1.02)' },
                          backgroundColor: '#f5f5f5',
                        },
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        justifyContent="space-between"
                        spacing={2}
                      >
                        <Stack sx={{ width: '100%' }}>
                          <Stack direction={'row'} flexWrap="wrap" alignItems="center">
                            <Typography
                              variant="h5"
                              color="initial"
                              sx={{
                                fontSize: { xs: '1.1rem', md: '1.25rem' },
                                wordBreak: 'break-word'
                              }}
                            >
                              {ele.studentName?.toUpperCase()} {ele.lastName?.toUpperCase()}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{
                                ml: 1,
                                fontSize: { xs: '0.8rem', md: '0.875rem' }
                              }}
                            >
                              <small>
                                {ele.gender?.toLowerCase() === 'male' ? 's/o' : 'd/o'}
                              </small>{' '}
                              {ele.father_name?.toUpperCase()}
                            </Typography>
                            <Chip
                              size="small"
                              color={
                                getStatus(
                                  ele?.totalAllocatedFees,
                                  ele?.totalPaidFees,
                                  ele?.totalDiscountsAtPayment,
                                ) === 'Unpaid'
                                  ? 'error'
                                  : getStatus(
                                    ele?.totalAllocatedFees,
                                    ele?.totalPaidFees,
                                    ele?.totalDiscountsAtPayment,
                                  ) === 'Full Paid'
                                    ? 'success'
                                    : 'warning'
                              }
                              label={getStatus(
                                ele?.totalAllocatedFees,
                                ele?.totalPaidFees,
                                ele?.totalDiscountsAtPayment,
                              )}
                              sx={{ ml: 1, mt: { xs: 0.5, sm: 0 } }}
                            />
                          </Stack>
                          <Stack direction={'row'} mt={1}>
                            <Typography
                              variant="body2"
                              color="initial"
                              sx={{ fontSize: { xs: '0.8rem', md: '0.875rem' } }}
                            >
                              {ele.className?.toUpperCase()} ({ele.sectionName?.toUpperCase()}) &nbsp;
                              {ele.enrollId?.toUpperCase()}
                            </Typography>
                          </Stack>
                        </Stack>
                        <Stack spacing={1} direction={'row'} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                          <Button
                            component={Link}
                            onClick={() => {
                              localStorage.setItem('studentId', ele.student_id);
                              localStorage.setItem('enrollId', ele.enrollId);
                            }}
                            to={`/admission/student-profile/fees/${ele.student_id}/${ele.enrollId}`}
                            startIcon={<Add />}
                            variant="contained"
                            size="small"
                            fullWidth={{ xs: true, sm: false }}
                          >
                            Collect
                          </Button>
                        </Stack>
                      </Stack>
                    </Paper>
                  </Grid>
                ))}
            </Grid>
          </Grid>

          {/* Load More Button - Hidden on mobile, visible on desktop */}
          <Grid
            sx={{
              display: { xs: 'none', md: 'block' },
              position: "fixed",
              bottom: 20,
              right: 80,
              zIndex: 1000
            }}
          >
            <Button startIcon={<Add />} variant="text" color="primary">
              Load More
            </Button>
          </Grid>

          {/* Mobile Load More Button - Fixed at bottom */}
          <Grid position="fixed" bottom={20} right={80} zIndex={1000}>
            <Button startIcon={<Add />} variant="text" color="primary">
              Load More
            </Button>
          </Grid>
        </Grid>
      )}
    </>
  );
}

export default GetFeesAllocationListPage;