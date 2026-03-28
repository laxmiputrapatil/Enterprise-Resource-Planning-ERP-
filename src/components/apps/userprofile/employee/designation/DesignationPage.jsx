import React, { useEffect, useState } from 'react';
import { getEmployeeData } from '../../../../../api/emolpyee';
import {
  Box,
  Button,
  CardContent,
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
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { Add, Close, Delete, Edit } from '@mui/icons-material';
import BlankCard from '../../../../shared/BlankCard';
import { IconTrash } from '@tabler/icons';
import toast from 'react-hot-toast';
import { getBranchData } from '../../../../../api/branchData';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 4;
const sId = 3;

function DesignationPage() {
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);
  const [reloadData, setReloadData] = useState('0');
  const [deleteDeptModal, setDeleteDeptModal] = useState(false);
  const [addDeptModal, setAddDeptModal] = useState(false);
  const [editDeptModal, setEditDeptModal] = useState(false);
  const [FetchedBranchList, setFetchedBranchList] = useState(null);
  const [editDataRes1, setEditDataRes1] = useState(null);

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

  async function fetchUsers(page, pageSize, searchQuery) {
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getReferenceDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page.toString());
    fd.append('pageSize', pageSize.toString());
    fd.append('searchTerm', searchQuery);
    try {
      const result = await getEmployeeData(
        'designation/designationCurl',
        'getDesignationDetails',
        fd,
      );
      // console.log(result);
      setData(result.data);
      setTotal(result.totalPages);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers(page, pageSize, searchQuery);
  }, [page, pageSize, searchQuery, reloadData]);

  // Delete Department
  const handleDelete = async (id) => {
    const loadingId = toast.loading('Processing...');
    const deleteDesignationForm = new FormData();
    deleteDesignationForm.append('id', id?.toString());
    const res = await getEmployeeData(
      'designation/designationCurl',
      'deleteDesignation',
      deleteDesignationForm,
    );
    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setReloadData((prev) => !prev);
      setDeleteDeptModal(false);
    } else {
      toast.error(res.message);
      setDeleteDeptModal(false);
    }
  };

  // Add Dept
  async function handleAddDept(e) {
    e.preventDefault();
    const loadingId = toast.loading('Adding...');
    const addDeptForm = new FormData(e.target);
    addDeptForm.forEach((v, k) => console.log(k, v));
    const res = await getEmployeeData('designation/designationCurl', 'addDesignation', addDeptForm);
    //

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setReloadData((prev) => !prev);
      setAddDeptModal(false);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }
  // Edit Res 1
  async function handleEditDeptRes1(id) {
    const editDesignationForm1 = new FormData();
    editDesignationForm1.append('id', id);
    const res = await getEmployeeData(
      'designation/designationCurl',
      'getDetailsForUpdate',
      editDesignationForm1,
    );
    setEditDataRes1(res.data[0]);
    setEditDeptModal(true);
  }

  async function handleEditDept(e) {
    e.preventDefault();
    setEditDeptModal(false);
    const loadingAlert = toast.loading('Updating...');
    const editDesignationForm = new FormData(e.target);
    const res = await getEmployeeData(
      'designation/designationCurl',
      'updateDesignation',
      editDesignationForm,
    );

    toast.dismiss(loadingAlert);
    if (res.success) {
      toast.success(res.message);
      setReloadData((prev) => !prev);
      setEditDeptModal(false);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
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
          <Grid size={{ xs: 6, md: 6, lg: 6 }}>
            <TextField
              size="small"
              label="Search..."
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => {
                setPage(1);
                setSearchQuery(e.target.value);
              }}
            />
          </Grid>

          <Grid size={{ xs: 6, md: 6, lg: 6 }} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            {access?.is_add === '1' && (
              <Button
                startIcon={<Add />}
                variant="text"
                color="primary"
                onClick={() => setAddDeptModal(true)}
              >
                Add
              </Button>
            )}
          </Grid>

          {data?.map((dept, idx) => {
            return (
              <Grid
                key={dept.id}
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
                <Box>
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
                          {/* Left Side - Dept Info */}
                          <Box
                            display="flex"
                            flexDirection="column"
                            gap={0.5}
                            minWidth={0}
                            flex="1 1 auto"
                          >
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
                                {(page - 1) * pageSize + idx + 1}. {dept?.name}
                              </Typography>
                            </Box>
                            <Typography
                              variant="caption"
                              sx={{
                                maxWidth: { xs: '100%', sm: 300 },
                                textOverflow: 'ellipsis',
                                overflow: 'hidden',
                                color: 'text.secondary',
                              }}
                            >
                              {dept?.branchName}
                            </Typography>
                          </Box>

                          {/* Divider line for mobile */}
                          <Box
                            sx={{
                              width: '100%',
                              height: '1px',
                              backgroundColor: 'rgba(0, 0, 0, 0.12)',
                              display: { xs: 'block', sm: 'none' },
                              mb: -3,
                            }}
                          />

                          {/* Right Side - Buttons */}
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
                                flexDirection: 'row',
                              }}
                            >
                              {/* Edit Button */}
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
                                    color="primary"
                                    startIcon={<Edit />}
                                    onClick={() => handleEditDeptRes1(dept?.id)}
                                  >
                                    Edit
                                  </Button>
                                </Box>
                              )}

                              {/* Divider between Edit/Delete */}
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

                              {/* Delete Button */}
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
                                    color="error"
                                    startIcon={<Delete />}
                                    onClick={() => {
                                      setSelectedRow(dept);
                                      setDeleteDeptModal(true);
                                    }}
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
          {!loading && data.length === 0 && (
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
          {/* Delete Modal */}
          <Modal
            open={deleteDeptModal}
            onClose={() => {
              setDeleteDeptModal(false);
              setSelectedRow(null);
            }}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2, sm: 4 },
                borderRadius: 2,
                width: { xs: '90%', sm: 'auto' },
                maxWidth: 600,
                margin: 'auto',
                mt: { xs: 2, sm: 5 },
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                overflowY: 'auto',
                maxHeight: { xs: '90vh', sm: 'none' },
              }}
            >
              <Typography
                id="modal-modal-title"
                variant="h6"
                component="h2"
                textAlign={{ xs: 'center', sm: 'left' }}
              >
                Delete Record
              </Typography>
              <Typography
                id="modal-modal-description"
                sx={{ mt: 2, textAlign: { xs: 'center', sm: 'left' } }}
              >
                Are you sure you want to delete this record? This action cannot be reverted.
              </Typography>
              <Stack
                mt={3}
                direction={{ xs: 'column', sm: 'row' }}
                gap={2}
                justifyContent={{ xs: 'center', sm: 'end' }}
              >
                <Button
                  onClick={() => {
                    setDeleteDeptModal(false);
                    setSelectedRow(null);
                  }}
                  variant="text"
                  fullWidth={true}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDelete(selectedRow?.id)}
                  startIcon={<IconTrash width={18} />}
                  variant="text"
                  color="error"
                  fullWidth={true}
                >
                  Delete
                </Button>
              </Stack>
            </Box>
          </Modal>

          {/* Add Modal */}
          <Modal
            open={addDeptModal}
            onClose={() => {
              setAddDeptModal(false);
            }}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                px: { xs: 2, sm: 3 },
                py: { xs: 2, sm: 3 },
                borderRadius: 2,
                width: { xs: '90%', sm: '100ch' },
                maxWidth: 450,
                margin: 'auto',
                mt: { xs: 2, sm: 5 },
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                overflowY: 'auto',
                maxHeight: { xs: '90vh', sm: 'none' },
              }}
            >
              <Typography
                marginBottom={2}
                id="modal-modal-title"
                variant="h6"
                component="h2"
                textAlign={{ xs: 'center', sm: 'left' }}
              >
                Add Designation
              </Typography>
              <form onSubmit={handleAddDept}>
                <FormControl fullWidth>
                  <InputLabel id="branchLabel">Branch</InputLabel>
                  <Select
                    labelId="branchLabel"
                    label="Branch"
                    value={editDataRes1?.branch_id || ''}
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
                          whiteSpace: 'normal',
                          wordBreak: 'break-word',
                        }}
                      >
                        {branch.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  fullWidth
                  margin="normal"
                  name="name"
                  label="Designation"
                  variant="outlined"
                />
                <Stack
                  marginTop={2}
                  direction={{ xs: 'column', sm: 'row' }}
                  gap={2}
                >
                  <Button
                    fullWidth
                    startIcon={<Close />}
                    variant="contained"
                    color="error"
                    onClick={() => {
                      setAddDeptModal(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    fullWidth
                    startIcon={<Add />}
                    type="submit"
                    color="primary"
                    variant="contained"
                  >
                    Create Designation
                  </Button>
                </Stack>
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
                  px: { xs: 2, sm: 3 },
                  py: { xs: 2, sm: 3 },
                  borderRadius: 2,
                  width: { xs: '90%', sm: '100ch' },
                  maxWidth: 450,
                  margin: 'auto',
                  mt: { xs: 2, sm: 5 },
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  overflowY: 'auto',
                  maxHeight: { xs: '90vh', sm: 'none' },
                }}
              >
                <Typography
                  marginBottom={2}
                  id="modal-modal-title"
                  variant="h6"
                  component="h2"
                  textAlign={{ xs: 'center', sm: 'left' }}
                >
                  Edit Record
                </Typography>
                <form onSubmit={handleEditDept}>
                  <input type="hidden" name="id" value={editDataRes1?.id} />

                  <FormControl fullWidth>
                    <InputLabel id="branchLabel">Branch</InputLabel>
                    <Select
                      labelId="branchLabel"
                      label="Branch"
                      value={editDataRes1?.branch_id || ''}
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
                            whiteSpace: 'normal',
                            wordBreak: 'break-word',
                          }}
                        >
                          {branch.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <TextField
                    fullWidth
                    margin="normal"
                    name="name"
                    defaultValue={editDataRes1?.name}
                    label="Designation"
                    variant="outlined"
                  />
                  <Stack marginTop={2} direction={{ xs: 'column', sm: 'row' }} gap={2}>
                    <Button
                      fullWidth
                      startIcon={<Close />}
                      variant="contained"
                      color="error"
                      onClick={() => {
                        setEditDeptModal(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      fullWidth
                      startIcon={<Edit />}
                      type="submit"
                      color="primary"
                      variant="contained"
                    >
                      Update
                    </Button>
                  </Stack>
                </form>
              </Box>
            </Modal>
          )}

        </Grid>
      )}
    </>
  );
}

export default DesignationPage;
