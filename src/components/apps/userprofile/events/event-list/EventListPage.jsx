import React, { useCallback, useEffect, useRef, useState } from 'react';
import NoData from 'src/assets/NoData.jpg';
import {
  Box,
  Button,
  CardContent,
  Grid2 as Grid,
  Modal,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import BlankCard from '../../../../shared/BlankCard';
import { IconEdit, IconTrash } from '@tabler/icons';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router';
import empty_shopping_bag2 from 'src/assets/images/products/empty-shopping-bag2.gif';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';

const mId = 10;
const sId = 1;

function EventListPage() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const observer = useRef(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const itemsPerPage = 10;
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [detailsModal, setDetailsModal] = useState(false);
  const [deleteRoleModal, setDeleteRoleModal] = useState(false);

  console.log(selectedRow);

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

  const lastSubjectRef = useCallback(
    (node) => {
      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          console.log('Intersecting!');
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function fetchSubjects(page, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    // fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    try {
      const response = await hitApi('events/events', 'getEventDetails', fd);
      // console.log(response);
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
    fetchSubjects(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

  // Delete Role
  const handleDelete = async (id) => {
    const loadingId = toast.loading('Processing...');
    const fd = new FormData();
    fd.append('id', id.toString());

    const res = await hitApi('events/events', 'deleteEvent', fd); // Delete record

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setHasMore(true);
      setData([]);
      setCurrentPage(1);
      fetchSubjects(1, '');
      setDeleteRoleModal(false);
    } else {
      toast.error(res.message);
    }
  };

  const dateFormatter = (dateValue) => dateValue?.split('-').reverse().join('-');

  const textSpacer = (textValue) => textValue?.split(',').join(', ');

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
            onChange={(e) => {
              setHasMore(true);
              setCurrentPage(1);
              setSearchQuery(e.target.value);
            }}
            placeholder="Search"
            aria-label="Favorites"
          />
          <Box ml="auto">
            {access?.is_add === '1' && (
              <Button
                startIcon={<Add />}
                variant="contained"
                color="primary"
                onClick={() => navigate('/events/events-create')}
              >
                Add
              </Button>
            )}
          </Box>
          {data?.length === 0 && !loading ? (
            <Grid
              item
              display={'flex'}
              flexDirection={'column'}
              justifyContent={'center'}
              alignItems={'center'}
              size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
              sx={{ mt: 3 }}
            >
              <img src={NoData} alt="No Data" style={{ maxWidth: 400, height: 'auto' }} />
            </Grid>
          ) : (
            data?.map((ele, idx) => {
              return (
                <Grid
                  ref={idx === data.length - 1 ? lastSubjectRef : null}
                  onClick={() => {
                    setSelectedRow(ele);
                    setDetailsModal(true);
                  }}
                  key={idx}
                  size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
                  sx={{
                    '&:hover': {
                      backgroundColor: '#f0f0f0',
                      cursor: 'pointer',
                      transform: 'scale(1.02)',
                      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <BlankCard>
                    <CardContent>
                      <Stack direction={'row'} gap={1} alignItems="center">
                        <Stack direction={'column'} gap={1}>
                          <img src={ele?.image} alt="" width={100} />
                        </Stack>
                        <Stack direction={'column'} gap={1}>
                          <Stack>
                            <strong>{ele?.event_title}</strong>
                          </Stack>
                          <Stack>
                            {dateFormatter(ele?.start_date)} to {dateFormatter(ele?.end_date)}
                          </Stack>
                          <Stack>{ele?.branchName}</Stack>
                        </Stack>
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Grid>
              );
            })
          )}

          {loading && (
            <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography align="center">Loading...</Typography>
            </Grid>
          )}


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
                // maxWidth: 600,
                margin: 'auto',
                mt: 5,
                position: 'absolute',
                top: '45%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Typography id="modal-modal-title" variant="h6" component="h2">
                Record Details
              </Typography>

              {/* <Typography id="modal-modal-description" sx={{ mt: 2 }}> */}
              <Paper variant="outlined" sx={{ border: 'none' }}>
                <TableContainer>
                  <Table>
                    <TableBody>
                      {
                        <>
                          <TableRow>
                            <TableCell
                              sx={{
                                borderBottom: 'none',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'flex-start', // Align image to the top
                                paddingTop: '10px', // Optional spacing at the top
                              }}
                              colSpan={2}
                            >
                              <img src={selectedRow?.image} alt="" width={'100'} />
                            </TableCell>
                            <TableCell
                              sx={{ fontWeight: 'bold', width: '40%', borderBottom: 'none' }}
                            >
                              <TableRow>
                                <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none' }}>
                                  Event Title
                                </TableCell>
                                <TableCell sx={{ borderBottom: 'none' }}>
                                  {selectedRow?.event_title}
                                </TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none' }}>
                                  Event Type
                                </TableCell>
                                <TableCell sx={{ borderBottom: 'none' }}>
                                  {selectedRow?.eventType}
                                </TableCell>
                              </TableRow>
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold', width: '40%' }}>
                              Branch Name
                            </TableCell>
                            <TableCell sx={{ width: '60%' }}>{selectedRow?.branchName}</TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Start Date</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>
                              {dateFormatter(selectedRow?.start_date)}
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>End Date</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>
                              {dateFormatter(selectedRow?.end_date)}
                            </TableCell>
                          </TableRow>

                          {Array.isArray(selectedRow?.target) ? (
                            <>
                              <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>Class(s)</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  {/* {textSpacer(selectedRow?.classNames)} */}
                                  {selectedRow?.target.map((ele) => ele.class_name).join(',')}
                                </TableCell>
                              </TableRow>

                              <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>Section(s)</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  {/* {textSpacer(selectedRow?.sectionNames)} */}
                                  {selectedRow?.target.map((ele) => ele.section_name).join(', ') ??
                                    '---'}
                                </TableCell>
                              </TableRow>
                            </>
                          ) : (
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Audience</TableCell>
                              <TableCell sx={{ fontWeight: 'bold' }}>
                                {/* {textSpacer(selectedRow?.sectionNames)} */}
                                {selectedRow?.target}
                              </TableCell>
                            </TableRow>
                          )}

                          <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Remark(s)</TableCell>
                            <TableCell>
                              <div dangerouslySetInnerHTML={{ __html: selectedRow?.remark }} />
                            </TableCell>
                          </TableRow>

                          {/* <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Created By</TableCell>
                            <TableCell>{selectedRow?.createdByName}</TableCell>
                          </TableRow> */}
                        </>
                      }
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
              {/* </Typography> */}

              {/* Buttons */}
              <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
                {access?.is_delete === '1' && (
                  <Button
                    onClick={() => {
                      setDeleteItem(selectedRow?.id);
                      setDeleteRoleModal(true);
                      setDetailsModal(false);
                    }}
                    startIcon={<IconTrash width={18} />}
                    variant="text"
                    color="error"
                  >
                    Delete
                  </Button>
                )}
                {access?.is_edit === '1' && (
                  <Button
                    onClick={() => {
                      setDeleteRoleModal(false);
                      navigate(`/events/events-edit/${selectedRow?.event_id}`);
                      setSelectedRow(null);
                    }}
                    startIcon={<IconEdit width={18} />}
                    variant="text"
                  >
                    Edit
                  </Button>
                )}
              </Stack>
            </Box>
          </Modal>
          {/* Delete Modal */}
          <Modal
            open={deleteRoleModal}
            onClose={() => {
              setDeleteRoleModal(false);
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
                    setDeleteRoleModal(false);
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

export default EventListPage;
