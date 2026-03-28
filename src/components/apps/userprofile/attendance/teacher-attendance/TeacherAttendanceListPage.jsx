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
import { hitApi } from 'src/api/apiCall';
import BlankCard from 'src/components/shared/BlankCard.js';
import toast from 'react-hot-toast';
import { getSettingsData } from 'src/api/settings';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';
import { hitApi2 } from '../../../../../api/apiCall2';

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

  const [access, setAccess] = useState({});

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
      // fd.forEach((v, k) => console.log(k, v));
      const res = await hitApi('attendance/staffAttedance', 'getStaffDetails', fd);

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
  // const handleAttendanceChange = (index, field, value) => {
  //   setRowData((prevAttendanceData) => {
  //     const updatedAttendanceData = [...prevAttendanceData];
  //     updatedAttendanceData[index] = { ...updatedAttendanceData[index], [field]: value };
  //     return updatedAttendanceData;
  //   });
  // };

  const handleAttendanceChange = (staffId, field, value) => {
    setRowData((prev) =>
      prev.map((row) => (row.staffId === staffId ? { ...row, [field]: value } : row)),
    );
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
    const res = await hitApi2('attendance/staffAttedance', 'addAttendance', fd);
    console.log(res);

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

  // const buttonStyle = {
  //   textTransform: 'none',
  //   color: 'text.primary',
  //   fontWeight: 500,
  //   padding: 0,
  //   borderRadius: 0,
  //   minWidth: '80px',
  //   backgroundColor: 'transparent',
  //   '&:hover': {
  //     backgroundColor: 'transparent',
  //     color: 'primary.main',
  //   },
  //   '&:focus, &:active': {
  //     backgroundColor: 'transparent',
  //     color: 'primary.main',
  //   },
  // };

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
         
<Grid
  sx={{
    position: { xs: 'static', md: 'sticky' },
    top: { xs: 60, md: 70 },
    zIndex: 1000,
    backgroundColor: 'background.paper',
  }}
  size={{ xs: 12, md: 5, lg: 5 }}
>
  <FormControl size="small" fullWidth>
    <InputLabel id="branchLabel">Branch *</InputLabel>
    <Select
      size="small"
      labelId="branchLabel"
      label="Branch *"
      name="branch"
      value={selectedBranch || currentBranchFromStorage || ''}
      onChange={(e) => {
        const selected = branches?.find((b) => b.id === e.target.value);
        setSelectedBranch(e.target.value);

        // Optionally store for later use
        localStorage.setItem('selectedBranchId', e.target.value);
        localStorage.setItem('selectedBranchName', selected?.name || '');
      }}
      renderValue={(selected) => {
        const branch = branches?.find((b) => b.id === selected);
        const name = branch?.name || '';
        return (
          <span
            style={{
              display: 'inline-block',
              maxWidth: '100%',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              verticalAlign: 'middle',
            }}
            title={name} // shows full name on hover
          >
            {name}
          </span>
        );
      }}
      sx={{
        '& .MuiSelect-select': {
          display: 'flex',
          alignItems: 'center',
        },
      }}
    >
      {branches?.map((branch) => (
        <MenuItem
          key={branch.id}
          value={branch.id}
          sx={{
            whiteSpace: 'normal', // allows wrapping
            wordBreak: 'break-word', // handles long names
          }}
        >
          {branch.name}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
</Grid>

            {/* Role */}
            <Grid
              sx={{
                position: { xs: 'static', md: 'sticky' },
                top: { xs: 60, md: 70 },
                zIndex: 1000,
                backgroundColor: 'background.paper',
              }}
              size={{ xs: 12, md: 2, lg: 2 }}
            >
              <FormControl size="small" fullWidth>
                <InputLabel id="roleLabel">Role</InputLabel>
                <Select
                  size="small"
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
            <Grid
              sx={{
                position: { xs: 'static', md: 'sticky' },
                top: { xs: 60, md: 70 },
                zIndex: 1000,
                backgroundColor: 'background.paper',
              }}
              size={{ xs: 12, md: 2, lg: 2 }}
            >
              <TextField
                size="small"
                fullWidth
                type="date"
                name="date"
                label="date"
                variant="outlined"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Search */}
            <Grid
              size={{ xs: 12, md: 3, lg: 3, xl: 3 }}
              sx={{
                position: { xs: 'sticky', md: 'sticky' },
                top: { xs: 60, md: 70 },
                zIndex: 1000,
                backgroundColor: 'background.paper',
              }}
            >
              <TextField
                size="small"
                onChange={(e) => setStaffSearch(e.target.value)}
                fullWidth
                placeholder="Search..."
                variant="outlined"
              />
            </Grid>
          </>
          <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
            <Grid>
              {data.length > 0 &&
                data
                  ?.filter((ele) =>
                    ele.staffName.toLowerCase().includes(staffSearch.toLocaleLowerCase()),
                  )
                  ?.map((ele, idx) => {
                    return (
                      <Grid
                        key={idx}
                        mb={2}
                        size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
                        sx={{
                          marginBottom: '5px',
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
                          <CardContent
                            sx={{
                              pt: { xs: '5px', sm: '24px', lg: '24px' },
                              pr: { xs: '5px', sm: '24px', lg: '24px' },
                              pb: { xs: '0px !important', sm: '24px', lg: '24px !important' },
                              pl: { xs: '5px', sm: '24px', lg: '24px' },
                            }}
                          >
                            <Stack spacing={0.5} sx={{ padding: { xs: '0px' } }}>
                              {/* Name and RegNo */}
                              <Stack>
                                <Typography
                                  display="inline-block"
                                  sx={{
                                    fontSize: { xs: '0.75rem', md: '1rem' }, // h8-like on mobile, h6 on desktop
                                    fontWeight: { xs: 500, md: 600 },
                                    lineHeight: 1.4,
                                  }}
                                >
                                  {ele.staffName?.toLocaleUpperCase()}
                                  {/* ({ele.staffId}) */}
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
                              <Stack
                                spacing={1}
                                direction={{ xs: 'column', sm: 'row' }}
                                alignItems={{ xs: 'flex-start', sm: 'center' }}
                                justifyContent="space-between"
                                sx={{ width: '100%', padding: '0px' }}
                              >
                                {/* Radio buttons */}
                                <RadioGroup
                                  // value={rowData[idx]?.status || ''}
                                  // onChange={(e) =>
                                  //   handleAttendanceChange(idx, 'status', e.target.value)
                                  // }

                                  value={
                                    rowData.find((r) => r.staffId === ele.staffId)?.status || ''
                                  }
                                  onChange={(e) =>
                                    handleAttendanceChange(ele.staffId, 'status', e.target.value)
                                  }
                                  name={`attendance_${ele.regNo}`}
                                  row
                                  sx={{
                                    display: 'flex',
                                    flexDirection: 'row',
                                    justifyContent: { xs: 'space-between' },
                                    width: { xs: '100%', md: 'max-content' },
                                    flexWrap: 'nowrap',

                                    '& .MuiFormControlLabel-root': {
                                      flex: 1,
                                      m: 0,
                                      px: { xs: 0.5, sm: 1 },
                                      justifyContent: 'center',
                                      minWidth: 0,
                                    },
                                    '& .MuiFormControlLabel-label': {
                                      fontSize: { xs: '0.65rem', sm: '0.875rem' },
                                      whiteSpace: { xs: 'normal', sm: 'nowrap' },
                                      textAlign: 'center',
                                    },
                                  }}
                                >
                                  <FormControlLabel
                                    name="P"
                                    label="Present"
                                    value="P"
                                    control={
                                      <Radio
                                        color="success"
                                        sx={{
                                          p: 0.5,
                                          '& .MuiSvgIcon-root': { fontSize: '0.9rem' },
                                        }}
                                      />
                                    }
                                  />
                                  <FormControlLabel
                                    name="A"
                                    label="Absent"
                                    value="A"
                                    control={
                                      <Radio
                                        color="error"
                                        sx={{
                                          p: 0.5,
                                          '& .MuiSvgIcon-root': { fontSize: '0.9rem' },
                                        }}
                                      />
                                    }
                                  />
                                  <FormControlLabel
                                    name="H"
                                    label="Holiday"
                                    value="H"
                                    control={
                                      <Radio
                                        color="warning"
                                        sx={{
                                          p: 0.5,
                                          '& .MuiSvgIcon-root': { fontSize: '0.9rem' },
                                        }}
                                      />
                                    }
                                  />
                                  <FormControlLabel
                                    name="L"
                                    label="Leave"
                                    value="L"
                                    control={
                                      <Radio
                                        color="primary"
                                        sx={{
                                          p: 0.5,
                                          '& .MuiSvgIcon-root': { fontSize: '0.9rem' },
                                        }}
                                      />
                                    }
                                  />
                                </RadioGroup>

                                {/* Edit button */}
                                {(ele.attendanceStatus === 'P' ||
                                  ele.attendanceStatus === 'A' ||
                                  ele.attendanceStatus === 'L' ||
                                  ele.attendanceStatus === 'H') && (
                                  <>
                                    <Box
                                      sx={{
                                        width: '100%',
                                        height: '1px',
                                        backgroundColor: 'rgba(0, 0, 0, 0.12)',
                                        display: { xs: 'block', sm: 'none' }, // only on mobile
                                        mb: -5, // small margin below line, so buttons aren’t too close
                                      }}
                                    />
                                    <Box
                                      sx={{
                                        width: { xs: '100%', sm: 'auto' },
                                        display: 'flex',
                                        justifyContent: { xs: 'center', sm: 'flex-end' },
                                        padding: { xs: 0 },
                                      }}
                                    >
                                      <Button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedRow(ele);
                                          setShowEditModal(true);
                                        }}
                                        color="primary"
                                        size="small"
                                        sx={buttonStyle}
                                      >
                                        <Edit fontSize="small" /> &nbsp;&nbsp; Edit
                                      </Button>
                                    </Box>
                                  </>
                                )}
                              </Stack>
                            </Stack>
                          </CardContent>
                        </BlankCard>
                      </Grid>
                    );
                  })}
              {/* Loader */}
              {loadingData && (
                <Grid display={'flex'} justifyContent={'center'} alignItems={'center'}>
                  <CircularProgress />
                </Grid>
              )}
            </Grid>
            {/* Status Bar */}
            {data.length > 0 && (
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                gap={1}
                justifyContent="space-between"
                alignItems="center"
                p={1}
                height="auto"
                position="sticky"
                bottom={0}
                left={0}
                right={0}
                sx={{
                  bgcolor: 'background.paper',
                  zIndex: 10,
                }}
              >
                {/* Counts row - all in one line on mobile */}
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{
                    width: '100%',
                    flexWrap: 'nowrap',
                    gap: { xs: 0.5, md: 2 },
                  }}
                >
                  {[
                    { short: 'T', full: 'Total ', color: 'info.light', value: counts.T },
                    { short: 'P', full: 'Present', color: 'success.light', value: counts.P },
                    { short: 'A', full: 'Absent', color: 'error.light', value: counts.A },
                    { short: 'H', full: 'Holiday', color: 'warning.light', value: counts.H },
                    { short: 'L', full: 'Leave', color: 'primary.light', value: counts.L },
                  ].map((item, index) => (
                    <Box
                      key={index}
                      px={{ xs: 1, md: 2 }}
                      py={{ xs: 0.5, md: 1 }}
                      bgcolor={item.color}
                      borderRadius={1}
                      onClick={() => handleClick('All')}
                      sx={{
                        cursor: 'pointer',
                        fontWeight: 500,
                        fontSize: { xs: '0.65rem', md: '0.85rem' },
                        textAlign: 'center',
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      <Box display={{ xs: 'block', md: 'none' }}>
                        {item.short}: {item.value}
                      </Box>
                      <Box display={{ xs: 'none', md: 'block' }}>
                        {item.full}: {item.value}
                      </Box>
                    </Box>
                  ))}
                </Stack>

                {/* Submit button for mobile */}
                {counts.T === counts.P + counts.H + counts.A + counts.L && (
                  // !data.some((item) => item?.attendanceId) &&
                  <>
                    <Box display={{ xs: 'block', md: 'none' }} mt={1} width="100%">
                      <Button
                        fullWidth
                        size="small"
                        variant="contained"
                        color="secondary"
                        disabled={loadingBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddAttendance();
                        }}
                        sx={{
                          height: '2rem',
                          fontSize: '0.75rem',
                          px: 1.5,
                          whiteSpace: 'nowrap',
                          textTransform: 'none',
                        }}
                        startIcon={
                          loadingBtn ? <CircularProgress size={14} /> : <Add fontSize="small" />
                        }
                      >
                        {loadingBtn ? 'Processing...' : 'Submit'}
                      </Button>
                    </Box>

                    {/* Submit button for desktop */}
                    <Box display={{ xs: 'none', md: 'block' }} ml="auto">
                      <Button
                        variant="contained"
                        color="secondary"
                        disabled={loadingBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddAttendance();
                        }}
                        sx={{
                          height: '2.5rem',
                          minWidth: '8rem',
                          whiteSpace: 'nowrap',
                          px: 2,
                        }}
                        startIcon={loadingBtn ? <CircularProgress size={15} /> : <Add />}
                      >
                        {loadingBtn ? 'Processing...' : 'Submit'}
                      </Button>
                    </Box>
                  </>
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
                      label="Holiday"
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
