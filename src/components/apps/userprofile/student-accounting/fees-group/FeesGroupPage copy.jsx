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
import { Add, Delete, Edit } from '@mui/icons-material';
import BlankCard from '../../../../shared/BlankCard';
import { IconTrash } from '@tabler/icons';
import toast from 'react-hot-toast';
import { getBranchData } from '../../../../../api/branchData';
import { hitApi } from '../../../../../api/apiCall';
import FeeDetailsTable from './FeeDetailsTable';

function FeesGroupPage() {
  const [storedBranch, setStoredBranch] = useState(localStorage.getItem('currentBranchId') || '');
  const [total, setTotal] = useState(0);
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);
  const [reloadData, setReloadData] = useState('0');
  const [deleteDeptModal, setDeleteDeptModal] = useState(false);
  const [detailsModal, setDetailsModal] = useState(false);
  const [addDeptModal, setAddDeptModal] = useState(false);
  const [editDeptModal, setEditDeptModal] = useState(false);
  const [FetchedBranchList, setFetchedBranchList] = useState(null);
  const [editDataRes1, setEditDataRes1] = useState(null);
  const [totalRows, setTotalRows] = useState(0);
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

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

  async function fetchUsers(storedBranch, page, pageSize, searchQuery) {
    const fd = new FormData();
    fd.append('page', page.toString());
    fd.append('pageSize', pageSize.toString());
    fd.append('searchTerm', searchQuery);
    fd.append('branch', storedBranch);

    const res = await hitApi('studentAccounting/feesGroup', 'getFeesGroupDetails', fd);
    // const res = await hitApi('studentAccounting/feesGroup', 'getAllData', fd);

    if (res.success) {
      setData(res.data);
      setTotalRows(res.noOfRows || 0);
      setHasMore(response.data.data.length === itemsPerPage);
    } else {
      setTotalRows(res.noOfRows || 0);
      setHasMore(false);
    }
  }

  const loadMore = () => {
    setPage((prevPage) => prevPage + 1);
  };

  useEffect(() => {
    storedBranch && fetchUsers(storedBranch, page, pageSize, searchQuery);
  }, [storedBranch, page, pageSize, searchQuery, reloadData]);

  // Delete Department
  const handleDelete = async (id) => {
    const loadingId = toast.loading('Processing...');
    const deleteDesignationForm = new FormData();
    deleteDesignationForm.append('id', id?.toString());
    const res = await getEmployeeData(
      'studentAccounting/feesGroup',
      'deleteDepartment',
      deleteDesignationForm,
    );
    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setReloadData((prev) => !prev);
      setDeleteDeptModal(false);
    } else {
      toast.error(res.message);
    }
  };

  // Add Dept
  async function handleAddDept(e) {
    e.preventDefault();
    const loadingId = toast.loading('Adding...');
    const addDeptForm = new FormData(e.target);
    addDeptForm.forEach((v, k) => console.log(k, v));
    const res = await getEmployeeData('studentAccounting/feesGroup', 'addDepartment', addDeptForm);

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setReloadData((prev) => !prev);
    } else {
      toast.error(res.message);
    }
  }
  // Edit Res 1
  async function handleEditDeptRes1(id) {
    const editDesignationForm1 = new FormData();
    editDesignationForm1.append('id', id);
    const res = await getEmployeeData(
      'studentAccounting/feesGroup',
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
      'studentAccounting/feesGroup',
      'updateDepartment',
      editDesignationForm,
    );

    toast.dismiss(loadingAlert);
    if (res.success) {
      toast.success(res.message);
      setReloadData((prev) => !prev);
      setEditDeptModal(false);
    } else {
      toast.error(res.message);
    }
  }

  return (
    <Grid container spacing={3}>
      <CustomTextField placeholder="Search" aria-label="Favorites" />
      <Box ml="auto">
        <Button
          startIcon={<Add />}
          variant="contained"
          color="primary"
          onClick={() => setAddDeptModal(true)}
        >
          Add
        </Button>
      </Box>

      {data?.map((dept, idx) => {
        return (
          <Grid
            onClick={() => {
              setDetailsModal(true);
              setSelectedRow(dept);
            }}
            key={dept.id}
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
                      {(page - 1) * pageSize + idx + 1}. {dept?.groupName}
                    </Stack>
                    <Stack
                      direction={'row'}
                      alignItems={'center'}
                      gap={1}
                      marginBottom={1}
                      fontWeight={'600'}
                      fontSize={'1rem'}
                    >
                      {dept?.branchName}
                    </Stack>
                  </Stack>
                  <Stack direction={'row'} gap={1}>
                    <Button
                      color="primary"
                      onClick={() => {
                        handleEditDeptRes1(dept?.id);
                      }}
                      startIcon={<Edit />}
                    >
                      Edit
                    </Button>
                    <Button
                      color="error"
                      onClick={() => {
                        setSelectedRow(dept);
                        setDeleteDeptModal(true);
                      }}
                      startIcon={<Delete />}
                    >
                      Delete
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </BlankCard>
          </Grid>
        );
      })}
      {/* Load More Button */}
      {hasMore && (
        <Grid size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
          <Stack justifyContent={'center'} alignItems={'center'}>
            <Button variant="contained" color="primary" onClick={loadMore}>
              Load More
            </Button>
          </Stack>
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
          <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
            <Button
              onClick={() => {
                setDetailsModal(false);
                setSelectedRow(null);
              }}
              variant="text"
            >
              Cancel
            </Button>
            <Button
              // onClick={() => handleDelete(selectedRow?.id)}
              startIcon={<IconTrash width={18} />}
              variant="text"
              color="error"
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Modal>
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
                setDeleteDeptModal(false);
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
        open={addDeptModal}
        onClose={() => {
          setAddDeptModal(false);
        }}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            width: '100ch',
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
          <Typography marginBottom={2} id="modal-modal-title" variant="h6" component="h2">
            Add Department
          </Typography>
          <form onSubmit={handleAddDept}>
            <FormControl fullWidth margin="">
              <InputLabel id="genderLabel">Branch</InputLabel>
              <Select labelId="genderLabel" label="Branch" name="branch">
                {FetchedBranchList?.map((branch) => {
                  return (
                    <MenuItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              margin="normal"
              name="name"
              label="Department"
              variant="outlined"
            />
            <Stack marginTop={2} direction={'row'} gap={2} justifyContent={'flex-end'}>
              <Button
                variant="text"
                color="error"
                onClick={() => {
                  setAddDeptModal(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="text" startIcon={<Add />}>
                Create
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
              width: '100ch',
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
            <Typography marginBottom={2} id="modal-modal-title" variant="h6" component="h2">
              Edit Record
            </Typography>
            <form onSubmit={handleEditDept}>
              <FormControl fullWidth margin="">
                <InputLabel id="genderLabel">Branch</InputLabel>
                <Select
                  labelId="genderLabel"
                  label="Branch"
                  value={editDataRes1?.branch_id}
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
              <TextField
                fullWidth
                margin="normal"
                name="name"
                defaultValue={editDataRes1?.name}
                label="Department"
                variant="outlined"
              />
              <Stack marginTop={2} direction={'row'} gap={2} justifyContent={'flex-end'}>
                <Button
                  variant="text"
                  color="error"
                  onClick={() => {
                    setAddDeptModal(false);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="text">
                  Update
                </Button>
              </Stack>
            </form>
          </Box>
        </Modal>
      )}
    </Grid>
  );
}

export default FeesGroupPage;
