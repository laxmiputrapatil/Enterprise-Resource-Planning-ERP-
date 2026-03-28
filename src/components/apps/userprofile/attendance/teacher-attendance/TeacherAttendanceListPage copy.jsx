import {
  Box,
  Button,
  CardContent,
  Grid2 as Grid,
  Stack,
  TextField,
  Typography,
  FormControlLabel,
  Radio,
  RadioGroup,
  Modal,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  CircularProgress,
  IconButton,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Add, Edit, Update } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import BlankCard from '../../../../shared/BlankCard';
import toast from 'react-hot-toast';
import { getSettingsData } from '../../../../../api/settings';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';

const mId = 13;
const sId = 2;

function TeacherAttendanceListPage() {
  const [data, setData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [seletedRow, setSelectedRow] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [isSunday, setIsSunday] = useState(false);
  const [isNoRecord, setIsNoRecord] = useState(false);
  const [branches, setBranches] = useState([]);
  const [counts, setCounts] = useState({
    T: 0,
    P: 0,
    A: 0,
    L: 0,
    H: 0,
  });
  const [currentBranchFromStorage] = useState(localStorage.getItem('currentBranchId') || '');
  const [roleData, setRoleData] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedRole, setSelectedRole] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [reload, setReload] = useState(false);
  const [staffSearch, setStaffSearch] = useState('');
  // console.log(data);

  const [access, setAccess] = useState({});
  // console.log(access);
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
    if (rowData) {
      const newCounts = { P: 0, A: 0, L: 0, H: 0, T: 0 };
      rowData.forEach((item) => {
        newCounts.T++;
        if (item?.status === 'P') newCounts.P++;
        if (item?.status === 'A') newCounts.A++;
        if (item?.status === 'L') newCounts.L++;
        if (item?.status === 'H') newCounts.H++;
      });
      setCounts(newCounts);
    }
  }, [rowData]);

  useEffect(() => {
    async function fetchStudentDetails(branchId, selectedRole, selectedDate) {
      setData([]);
      setIsNoRecord(false);
      setIsSunday(false);
      selectedRole.length > 0 && setLoadingData(true);
      const fd = new FormData();
      fd.append('branch', branchId);
      fd.append('role', selectedRole);
      fd.append('date', selectedDate);
      fd.forEach((v, k) => console.log(k, v));
      const res = await hitApi('attendance/staffAttedance', 'getStaffDetails', fd);
      console.log(res);

      if (res.success) {
        setLoadingData(false);
        setData(res.data);
        setRowData(
          res.data.map((att) => ({
            staffId: att.staffId,
            remarks: '',
            status: att.attendanceStatus || 'P',
          })),
        );
      } else {
        if (res.data === 'Selected date is Sunday') {
          setIsSunday(true);
          setLoadingData(false);
        }
        if (res.message === 'No Data Found') {
          setIsNoRecord(true);
          setLoadingData(false);
        }
        setData([]);
        setRowData([]);
      }
    }
    Number(selectedBranch) !== null &&
      selectedRole &&
      selectedDate &&
      fetchStudentDetails(selectedBranch, selectedRole, selectedDate);
  }, [selectedBranch, selectedRole, selectedDate, reload]);

  // Handle attendance selection
  const handleAttendanceChange = (index, field, value) => {
    setRowData((prevAttendanceData) => {
      const updatedAttendanceData = [...prevAttendanceData];
      updatedAttendanceData[index] = { ...updatedAttendanceData[index], [field]: value };
      return updatedAttendanceData;
    });
  };

  async function handleAddAttendance() {
    setLoadingBtn(true);
    const fd = new FormData();
    fd.append('branch', currentBranchFromStorage);
    fd.append('date', selectedDate);
    rowData.forEach((ele) => {
      fd.append('staffId[]', ele.staffId);
      fd.append('attendance[]', ele.status);
      fd.append('remarks[]', ele.remark || '');
    });
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('attendance/staffAttedance', 'addAttendance', fd);
    //
    if (res.success) {
      toast.success(res.message);
      setReload((prev) => !prev);
      setLoadingBtn(false);
    } else {
      toast.error(res.message);
      setLoadingBtn(false);
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('attendance/staffAttedance', 'updateAttendance', fd);

    if (res.success) {
      toast.success(res.message);
      setReload((prev) => !prev);
      setShowEditModal(false);
      setSelectedRow(null);
    } else {
      res.messages.forEach((ele) => toast.error(ele));
      setShowEditModal(false);
    }
  }

  // Branch
  useEffect(() => {
    async function fetchBranches() {
      try {
        const fd = new FormData();
        const response = await hitApi('branch/branchCurl', 'getBranchDetailsAll', fd);
        // console.log(response);
        setBranches(response?.data || []);
      } catch (error) {
        console.error('Error fetching branches:', error);
      }
    }
    fetchBranches();
  }, []);

  useEffect(() => {
    setSelectedBranch(() => {
      return branches.length > 0 && branches?.find((ele) => ele.id === currentBranchFromStorage).id;
    });
  }, [currentBranchFromStorage, branches]);

  // Initial Role Data
  const fetchRoleData = async () => {
    const formData = new FormData();
    const result = await getSettingsData('settings/roleCurl', 'getRolesDetails', formData);
    setRoleData(result.data);
  };

  useEffect(() => {
    fetchRoleData();
  }, []);

  return (
    <>
      {/* No Permission */}
      {access?.is_view === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {access?.is_view === '1' && (
        <Grid container spacing={3}>
          <>
            {/* Branch */}
            <Grid size={{ xs: 3, md: 3, lg: 3 }}>
              <FormControl fullWidth>
                <InputLabel id="branchLabel">Branch *</InputLabel>
                <Select
                  labelId="branchLabel"
                  label="Branch *"
                  name="branch"
                  defaultValue={currentBranchFromStorage}
                  onChange={(e) => {
                    setSelectedBranch(e.target.value);
                  }}
                >
                  {branches?.map((branch) => (
                    <MenuItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Role */}
            <Grid size={{ xs: 3, md: 3, lg: 3 }}>
              <FormControl fullWidth>
                <InputLabel id="roleLabel">Role</InputLabel>
                <Select
                  onChange={(e) => setSelectedRole(e.target.value)}
                  label="Role"
                  labelId="roleLabel"
                  name="role"
                >
                  {roleData.map((option) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Date */}
            <Grid Grid size={{ xs: 3, md: 3, lg: 3 }}>
              <TextField
                fullWidth
                type="date"
                name="date"
                label="Search..."
                variant="outlined"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Search */}
            <Grid item size={{ sx: 3, md: 3, lg: 3, xl: 3 }}>
              <TextField
                onChange={(e) => setStaffSearch(e.target.value)}
                fullWidth
                placeholder="Search..."
                variant="outlined"
              />
            </Grid>
          </>
          <Grid
            position={'relative'}
            pb={0}
            // border={'1px solid black'}
            sx={{
              maxHeight: '50vh',
              scrollbarWidth: 'none',
            }}
            size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
          >
            <Grid
              overflow={'auto'}
              p={2}
              sx={{
                maxHeight: '50vh',
                scrollbarWidth: 'none',
              }}
            >
              {data.length > 0 &&
                data
                  ?.filter(
                    (ele) => ele.staffName.toLowerCase().includes(staffSearch.toLocaleLowerCase()),
                    //   ele.staffId.includes(staffSearch.toLocaleLowerCase()),
                  )
                  ?.map((ele, idx) => {
                    // ele.status && ele.status === 'P' ? counts.P++ : ele.status === 'A' ? counts.A++ : ele.status === 'H' ? counts.H++ : counts.L++
                    return (
                      <Grid
                        key={idx}
                        mb={2}
                        size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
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
                        <BlankCard>
                          <CardContent>
                            <Stack
                              alignItems={'center'}
                              justifyContent={'space-between'}
                              direction={'row'}
                            >
                              {/* Name And RegNo */}
                              <Stack>
                                <Typography variant="h6" display={'inline-block'}>
                                  {ele.staffName?.toLocaleUpperCase()} ({ele.staffId})
                                </Typography>
                                <Typography variant="p" display={'inline-block'}>
                                  <small>
                                    {ele.attendanceRemark &&
                                      ele.attendanceRemark !== '.' &&
                                      `Remark: ${ele.attendanceRemark?.toUpperCase()}`}
                                  </small>
                                </Typography>
                              </Stack>
                              {/* Attendance Buttons */}
                              <Stack direction={'row'}>
                                <RadioGroup
                                  value={rowData[idx]?.status || ''}
                                  onChange={(e) =>
                                    handleAttendanceChange(idx, 'status', e.target.value)
                                  }
                                  name={`attendance_${ele.regNo}`}
                                  row
                                >
                                  <FormControlLabel
                                    name="P"
                                    label="Present"
                                    value="P"
                                    control={<Radio color="success" />}
                                  />
                                  <FormControlLabel
                                    name="A"
                                    label="Absent"
                                    value="A"
                                    control={<Radio color="error" />}
                                  />
                                  <FormControlLabel
                                    name="H"
                                    label="Half Day"
                                    value="H"
                                    control={<Radio color="warning" />}
                                  />
                                  <FormControlLabel
                                    name="L"
                                    label="Late"
                                    value="L"
                                    control={<Radio color="primary" />}
                                  />
                                </RadioGroup>
                                {(ele.attendanceStatus === 'P' ||
                                  ele.attendanceStatus === 'A' ||
                                  ele.attendanceStatus === 'L' ||
                                  ele.attendanceStatus === 'H') && (
                                  <IconButton
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedRow(ele);
                                      setShowEditModal(true);
                                    }}
                                    type="submit"
                                    color="primary"
                                  >
                                    <Edit />
                                  </IconButton>
                                  // <Button
                                  //   onClick={(e) => {
                                  //     e.stopPropagation();
                                  //     setSelectedRow(ele);
                                  //     setShowEditModal(true);
                                  //   }}
                                  //   type="submit"
                                  //   color="primary"
                                  // >
                                  //   <Edit />
                                  // </Button>
                                )}
                              </Stack>
                            </Stack>
                          </CardContent>
                        </BlankCard>
                      </Grid>
                    );
                  })}
              {loadingData && (
                <Grid display={'flex'} justifyContent={'center'} alignItems={'center'}>
                  <CircularProgress />
                </Grid>
              )}
            </Grid>
            {/* Status Bar */}
            {data.length > 0 && (
              <Stack
                direction={'row'}
                gap={1}
                justifyContent={'space-between'}
                alignItems={'center'}
                height={'4rem'}
                p={1}
                position={'sticky'}
                borderRadius={'0.5rem'}
                bottom={0}
                left={0}
                right={0}
                sx={{
                  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                  // backgroundColor: 'primary.light',
                  backgroundColor: 'transparent',
                }}
              >
                <Stack gap={3} direction={'row'}>
                  <Stack gap={2} direction={'row'}>
                    <Box
                      width={'fit-content'}
                      bgcolor="info.light"
                      p={1}
                      onClick={() => handleClick('All')}
                      sx={{ cursor: 'pointer' }}
                    >
                      Total Students: {counts.T}
                    </Box>
                    {/* <Box
                      width={'fit-content'}
                      bgcolor="info.light"
                      p={1}
                      onClick={() => handleClick('All')}
                      sx={{ cursor: 'pointer' }}
                    >
                      Total Unmarked: {counts.T - (counts.P + counts.H + counts.A + counts.L)}
                    </Box> */}
                  </Stack>

                  <Stack gap={2} direction={'row'}>
                    <Box
                      width={'fit-content'}
                      bgcolor="success.light"
                      p={1}
                      onClick={() => handleClick('All')}
                      sx={{ cursor: 'pointer' }}
                    >
                      Total Present: {counts.P}
                    </Box>

                    <Box
                      width={'fit-content'}
                      bgcolor="error.light"
                      p={1}
                      onClick={() => handleClick('All')}
                      sx={{ cursor: 'pointer' }}
                    >
                      Total Absent: {counts.A}
                    </Box>

                    <Box
                      width={'fit-content'}
                      bgcolor="warning.light"
                      p={1}
                      onClick={() => handleClick('All')}
                      sx={{ cursor: 'pointer' }}
                    >
                      Total Half Day: {counts.H}
                    </Box>

                    <Box
                      width={'fit-content'}
                      bgcolor="primary.light"
                      p={1}
                      onClick={() => handleClick('All')}
                      sx={{ cursor: 'pointer' }}
                    >
                      Total Late: {counts.L}
                    </Box>
                  </Stack>
                </Stack>
                {counts.T === counts.P + counts.H + counts.A + counts.L &&
                  !data.some((item) => item?.attendanceId) && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddAttendance();
                      }}
                      sx={{ float: 'right' }}
                      startIcon={loadingBtn ? <CircularProgress size={15} /> : <Add />}
                    >
                      {loadingBtn ? 'Processing...' : 'Submit'}
                    </Button>
                  )}
              </Stack>
            )}
            {/* Sunday Message */}
            {isSunday && (
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  Selected date is sunday.
                </Typography>
              </Stack>
            )}
            {/* No Data Message */}
            {isNoRecord && (
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            )}
          </Grid>

          {/* Edit Modal */}
          <Modal
            open={showEditModal}
            onClose={() => {
              setShowEditModal(false);
              setSelectedRow(null);
            }}
            aria-labelledby="fees-type-modal-title"
            aria-describedby="fees-type-modal-description"
          >
            <form onSubmit={handleUpdate}>
              <Box
                sx={{
                  bgcolor: 'background.paper',
                  boxShadow: 24,
                  p: 4,
                  borderRadius: 2,
                  maxWidth: 600,
                  margin: 'auto',
                  mt: 5,
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <input type="hidden" name="attendanceId" value={seletedRow?.attendanceId} />
                <input type="hidden" name="enrollId" value={seletedRow?.staffId} />
                <Typography id="modal-modal-title" variant="h6" mb={1} component="h2">
                  {seletedRow?.staffName}
                </Typography>
                <TextField
                  fullWidth
                  name="remarks"
                  defaultValue={seletedRow?.attendanceRemark}
                  label="Remarks..."
                  variant="outlined"
                />

                {/* Attendance Buttons */}
                <Stack direction={'row'}>
                  <RadioGroup
                    name={`attendance`}
                    defaultValue={seletedRow?.attendanceStatus}
                    // onChange={e => console.log(e.target.name, e.target.value)}
                    row
                  >
                    <FormControlLabel
                      name="attendance"
                      label="Present"
                      value="P"
                      control={<Radio color="success" />}
                    />
                    <FormControlLabel
                      name="attendance"
                      label="Absent"
                      value="A"
                      control={<Radio color="error" />}
                    />
                    <FormControlLabel
                      name="attendance"
                      label="Half Day"
                      value="H"
                      control={<Radio color="warning" />}
                    />
                    <FormControlLabel
                      name="attendance"
                      label="Late"
                      value="L"
                      control={<Radio color="primary" />}
                    />
                  </RadioGroup>
                </Stack>
                <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
                  <Button
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedRow(null);
                    }}
                    color="inherit"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" startIcon={<Update />} variant="text" color="primary">
                    Update
                  </Button>
                </Stack>
              </Box>
            </form>
          </Modal>
        </Grid>
      )}
    </>
  );
}

export default TeacherAttendanceListPage;
