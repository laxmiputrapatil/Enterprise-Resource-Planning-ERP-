import React, { useEffect, useState } from 'react';
import { Autocomplete, Box, Button, Grid2 as Grid, Stack, TextField } from '@mui/material';
import { useNavigate, useParams } from 'react-router';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { hitApi } from '../../../../../api/apiCall';
import toast from 'react-hot-toast';
import PageContainer from '../../../../container/PageContainer';
import Breadcrumb from '../../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import BonaBanner from './BonaBanner';
import { Edit } from '@mui/icons-material';
import accessDenied from 'src/assets/access-denied.png';

const mId = 9;
const sId = 4;

const EditBona = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [passingYear, setPassingYear] = useState('');
  const [date, setDate] = useState('');
  const [place, setPlace] = useState('');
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

    console.log('Sections:', res);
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

  async function handleUpdateBona(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.forEach((v, k) => console.log(k, v));

    const res = await hitApi('certificate/bonofideCertificate', 'updateBonaFIde', fd);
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
    const res = await hitApi('certificate/bonofideCertificate', 'getDetailsForUpdate', fd);
    //
    if (res.success) {
      setDataForUpdate(res.data[0]);
    } else {
      setDataForUpdate({});
    }
  }

  useEffect(() => {
    fetchDetailsForUpdate(id);
  }, [id]);

  console.log(access);

  return (
    <PageContainer
      title="Edit Bonafied Certificate"
      description="this is Edit Bonafied Certificate page"
    >
      <Breadcrumb
        title="Edit Bonafied Certificate"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <BonaBanner />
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
              <form onSubmit={handleUpdateBona}>
                <Grid container spacing={2}>
                  <input type="hidden" name="id" value={id} />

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
                  <Grid size={{ xs: 6, md: 6, lg: 6 }}>
                    <TextField
                      fullWidth
                      type="date"
                      name="date"
                      label="Date"
                      defaultValue={dataForUpdate?.date}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  <Grid size={{ xs: 6, md: 6, lg: 6 }}>
                    <TextField
                      fullWidth
                      type="text"
                      label="Place"
                      name="place"
                      defaultValue={dataForUpdate?.place}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  {/* Passing Year */}
                  <Grid size={{ xs: 6, md: 6, lg: 6 }}>
                    <TextField
                      fullWidth
                      type="text"
                      label="Studying Year"
                      name="studyingYear"
                      InputLabelProps={{ shrink: true }}
                      defaultValue={dataForUpdate?.studyingYear}
                    />
                  </Grid>

                  {/* Submit Button */}
                  <Grid size={{ xs: 12, md: 12, lg: 12 }}>
                    <Stack alignItems={'end'}>
                      <Button startIcon={<Edit />} color="primary" type="submit">
                        Update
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

export default EditBona;
