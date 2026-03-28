import {
  Box,
  Button,
  CardContent,
  Chip,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Modal,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getBranchData } from '../../../../../api/branchData';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { Add, Cancel, Delete, Edit } from '@mui/icons-material';
import { IconTrash } from '@tabler/icons';
import { hitApi } from '../../../../../api/apiCall';
import BlankCard from '../../../../shared/BlankCard';
import toast from 'react-hot-toast';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 12;
const sId = 5;

const expenseType = [
  {
    id: 'expense',
    name: 'Expense',
  },
  {
    id: 'income',
    name: 'Income',
  },
];

function VoucherHeadPage() {
  const [data, setData] = useState([]);
  const [page] = useState(1);
  const [pageSize] = useState(5);
  const [selectedRow, setSelectedRow] = useState(null);
  const [reloadData, setReloadData] = useState(false);
  const [deleteVoucherHeadModal, setDeleteVoucherHeadModal] = useState(false);
  const [addVoucherHeadModal, setAddVoucherHeadModal] = useState(false);
  const [editDeptModal, setEditDeptModal] = useState(false);
  const [FetchedBranchList, setFetchedBranchList] = useState(null);
  const [editDataRes1, setEditDataRes1] = useState(null);

  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

  async function fetchSubjects(page, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      // const response = await getBranchData(fd);
      const response = await hitApi('officeAccounting/voucherHead', 'getVoucherHeadDetails', fd);
      //   console.log(response);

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

  // Initial Loading Of Data
  async function getBranchList() {
    const fd2 = new FormData();
    fd2.append('programType', 'getBranchDetailsAll');
    fd2.append('authToken', localStorage.getItem('authToken') || '');
    const res = await getBranchData(fd2);
    setFetchedBranchList(res.data);
  }

  useEffect(() => {
    getBranchList();
  }, []);

  //   async function fetchUsers(page, pageSize, searchQuery) {
  //     setLoading(true);
  //     const fd = new FormData();
  //     fd.append('programType', 'getReferenceDetails');
  //     fd.append('authToken', localStorage.getItem('authToken') || '');
  //     fd.append('page', page.toString());
  //     fd.append('pageSize', pageSize.toString());
  //     fd.append('searchTerm', searchQuery);
  //     const res = await hitApi('officeAccounting/voucherHead', 'getVoucherHeadDetails', fd);
  //     //

  //     if (res.success) {
  //       setData(res.data);
  //       setTotal(res.totalPages);
  //     } else {
  //       console.error('Error fetching data:', error);
  //       setLoading(false);
  //     }
  //   }

  //   useEffect(() => {
  //     fetchUsers(page, pageSize, searchQuery);
  //   }, [page, pageSize, searchQuery, reloadData]);

  // Delete Department

  const handleDelete = async (id) => {
    const loadingId = toast.loading('Processing...');
    const fd = new FormData();
    fd.append('id', id?.toString());
    const res = await hitApi('officeAccounting/voucherHead', 'deleteVoucherHead', fd);
    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setHasMore(true);
      setCurrentPage(1);
      fetchSubjects(page, '');
      setDeleteVoucherHeadModal(false);
    } else {
      toast.error(res.message);
    }
  };

  // Add Dept
  async function handleAddVoucherHead(e) {
    e.preventDefault();
    const loadingId = toast.loading('Adding...');
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v))

    const res = await hitApi('officeAccounting/voucherHead', 'addVoucherHead', fd);

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setHasMore(true);
      setCurrentPage(1);
      fetchSubjects(page, '');
      setAddVoucherHeadModal(false);
    } else {
      if (res.messages?.length > 0) {
        res.messages.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
        setAddVoucherHeadModal(false);
      }
    }
  }
  // Edit Res 1
  async function handleEditVoucherHeadRes1(id) {
    const fd = new FormData();
    fd.append('id', id);
    const res = await hitApi('officeAccounting/voucherHead', 'getDetailsForUpdate', fd);
    setEditDataRes1(res.data[0]);
    setEditDeptModal(true);
  }

  async function handleEditVoucherHead(e) {
    e.preventDefault();
    setEditDeptModal(false);
    const loadingAlert = toast.loading('Updating...');
    const fd = new FormData(e.target);
    const res = await hitApi('officeAccounting/voucherHead', 'updateVoucherHead', fd);
    //

    toast.dismiss(loadingAlert);
    if (res.success) {
      toast.success(res.message);
      setHasMore(true);
      setCurrentPage(1);
      fetchSubjects(page, '');
      setEditDeptModal(false);
    } else {
      if (res.messages?.length > 0) {
        res.messages.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
        setEditDeptModal(false);
      }
      setReloadData((prev) => !prev);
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
        <Grid container spacing={1}>
          <TextField
            size="small"
            onChange={(e) => {
              setData([]);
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
                onClick={() => setAddVoucherHeadModal(true)}
              >
                Add
              </Button>
            )}
          </Box>
          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          {data?.map((voucherHead, idx) => {
            return (
              <Grid
                ref={idx === data.length - 1 ? lastSubjectRef : null}
                key={voucherHead.id}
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
                    >
                      <CardContent
                        sx={{
                          pt: { xs: '20px', sm: '24px', lg: '24px' },
                          pr: { xs: '20px', sm: '24px', lg: '24px' },
                          pb: { xs: '5px !important', sm: '24px', lg: '24px !important' },
                          pl: { xs: '20px', sm: '24px', lg: '24px' },
                        }}
                      >
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          gap={2}
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                          flexWrap="wrap"
                        >
                          <Stack direction="column" gap={1}>
                            <Stack
                              direction="row"
                              alignItems="center"
                              gap={1}
                              fontWeight="600"
                              fontSize="1rem"
                              marginBottom={1}
                            >
                              {(page - 1) * pageSize + idx + 1}. {voucherHead?.name}{' '}
                              <Chip
                                size="small"
                                color={voucherHead?.type === 'expense' ? 'error' : 'success'}
                                label={voucherHead?.type}
                              />
                            </Stack>
                            <Stack
                              direction="row"
                              alignItems="center"
                              gap={1}
                              fontWeight="600"
                              fontSize="1rem"
                              marginBottom={1}
                            >
                              {voucherHead?.branchName}
                            </Stack>
                          </Stack>

                          {/* Buttons in row on sm+, below content on xs */}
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
                              mt: { xs: 0, sm: 0 },
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                width: { xs: '100%', sm: 'auto' },
                                justifyContent: { xs: 'space-between', sm: 'unset' },
                                alignItems: 'center',
                                flexDirection: { xs: 'row', sm: 'row' },
                                mt: { xs: 3, sm: 0 }, // ✅ Add this line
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
                                    color="primary"
                                    onClick={() => handleEditVoucherHeadRes1(voucherHead?.id)}
                                    startIcon={<Edit />}
                                    fullWidth={true}
                                    sx={buttonStyle}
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
                                    color="error"
                                    onClick={() => {
                                      setSelectedRow(voucherHead);
                                      setDeleteVoucherHeadModal(true);
                                    }}
                                    startIcon={<Delete />}
                                    fullWidth={true}
                                    sx={buttonStyle}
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
                </Box>
              </Grid>
            );
          })}
          {/* No Data Message */}
          {data.length === 0 && !loading && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}
          {/* Delete Modal */}
          <Modal
            open={deleteVoucherHeadModal}
            onClose={() => {
              setDeleteVoucherHeadModal(false);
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
                    setDeleteVoucherHeadModal(false);
                    setSelectedRow(null);
                  }}
                  variant="text"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDelete(selectedRow?.id)}
                  startIcon={<IconTrash width={18} />}
                  variant="text"
                  color="error"
                >
                  Delete
                </Button>
              </Stack>
            </Box>
          </Modal>
          {/* Add Modal */}
          <Modal
            open={addVoucherHeadModal}
            onClose={() => {
              setAddVoucherHeadModal(false);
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
                width: 400,
                margin: 'auto',
                mt: 5,
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Typography marginBottom={2} id="modal-modal-title" variant="h6" component="h2">
                Add Voucher Head
              </Typography>
              <form onSubmit={handleAddVoucherHead}>
                <Grid container spacing={3}>
                  {/* Branch */}
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <FormControl fullWidth margin="">
                      <InputLabel id="genderLabel">Branch *</InputLabel>
                      <Select
                        labelId="genderLabel"
                        label="Branch *"
                        name="branch"
                        sx={{
                          '& .MuiSelect-select': {
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: 'block',
                            maxWidth: '100%',
                          },
                        }}
                      >
                        {FetchedBranchList?.map((branch) => (
                          <MenuItem
                            key={branch.id}
                            value={branch.id}
                            sx={{
                              whiteSpace: 'normal', // allows wrapping
                              wordBreak: 'break-word', // breaks very long words
                            }}
                          >
                            {branch.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  {/* Name */}
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <TextField
                      fullWidth
                      margin="normal"
                      name="name"
                      label="Name *"
                      variant="outlined"
                    />
                  </Grid>
                  {/* Type */}
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <FormControl fullWidth margin="">
                      <InputLabel id="genderLabel">Type *</InputLabel>
                      <Select labelId="genderLabel" label="Type *" name="type">
                        {expenseType?.map((type) => {
                          return (
                            <MenuItem key={type.id} value={type.id}>
                              {type.name}
                            </MenuItem>
                          );
                        })}
                      </Select>
                    </FormControl>
                  </Grid>
                  {/* Actions */}
                  <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                    <Stack marginTop={2} direction={'row'} gap={2} justifyContent={'flex-end'}>
                      <Button
                        startIcon={<Cancel />}
                        variant="contained"
                        color="error"
                        onClick={() => {
                          setAddVoucherHeadModal(false);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" variant="contained" startIcon={<Add />}>
                        Create Voucher Head
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Modal>
          {/* Edit Modal */}
          {editDataRes1 && (
            <Modal
              open={editDeptModal}
              onClose={() => {
                setEditDeptModal(false);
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
                  maxWidth: 400,
                  margin: 'auto',
                  mt: 5,
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <Typography marginBottom={2} id="modal-modal-title" variant="h6" component="h2">
                  Edit Record
                </Typography>
                <form onSubmit={handleEditVoucherHead}>
                  <Grid container spacing={3}>
                    <input type="hidden" name="id" value={editDataRes1?.id} />
                    {/* Branch */}
                    <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                      <FormControl fullWidth margin="">
                        <InputLabel id="genderLabel">Branch *</InputLabel>
                        <Select
                          labelId="genderLabel"
                          label="Branch *"
                          defaultValue={editDataRes1?.branch_id}
                          name="branch"
                        >
                          {FetchedBranchList?.map((branch) => {
                            return (
                              <MenuItem key={branch.id} value={branch.id}>
                                {branch.name}
                              </MenuItem>
                            );
                          })}
                        </Select>
                      </FormControl>
                    </Grid>
                    {/* Name */}
                    <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                      <TextField
                        fullWidth
                        margin="normal"
                        name="name"
                        defaultValue={editDataRes1?.name}
                        label="Name *"
                        variant="outlined"
                      />
                    </Grid>
                    {/* Type */}
                    <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                      <FormControl fullWidth margin="">
                        <InputLabel id="genderLabel">Type *</InputLabel>
                        <Select
                          labelId="genderLabel"
                          label="Type *"
                          defaultValue={editDataRes1?.type}
                          name="type"
                        >
                          {expenseType?.map((type) => {
                            return (
                              <MenuItem key={type.id} value={type.id}>
                                {type.name}
                              </MenuItem>
                            );
                          })}
                        </Select>
                      </FormControl>
                    </Grid>
                    {/* Actions */}
                    <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                      <Stack marginTop={2} direction={'row'} gap={2} justifyContent={'flex-end'}>
                        <Button
                          variant="contained"
                          color="error"
                          onClick={() => {
                            setEditDeptModal(false);
                          }}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" variant="contained">
                          Update
                        </Button>
                      </Stack>
                    </Grid>
                  </Grid>
                </form>
              </Box>
            </Modal>
          )}
        </Grid>
      )}
    </>
  );
}

export default VoucherHeadPage;
