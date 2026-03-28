import React, { useEffect, useState } from 'react';
import {
  Autocomplete,
  Button,
  FormControl,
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

function AddTCPage() {
  const navigate = useNavigate();
  const [currentBranchFromStorage] = useState(localStorage.getItem('currentBranchId'));
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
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
  console.log(fetchedResponseErrorsList);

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
    selectedStudents.forEach((ele) => {
      fd.append('students[]', ele.key);
    });
    // fd.forEach((v, k) => console.log(k, v));

    const res = await hitApi('certificate/transferCertificate', 'addTransferCertificate', fd);

    if (res.success) {
      setFetchedResponseErrorsList(res.errors);
      toast.success(res.message);
    } else {
      setFetchedResponseErrorsList(res.errors);
      toast.error(res.message);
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

  return (
    <form onSubmit={handleCreateTC}>
      <Grid container spacing={3}>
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

        {fetchedResponseErrorsList.length > 0
          ? fetchedResponseErrorsList.map((ele) => {
              <Grid size={{ xs: 12, md: 12, lg: 12 }}>{ele}</Grid>;
            })
          : ''}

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
            getOptionLabel={(option) => `${option.label}-${option.key}`}
            value={selectedSection}
            onChange={(e, newValue) => setSelectedSection(newValue)}
            filterSelectedOptions
            renderInput={(params) => (
              <CustomTextField {...params} placeholder="Select Section" aria-label="sections" />
            )}
          />
        </Grid>

        {/* Student Autocomplete */}
        <Grid size={{ xs: 6, md: 6, lg: 6 }}>
          <Autocomplete
            multiple
            fullWidth
            name="students[]"
            options={fetchedStudentList}
            getOptionLabel={(option) => `${option.label}-${option.key}`}
            value={selectedStudents}
            onChange={(e, newValue) => setSelectedStudents(newValue)}
            filterSelectedOptions
            renderInput={(params) => (
              <CustomTextField {...params} placeholder="Select Student *" aria-label="students" />
            )}
          />
        </Grid>

        {/* TC Application Date *  */}
        <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
          <TextField
            type="date"
            label="TC Application Date *"
            name="tcApplicationDate"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        {/* TC Issue Date *  */}
        <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
          <TextField
            type="date"
            label="TC Issue Date *"
            name="tcIssuedDate"
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        {/* Institution Last Attendance Date *  */}
        <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
          <TextField
            type="date"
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

        {/* Completed Standard *  */}
        <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
          <FormControl fullWidth>
            <InputLabel id="completedLabel">Completed Standard *</InputLabel>
            <Select
              labelId="completedLabel"
              label="Completed Standard *"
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
          <Stack justifyContent="end" alignItems="end">
            <Button type="submit" startIcon={<Add />} variant="contained" color="primary">
              Create
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </form>
  );
}

export default AddTCPage;
