import React, { useEffect, useState } from 'react';
import NoData from 'src/assets/NoData.jpg';
import {
  Box,
  Grid2 as Grid,
  TextField,
  Button,
  Typography,
  CardContent,
  Stack,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { Add, Download, Update } from '@mui/icons-material';
import { getAcadamicData } from '/src/api/acadamic';
import { hitApi } from '/src/api/apiCall';
import BlankCard from '/src/components/shared/BlankCard';
import { useNavigate } from 'react-router';
import PageContainer from '../../../../container/PageContainer';
import Breadcrumb from '../../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import CharacterBanner from './CharacterBanner';
import accessDenied from 'src/assets/access-denied.png';

const mId = 9;
const sId = 3;

const Character = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [data, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false); // ✅ Added loading state
  const [access, setAccess] = useState({});

  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      setAccess(res.success ? res.data[0] : {});
    }
    getAccessDetails();
  }, []);

  useEffect(() => {
    getClassList();
  }, []);

  async function getClassList() {
    const fd = new FormData();
    fd.append('branch', localStorage.getItem('currentBranchId'));
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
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

    const res = await getAcadamicData(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );

    setFetchedSectionList(res.success ? res.data : []);
  }

  async function fetchChar() {
    setLoading(true); // ✅ Start loading
    const fd = new FormData();

    fd.append('branch[]', localStorage.getItem('currentBranchId'));
    selectedClass.forEach((cls) => fd.append('classId[]', cls.id));
    selectedSection.forEach((sec) => fd.append('section[]', sec.key));

    const res = await hitApi('certificate/characterCertificate', 'getStudentDetails', fd);
    setData(res.success ? res.data : []);
    setLoading(false); // ✅ Stop loading
  }

  useEffect(() => {
    if (selectedClass.length > 0) {
      getSectionList(selectedClass);
    } else {
      setFetchedSectionList([]);
    }
  }, [selectedClass]);

  useEffect(() => {
    fetchChar();
  }, [selectedClass, selectedSection]);

  return (
    <PageContainer title="Character Certificate" description="this is Character Certificate page">
      <Breadcrumb
        title="Character Certificate"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        {!isMobile && (
          <Box>
            <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
          </Box>
        )}
      </Breadcrumb>

      <Grid container spacing={2}>
        <Grid size={12}>
          <CharacterBanner />
        </Grid>

        <Grid size={12}>
          <Grid size={12}>
            {/* No Permission */}
            {access?.is_view === '0' && (
              <Grid size={12}>
                <Stack alignItems={'center'} justifyContent={'center'} p={2}>
                  <img
                    src={accessDenied}
                    alt=""
                    style={{
                      width: isSmallMobile ? '200px' : '300px',
                      maxWidth: '100%',
                    }}
                  />
                  <Typography
                    variant={isSmallMobile ? 'h4' : 'h1'}
                    color="error"
                    textAlign="center"
                    mt={2}
                  >
                    Access Denied
                  </Typography>
                </Stack>
              </Grid>
            )}

            {access?.is_view === '1' && (
              <>
                <Grid container spacing={2} mt={1}>
                  {/* Search and Add Button Section */}
                  <Grid size={12}>
                    <Stack
                      direction={isMobile ? 'column' : 'row'}
                      spacing={2}
                      alignItems={isMobile ? 'stretch' : 'center'}
                    >
                      <TextField
                        fullWidth={isMobile}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search"
                        aria-label="Favorites"
                        size={isSmallMobile ? 'small' : 'medium'}
                      />
                      <Box ml={isMobile ? 0 : 'auto'} width={isMobile ? '100%' : 'auto'}>
                        {access?.is_add === '1' && (
                          <Button
                            fullWidth={isMobile}
                            startIcon={<Add />}
                            color="primary"
                            variant="contained"
                            onClick={() => navigate('/certificate/add-char')}
                            size={isSmallMobile ? 'small' : 'medium'}
                          >
                            {isSmallMobile ? 'Add' : 'Add New'}
                          </Button>
                        )}
                      </Box>
                    </Stack>
                  </Grid>

                  {/* Display Certificate Data */}
                  {!loading && data.length > 0 && (
                    <>
                      {data
                        ?.filter((ele) =>
                          ['first_name', 'last_name', 'father_name', 'mobileno'].some((key) =>
                            ele[key]
                              ?.toString()
                              .toLowerCase()
                              .includes(searchQuery.toLowerCase()),
                          ),
                        )
                        .map((certificate, idx) => (
                          <Grid
                            key={idx}
                            size={12}
                            sx={{
                              '&:hover': {
                                backgroundColor: '#f0f0f0',
                                cursor: 'pointer',
                                transform: isMobile ? 'none' : 'scale(1.02)',
                                boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                              },
                              transition: 'all 0.2s ease',
                            }}
                          >
                            <BlankCard>
                              <CardContent sx={{ p: isSmallMobile ? 2 : 3 }}>
                                <Stack
                                  direction={isMobile ? 'column' : 'row'}
                                  gap={isSmallMobile ? 1 : 2}
                                  alignItems={isMobile ? 'flex-start' : 'center'}
                                  justifyContent="space-between"
                                >
                                  <Stack direction="column" width="100%">
                                    <Typography
                                      variant={isSmallMobile ? 'subtitle1' : 'h6'}
                                      fontWeight="bold"
                                    >
                                      {idx + 1}. {certificate.first_name} {certificate.last_name}
                                    </Typography>
                                    <Typography
                                      mt={1}
                                      variant={isSmallMobile ? 'body2' : 'body1'}
                                      color="text.secondary"
                                    >
                                      Class: <strong>{certificate.className}</strong> | Section:{' '}
                                      <strong>{certificate.sectionName}</strong>
                                    </Typography>
                                  </Stack>

                                  <Stack
                                    direction={isSmallMobile ? 'column' : 'row'}
                                    gap={1}
                                    width={isMobile ? '100%' : 'auto'}
                                    mt={isMobile ? 1 : 0}
                                  >
                                    <Button
                                      fullWidth={isMobile}
                                      color="success"
                                      variant="contained"
                                      startIcon={<Download />}
                                      onClick={() => navigate(`/char/${certificate.id}`)}
                                      size={isSmallMobile ? 'small' : 'medium'}
                                    >
                                      Download
                                    </Button>
                                    {access?.is_edit === '1' && (
                                      <Button
                                        fullWidth={isMobile}
                                        onClick={() =>
                                          navigate('/certificate/edit-char/' + certificate?.id)
                                        }
                                        color="primary"
                                        variant="outlined"
                                        startIcon={<Update />}
                                        size={isSmallMobile ? 'small' : 'medium'}
                                      >
                                        Update
                                      </Button>
                                    )}
                                  </Stack>
                                </Stack>
                              </CardContent>
                            </BlankCard>
                          </Grid>
                        ))}
                    </>
                  )}

                  {/* Loading Indicator */}
                  {loading && (
                    <Grid size={12}>
                      <Typography align="center" mt={3}>
                        Loading...
                      </Typography>
                    </Grid>
                  )}

                  {/* No Data Image — only show when not loading and no results */}
                  {!loading && data.length === 0 && (
                    <Grid size={12}>
                      <Stack alignItems="center" justifyContent="center" p={4}>
                        <img
                          src={NoData}
                          alt="No data"
                          style={{
                            width: isSmallMobile ? '200px' : '300px',
                            maxWidth: '100%',
                          }}
                        />
                        <Typography
                          variant={isSmallMobile ? 'h6' : 'h5'}
                          color="text.secondary"
                          mt={2}
                          textAlign="center"
                        >
                          No character certificates found
                        </Typography>
                      </Stack>
                    </Grid>
                  )}
                </Grid>
              </>
            )}
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default Character;
