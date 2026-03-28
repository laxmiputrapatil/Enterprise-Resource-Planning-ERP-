import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid2 as Grid,
  Autocomplete,
  TextField,
  Button,
  Typography,
  CardContent,
  Stack,
} from '@mui/material';
import { Add, Download, Edit, Update } from '@mui/icons-material';
import { useNavigate } from 'react-router';
import { hitApi } from '../../../../../api/apiCall';
import BlankCard from '../../../../shared/BlankCard';
import PageContainer from '../../../../container/PageContainer';
import Breadcrumb from '../../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import BonaBanner from './BonaBanner';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 9;
const sId = 4;

const Bonafide = () => {
  const navigate = useNavigate();
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [data, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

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
    //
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

    // console.log('Submitting the following data:');
    // for (let pair of fd.entries()) {
    //   console.log(pair[0] + ': ' + pair[1]);
    // }

    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );

    // console.log('Fetched Sections:', res);
    setFetchedSectionList(res.success ? res.data : []);
  }

  async function fetchBona() {
    const fd = new FormData();

    fd.append('branch[]', localStorage.getItem('currentBranchId'));
    // selectedClass.forEach((cls) => fd.append('classId[]', cls.id));
    // selectedSection.forEach((sec) => fd.append('section[]', sec.key));

    // console.log('Submitting the following data:');
    // for (let pair of fd.entries()) {
    //   console.log(pair[0] + ': ' + pair[1]);
    // }

    const res = await hitApi('certificate/bonofideCertificate', 'getStudentDetails', fd);
    // console.log('res', res);
    setData(res.success ? res.data : []);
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
    }
    fetchBona();
  }, [selectedClass, selectedSection]);

  return (
    <PageContainer title="Bonafied Certificate" description="this is Bonafied Certificate page">
      <Breadcrumb
        title="Bonafied Certificate"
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
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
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
            <>
              {access?.is_view === '1' && (
                <Grid container spacing={1}>
                  <TextField
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                    }}
                    placeholder="Search"
                    aria-label="Favorites"
                  />{' '}
                  <Box ml="auto">
                    {access?.is_add === '1' && (
                      <Button
                        startIcon={<Add />}
                        color="primary"
                        onClick={() => navigate('/certificate/add-bona')}
                      >
                        Add
                      </Button>
                    )}
                  </Box>
                  <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
                  <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
                  {/* Display Certificate Data */}
                  {data.length > 0 && (
                    <>
                      {data
                        ?.filter((ele) => {
                          return ['first_name', 'last_name', 'father_name'].some((key) =>
                            ele[key]?.toString().toLowerCase().includes(searchQuery.toLowerCase()),
                          );
                        })
                        ?.map((certificate, idx) => (
                          <Grid
                            key={idx}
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
                              <CardContent
                                sx={{
                                  pt: { xs: '20px', sm: '24px', lg: '24px' },
                                  pr: { xs: '20px', sm: '24px', lg: '24px' },
                                  pb: {
                                    xs: '5px !important',
                                    sm: '24px',
                                    lg: '24px !important',
                                  },
                                  pl: { xs: '20px', sm: '24px', lg: '24px' },
                                }}
                              >
                                <Stack
                                  direction={{ xs: 'column', sm: 'row' }}
                                  gap={2}
                                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                                  flexWrap="wrap"
                                >
                                  <Stack direction="column">
                                    <Typography variant="h6">
                                      {idx + 1}. {certificate.first_name} {certificate.last_name}
                                    </Typography>
                                    <Typography mt={1} variant="body2">
                                      Class: <strong>{certificate.className}</strong> | Section:{' '}
                                      <strong>{certificate.sectionName}</strong>
                                    </Typography>
                                  </Stack>

                                  {/* buttons */}
                                  <Box
                                    sx={{
                                      width: '100%',
                                      height: '1px',
                                      backgroundColor: 'rgba(0, 0, 0, 0.12)',
                                      display: { xs: 'block', sm: 'none' },
                                      mb: -3,
                                    }}
                                  />
                                  <Stack
                                    direction="row"
                                    gap={1}
                                    alignItems="center"
                                    justifyContent="center"
                                    sx={{
                                      width: { xs: '100%', sm: 'auto' },
                                      marginLeft: { xs: 0, sm: 'auto' },
                                      mt: { xs: 2, sm: 0 },
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        width: { xs: '100%', sm: 'auto' },
                                        justifyContent: { xs: 'space-between', sm: 'unset' },
                                        alignItems: 'center',
                                        flexDirection: { xs: 'row', sm: 'row' },
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          width: { xs: '100%', sm: 'auto' },
                                          justifyContent: { xs: 'space-between', sm: 'unset' },
                                          alignItems: 'center',
                                          flexDirection: { xs: 'row', sm: 'row' },
                                        }}
                                      >
                                        <Button
                                          sx={buttonStyle}
                                          fullWidth={true}
                                          startIcon={<Download />}
                                          onClick={() => {
                                            navigate(`/bona/${certificate.id}`);
                                          }}
                                        >
                                          Download
                                        </Button>
                                      </Box>
                                      {access?.is_edit === '1' && access?.is_delete === '1' && (
                                        <Box
                                          sx={{
                                            width: '1px',
                                            height: '24px',
                                            bgcolor: 'rgba(0, 0, 0, 0.12)',
                                            alignSelf: 'center',
                                            mx: { xs: 0, sm: 1 },
                                          }}
                                        />
                                      )}
                                      {access?.is_edit === '1' && (
                                        <Box
                                          sx={{
                                            width: { xs: '100%', sm: 'auto' },
                                            display: 'flex',
                                            justifyContent: { xs: 'center', sm: 'flex-end' },
                                          }}
                                        >
                                          <Button
                                            sx={buttonStyle}
                                            fullWidth={true}
                                            onClick={() =>
                                              navigate('/certificate/edit-bona/' + certificate?.id)
                                            }
                                            color="primary"
                                            startIcon={<Edit />}
                                          >
                                            Edit
                                          </Button>
                                        </Box>
                                      )}
                                    </Box>
                                  </Stack>
                                </Stack>
                              </CardContent>
                            </BlankCard>
                          </Grid>
                        ))}
                    </>
                  )}
                </Grid>
              )}
            </>
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default Bonafide;
