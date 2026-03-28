import React, { useEffect, useState } from 'react';
import {
  Alert,
  AlertTitle,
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
import { useNavigate, useParams } from 'react-router';
import { getAcadamicData } from '../../../../../api/acadamic';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { hitApi } from '../../../../../api/apiCall';
import { getEmployeeData } from '../../../../../api/emolpyee';
import { Add, Edit } from '@mui/icons-material';
import toast from 'react-hot-toast';

function EditStudyCertificatePage() {
  const { id } = useParams();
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
  const [dataForUpdate, setDataForUpdate] = useState();

  // console.log(dataForUpdate);F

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
      // console.log(result);
      setFetchedLangList(result.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  async function handleUpdateStudyCertificate(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await hitApi('certificate/studyCertificate', 'updateStudyOfStudent', fd);
    //
    if (res.success) {
      if (res.Errors) {
        toast.error('Repetation Error');
        setFetchedResponseErrorsList(res.Errors);
      } else {
        toast.success(res.message);
        navigate(-1);
      }
    } else {
      setFetchedResponseErrorsList(res.Errors);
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
    const res = await hitApi('certificate/studyCertificate', 'getDetailsForUpdate', fd);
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

  return (
    <>
      {dataForUpdate && Object.keys(dataForUpdate).length > 0 && (
        <form onSubmit={handleUpdateStudyCertificate}>
          <input type="hidden" name="id" value={id} />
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

            <input type="hidden" name="branch" value={currentBranchFromStorage} />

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

            {/* Joining Standard *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="classLabel">Joining Standard *</InputLabel>
                <Select
                  labelId="classLabel"
                  label="Joining Standard *"
                  defaultValue={dataForUpdate?.joiningStandard}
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
                  defaultValue={dataForUpdate?.completedStandard}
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
            <Grid item size={{ xs: 3, md: 3, lg: 3 }}>
              <TextField
                type="text"
                label="Joining Year *"
                defaultValue={dataForUpdate?.joiningDate}
                name="joiningYear"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Completion Year *  */}
            <Grid item size={{ xs: 3, md: 3, lg: 3 }}>
              <TextField
                type="text"
                label="Completion Year *"
                defaultValue={dataForUpdate?.completionDate}
                fullWidth
                name="completionYear"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Certificate Issued Date *  */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                type="date"
                defaultValue={dataForUpdate?.issueDate}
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
                  defaultValue={dataForUpdate?.motherTongue}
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
              <Stack justifyContent="end" alignItems="end">
                <Button type="submit" startIcon={<Edit />} variant="text" color="primary">
                  Update Study Certificate
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </form>
      )}
    </>
  );
}

export default EditStudyCertificatePage;
