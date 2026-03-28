import React, { useCallback, useEffect, useRef, useState } from 'react';
import NoData from 'src/assets/NoData.jpg';
import {
  Box,
  Button,
  CardContent,
  Chip,
  Grid2 as Grid,
  Stack,
  TextField,
  Typography,
  IconButton,
  Modal,
  Backdrop,
  Fade,
  Table,
  TableRow,
  TableCell,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Add,
  Close,
  ControlPointDuplicate,
  CropOriginal,
  Delete,
  Edit,
  Update,
} from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import BlankCard from '../../../../shared/BlankCard';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';

const mId = 9;
const sId = 1;

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 'fit-content',
  maxWidth: '90vw',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 2,
};

function TCPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [data, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [hasMore, setHasMore] = useState(true);
  const [selectedRow, setSelectedRow] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [access, setAccess] = useState({});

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

  const lastSubjectRef = useCallback(
    (node) => {
      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function fetchTCData(page = 1, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      const response = await hitApi('certificate/transferCertificate', 'getTcIssuedDetails', fd);
      if (response.data && Array.isArray(response.data)) {
        setData((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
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
    fetchTCData(currentPage, searchQuery);
  }, [currentPage, searchQuery]);

  function formatDate(date = '') {
    return date.split('-').reverse().join('-');
  }

  async function handleDeleteCertificate() {
    const fd = new FormData();
    fd.append('id', selectedRow);
    const res = await hitApi('certificate/transferCertificate', 'deleteTc', fd);

    if (res.success) {
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  return (
    <>
      {/* No Permission */}
      {access?.is_view === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'} p={2}>
            <img src={accessDenied} alt="" style={{ maxWidth: '100%', height: 'auto' }} />
            <Typography
              variant="h1"
              color="error"
              textAlign="center"
              fontSize={{ xs: '1.5rem', md: '2rem' }}
            >
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}

      {/* Page Content */}
      {access?.is_view === '1' && (
        <Grid container spacing={1}>
          {/* Search + Add Button */}
          <Grid size={{ xs: 12 }} sx={{ mb: 2 }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              alignItems={{ xs: 'stretch', md: 'center' }}
              justifyContent="space-between"
            >
              <TextField
                onChange={(e) => {
                  setData([]);
                  setHasMore(true);
                  setCurrentPage(1);
                  setSearchQuery(e.target.value);
                }}
                placeholder="Search"
                fullWidth={isMobile}
                size={isMobile ? 'small' : 'medium'}
              />
              {access?.is_add === '1' && (
                <Button
                  startIcon={<Add />}
                  variant="contained"
                  color="primary"
                  onClick={() => navigate('/certificates/add-transfer-certificate')}
                  fullWidth={isMobile}
                  size={isMobile ? 'small' : 'medium'}
                >
                  New TC
                </Button>
              )}
            </Stack>
          </Grid>

          {/* Data List */}
          {data?.map((certificate, idx) => (
            <Grid
              ref={idx === data.length - 1 ? lastSubjectRef : null}
              key={idx}
              size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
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
                <Stack
                  sx={{ backgroundColor: idx % 2 !== 0 ? '#ecf2ff' : 'white' }}
                  direction={{ xs: 'column', md: 'row' }}
                  gap={1}
                  alignItems={{ xs: 'flex-start', md: 'center' }}
                  p={{ xs: 1, md: 1.5 }}
                  justifyContent={'space-between'}
                >
                  {/* Content */}
                  <Box sx={{ flex: 1, width: '100%' }}>
                    {isMobile ? (
                      <Stack spacing={1}>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                          <Typography variant="body1" fontWeight="bold" color="#000">
                            {certificate?.tcNumber}. {certificate?.studentName}
                          </Typography>
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          Class: {certificate?.className}
                        </Typography>
                        <Typography variant="body2" color="#000">
                          <strong>Father:</strong> {certificate?.father_name}
                        </Typography>
                        <Typography variant="body2" color="#000">
                          <strong>Mobile:</strong> {certificate?.mobileno}
                        </Typography>
                        <Typography variant="body2" color="#000">
                          <strong>App Date:</strong> {formatDate(certificate?.tcApplicationDate)}
                        </Typography>
                        <Typography variant="body2" color="#000">
                          <strong>Issue Date:</strong> {formatDate(certificate?.tcIssuedDate)}
                        </Typography>
                      </Stack>
                    ) : (
                      <Table sx={{ borderCollapse: 'collapse' }}>
                        <TableRow sx={{ borderBottom: '0' }}>
                          <TableCell sx={{ border: 'none', p: 0, width: '6ch' }} rowSpan={2}>
                            <Typography variant="body1" color="#000">
                              {certificate?.tcNumber}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ border: 'none', p: 0 }} colSpan={2}>
                            <Typography variant="body1" fontWeight={'bold'} color="#000">
                              {certificate?.studentName} <small>( {certificate?.className} )</small>
                            </Typography>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ border: 'none', p: 0 }}>
                            <Typography variant="body1" color="#000">
                              Father Name: <strong>{certificate?.father_name}</strong>
                            </Typography>
                            <Typography variant="body1" color="#000">
                              Mobile: {certificate?.mobileno}
                            </Typography>
                            <Typography variant="body1" color="#000">
                              Application Date: {formatDate(certificate?.tcApplicationDate)}
                            </Typography>
                            <Typography variant="body1" color="#000">
                              Certificate Issue Date: {formatDate(certificate?.tcIssuedDate)}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </Table>
                    )}
                  </Box>

                  {/* Actions */}
                  <Stack
                    direction={{ xs: 'column', sm: 'row', md: 'row' }}
                    gap={1}
                    alignItems={{ xs: 'stretch', md: 'center' }}
                    width={isMobile ? '100%' : 'auto'}
                  >
                    <Button
                      color="success"
                      onClick={() =>
                        navigate(`/certificate/${certificate.id}`, {
                          state: { type: 'Original' },
                        })
                      }
                      startIcon={<CropOriginal />}
                      fullWidth={isMobile}
                      size={isMobile ? 'small' : 'medium'}
                    >
                      Original
                    </Button>
                    <Button
                      color="warning"
                      onClick={() =>
                        navigate(`/certificate/${certificate.id}`, {
                          state: { type: 'Duplicate' },
                        })
                      }
                      startIcon={<ControlPointDuplicate />}
                      fullWidth={isMobile}
                      size={isMobile ? 'small' : 'medium'}
                    >
                      Duplicate
                    </Button>
                    {access?.is_edit === '1' && (
                      <IconButton
                        color="primary"
                        onClick={() =>
                          navigate('/certificates/edit-transfer-certificate/' + certificate?.id)
                        }
                        sx={{
                          alignSelf: isMobile ? 'center' : 'flex-start',
                          width: isMobile ? '100%' : 'auto',
                          border: isMobile ? '1px solid' : 'none',
                          borderRadius: isMobile ? 1 : '50%',
                        }}
                        size={isMobile ? 'small' : 'medium'}
                      >
                        <Edit />
                        {isMobile && <Typography variant="body2" sx={{ ml: 1 }}>Edit</Typography>}
                      </IconButton>
                    )}
                  </Stack>
                </Stack>
              </BlankCard>
            </Grid>
          ))}

          {/* No Data Image */}
          {data.length === 0 && !loading && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'} p={2}>
                <img
                  src={NoData}
                  alt=""
                  style={{
                    maxWidth: '100%',
                    height: 'auto',
                    width: isMobile ? '280px' : '350px',
                  }}
                />
                <Typography
                  variant="h1"
                  color="initial"
                  textAlign="center"
                  fontSize={{ xs: '1.5rem', md: '2rem' }}
                >
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}

          {/* Loading Message */}
          {loading && (
            <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography align="center" variant="body1">
                Loading...
              </Typography>
            </Grid>
          )}

          {/* Delete Modal */}
          <Modal
            aria-labelledby="confirm-modal-title"
            aria-describedby="confirm-modal-description"
            open={showDeleteModal}
            onClose={(event, reason) => {
              if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') {
                setShowDeleteModal(false);
                setSelectedRow(null);
              }
            }}
            closeAfterTransition
            slots={{ backdrop: Backdrop }}
            slotProps={{
              backdrop: {
                timeout: 500,
              },
            }}
          >
            <Fade in={showDeleteModal}>
              <Box sx={style}>
                <Typography
                  color="error"
                  mb={1}
                  id="confirm-revert-modal-title"
                  variant="h6"
                  component="h6"
                >
                  Confirm Revert?
                </Typography>
                <Typography variant="body1" color="error">
                  Do you want to revert the payment of
                </Typography>

                <Stack direction={'row'} spacing={1} justifyContent="flex-end" mt={2}>
                  <Button
                    onClick={() => {
                      setShowDeleteModal(false);
                      setSelectedRow(null);
                    }}
                    variant="outlined"
                    startIcon={<Close />}
                    size={isMobile ? "small" : "medium"}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleDeleteCertificate}
                    variant="outlined"
                    color="error"
                    startIcon={<Delete />}
                    size={isMobile ? "small" : "medium"}
                  >
                    Revert
                  </Button>
                </Stack>
              </Box>
            </Fade>
          </Modal>
        </Grid>
      )}
    </>
  );
}

export default TCPage;