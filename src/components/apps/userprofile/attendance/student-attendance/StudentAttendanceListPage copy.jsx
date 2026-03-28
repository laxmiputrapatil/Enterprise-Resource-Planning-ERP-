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
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { getAcadamicData } from '../../../../../api/acadamic';
import { Add, Edit, Update } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import BlankCard from '../../../../shared/BlankCard';
import toast from 'react-hot-toast';

const x = [
  {
    studentId: 2114,
    studentName: 'ABDULKALAM CHANDBADASHAH VERI',
    lastName: '',
    regNo: '065 343 137',
    enrollId: 2383,
    roll: 'SR0165',
    status: null,
    remark: null,
    enrollId: null,
  },
  {
    studentId: 2115,
    studentName: 'ABHINAV',
    lastName: '',
    regNo: '101 908 917',
    enrollId: 2384,
    roll: 'SR0166',
    status: null,
    remark: null,
    enrollId: null,
  },
  {
    studentId: 2116,
    studentName: 'ABHISHEK',
    lastName: '',
    regNo: '101 915 503',
    enrollId: 2385,
    roll: 'SR0167',
    status: null,
    remark: null,
    attendanceId: null,
  },
  {
    studentId: 2117,
    studentName: 'AJEET',
    lastName: '',
    regNo: '074 497 945',
    enrollId: 2386,
    roll: 'SR0623',
    status: null,
    remark: null,
    attendanceId: null,
  },
  {
    studentId: 2118,
    studentName: 'AKSHATA HARNUR',
    lastName: '',
    regNo: '101 908 764',
    enrollId: 2387,
    roll: 'SR0168',
    status: null,
    remark: null,
    attendanceId: null,
  },
  {
    studentId: 2119,
    studentName: 'ALOK KUMAR',
    lastName: '',
    regNo: '101 908 635',
    enrollId: 2388,
    roll: 'SR0169',
    status: null,
    remark: null,
    attendanceId: null,
  },
  {
    studentId: 2120,
    studentName: 'ANJANA',
    lastName: '',
    regNo: '015 685 882',
    enrollId: 2389,
    roll: 'SR0170',
    status: null,
    remark: null,
    attendanceId: null,
  },
  {
    studentId: 2121,
    studentName: 'ANMOL PATIL',
    lastName: '',
    regNo: '116 876 473',
    enrollId: 2390,
    roll: 'SR0171',
    status: null,
    remark: null,
    attendanceId: null,
  },
  {
    studentId: 2122,
    studentName: 'APOORVA',
    lastName: '',
    regNo: '114 911 941',
    enrollId: 2391,
    roll: 'SR0172',
    status: null,
    remark: null,
    attendanceId: null,
  },
  {
    studentId: 2123,
    studentName: 'BHAGEERATHI',
    lastName: '',
    regNo: '073 358 185',
    enrollId: 2392,
    roll: 'SR0173',
    status: null,
    remark: null,
    attendanceId: null,
  },
];

const selectedAttendance = {
  studentId: 2114,
  studentName: 'ABDULKALAM CHANDBADASHAH VERI',
  lastName: '',
  regNo: '065 343 137',
  enrollId: 2383,
  roll: 'SR0165',
  status: 'P',
  remark: '',
  attendanceId: 91084,
};

