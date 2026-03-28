import {
  Autocomplete,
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
  CircularProgress,
  IconButton,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { getAcadamicData } from '../../../../../api/acadamic';
import { Add, Edit, Update } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import BlankCard from '../../../../shared/BlankCard';
import toast from 'react-hot-toast';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi2 } from '../../../../../api/apiCall2';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 13;
const sId = 1;

function StudentAttendanceListPage() {
  const [data, setData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [seletedRow, setSelectedRow] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [isSunday, setIsSunday] = useState(false);
  const [isNoRecord, setIsNoRecord] = useState(false);
  const [counts, setCounts] = useState({
    T: 0,
    P: 0,
    A: 0,
    L: 0,
    H: 0,
  });
  const [currentBranchFromStorage] = useState(localStorage.getItem('currentBranchId') || '');
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [reload, setReload] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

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

  // Fetch class list based on branch selection
  async function getClassList(selectedBranch) {
    setFetchedSectionList([]); // Reset section list
    setSelectedSection([]); // Clear selected section

    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    setFetchedClassList(res.success ? res.data : [{ id: '', name: 'No Record Found' }]);
  }

  // Fetch section list based on class selection
  async function getSectionList(selectedBranch, classIds) {
   
    if (!classIds.length) {
      setFetchedSectionList([]);
      return;
    }
    const fd = new FormData();
    fd.append('branch[]', selectedBranch);
    classIds.forEach((cls) => fd.append('class[]', cls.id));
    const res = await getAcadamicData(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    setFetchedSectionList(res.success ? res.data : []);
  }

  // Fetch sections when class changes
  useEffect(() => {
    if (selectedClass.length > 0) {
      getSectionList(currentBranchFromStorage, selectedClass);
    } else {
      setFetchedSectionList([]); // Reset sections if no class is selected
    }
  }, [selectedClass, currentBranchFromStorage]);

  // Fetch class list once on component mount
  useEffect(() => {
    getClassList(currentBranchFromStorage);
  }, [currentBranchFromStorage]);

  useEffect(() => {
    async function fetchStudentDetails(
      currentBranchFromStorage,
      selectedClass,
      selectedSection,
      selectedDate,
    ) {
      setLoadingData(true);
      setIsNoRecord(false);
      setIsSunday(false);
      setData([]);
      const fd = new FormData();
      fd.append('branch[]', currentBranchFromStorage);
      fd.append('date', selectedDate);
      selectedClass.forEach((ele) => fd.append('classId[]', ele.id));
      selectedSection.forEach((ele) => fd.append('section[]', ele.key));
      fd.forEach((v, k) => console.log(k, v));
      const res = await hitApi('attendance/attendance', 'getStudentDetails', fd);
      console.log('StudentList ', res);

      if (res.success) {
        setData(res.data);
        setIsSunday(false);
        setRowData(
          res.data.map((att) => {
            setLoadingData(false);
            // console.log(att);
            return {
              status: att.status ? att.status : 'P',
              enrollId: att.enrollId,
              remarks: '',
              studentId: att?.studentId,
            };
          }),
        );
      } else {
        if (res.data === 'Selected date is Sunday') {
          setIsSunday(true);
          setLoadingData(false);
        }
        if (res.data === 'No Data Found') {
          setIsNoRecord(true);
          setLoadingData(false);
        }
        setLoadingData(false);
        setRowData([]);
      }
    }
    currentBranchFromStorage &&
      selectedClass.length > 0 &&
      selectedSection.length > 0 &&
      selectedDate &&
      fetchStudentDetails(currentBranchFromStorage, selectedClass, selectedSection, selectedDate);
  }, [currentBranchFromStorage, selectedClass, selectedSection, selectedDate, reload]);

  // Handle attendance selection by studentId
  const handleAttendanceChange = (enrollId, field, value) => {
    console.log(enrollId, field, value);

    setRowData((prevAttendanceData) => {
      return prevAttendanceData.map((item) => {
        console.log(item);
        return item.enrollId === enrollId ? { ...item, [field]: value } : item;
      });
    });
  };

  async function handleAddAttendance() {
    setLoadingBtn(true);
    const fd = new FormData();
    fd.append('branch', currentBranchFromStorage);
    fd.append('date', selectedDate);
    rowData.forEach((ele) => {
      fd.append('enrollId[]', ele.enrollId);
      fd.append('attendance[]', ele.status);
      fd.append('remarks[]', ele.remark || '');
    });
    // fd.forEach((v, k) => console.log(k, v))
    const res = await hitApi2('attendance/attendance', 'addAttendance', fd);
    // console.log(res);

    if (res.success) {
      toast.success(res.message);
      setLoadingBtn(false);
      setReload((prev) => !prev);
    } else {
      setLoadingBtn(false);
      toast.error(res.message);
      // res.errors.forEach((ele) => toast.error(ele));
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('attendance/attendance', 'updateAttendance', fd);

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
            {/* Class Autocomplete */}
            <Grid
              sx={{
                position: { xs: 'static', md: 'sticky' },
                // position: 'sticky',
                top: { xs: 60, md: 70 },
                zIndex: 1000,
                backgroundColor: 'background.paper',
              }}
              size={{ xs: 12, md: 3, lg: 3 }}
            >
              <Autocomplete
                size="small"
                multiple
                fullWidth
                options={fetchedClassList}
                getOptionLabel={(option) => option.name}
                value={selectedClass}
                onChange={(e, newValue) => {
                  setSelectedClass(newValue);
                  setSelectedSection([]); // Reset section selection
                }}
                filterSelectedOptions
                renderInput={(params) => (
                  <CustomTextField {...params} placeholder="Select Class" aria-label="classes" />
                )}
              />
            </Grid>

            {/* Section Autocomplete */}
            <Grid
              sx={{
                position: { xs: 'static', md: 'sticky' },
                // position: 'sticky',
                top: { xs: 60, md: 70 },
                zIndex: 1000,
                backgroundColor: 'background.paper',
              }}
              size={{ xs: 12, md: 3, lg: 3 }}
            >
              <Autocomplete
                size="small"
                multiple
                fullWidth
                options={fetchedSectionList}
                getOptionLabel={(option) => `${option.label}`}
                value={selectedSection}
                onChange={(e, newValue) => setSelectedSection(newValue)}
                filterSelectedOptions
                renderInput={(params) => (
                  <CustomTextField {...params} placeholder="Select Section" aria-label="sections" />
                )}
              />
            </Grid>

            {/* Date */}
            <Grid
              sx={{
                position: { xs: 'static', md: 'sticky' },
                // position: 'sticky',
                top: { xs: 60, md: 70 },
                zIndex: 1000,
                backgroundColor: 'background.paper',
              }}
              size={{ xs: 12, md: 3, lg: 3 }}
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

            {/* Search Wrapper (sticky) */}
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
                onChange={(e) => setStudentSearch(e.target.value)}
                size="small"
                fullWidth
                placeholder="Search..."
                variant="outlined"
              />
            </Grid>
          </>
          <Grid
            // position={'relative'}
            // pb={0}
            //    sx={{
            //   maxHeight: '50vh',
            //   scrollbarWidth: 'none',
            // }}
            size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
          >
            <Grid
            // overflow={'auto'}
            // sx={{
            //   maxHeight: '50vh',
            //   scrollbarWidth: 'none',

            // }}
            >
              {data.length > 0 &&
                data
                  ?.filter(
                    (ele) =>
                      ele.studentName.toLowerCase().includes(studentSearch.toLocaleLowerCase()) ||
                      ele.lastName.toLowerCase().includes(studentSearch.toLocaleLowerCase()) ||
                      ele.roll.toLowerCase().includes(studentSearch.toLocaleLowerCase()),
                  )
                  ?.map((ele, idx) => {
                    // console.log(ele);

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
                              {/* Name And RegNo */}
                              <Stack>
                                <Typography
                                  display="inline-block"
                                  sx={{
                                    fontSize: { xs: '0.75rem', md: '1rem' }, // h8-like on mobile, h6 on desktop
                                    fontWeight: { xs: 500, md: 600 },
                                    lineHeight: 1.4,
                                  }}
                                >
                                  {ele.studentName.toLocaleUpperCase()} &nbsp;{' '}
                                  {ele.lastName &&
                                    ele.lastName !== '.' &&
                                    ele.lastName.toLocaleUpperCase()}{' '}
                                  ({ele.roll})
                                </Typography>
                                <Typography variant="p" display={'inline-block'}>
                                  {ele.remark && ele.remark !== '.' && ele.remark.toLowerCase()}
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
                                <RadioGroup
                                  value={rowData[idx]?.status}
                                  onChange={(e) =>
                                    handleAttendanceChange(ele?.enrollId, 'status', e.target.value)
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
                                    label="Present"
                                  />
                                  <FormControlLabel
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
                                    label="Absent"
                                  />
                                  <FormControlLabel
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
                                    label="Half Day"
                                  />
                                  <FormControlLabel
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
                                    label="Late"
                                  />
                                </RadioGroup>

                                {(ele.status === 'P' ||
                                  ele.status === 'A' ||
                                  ele.status === 'L' ||
                                  ele.status === 'H') && (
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
                                        type="submit"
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
                {/* Counts row - forced into single line on mobile */}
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
                    { short: 'T', full: 'Total Students', color: 'info.light', value: counts.T },
                    { short: 'P', full: 'Total Present', color: 'success.light', value: counts.P },
                    { short: 'A', full: 'Total Absent', color: 'error.light', value: counts.A },
                    { short: 'H', full: 'Total Half Day', color: 'warning.light', value: counts.H },
                    { short: 'L', full: 'Total Late', color: 'primary.light', value: counts.L },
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

                {/* Submit button in mobile below row */}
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

                    {/* Submit button in desktop - unchanged */}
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
                <input type="hidden" name="enrollId" value={seletedRow?.enrollId} />
                <Typography id="modal-modal-title" variant="h6" mb={1} component="h2">
                  {seletedRow?.studentName}
                </Typography>
                <TextField
                  fullWidth
                  name="remarks"
                  defaultValue={seletedRow?.remark}
                  label="Remarks..."
                  variant="outlined"
                />

                {/* Attendance Buttons */}
                <Stack direction={'row'}>
                  <RadioGroup
                    name={`attendance`}
                    defaultValue={seletedRow?.status}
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

export default StudentAttendanceListPage;
