import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  CardContent,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Modal,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { Add, Delete, Edit } from '@mui/icons-material';
import BlankCard from '../../../../shared/BlankCard';
import { IconEdit, IconTrash } from '@tabler/icons';
import toast from 'react-hot-toast';
import { deleteBranchData, getBranchData } from '../../../../../api/branchData';
import { useNavigate } from 'react-router';
import empty_shopping_bag2 from 'src/assets/images/products/empty-shopping-bag2.gif';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../../api/apiCall';
import { CircularProgress, Skeleton } from '@mui/material';
import NoData from 'src/assets/NoData.jpg';


const mId = 8;
const sId = 1;

function BranchListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [pageSize] = useState(5);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [detailsModal, setDetailsModal] = useState(false);
  const [deleteRoleModal, setDeleteRoleModal] = useState(false);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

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
          // console.log("Intersected");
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
    fd.append('programType', 'getBranchDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      const response = await getBranchData(fd);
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
  }, [currentPage, searchQuery]);

  // Delete Role
  const handleDelete = async (id) => {
    const loadingId = toast.loading('Processing...');
    const fd = new FormData();
    fd.append('programType', 'deleteBranch');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('id', id.toString());
    const res = await deleteBranchData(fd); // Delete record

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setData([]);
      setCurrentPage(1);
      setHasMore(true);
      fetchSubjects(currentPage, '');
      setDeleteRoleModal(false);
    } else {
      toast.error(res.message);
    }
  };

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
        <Grid container spacing={1}>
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
                onClick={() => navigate('/branch/create-branch')}
              >
                Add
              </Button>
            )}
          </Box>

          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

          {data?.length === 0 && !loading ? (
            <Grid
              item
              display={'flex'}
              flexDirection={'column-reverse'}
              justifyContent={'center'}
              alignItems={'center'}
              size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
            >
              <img src={empty_shopping_bag2} alt="" height={350} />
              <h6>No Record</h6>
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
                  key={ele.id}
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
                    <Box
                      sx={{
                        backgroundColor: idx % 2 === 0 ? 'white' : '#ECF2FF',
                      }}
                    >
                      <CardContent>
                        <Stack
                          direction={'row'}
                          gap={1}
                          alignItems="center"
                          justifyContent={'space-between'}
                        >
                          <Stack direction={'column'} gap={1}>
                            <Stack
                              alignSelf={'left'}
                              direction={'row'}
                              alignItems={'center'}
                              gap={1}
                              marginBottom={1}
                              fontWeight={'600'}
                              fontSize={'1rem'}
                            >
                              {(page - 1) * pageSize + idx + 1}. {ele?.name}
                            </Stack>
                            <Stack
                              direction={'row'}
                              alignItems={'center'}
                              gap={1}
                              marginBottom={1}
                              fontWeight={'600'}
                              fontSize={'1rem'}
                            >
                              &nbsp;&nbsp;&nbsp;&nbsp; {ele?.branchHead}
                            </Stack>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Box>
                  </BlankCard>
                </Grid>
              );
            })
          )}

          {loading ? (
            <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography align="center">Loading...</Typography>
            </Grid>
          ) : data.length === 0 ? (
            <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems="center" justifyContent="center">
                <img
                  src={NoData}
                  alt="No Data"
                  style={{
                    width: '180px',
                    height: 'auto',
                    opacity: 0.8,
                  }}
                />
                <Typography mt={1} color="text.secondary">
                  No Data Found
                </Typography>
              </Stack>
            </Grid>
          ) : null}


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
                px: 2,
                py: 3,
                borderRadius: 2,
                width: 450,
                margin: 'auto',
                mt: 5,
                position: 'absolute',
                top: '45%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Typography id="modal-modal-title" variant="h6" component="h2">
                Branch Details
              </Typography>

              <Typography id="modal-modal-description" sx={{ mt: 2 }}>
                <Paper variant="outlined" sx={{ border: 'none' }}>
                  <TableContainer>
                    <Table>
                      <TableBody>
                        {selectedRow && (
                          <>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold', width: '40%' }}>
                                Branch Name
                              </TableCell>
                              <TableCell sx={{ width: '60%' }}>{selectedRow.name}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>School Name</TableCell>
                              <TableCell>{selectedRow.school_name}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Branch Principal</TableCell>
                              <TableCell>{selectedRow.branchHead}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Branch Trust</TableCell>
                              <TableCell>{selectedRow.branchTrust}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
                              <TableCell>{selectedRow.email}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Mobile No</TableCell>
                              <TableCell>{selectedRow.mobileno}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Currency</TableCell>
                              <TableCell>{selectedRow.currency}</TableCell>
                            </TableRow>

                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>City</TableCell>
                              <TableCell>{selectedRow.city}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>State</TableCell>
                              <TableCell>{selectedRow.state}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 'bold' }}>Address</TableCell>
                              <TableCell>{selectedRow.address}</TableCell>
                            </TableRow>
                          </>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              </Typography>

              {/* Buttons */}
              <Stack mt={3} direction={'row'} gap={2}>
                {access?.is_delete === '1' && (
                  <Button
                    fullWidth
                    onClick={() => {
                      setDeleteItem(selectedRow?.id);
                      setDeleteRoleModal(true);
                      setDetailsModal(false);
                    }}
                    startIcon={<IconTrash width={18} />}
                    variant="contained"
                    color="error"
                  >
                    Delete
                  </Button>
                )}
                {access?.is_edit === '1' && (
                  <Button
                    fullWidth
                    onClick={() => {
                      setDeleteRoleModal(false);
                      navigate(`/branch/edit-branch/${selectedRow?.id}`);
                      setSelectedRow(null);
                    }}
                    startIcon={<IconEdit width={18} />}
                    variant="contained"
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
                width: 400,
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

export default BranchListPage;
