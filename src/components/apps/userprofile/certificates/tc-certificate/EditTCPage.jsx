import React, { useEffect, useState } from 'react';
import {
  Alert,
  AlertTitle,
  Autocomplete,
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
import { useNavigate, useParams } from 'react-router';
import { getAcadamicData } from '../../../../../api/acadamic';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { hitApi } from '../../../../../api/apiCall';
import { getEmployeeData } from '../../../../../api/emolpyee';
import { Add, Edit } from '@mui/icons-material';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
const mId = 9;
const sId = 1;

function EditTCPage() {
  const { id } = useParams();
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
  const [fetchedLangList, setFetchedLangList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [fetchedStudentList, setFetchedStudentList] = useState([]);
  const [fetchedResponseErrorsList, setFetchedResponseErrorsList] = useState([]);
  const [studentError, setStudentError] = useState('');
  const [isBtnDisabled, setIsBtnDisabled] = useState(true);
  const [dataForUpdate, setDataForUpdate] = useState();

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

  async function handleUpdateTC(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // selectedStudents.forEach((ele) => { fd.append('students[]', ele.key) });
    // fd.forEach((v, k) => console.log(k, v));

    const res = await hitApi('certificate/transferCertificate', 'updateStudyOfStudent', fd);

    if (res.success) {
      if (res.errors) {
        toast.error('Repetation Error');
        setFetchedResponseErrorsList(res.errors);
      } else {
        toast.success(res.message);
        navigate(-1);
      }
    } else {
      setFetchedResponseErrorsList(res.errors);
      if (res.messages) {
        res.messages?.map((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }

  async function fetchDetailsForUpdate(id) {
    const fd = new FormData();
    fd.append('id', id);
    const res = await hitApi('certificate/transferCertificate', 'getDetailsForUpdate', fd);
    //
    if (res.success) {
      setDataForUpdate(res.data[0]);
    } else {
      setDataForUpdate({});
    }
  }

  useEffect(() => {
    fetchDetailsForUpdate(id);
    fetchCategories();
  }, [id]);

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
    const res = await hitApi('certificate/transferCertificate', 'checkIfStudentHaveDue', fd);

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
        <>
          {dataForUpdate && Object.keys(dataForUpdate).length > 0 && (
            <form onSubmit={handleUpdateTC}>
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
                <input type="hidden" name="id" value={dataForUpdate?.id} />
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
                <Grid Grid size={{ xs: 12, md: 6, lg: 6 }}>
                  <TextField fullWidth value={dataForUpdate?.className} disabled />
                </Grid>

                {/* Section Autocomplete */}
                <Grid size={{ xs: 12, md: 6, lg: 6 }}>
                  <TextField fullWidth disabled value={dataForUpdate?.sectionName} />
                </Grid>

                {/* Student Name */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField fullWidth value={dataForUpdate?.studentName} disabled />
                </Grid>

                {/* TC Application Date *  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    type="date"
                    label="TC Application Date *"
                    name="tcApplicationDate"
                    defaultValue={dataForUpdate?.tcApplicationDate}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* TC Issue Date *  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    type="date"
                    label="TC Issue Date *"
                    defaultValue={dataForUpdate?.tcIssuedDate}
                    name="tcIssuedDate"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* Institution Last Attendance Date *  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    type="date"
                    defaultValue={dataForUpdate?.iLastAttendance}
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
                    defaultValue={dataForUpdate?.totalAttendance}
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
                    InputLabelProps={{ shrink: true }}
                    defaultValue={dataForUpdate?.studentAttendance}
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
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                    defaultValue={dataForUpdate?.studentCharacter}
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
                      defaultValue={dataForUpdate?.promotionToHigher}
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
                      defaultValue={dataForUpdate?.currentStandard}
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
                      defaultValue={dataForUpdate?.promotingStandard}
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
                  <Stack justifyContent="end" alignItems="end">
                    <Button
                      // disabled={isBtnDisabled}
                      type="submit"
                      startIcon={<Edit />}
                      variant="text"
                      color="primary"
                    >
                      Update TC
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </form>
          )}
        </>
      )}
    </>
  );
}

export default EditTCPage;
