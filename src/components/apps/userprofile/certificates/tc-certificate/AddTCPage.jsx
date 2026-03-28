import React, { useEffect, useState } from 'react';
import {
  Alert,
  AlertTitle,
  Autocomplete,
  Box,
  Button,
  FormControl,
  FormHelperText,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { IconArrowLeft } from '@tabler/icons';
import { useNavigate } from 'react-router';
import { getAcadamicData } from '../../../../../api/acadamic';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { hitApi } from '../../../../../api/apiCall';
import { getEmployeeData } from '../../../../../api/emolpyee';
import { Add } from '@mui/icons-material';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi2 } from '../../../../../api/apiCall2';
import { axiosInstance } from '../../../../../api/apiInstance';

const mId = 9;
const sId = 1;

function AddTCPage() {
  const navigate = useNavigate();
  const [currentBranchFromStorage] = useState(localStorage.getItem('currentBranchId'));
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState(null);
  const [selectedPromtStatus, setSelectedPromtStatus] = useState([
    { name: 'Yes' },
    { name: 'No' },
    { name: 'Not Qualified' },
    { name: 'Discontinued' },
    { name: 'Shortage Of Attendance' },
  ]);
  const [selectedJoiningStd, setSelectedJoiningStd] = useState(null);
  const [selectedCompletedStd, setSelectedCompletedStd] = useState(null);
  const [fetchedLangList, setFetchedLangList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [fetchedStudentList, setFetchedStudentList] = useState([]);
  const [fetchedResponseErrorsList, setFetchedResponseErrorsList] = useState([]);
  const [studentError, setStudentError] = useState('');
  const [isBtnDisabled, setIsBtnDisabled] = useState(true);

  const [access, setAccess] = useState({});
  // console.log(access);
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

  // Fetch student list based on branch, class and section
  async function fetchStudentList(branchId, classId, sectionId) {
    const fd = new FormData();
    fd.append('branch[]', branchId);
    classId.forEach((ele) => fd.append('class[]', ele.id));
    sectionId.forEach((ele) => fd.append('section[]', ele.key));
    // fd.forEach((v, k) => { console.log(k, v) })
    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getStudentDetailsFromMultipleSelectOfClassAndSection',
      fd,
    );
    //
    if (res.success) {
      setFetchedStudentList(res.data);
    } else {
      setFetchedStudentList(res.data);
    }
  }

  async function fetchCategories() {
    const fd = new FormData();
    fd.append('programType', 'getReferenceDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    try {
      const result = await getEmployeeData('others/motherTongue', 'getDetails', fd);
      // console.log(result);
      setFetchedLangList(result.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  async function handleCreateTC(e) {
    e.preventDefault();
    const fd = new FormData(e.target);

    fd.append('programType', 'addTransferCertificate')
    fd.append('token', localStorage.getItem('token') || '')
    fd.append('authToken', localStorage.getItem('authToken') || '')
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '')
    fd.append('session', localStorage.getItem('sessionId') || '')
    // selectedStudents.forEach((ele) => { fd.append('students[]', ele.key) });
    fd.forEach((v, k) => console.log(k, v));

    const res = await axiosInstance.post('certificate/transferCertificate', fd);
    console.log(res);

    if (res.data.success) {
  toast.success(res.data.message);
  setFetchedResponseErrorsList([]);
  navigate(-1);
} else {
  setFetchedResponseErrorsList(res.data.messages || []);
}

  }

  useEffect(() => {
    fetchCategories();
  }, []);

  // Fetch sections when class changes
  useEffect(() => {
    if (selectedClass.length > 0) {
      getSectionList(currentBranchFromStorage, selectedClass);
    } else {
      setFetchedSectionList([]); // Reset sections if no class is selected
    }
  }, [selectedClass, currentBranchFromStorage]);

  // Fetch students when class and section changes
  useEffect(() => {
    if (selectedClass.length > 0 && selectedSection.length > 0) {
      fetchStudentList(currentBranchFromStorage, selectedClass, selectedSection);
    } else {
      setFetchedSectionList([]); // Reset sections if no class is selected
    }
  }, [currentBranchFromStorage, selectedClass, selectedSection]);

  // Fetch class list once on component mount
  useEffect(() => {
    getClassList(currentBranchFromStorage);
  }, [currentBranchFromStorage]);

  async function fetchIsFeeDue(id, bid) {
    const fd = new FormData();
    fd.append('studentId', id);
    fd.append('branch', bid);
    const res = await hitApi2('certificate/transferCertificate', 'checkIfStudentHaveDue', fd);
    console.log(res);

    if (res.success) {
      setIsBtnDisabled(false);
      setStudentError('');
      setStudentError(res.message);
    } else {
      setIsBtnDisabled(true);
      setStudentError('');
      setStudentError(res.message);
    }
  }

  return (
    <>
      {access?.is_view === '1' && (
        <form onSubmit={handleCreateTC}>
          <Grid container spacing={2}>
            {/* Navigation Button */}
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack justifyContent="end" alignItems="end">
                <Button
                  type="button"
                  startIcon={<IconArrowLeft />}
                  variant="contained"
                  color="secondary"
                  onClick={() => navigate(-1)}
                >
                  Go Back
                </Button>
              </Stack>
            </Grid>
            <input type="hidden" name="branch" value={currentBranchFromStorage} />

            <Grid gap={1} size={{ xs: 12, md: 12, lg: 12 }}>
              <div
                style={{
                  maxHeight: '23.5rem',
                  overflowY: 'auto',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
                {fetchedResponseErrorsList?.length > 0
                  ? fetchedResponseErrorsList?.map((ele) => {
                    return (
                      <Alert sx={{ marginBottom: '0.5rem' }} severity="error">
                        <AlertTitle>Error</AlertTitle>
                        <strong>{ele}</strong>
                      </Alert>
                    );
                  })
                  : ''}
              </div>
            </Grid>

            {/* Class Autocomplete */}
            <Grid Grid size={{ xs: 6, md: 6, lg: 6 }}>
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
            <Grid size={{ xs: 6, md: 6, lg: 6 }}>
              <Autocomplete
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

            {/* Student Autocomplete */}
            {/* <Grid size={{ xs: 6, md: 6, lg: 6 }}>
            <Autocomplete
                multiple
                fullWidth
                name='students[]'
                options={fetchedStudentList}
                getOptionLabel={(option) => `${option.label} ${option.rollNo ? `( ${option.rollNo} )` : ''}`}
                value={selectedStudents}
                onChange={(e, newValue) => setSelectedStudents(newValue)}
                filterSelectedOptions
                renderInput={(params) => <CustomTextField {...params} placeholder="Select Student *" aria-label="students" />}
            />
        </Grid> */}

            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="studentsLabel">Select Student *</InputLabel>
                <Select
                  labelId="studentsLabel"
                  label="Select Student *"
                  onChange={(e) => {
                    fetchIsFeeDue(e.target.value, currentBranchFromStorage);
                    setSelectedStudents(e.target.value);
                  }}
                  value={selectedStudents}
                  name="students[]"
                >
                  {fetchedStudentList?.map((option) => (
                    <MenuItem key={option.key} value={option.key}>
                      {`${option.label} ${option.rollNo ? `( ${option.rollNo} )` : ''}`}
                    </MenuItem>
                  ))}
                </Select>
                {studentError && (
                  <FormHelperText
                    sx={{
                      color: studentError === 'No Due Amount' ? 'green' : 'red',
                      fontWeight: 'bold',
                    }}
                  >
                    {studentError}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>

            {/* TC Application Date *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                type="date"
                label="TC Application Date *"
                name="tcApplicationDate"
                defaultValue={new Date().toISOString().split('T')[0]}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* TC Issue Date *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                type="date"
                label="TC Issue Date *"
                defaultValue={new Date().toISOString().split('T')[0]}
                name="tcIssuedDate"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Institution Last Attendance Date *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                name="institutionLastAttendanceDate"
                label="Institution Last Attendance Date *"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Total Attendance */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                inputProps={{
                  style: { display: 'flex', alignItems: 'center' }, // Centers input text
                }}
                fullWidth
                defaultValue={'-'}
                inputMode="numeric"
                name="totalAttendance"
                label="Enter Total Attendance"
                variant="outlined"
              />
            </Grid>

            {/* Student Attendance */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                inputProps={{
                  style: { display: 'flex', alignItems: 'center' }, // Centers input text
                }}
                fullWidth
                defaultValue={'Satisfactory'}
                inputMode="text"
                name="studentAttendance"
                label="Enter Student Attendance"
                variant="outlined"
              />
            </Grid>

            {/* Student Character */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                inputProps={{
                  style: { display: 'flex', alignItems: 'center' }, // Centers input text
                }}
                fullWidth
                defaultValue={'Good'}
                inputMode="text"
                name="studentCharacter"
                label="Enter Student Character"
                variant="outlined"
              />
            </Grid>

            {/* Promotion To Higher *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="classLabel">Promotion To Higher *</InputLabel>
                <Select
                  labelId="classLabel"
                  label="Promotion To Higher *"
                  onChange={(e) => setSelectedJoiningStd(e.target.value)}
                  name="promotionToHigher"
                >
                  {selectedPromtStatus?.map((sts) => (
                    <MenuItem key={sts.name} value={sts.name}>
                      {sts.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Current Standard *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="completedLabel">Current Standard *</InputLabel>
                <Select
                  labelId="completedLabel"
                  label="Current Standard *"
                  onChange={(e) => setSelectedCompletedStd(e.target.value)}
                  name="currentStandard"
                >
                  {fetchedClassList?.map((classes) => (
                    <MenuItem key={classes.id} value={classes.id}>
                      {classes.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Promoting Standard *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="completedLabel">Promoting Standard *</InputLabel>
                <Select
                  labelId="completedLabel"
                  label="Promoting Standard *"
                  onChange={(e) => setSelectedCompletedStd(e.target.value)}
                  name="promotingStandard"
                >
                  {fetchedClassList?.map((classes) => (
                    <MenuItem key={classes.id} value={classes.id}>
                      {classes.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Box
                sx={{
                  position: 'fixed',
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  px: 3,
                  py: 2,
                  zIndex: 999,
                  backgroundColor: 'white',
                }}
              >
                <Stack
                  direction="row"
                  justifyContent={{ xs: 'center', md: 'flex-end' }}
                  spacing={1}
                  flexWrap="nowrap" // prevent wrapping, keep side by side
                >
                  <Button
                    sx={{
                      width: { xs: '100%', md: 'auto' }, // full width on mobile only
                    }}
                    // disabled={isBtnDisabled}
                    type="submit"
                    startIcon={<Add />}
                    variant="contained"
                    color="primary"
                  >
                    Create TC
                  </Button>
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </form>
      )}
    </>
  );
}

export default AddTCPage;
