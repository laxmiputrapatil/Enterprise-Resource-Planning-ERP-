import React, { useCallback, useEffect, useRef, useState } from 'react';
import PageContainer from '../../../container/PageContainer';
import Breadcrumb from '../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
  Button,
  CardContent,
  Grid2 as Grid,
  Modal,
  Stack,
  Typography,
  TextField,
  IconButton,
  Tooltip,
} from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '../../../../api/apiCall';
import BlankCard from '../../../shared/BlankCard';
import { IconFileImport } from '@tabler/icons';
import { Add, ArrowBack, Close, Delete, Details, Download, Edit } from '@mui/icons-material';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
import NoData from 'src/assets/NoData.jpg';
import { buttonStyle } from '../../../../utils/buttonStyle';

const mId = 15;
const sId = 1;

function MarksCardPage() {
  return (
    <PageContainer title="Create Exam" description="this is Create Exam page">
      <Breadcrumb title="Create Exam" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <MarksCardComponent />
        </Grid>
      </Grid>
    </PageContainer>
  );
}

export default MarksCardPage;

function MarksCardComponent() {
  const navigate = useNavigate();
  const [addExamModal, setAddExamModal] = useState(false);
  const [deleteExamModal, setDeleteExamModal] = useState(false);
  const [importExamModal, setImportExamModal] = useState(false);
  const [importExamId, setImportExamId] = useState(null);
  const [editExamModal, setEditExamModal] = useState(false);
  const [fetchedExamDetails, setFetchedExamDetails] = useState([]);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const [detailsForUpdate, setDetailsForUpdate] = useState(null);
  const [detailsForDelete, setDetailsForDelete] = useState(null);
  const itemsPerPage = 5;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

  const [access, setAccess] = useState({});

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

  async function fetchExams(page, query) {
    if (!hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      const response = await hitApi('importMarks/import', 'getExamDetails', fd);
      // console.log(response);
      if (response.data && Array.isArray(response.data)) {
        setFetchedExamDetails((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
        setHasMore(response.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchExams(currentPage, searchQuery);
  }, [currentPage, hasMore]);

  const lastSubjectRef = useCallback(
    (node) => {
      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          // console.log("Intersected");
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function handleAddExam(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('importMarks/import', 'addExamDetails', fd);
    //
    if (res.success) {
      toast.success(res.message);
      setFetchedExamDetails([]);
      setHasMore(true);
      setCurrentPage(1);
      fetchExams(1, '');
      setAddExamModal(false);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }

  async function handleEditExam(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('importMarks/import', 'updateExamDetails', fd);
    //
    if (res.success) {
      toast.success(res.message);
      setFetchedExamDetails([]);
      setHasMore(true);
      setCurrentPage(1);
      fetchExams(1, '');
      setEditExamModal(false);
    } else {
      if (res.messages.length > 0) {
        res.messages.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }

  async function handleDeleteExam(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('importMarks/import', 'deleteExam', fd);
    //
    if (res.success) {
      toast.success(res.message);
      setFetchedExamDetails([]);
      setHasMore(true);
      setCurrentPage(1);
      fetchExams(1, '');
      setDeleteExamModal(false);
    } else {
      if (res.messages.length > 0) {
        res.messages.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }

  async function handleImportExam(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('importMarks/import', 'importExam', fd);
    // console.log(res);
    if (res.success) {
      toast.success(res.message);
      setImportExamModal(false);
      setImportExamId(null);
    } else {
      if (res?.messages) {
        res?.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }

  async function getDetailsForUpdate(rowId) {
    const fd = new FormData();
    fd.append('id', rowId);
    const res = await hitApi('importMarks/import', 'getDetailsForUpdate', fd);
    //
    if (res.success) {
      // toast.success(res.message);
      setDetailsForUpdate(res.data[0]);
      setEditExamModal(true);
    } else {
      toast.error(res.message);
      setDetailsForUpdate(null);
      setEditExamModal(false);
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
        <Grid container mt={2} spacing={2}>
          <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
            <Stack direction={'row'} justifyContent={'space-between'} alignItems={'end'}>
              <Button
                onClick={() => {
                  navigate(-1);
                }}
                color="success"
                startIcon={<ArrowBack />}
              >
                Go Back
              </Button>
              {
                // access?.is_add === '1' &&
                <Button
                  onClick={() => {
                    setAddExamModal(true);
                  }}
                  startIcon={<Add />}
                >
                  Add
                </Button>
              }
            </Stack>
          </Grid>
          {fetchedExamDetails?.map((exam, idx) => {
            return (
              <Grid
                ref={idx === fetchedExamDetails.length - 1 ? lastSubjectRef : null}
                key={exam.id}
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
                <Box>
                  <BlankCard>
                    <Box
                      sx={{
                        backgroundColor: idx % 2 === 0 ? 'white' : '#ECF2FF',
                      }}
                    />
                    <CardContent
                      sx={{
                        pt: { xs: '20px', sm: '24px', lg: '24px' }, // 10px padding-top only on xs
                        pr: { xs: '20px', sm: '24px', lg: '24px' }, // same for right
                        pb: { xs: '10px !important', sm: '24px', lg: '24px !important' }, // override padding-bottom on xs only
                        pl: { xs: '20px', sm: '24px', lg: '24px' }, // same for left
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={2}
                        alignItems={{ xs: 'stretch', md: 'center' }}
                        justifyContent="space-between"
                      >
                        <Box>
                          <Typography variant="body1" fontWeight={'bold'} color="initial">
                            Exam Name: {exam?.examName}
                          </Typography>
                          <Typography variant="body1" color="initial">
                            Exam Date: {exam?.resultDate.split('-').reverse().join('/')}
                          </Typography>
                          <Typography variant="body1" color="initial">
                            Branch Name: {exam?.school_name}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', md: 'row' },
                            alignItems: { xs: 'stretch', md: 'center' },
                            justifyContent: 'center',
                            width: { xs: '100%', md: 'auto' },
                            mt: { xs: 2, md: 0 },
                            gap: { xs: 1.5, md: 0 },
                          }}
                        >
                          {/* Divider - Mobile */}
                          <Box
                            sx={{
                              display: { xs: 'block', md: 'none' },
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                            }}
                          />
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="center"
                            width="100%"
                            spacing={0}
                          >
                            <Box sx={{ flex: 1 }}>
                              <Button
                                onClick={() => {
                                  navigate('/marks-card/imported-student-list/' + exam?.id);
                                }}
                                color="warning"
                                startIcon={<Details />}
                                fullWidth
                                sx={{ ...buttonStyle, width: { md: 'auto' } }}
                              >
                                Details
                              </Button>
                            </Box>

                            <Box
                              sx={{
                                display: { xs: 'none', md: 'flex' },
                                width: '1px',
                                height: { xs: 'auto', md: '24px' },
                                backgroundColor: 'rgba(0,0,0,0.2)',
                                mx: { xs: 0.5, md: 1.5 },
                                alignSelf: { xs: 'stretch', md: 'center' },
                              }}
                            />

                            <Box sx={{ flex: 1 }}>
                              <Button
                                fullWidth
                                onClick={() => {
                                  setImportExamId(exam.id);
                                  setImportExamModal(true);
                                }}
                                startIcon={<IconFileImport />}
                                sx={{ ...buttonStyle, width: { md: 'auto' } }}
                              >
                                Import
                              </Button>
                            </Box>
                          </Stack>

                          <Box
                            sx={{
                              display: { xs: 'none', md: 'block' },
                              width: '1px',
                              height: '24px',
                              backgroundColor: 'rgba(0,0,0,0.2)',
                              mx: 1.5,
                            }}
                          />

                          <Box
                            sx={{
                              display: { xs: 'block', md: 'none' },
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                            }}
                          />

                          {(access?.is_edit === '1' || access?.is_delete === '1') && (
                            <Stack
                              direction="row"
                              alignItems="center"
                              justifyContent="center"
                              width="100%"
                              spacing={0}
                            >
                              {access?.is_edit === '1' && (
                                <Box sx={{ flex: 1 }}>
                                  <Button
                                    onClick={() => {
                                      getDetailsForUpdate(exam.id);
                                    }}
                                    startIcon={<Edit />}
                                    color="success"
                                    aria-label="edit-button"
                                    fullWidth
                                    sx={{
                                      ...buttonStyle,
                                      width: { md: 'auto' },
                                    }}
                                  >
                                    Edit
                                  </Button>
                                </Box>
                              )}
                              {access?.is_edit === '1' && access?.is_delete === '1' && (
                                <Box
                                  sx={{
                                    display: { xs: 'none', md: 'flex' },
                                    width: '1px',
                                    height: { xs: 'none', md: '24px' },
                                    backgroundColor: 'rgba(0,0,0,0.2)',
                                    mx: { md: 1.5 },
                                    alignSelf: { xs: 'stretch', md: 'center' },
                                  }}
                                />
                              )}

                              {access?.is_delete === '1' && (
                                <Box sx={{ flex: 1 }}>
                                  <Button
                                    onClick={() => {
                                      setDetailsForDelete(exam?.id);
                                      setDeleteExamModal(true);
                                    }}
                                    color="error"
                                    startIcon={<Delete />}
                                    fullWidth
                                    sx={{
                                      ...buttonStyle,
                                      width: { md: 'auto' },
                                    }}
                                  >
                                    Delete
                                  </Button>
                                </Box>
                              )}
                            </Stack>
                          )}
                        </Box>
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Box>
              </Grid>
            );
          })}

          {/* No Data Message */}
          {fetchedExamDetails.length === 0 && !loading && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}
          {/* Add Modal */}
          <Modal
            open={addExamModal}
            onClose={() => {
              setAddExamModal(false);
            }}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                px: 2,
                py: 3,
                borderRadius: 2,
                maxWidth: 600,
                minWidth: 400,
                margin: 'auto',
                mt: 5,
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <form onSubmit={handleAddExam}>
                <Typography variant="h6" color="initial" mb={2}>
                  Create Exam
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <TextField fullWidth id="" name="examName" label="Enter Exam Name *" />
                  </Grid>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <TextField
                      fullWidth
                      id=""
                      type="month"
                      name="month"
                      defaultValue={new Date().toISOString().slice(0, 7)}
                      InputLabelProps={{ shrink: true }}
                      label="Select Month"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <TextField
                      fullWidth
                      type="date"
                      name="resultDate"
                      defaultValue={new Date().toISOString().slice(0, 10)}
                      label="Select Result Date"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <Stack direction={'row'} spacing={2} justifyContent={'end'} alignItems={'end'}>
                      <Button
                        variant="contained"
                        onClick={() => {
                          setAddExamModal(false);
                        }}
                        color="error"
                        startIcon={<Close />}
                      >
                        Close
                      </Button>
                      <Button variant="contained" type="submit" startIcon={<Add />}>
                        Create
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Modal>

          {/* Edit Modal */}
          <Modal
            open={editExamModal}
            onClose={() => {
              setEditExamModal(false);
            }}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                px: 2,
                py: 3,
                borderRadius: 2,
                maxWidth: 600,
                minWidth: 400,
                margin: 'auto',
                mt: 5,
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <form onSubmit={handleEditExam}>
                <input type="hidden" name="id" value={detailsForUpdate?.id} />
                <Typography variant="h6" color="initial" mb={2}>
                  Edit Exam
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <TextField
                      fullWidth
                      id=""
                      defaultValue={detailsForUpdate?.examName}
                      name="examName"
                      InputLabelProps={{ shrink: true }}
                      label="Enter Exam Name"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <TextField
                      fullWidth
                      id=""
                      type="month"
                      name="month"
                      defaultValue={detailsForUpdate?.month}
                      InputLabelProps={{ shrink: true }}
                      label="Select Month"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <TextField
                      fullWidth
                      type="date"
                      name="resultDate"
                      defaultValue={detailsForUpdate?.resultDate}
                      label="Select Result Date"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <Stack direction={'row'} spacing={2} justifyContent={'end'} alignItems={'end'}>
                      <Button
                        variant="contained"
                        onClick={() => {
                          setEditExamModal(false);
                        }}
                        color="error"
                        startIcon={<Close />}
                      >
                        Close
                      </Button>
                      <Button variant="contained" type="submit" startIcon={<Edit />}>
                        Update
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Modal>

          {/* Delete Modal */}
          <Modal
            open={deleteExamModal}
            onClose={() => {
              setDeleteExamModal(false);
            }}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
                borderRadius: 2,
                maxWidth: 600,
                minWidth: 400,
                margin: 'auto',
                mt: 5,
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <form onSubmit={handleDeleteExam}>
                <input type="hidden" name="id" value={detailsForDelete} />
                <Typography variant="h6" color="error">
                  Confirm Delete
                </Typography>
                <Typography variant="body1" fontWeight={'bold'} color="error">
                  Are you sure you want to delete this record?
                </Typography>
                <Typography variant="body1" mb={2} color="error">
                  Records once deleted cannot be recovered.
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <Stack direction={'row'} spacing={2} justifyContent={'end'} alignItems={'end'}>
                      <Button
                        onClick={() => {
                          setDeleteExamModal(false);
                        }}
                        color="success"
                        startIcon={<Close />}
                      >
                        Close
                      </Button>
                      <Button color="error" type="submit" startIcon={<Edit />}>
                        Delete
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Modal>

          {/* Import Modal */}
          <Modal
            open={importExamModal}
            onClose={() => {
              setImportExamModal(false);
              setImportExamId(null);
            }}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
                borderRadius: 2,
                maxWidth: 600,
                minWidth: 400,
                margin: 'auto',
                mt: 5,
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <form onSubmit={handleImportExam}>
                <Typography variant="h6" color="initial">
                  Confirm Delete
                  {/* <Tooltip title="Download Sample">
                    <IconButton sx={{ marginLeft: '0.5rem' }}>
                      <Download />
                    </IconButton>
                  </Tooltip> */}
                </Typography>
                <input type="hidden" name="examId" value={importExamId} />
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <TextField
                      fullWidth
                      name="file"
                      type="file"
                      margin="normal"
                      // onChange={handleFileChange}
                      inputProps={{ accept: '.csv' }} // Restrict file selection to CSV
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <Stack direction={'row'} spacing={2} justifyContent={'end'} alignItems={'end'}>
                      <Button
                        onClick={() => {
                          setImportExamModal(false);
                        }}
                        color="success"
                        startIcon={<Close />}
                      >
                        Close
                      </Button>
                      <Button type="submit" startIcon={<IconFileImport />}>
                        Import
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Modal>
        </Grid>
      )}
    </>
  );
}
