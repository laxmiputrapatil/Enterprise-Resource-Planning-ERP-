import {
  Box,
  Button,
  CardContent,
  Grid2 as Grid,
  Modal,
  Stack,
  Typography,
  TextField,
} from '@mui/material';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { Add, Delete, Edit } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import BlankCard from '../../../../shared/BlankCard';
import FeeDetailsTable from './FeeDetailsTable';
import { IconTrash } from '@tabler/icons';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 11;
const sId = 2;

const pageSize = 0; // Number of items per request

function FeesGroupPage() {
  const navigate = useNavigate();
  const [storedBranch] = useState(localStorage.getItem('currentBranchId') || '');
  const [data, setData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [detailsModal, setDetailsModal] = useState(false);
  const [deleteFeeGroupModal, setDeleteFeeGroupModal] = useState(false);
  const containerRef = useRef(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const observer = useRef(null); // Ref for infinite scroll observer
  const itemsPerPage = 10;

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

  async function handleDelete(deleteItem) {
    const fd = new FormData();
    fd.append('id', deleteItem);
    const res = await hitApi('studentAccounting/feesGroup', 'deleteFeesGroup', fd);
    //
    if (res.success) {
      toast.success(res.message);
      // Clear existing data, reset page & trigger re-fetch
      setData([]);
      setHasMore(true);
      setPage(1);
      fetchStudents('1', '', storedBranch);
      setDeleteFeeGroupModal(false);
    } else {
      toast.error(res.message);
      setDeleteFeeGroupModal(false);
    }
  }

  async function fetchStudents(page, query, storedBranch) {
    if (!hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('branch', storedBranch); // Replace with actual branch value
    try {
      const response = await hitApi('studentAccounting/feesGroup', 'getFeesGroupDetails', fd);
      console.log('API Response:', response);
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        setData((prevStudents) => [...prevStudents, ...response.data]);
        setHasMore(response.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudents(page, searchTerm, storedBranch);
  }, [page, searchTerm, storedBranch, hasMore]);

  // Infinite Scroll Observer
  const lastStudentRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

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
        <Grid container spacing={3}>
          <TextField
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => {
              setData([]);
              setHasMore(true);
              setPage(1);
              setSearchTerm(e.target.value);
            }}
          />{' '}
          <Box ml="auto">
            {access?.is_add === '1' && (
              <Button
                startIcon={<Add />}
                variant="contained"
                color="primary"
                onClick={() => navigate('/student-accounting/add-fees-group')}
              >
                Add
              </Button>
            )}
          </Box>
          {data?.map((dept, idx) => {
            return (
              <Grid
                item
                onClick={() => {
                  setDetailsModal(true);
                  setSelectedRow(dept);
                }}
                ref={idx === data.length - 1 ? lastStudentRef : null}
                key={idx}
                sx={{
                  '&:hover': {
                    backgroundColor: '#f0f0f0',
                    cursor: 'pointer',
                    transform: 'scale(1.02)',
                    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                  },
                  transition: 'all 0.2s ease',
                }}
                size={{ xs: 12, md: 12, lg: 12 }}
              >
                <BlankCard>
                  <Box
                    sx={{
                      backgroundColor: idx % 2 === 0 ? 'white' : '#ECF2FF',
                    }}
                  >
                    <CardContent
                      sx={{
                        pt: { xs: '20px', sm: '24px', lg: '24px' }, // 10px padding-top only on xs
                        pr: { xs: '20px', sm: '24px', lg: '24px' }, // same for right
                        pb: { xs: '5px !important', sm: '24px', lg: '24px !important' }, // override padding-bottom on xs only
                        pl: { xs: '20px', sm: '24px', lg: '24px' }, // same for left
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        gap={2}
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        flexWrap="wrap"
                      >
                        <Box display="flex" flexDirection="column" gap={0.5} minWidth={0}>
                          <Box
                            display="flex"
                            alignItems="center"
                            gap={2}
                            flexWrap="wrap"
                            minWidth={0}
                          >
                            <Typography
                              variant="h6"
                              noWrap
                              sx={{
                                maxWidth: { xs: '100%', sm: 200 },
                                textOverflow: 'ellipsis',
                                overflow: 'hidden',
                              }}
                            >
                              {(page - 1) * pageSize + idx + 1}. {dept?.groupName}
                            </Typography>
                          </Box>
                          <Typography
                            variant="caption"
                            // noWrap
                            sx={{
                              maxWidth: { xs: '100%', sm: 300 },
                              textOverflow: 'ellipsis',
                              overflow: 'hidden',
                              color: 'text.secondary',
                            }}
                            direction={'row'}
                            alignItems={'center'}
                            gap={1}
                            marginBottom={1}
                          >
                            {dept?.branchName}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            width: '100%',
                            height: '1px',
                            backgroundColor: 'rgba(0, 0, 0, 0.12)',
                            display: { xs: 'block', sm: 'none' }, // only on mobile
                            mb: -3, // small margin below line, so buttons aren’t too close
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
                            {access?.is_edit === '1' && (
                              <Box
                                sx={{
                                  width: { xs: '50%', sm: 'auto' },
                                  display: 'flex',
                                  justifyContent: { xs: 'center', sm: 'flex-end' },
                                }}
                              >
                                <Button
                                  sx={buttonStyle}
                                  fullWidth
                                  color="primary"
                                  onClick={() => {
                                    navigate('/student-accounting/edit-fees-group/' + dept?.id);
                                  }}
                                  startIcon={<Edit />}
                                >
                                  Edit
                                </Button>
                              </Box>
                            )}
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
                            {access?.is_delete === '1' && (
                              <Box
                                sx={{
                                  width: { xs: '50%', sm: 'auto' },
                                  display: 'flex',
                                  justifyContent: { xs: 'center', sm: 'flex-end' },
                                }}
                              >
                                <Button
                                  sx={buttonStyle}
                                  fullWidth
                                  color="error"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteItem(dept?.id);
                                    setSelectedRow(dept);
                                    setDetailsModal(false);
                                    setDeleteFeeGroupModal(true);
                                  }}
                                  startIcon={<Delete />}
                                >
                                  Delete
                                </Button>
                              </Box>
                            )}
                          </Box>
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Box>
                </BlankCard>
              </Grid>
            );
          })}
          {/* No Data Message */}
          { !loading && data.length === 0 && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}
          {/* </Grid> */}
          {loading && <Typography variant="p">Loading more...</Typography>}
          {/* Details Modal */}
          <Modal
            open={detailsModal}
            onClose={() => {
              setDetailsModal(false);
              setSelectedRow(null);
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
                maxWidth: 1000,
                margin: 'auto',
                mt: 5,
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <FeeDetailsTable data={selectedRow} />
              <Stack direction={'row'} gap={2} justifyContent={'end'}>
                <Button
                  onClick={() => {
                    setDetailsModal(false);
                    setSelectedRow(null);
                  }}
                  variant="text"
                >
                  Cancel
                </Button>
                {access?.is_delete === '1' && (
                  <Button
                    onClick={() => {
                      // console.log(selectedRow?.id);
                      console.log('khgfvjhvj');
                      setDeleteItem(selectedRow?.id);
                      setDeleteFeeGroupModal(true);
                      setDetailsModal(false);
                    }}
                    startIcon={<IconTrash width={18} />}
                    variant="text"
                    color="error"
                  >
                    Delete
                  </Button>
                )}
              </Stack>
            </Box>
          </Modal>
          {/* Delete Modal */}
          <Modal
            open={deleteFeeGroupModal}
            onClose={() => {
              setDeleteFeeGroupModal(false);
              setDeleteItem(null);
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
                margin: 'auto',
                mt: 5,
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Typography id="modal-modal-title" variant="h6" component="h2">
                Delete Record
              </Typography>
              <Typography id="modal-modal-description" sx={{ mt: 2 }}>
                Are you sure you want to delete this record? This action cannot be reverted.
              </Typography>
              <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
                <Button
                  onClick={() => {
                    setDeleteFeeGroupModal(false);
                    setDeleteItem(null);
                  }}
                  variant="text"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDelete(deleteItem)}
                  startIcon={<IconTrash width={18} />}
                  variant="text"
                  color="error"
                >
                  Delete
                </Button>
              </Stack>
            </Box>
          </Modal>
        </Grid>
      )}
    </>
  );
}

export default FeesGroupPage;
