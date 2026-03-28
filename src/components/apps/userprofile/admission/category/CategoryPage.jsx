import React, { useEffect, useState } from 'react';
import { getEmployeeData } from '../../../../../api/emolpyee';
import {
  Box,
  Button,
  CardContent,
  Grid2 as Grid,
  Modal,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Add, Delete, Edit } from '@mui/icons-material';
import BlankCard from '../../../../shared/BlankCard';
import { IconTrash } from '@tabler/icons';
import toast from 'react-hot-toast';
import { getBranchData } from '../../../../../api/branchData';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../../api/apiCall';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 6;
const sId = 6;

function CategoryPage() {
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [data, setData] = useState([]);
  const [page] = useState(1);
  const [pageSize] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);
  const [reloadData, setReloadData] = useState('0');
  const [deleteCategoryModal, setDeleteCategoryModal] = useState(false);
  const [addCategoryModal, setAddCategoryModal] = useState(false);
  const [editCategoryModal, setEditCategoryModal] = useState(false);
  const [FetchedBranchList, setFetchedBranchList] = useState(null);
  const [editDataRes1, setEditDataRes1] = useState(null);
  const [localSearch, setLocalSearch] = useState('');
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

  async function fetchCategories(page, pageSize, searchQuery) {
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getReferenceDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page.toString());
    fd.append('pageSize', pageSize.toString());
    fd.append('searchTerm', searchQuery);
    try {
      const result = await getEmployeeData('others/category', 'getCategoryDetails', fd);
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
    fetchCategories(page, pageSize, searchQuery);
  }, [page, pageSize, searchQuery, reloadData]);

  // Delete
  const handleDelete = async (id) => {
    const loadingId = toast.loading('Processing...');
    const deleteDesignationForm = new FormData();
    deleteDesignationForm.append('id', id?.toString());
    const res = await getEmployeeData('others/category', 'deleteCategory', deleteDesignationForm);
    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setReloadData((prev) => !prev);
      setDeleteCategoryModal(false);
    } else {
      toast.error(res.message);
    }
  };

  // Add
  async function handleAddCategory(e) {
    e.preventDefault();
    const loadingId = toast.loading('Adding...');
    const addDeptForm = new FormData(e.target);
    addDeptForm.forEach((v, k) => console.log(k, v));
    const res = await getEmployeeData('others/category', 'addCategory', addDeptForm);

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      setReloadData((prev) => !prev);
      setAddCategoryModal(false);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
      setAddCategoryModal(false);
    }
  }
  // Edit Res 1
  async function handleEditCategoryRes1(id) {
    const editDesignationForm1 = new FormData();
    editDesignationForm1.append('id', id);
    const res = await getEmployeeData(
      'others/category',
      'getDetailsForUpdate',
      editDesignationForm1,
    );

    setEditDataRes1(res.data[0]);
    setEditCategoryModal(true);
  }

  async function handleEditCategory(e) {
    e.preventDefault();
    setEditCategoryModal(false);
    const loadingAlert = toast.loading('Updating...');
    const editDesignationForm = new FormData(e.target);
    const res = await getEmployeeData('others/category', 'updateCategory', editDesignationForm);

    toast.dismiss(loadingAlert);
    if (res.success) {
      toast.success(res.message);
      setReloadData((prev) => !prev);
      setEditCategoryModal(false);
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
      {
        // access?.is_view === '0' &&
        <Grid container spacing={3}>
          <TextField
            placeholder="Search..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
          <Box ml="auto">
            <Button
              startIcon={<Add />}
              variant="contained"
              color="primary"
              onClick={() => setAddCategoryModal(true)}
            >
              Add
            </Button>
          </Box>
          {data
            ?.filter((ele) => {
              return ele.label?.toLowerCase().includes(localSearch.toLowerCase());
            })
            ?.map((category, idx) => {
              return (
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
                            pb: { xs: '0px !important', sm: '24px', lg: '24px !important' },
                            pl: { xs: '20px', sm: '24px', lg: '24px' },
                          }}
                        >
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            gap={1}
                            alignItems={{ xs: 'flex-start', sm: 'center' }}
                            justifyContent={'space-between'}
                            sx={{ padding: '0px' }}
                          >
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
                                <Typography variant="h6">
                                  {(page - 1) * pageSize + idx + 1}. {category?.label}
                                </Typography>
                              </Box>
                            </Box>
                            <Box
                              sx={{
                                width: '100%',
                                height: '1px',
                                backgroundColor: 'rgba(0, 0, 0, 0.12)',
                                display: { xs: 'block', sm: 'none' },
                                mb: -3.11,
                              }}
                            />

                            <Stack
                              p={1}
                              direction="row"
                              gap={1}
                              alignItems="center"
                              justifyContent="center"
                              sx={{
                                width: { xs: '100%', sm: 'auto' },
                                marginLeft: { xs: 0, sm: 'auto' }, // Push to far right on desktop
                                mt: { xs: 1, sm: 0 }, // Margin top on mobile to give spacing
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
                                    width: { xs: '50%', sm: 'auto' },
                                    display: 'flex',
                                    justifyContent: { xs: 'center', sm: 'flex-end' },
                                    marginBottom: '-3px',
                                  }}
                                >
                                  <Box sx={{ marginBottom: '-6px' }}>
                                    <Button
                                      color="primary"
                                      onClick={() => {
                                        handleEditCategoryRes1(category?.key);
                                      }}
                                      sx={buttonStyle}
                                      startIcon={<Edit />}
                                    >
                                      Edit
                                    </Button>
                                  </Box>
                                </Box>
                                <Box
                                  sx={{
                                    width: '1px',
                                    height: '22px',
                                    bgcolor: 'rgba(0, 0, 0, 0.12)',
                                    alignSelf: 'center',
                                    marginBottom: '-10px',
                                  }}
                                />
                                <Box
                                  sx={{
                                    width: { xs: '50%', sm: 'auto' },
                                    display: 'flex',
                                    justifyContent: { xs: 'center', sm: 'flex-end' },
                                    marginBottom: '-8px',
                                  }}
                                >
                                  <Button
                                    sx={buttonStyle}
                                    color="error"
                                    onClick={() => {
                                      setSelectedRow(category);
                                      setDeleteCategoryModal(true);
                                    }}
                                    startIcon={<Delete />}
                                  >
                                    Delete
                                  </Button>
                                </Box>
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
          {/* Delete Modal */}
          {/* Delete Modal */}
          <Modal
            open={deleteCategoryModal}
            onClose={() => {
              setDeleteCategoryModal(false);
              setSelectedRow(null);
            }}
            aria-labelledby="delete-category-modal-title"
            aria-describedby="delete-category-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2, sm: 3, md: 4 },
                borderRadius: 2,
                width: { xs: '90%', sm: 400, md: 500 },
                maxWidth: 600,
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Typography id="delete-category-modal-title" variant="h6" component="h2">
                Delete Record
              </Typography>
              <Typography id="delete-category-modal-description" sx={{ mt: 2 }}>
                Are you sure you want to delete this record? This action cannot be reverted.
              </Typography>

              <Stack
                mt={3}
                direction={{ xs: 'column', sm: 'row' }}
                gap={2}
                justifyContent="end"
                flexWrap="wrap"
              >
                <Button
                  onClick={() => {
                    setDeleteCategoryModal(false);
                    setSelectedRow(null);
                  }}
                  variant="outlined"
                  fullWidth={{ xs: true, sm: false }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDelete(selectedRow?.key)}
                  startIcon={<IconTrash width={18} />}
                  variant="contained"
                  color="error"
                  fullWidth={{ xs: true, sm: false }}
                >
                  Delete
                </Button>
              </Stack>
            </Box>
          </Modal>

          {/* Add Modal */}
          <Modal
            open={addCategoryModal}
            onClose={() => {
              setAddCategoryModal(false);
            }}
            aria-labelledby="add-category-modal-title"
            aria-describedby="add-category-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                px: { xs: 2, sm: 3 },
                py: { xs: 2, sm: 3 },
                borderRadius: 2,
                width: { xs: '90%', sm: 400, md: 450 },
                maxWidth: 450,
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Typography mb={2} id="add-category-modal-title" variant="h6" component="h2">
                Add Category
              </Typography>

              <form onSubmit={handleAddCategory}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="category"
                  label="Enter Category"
                  variant="outlined"
                />

                <Stack mt={2} direction={{ xs: 'column', sm: 'row' }} gap={2}>
                  <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    onClick={() => {
                      setAddCategoryModal(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button fullWidth type="submit" variant="contained" startIcon={<Add />}>
                    Create
                  </Button>
                </Stack>
              </form>
            </Box>
          </Modal>

          {/* Edit Modal */}
          {editDataRes1 && (
            <Modal
              open={editCategoryModal}
              onClose={() => {
                setEditCategoryModal(false);
              }}
              aria-labelledby="edit-category-modal-title"
              aria-describedby="edit-category-modal-description"
            >
              <Box
                sx={{
                  bgcolor: 'background.paper',
                  boxShadow: 24,
                  px: { xs: 2, sm: 3 },
                  py: { xs: 2, sm: 3 },
                  borderRadius: 2,
                  width: { xs: '90%', sm: 400, md: 450 },
                  maxWidth: 450,
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <Typography mb={2} id="edit-category-modal-title" variant="h6" component="h2">
                  Edit Record
                </Typography>

                <form onSubmit={handleEditCategory}>
                  <input type="hidden" name="id" value={editDataRes1?.key} />
                  <TextField
                    fullWidth
                    margin="normal"
                    name="category"
                    defaultValue={editDataRes1?.label}
                    label="Enter Category"
                    variant="outlined"
                  />

                  <Stack mt={2} direction={{ xs: 'column', sm: 'row' }} gap={2}>
                    <Button
                      fullWidth
                      variant="outlined"
                      color="error"
                      onClick={() => {
                        setEditCategoryModal(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button fullWidth type="submit" variant="contained">
                      Update
                    </Button>
                  </Stack>
                </form>
              </Box>
            </Modal>
          )}

        </Grid>
      }
    </>
  );
}

export default CategoryPage;
