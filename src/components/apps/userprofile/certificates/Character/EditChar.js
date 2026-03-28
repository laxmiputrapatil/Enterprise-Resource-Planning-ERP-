import React, { useEffect, useState } from 'react';
import { Autocomplete, Box, Button, Grid2 as Grid, Stack, TextField } from '@mui/material';
import { useNavigate, useParams } from 'react-router';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '/src/api/apiCall';
import toast from 'react-hot-toast';
import PageContainer from '../../../../container/PageContainer';
import Breadcrumb from '../../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import CharacterBanner from './CharacterBanner';
import { Edit } from '@mui/icons-material';
import accessDenied from 'src/assets/access-denied.png';

const mId = 9;
const sId = 3;

const EditChar = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [passingYear, setPassingYear] = useState('');
  const [date, setDate] = useState('');
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [fetchedStudentList, setFetchedStudentList] = useState([]);
  const [dataForUpdate, setDataForUpdate] = useState();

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

  useEffect(() => {
    getClassList();
  }, []);

  async function getClassList() {
    const fd = new FormData();
    fd.append('branch', localStorage.getItem('currentBranchId'));

    const res = await hitApi('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    // console.log('Classes:', res);
    setFetchedClassList(res.success ? res.data : [{ id: '', name: 'No Record Found' }]);
  }

  async function getSectionList(classIds) {
    if (!classIds.length) {
      setFetchedSectionList([]);
      return;
    }

    const fd = new FormData();
    fd.append('branch[]', localStorage.getItem('currentBranchId'));
    classIds.forEach((cls) => fd.append('class[]', cls.id));

    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );

    // console.log('Sections:', res);
    setFetchedSectionList(res.success ? res.data : []);
  }

  async function fetchStudentList(classIds, sectionIds) {
    if (!classIds.length || !sectionIds.length) {
      setFetchedStudentList([]);
      return;
    }

    const fd = new FormData();
    fd.append('branch[]', localStorage.getItem('currentBranchId'));

    classIds.forEach((ele) => fd.append('class[]', ele.id));
    sectionIds.forEach((ele) => fd.append('section[]', ele.key));

    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getStudentDetailsFromMultipleSelectOfClassAndSection',
      fd,
    );

    // console.log('Students:', res);
    setFetchedStudentList(res.success ? res.data : []);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const fd = new FormData();
    fd.append('branch', localStorage.getItem('currentBranchId'));
    fd.append('date', date);
    fd.append('passingYear', passingYear);

    selectedStudents.forEach((student) => {
      fd.append('enrollId[]', student.key);
    });

    // console.log('Submitting the following data:');
    // for (let pair of fd.entries()) {
    //   console.log(pair[0] + ': ' + pair[1]);
    // }

    const res = await hitApi('certificate/characterCertificate', 'createCharacter', fd);
    // console.log('Submit Response:', res);
    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      toast.error(res.message);
      navigate(-1);
    }
  }

  useEffect(() => {
    if (selectedClass.length > 0) {
      getSectionList(selectedClass);
    } else {
      setFetchedSectionList([]);
    }
  }, [selectedClass]);

  useEffect(() => {
    if (selectedClass.length > 0 && selectedSection.length > 0) {
      fetchStudentList(selectedClass, selectedSection);
    } else {
      setFetchedStudentList([]);
    }
  }, [selectedClass, selectedSection]);

  async function fetchDetailsForUpdate(id) {
    const fd = new FormData();
    fd.append('id', id);
    const res = await hitApi('certificate/characterCertificate', 'getDetailsForUpdate', fd);

    if (res.success) {
      setDataForUpdate(res.data[0]);
    } else {
      setDataForUpdate({});
    }
  }

  useEffect(() => {
    fetchDetailsForUpdate(id);
  }, [id]);

  return (
    <PageContainer
      title="Edit Character Certificate"
      description="this is Edit Character Certificate page"
    >
      <Breadcrumb
        title="Edit Character Certificate"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <CharacterBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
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
            <Grid size={12}>
              <form onSubmit={handleSubmit}>
                <Grid container spacing={2}>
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
                    <TextField fullWidth value={dataForUpdate?.first_name} disabled />
                  </Grid>

                  {/* Date Field */}
                  <Grid size={{ xs: 3, md: 3, lg: 3 }}>
                    <TextField
                      fullWidth
                      type="date"
                      label="Date"
                      defaultValue={dataForUpdate?.date}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  {/* Passing Year */}
                  <Grid size={{ xs: 3, md: 3, lg: 3 }}>
                    <TextField
                      fullWidth
                      type="text"
                      label="Passing Year"
                      InputLabelProps={{ shrink: true }}
                      defaultValue={dataForUpdate?.passingYear}
                    />
                  </Grid>

                  {/* Submit Button */}
                  <Grid size={{ xs: 12, md: 12, lg: 12 }}>
                    <Stack alignItems={'end'}>
                      <Button startIcon={<Edit />} color="primary" type="submit">
                        Update Character Certificate
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </form>
            </Grid>
          )}
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default EditChar;