function StudentAttendanceListPage() {
  const [data, setData] = useState([]);
  const [rowData, setRowData] = useState([]);
  const [seletedRow, setSelectedRow] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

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

  // console.log(seletedRow);

  useEffect(() => {
    if (rowData) {
      const newCounts = { P: 0, A: 0, L: 0, H: 0, T: 0 };
      rowData.forEach((item) => {
        newCounts.T++;
        if (item?.attendance === 'P') newCounts.P++;
        if (item?.attendance === 'A') newCounts.A++;
        if (item?.attendance === 'L') newCounts.L++;
        if (item?.attendance === 'H') newCounts.H++;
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
      const fd = new FormData();
      fd.append('branch[]', currentBranchFromStorage);
      fd.append('date', selectedDate);
      selectedClass.forEach((ele) => fd.append('classId[]', ele.id));
      selectedSection.forEach((ele) => fd.append('section[]', ele.key));
      // fd.forEach((v, k) => console.log(k, v));
      const res = await hitApi('attendance/attendance', 'getStudentDetails', fd);
      //

      if (res.success) {
        setData(res.data);

        setRowData(
          res.data.map((att) => ({
            enrollId: att.enrollId,
            remarks: '',
            status: att.status || '',
          })),
        );
      } else {
      }
    }
    currentBranchFromStorage &&
      selectedClass.length > 0 &&
      selectedSection.length > 0 &&
      selectedDate &&
      fetchStudentDetails(currentBranchFromStorage, selectedClass, selectedSection, selectedDate);
  }, [currentBranchFromStorage, selectedClass, selectedSection, selectedDate, reload]);

  // Handle attendance selection
  const handleAttendanceChange = (index, field, value) => {
    setRowData((prevAttendanceData) => {
      const updatedAttendanceData = [...prevAttendanceData];
      updatedAttendanceData[index] = { ...updatedAttendanceData[index], [field]: value };
      return updatedAttendanceData;
    });
  };

  async function handleAddAttendance() {
    const fd = new FormData();
    fd.append('branch', currentBranchFromStorage);
    fd.append('date', selectedDate);
    rowData.forEach((ele) => {
      fd.append('enrollId[]', ele.enrollId);
      fd.append('attendance[]', ele.attendance);
      fd.append('remarks[]', ele.remark || '');
    });
    // fd.forEach((v, k) => console.log(k, v))
    const res = await hitApi('attendance/attendance', 'addAttendance', fd);
  }

  async function handleUpdate(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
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
    <Grid container spacing={3}>
      <>
        {/* Class Autocomplete */}
        <Grid Grid size={{ xs: 3, md: 3, lg: 3 }}>
          <Autocomplete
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
        <Grid size={{ xs: 3, md: 3, lg: 3 }}>
          <Autocomplete
            multiple
            fullWidth
            options={fetchedSectionList}
            getOptionLabel={(option) => `${option.label}-${option.key}`}
            value={selectedSection}
            onChange={(e, newValue) => setSelectedSection(newValue)}
            filterSelectedOptions
            renderInput={(params) => (
              <CustomTextField {...params} placeholder="Select Section" aria-label="sections" />
            )}
          />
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
          <TextField fullWidth label="Search..." variant="outlined" />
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
          sx={{
            maxHeight: '50vh',
            scrollbarWidth: 'none',
          }}
        >
          {data.length > 0 &&
            data.map((ele, idx) => {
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
                        <Stack direction={'row'}>
                          <RadioGroup
                            defaultValue={ele.status || ''}
                            onChange={(e) => {
                              handleAttendanceChange(idx, 'status', e.target.value);
                            }}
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
                          {(ele.status === 'P' ||
                            ele.status === 'A' ||
                            ele.status === 'L' ||
                            ele.status === 'H') && (
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRow(ele);
                                setShowEditModal(true);
                              }}
                              type="submit"
                              color="primary"
                            >
                              <Edit />
                            </Button>
                          )}
                        </Stack>
                        {/* <Stack direction={'row'}>

                                        </Stack> */}
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Grid>
              );
            })}
        </Grid>
        {/* Status Bar */}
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
              <Box
                width={'fit-content'}
                bgcolor="info.light"
                p={1}
                onClick={() => handleClick('All')}
                sx={{ cursor: 'pointer' }}
              >
                Total Unmarked: {counts.T - (counts.P + counts.H + counts.A + counts.L)}
              </Box>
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
          {counts.T === counts.P + counts.H + counts.A + counts.L && (
            <Button
              onClick={(e) => {
                e.stopPropagation();
                handleAddAttendance();
              }}
              sx={{ float: 'right' }}
              startIcon={<Add />}
            >
              Submit
            </Button>
          )}
        </Stack>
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
              <Button color="inherit">Cancel</Button>
              <Button type="submit" startIcon={<Update />} variant="text" color="primary">
                Update
              </Button>
            </Stack>
          </Box>
        </form>
      </Modal>
    </Grid>
  );
}

export default StudentAttendanceListPage;
