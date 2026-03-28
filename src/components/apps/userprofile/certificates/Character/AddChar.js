import React, { useEffect, useState } from 'react';
import { Autocomplete, Box, Button, Grid2 as Grid, Stack, TextField } from '@mui/material';
import { useNavigate } from 'react-router';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '/src/api/apiCall';
import BlankCard from '/src/components/shared/BlankCard';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import toast from 'react-hot-toast';
import PageContainer from '../../../../container/PageContainer';
import Breadcrumb from '../../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import CharacterBanner from './CharacterBanner';

const AddChar = () => {
  const navigate = useNavigate();
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [passingYear, setPassingYear] = useState('');
  const [date, setDate] = useState('');
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [fetchedStudentList, setFetchedStudentList] = useState([]);

  // console.log(selectedStudents);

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
    console.log('Submit Response:', res);
    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
      // navigate(-1);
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

  return (
    <PageContainer
      title="Add Character Certificate"
      description="this is Add Character Certificate page"
    >
      <Breadcrumb
        title="Add Character Certificate"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <CharacterBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {/* Class Selection */}
                <Grid size={{ xs: 6, md: 6, lg: 6 }}>
                  <Autocomplete
                    multiple
                    fullWidth
                    options={fetchedClassList}
                    getOptionLabel={(option) => option.name}
                    value={selectedClass}
                    onChange={(e, newValue) => {
                      setSelectedClass(newValue);
                      setSelectedSection([]);
                      setSelectedStudents([]);
                    }}
                    filterSelectedOptions
                    renderInput={(params) => (
                      <CustomTextField {...params} placeholder="Select Class" />
                    )}
                  />
                </Grid>

                {/* Section Selection */}
                <Grid size={{ xs: 6, md: 6, lg: 6 }}>
                  <Autocomplete
                    multiple
                    fullWidth
                    options={fetchedSectionList}
                    getOptionLabel={(option) => `${option.label}`}
                    value={selectedSection}
                    onChange={(e, newValue) => {
                      setSelectedSection(newValue);
                      setSelectedStudents([]);
                    }}
                    filterSelectedOptions
                    renderInput={(params) => (
                      <CustomTextField {...params} placeholder="Select Section" />
                    )}
                  />
                </Grid>

                {/* Student Selection */}
                <Grid size={{ xs: 6, md: 6, lg: 6 }}>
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
                      <CustomTextField {...params} placeholder="Select Students" />
                    )}
                  />
                </Grid>

                {/* Date Field */}
                <Grid size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    size="small"
                    fullWidth
                    type="date"
                    label="Date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* Passing Year */}
                <Grid size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    size="small"
                    fullWidth
                    type="text"
                    label="Passing Year"
                    value={passingYear}
                    onChange={(e) => setPassingYear(e.target.value)}
                  />
                </Grid>

                {/* Submit Button */}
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
                        variant="contained"
                        color="primary"
                        type="submit"
                        sx={{
                          width: { xs: '100%', sm: 'auto' }, // fixed width on mobile, auto on bigger screens
                        }}
                      >
                        Submit
                      </Button>
                    </Stack>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default AddChar;
