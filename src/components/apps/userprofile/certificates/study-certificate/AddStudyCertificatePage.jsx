import React, { useEffect, useState } from 'react';
import {
  Alert,
  AlertTitle,
  Autocomplete,
  Box,
  Button,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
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

const mId = 9;
const sId = 2;

function AddStudyCertificatePage() {
  const navigate = useNavigate();
  const [currentBranchFromStorage] = useState(localStorage.getItem('currentBranchId'));
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState([]);
  const [selectedJoiningStd, setSelectedJoiningStd] = useState(null);
  const [selectedCompletedStd, setSelectedCompletedStd] = useState(null);
  const [fetchedLangList, setFetchedLangList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [fetchedStudentList, setFetchedStudentList] = useState([]);
  const [fetchedResponseErrorsList, setFetchedResponseErrorsList] = useState([]);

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
      console.log(result);
      setFetchedLangList(result.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

async function handleAddStudyCertificate(e) {
  e.preventDefault();

  const fd = new FormData(e.target);

  selectedStudents.forEach((ele) => {
    fd.append("students[]", ele.key);
  });

  const res = await hitApi2(
    "certificate/studyCertificate",
    "addStudyCertificate",
    fd
  );

  // console.log("Add res", res);

  if (res.success) {

    if (res.errors?.length > 0) {
      setFetchedResponseErrorsList(res.errors);

      res.errors.forEach((err) => {
        toast.error(err);
      });

    } else {
      navigate(-1);
    }

  } else {

    if (res.errors?.length > 0) {

      setFetchedResponseErrorsList(res.errors);

      res.errors.forEach((err) => {
        toast.error(err);
      });

    } else if (res.message) {

      toast.error(res.message);

    } else {

      toast.error("Something went wrong");

    }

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
        <form onSubmit={handleAddStudyCertificate}>
          <Grid container spacing={3}>
            {/* Navigation Button */}
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack justifyContent="end" alignItems="end">
                <Button
                  startIcon={<IconArrowLeft />}
                  variant="contained"
                  color="primary"
                  onClick={() => navigate(-1)}
                >
                  Go Back
                </Button>
              </Stack>
            </Grid>

            <Grid gap={1} size={{ xs: 12, md: 12, lg: 12 }}>
              <div
                style={{
                  maxHeight: '23.5rem',
                  overflowY: 'auto',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
               {fetchedResponseErrorsList?.length > 0 &&
  fetchedResponseErrorsList.map((ele, index) => (
    <Alert key={index} sx={{ mb: 1 }} severity="error">
      <AlertTitle>Error</AlertTitle>
      {ele}
    </Alert>
))}
              </div>
            </Grid>

            <input type="hidden" name="branch" value={currentBranchFromStorage} />
            {/* Class Autocomplete */}
            <Grid size={{ xs: 6, md: 6, lg: 6 }}>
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
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Autocomplete
                multiple
                fullWidth
                options={fetchedStudentList}
                getOptionLabel={(option) =>
                  `${option.label} ${option.rollNo ? `( ${option.rollNo} )` : ''}`
                }
                value={selectedStudents}
                onChange={(e, newValue) => setSelectedStudents(newValue)}
                filterSelectedOptions
                renderInput={(params) => (
                  <CustomTextField {...params} placeholder="Select Student" aria-label="students" />
                )}
              />
            </Grid>

            {/* Joining Standard *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="classLabel">Joining Standard *</InputLabel>
                <Select
                  labelId="classLabel"
                  label="Joining Standard *"
                  onChange={(e) => setSelectedJoiningStd(e.target.value)}
                  name="joiningStandard"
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
                  name="completedStandard"
                >
                  {fetchedClassList?.map((classes) => (
                    <MenuItem key={classes.id} value={classes.id}>
                      {classes.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Joining Year *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                type="text"
                label="Joining Year *"
                name="joiningYear"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Completion Year *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                type="text"
                label="Completion Year *"
                fullWidth
                name="completionYear"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Certificate Issued Date *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                name="certificateIssuedDate"
                label="Certificate Issued Date *"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Mother Tongue * */}
            <Grid size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="LangLabel">Mother Tongue *</InputLabel>
                <Select
                  labelId="LangLabel"
                  label="Mother Tongue *"
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  name="motherTongue"
                >
                  {fetchedLangList?.map((classes) => (
                    <MenuItem key={classes.key} value={classes.key}>
                      {classes.label}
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
                    type="submit"
                    startIcon={<Add />}
                    variant="contained"
                    color="primary"
                    sx={{
                      width: { xs: '100%', sm: 'auto' }, // fixed width on mobile, auto on bigger screens
                    }}
                  >
                    Create Study Certificate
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

export default AddStudyCertificatePage;
