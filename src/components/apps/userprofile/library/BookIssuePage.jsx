import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Grid2,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Tooltip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Menu,
  CircularProgress,
  Modal,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Add,
  Cancel,
  Close,
  Delete,
  Edit,
  LockRounded,
  MoreVert,
  RepeatRounded,
} from '@mui/icons-material';
import { ReactComponent as Spinner } from 'src/assets/loders/Spinner.svg';
import { ReactComponent as NoDataImg } from '/public/noData.svg';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../api/apiCall';
import { getBranchData } from '../../../../api/branchData';
import { hitApi2 } from '../../../../api/apiCall2';
import { getSettingsData } from '../../../../api/settings';
import { axiosInstance } from '../../../../api/apiInstance';

const mId = 17;
const sId = 3;

function BookIssuePage() {
  const [data, setData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [isEditEnable, setIsEditEnable] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const [isBtnDisabled, setIsBtnDisable] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [anchorEls, setAnchorEls] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [fetchedBranchData, setFetchedBranchData] = useState(null);

  const [roleData, setRoleData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [bookTitleData, setBookTitleData] = useState([]);
  const [userNameData, setUserNameData] = useState([]);
  const [returnOrRenew, setreturnOrRenew] = useState({
    centerBranch: '',
    returnOrRenewalDate: new Date().toISOString().split('T')[0],
    fine_amount: 0,
    type: 'renewal',
    bookId: '',
    id: '',
  });
  const [issueBookFormData, setIssueBookFormData] = useState({
    id: '',
    branch: '',
    title: '',
    userId: '',
    expiryDate: '',
    category: '',
    role: '',
  });

  const [permissionsLoading, setPermissionsLoading] = useState(true);
  const [access, setAccess] = useState({
    bgColor: '',
    created_at: '',
    icon: '',
    id: '',
    isNavbar: '',
    isPermission: '',
    is_add: '',
    is_delete: '',
    is_edit: '',
    is_view: '',
    link: '',
    menuId: '',
    status: '',
    storeId: '',
    subMenuId: '',
    subMenuName: '',
    submenuId: '',
    userId: '',
  });
  useEffect(() => {
    async function getAccessDetails() {
      setPermissionsLoading(true);
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);

      setPermissionsLoading(false);
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!issueBookFormData.accountName) newErrors.accountName = 'Account name is required';
    if (!issueBookFormData.accountNo) newErrors.accountNo = 'Account No. is required';
    if (!issueBookFormData.openingBalance) newErrors.openingBalance = 'Opening balance is required';
    setFormErrors(newErrors);
    // Return true if no errors
    return Object.keys(newErrors).length === 0;
  };

  // Initial Role Data
  useEffect(() => {
    fetchRoleData(issueBookFormData.branch);
  }, [issueBookFormData.branch]);

  const fetchRoleData = async (bid) => {
    const formData = new FormData();
    formData.append('programType', 'getRolesDetails');
    formData.append('centerBranch', bid);
    formData.append('authToken', localStorage.getItem('authToken'));
    const result = await axiosInstance.post('settings/roleCurl', formData);
    // console.log(result);

    if (result.data.success) {
      setRoleData(result.data.data);
    } else {
      setRoleData(null);
    }
  };

  // Fetching Category
  useEffect(() => {
    if (issueBookFormData.branch) {
      getCategoryList(issueBookFormData.branch);
    }
  }, [issueBookFormData.branch]);

  // Fetch Category List
  async function getCategoryList(id) {
    const fd = new FormData();
    fd.append('branch', id);
    const res = await hitApi('/library/bookCategory', 'getBokCategoryOnChangeOfBranch', fd);
    // console.log(res);
    setCategoryData(res.data);
  }

  // Fetching Book
  useEffect(() => {
    if (issueBookFormData.branch && issueBookFormData.category) {
      getBookList(issueBookFormData.branch, issueBookFormData.category);
    }
  }, [issueBookFormData.branch, issueBookFormData.category]);

  // Fetch Book List
  async function getBookList(bid, cid) {
    const fd = new FormData();
    fd.append('branch', bid);
    fd.append('category', cid);
    const res = await hitApi('/library/book', 'getBookDetailsOnChangeOfCategory', fd);
    // console.log(res);
    setBookTitleData(res.data);
  }

  // Fetching User
  useEffect(() => {
    if (issueBookFormData.role) {
      getUserList(issueBookFormData.role);
    }
  }, [issueBookFormData.role]);

  // Fetch User List
  async function getUserList(rid) {
    const fd = new FormData();
    fd.append('role', rid);
    fd.append('limit', 1000);
    const res = await hitApi('employee/employeeCurl', 'getEmployeeDetails', fd);
    // console.log(res);
    setUserNameData(res.data);
  }

  const handleMenuClick = (event, id) => {
    setAnchorEls((prev) => ({ ...prev, [id]: event.currentTarget }));
  };

  const handleMenuClose = (id) => {
    setAnchorEls((prev) => ({ ...prev, [id]: null }));
  };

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
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    try {
      const response = await hitApi2('/library/issueBooks', 'getIssuedBooksDetails', fd);
      // console.log(response.data);
      if (response.data && Array.isArray(response.data)) {
        setData((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
        // setData((prev) => [...prev, ...response.data]);
        setHasMore(response.data.length === itemsPerPage);
      } else {
        console.log('No data or data is not an array:', response); // Add this line
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSubjects(currentPage, searchQuery.trim());
  }, [currentPage, searchQuery, hasMore]);

  const handleAddChange = (e) => {
    const { name, value } = e.target;
    setIssueBookFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  async function handleDelete(id) {
    setIsBtnDisable(true);
    const fd = new FormData();
    fd.append('id', id);
    // fd.forEach((k, v) => console.log(v, k));
    const res = await hitApi('/library/issueBooks', 'deleteIssuedBookDetails', fd);
    setIsBtnDisable(false);
    if (res.success) {
      setData([]);
      setHasMore(true);
      setCurrentPage(1);
      setSearchQuery('');
      fetchSubjects(currentPage, searchQuery.trim());
      toast.success(res.message);
    } else {
      if (res.messages?.length > 0) res.messages.forEach((msg) => toast.error(msg));
      else toast.error(res.message);
    }
    setSelectedRow(null);
    setDeleteModal(false);
  }

  async function handleAdd(e) {
    setFormErrors({});
    e.preventDefault();
    // if (!validateForm()) return;
    setIsBtnDisable(true);
    const fd = new FormData(e.target);
    // fd.forEach((k, v) => console.log(v, k));
    const res = await hitApi2('/library/issueBooks', 'issueBook', fd);
    console.log(res);

    setIsBtnDisable(false);
    if (res.success) {
      setData([]);
      setCurrentPage(1);
      setSearchQuery('');
      setHasMore(true);
      fetchSubjects(currentPage, searchQuery.trim());
      setIssueBookFormData({
        accountName: '',
        accountNo: '',
        openingBalance: '',
        note: '',
      });
      setSelectedRow(null);
      setShowAddModal(false);
      toast.success(res.message);
    } else {
      if (res.messages?.length > 0) res.messages.forEach((msg) => toast.error(msg));
      else toast.error(res.message);
    }
  }

  async function getDetailsForUpdate(ele) {
    setreturnOrRenew((prev) => ({
      ...prev,
      id: ele?.id,
      bookId: ele?.book_id,
    }));
    setShowEditModal(true);
  }

  async function handleEdit(e) {
    e.preventDefault();
    // if (!validateForm()) return;
    setIsBtnDisable(true);
    const fd = new FormData(e.target);
    fd.forEach((k, v) => console.log(v, k));
    const res = await hitApi2('/library/issueBooks', 'returnBook', fd);
    console.log(res);
    setIsBtnDisable(false);
    if (res.success) {
      setData([]);
      setCurrentPage(1);
      setSearchQuery('');
      setHasMore(true);
      fetchSubjects(currentPage, searchQuery.trim());
      setIssueBookFormData({
        id: '',
        branch: '',
        categoryname: '',
      });
      setSelectedRow(null);
      setShowEditModal(false);
      toast.success(res.message);
    } else {
      if (res.messages?.length > 0) res.messages.forEach((msg) => toast.error(msg));
      else toast.error(res.message);
    }
  }

  // Fetch Branch List
  async function getBranchList() {
    const fd2 = new FormData();
    fd2.append('programType', 'getBranchDetailsAll');
    fd2.append('authToken', localStorage.getItem('authToken') || '');
    const res = await getBranchData(fd2);
    // console.log(res);
    setFetchedBranchData(res.data);
  }

  // Fetching Session And Branch
  useEffect(() => {
    getBranchList();
  }, []);

  // Loading For Accesss Fetching
  if (permissionsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  // No Permission
  if (!Boolean(Number(access?.is_view))) {
    return (
      <Grid2 size={{ xs: 12 }}>
        <Stack alignItems="center" justifyContent="center">
          <img src={accessDenied} alt="" />
          <Typography variant="h1" color="error">
            Access Denied
          </Typography>
        </Stack>
      </Grid2>
    );
  }

  return (
    <>
      {Boolean(Number(access?.is_view)) && (
        <Grid2 container spacing={2}>
          <Grid2
            sx={{ borderBottom: '1px solid lightgrey', pb: 2 }}
            size={{ sm: 12, xs: 12, lg: 12 }}
          >
            <Stack direction={'row'} spacing={2} justifyContent={'space-between'}>
              <TextField
                size="small"
                onChange={(e) => {
                  setHasMore(true);
                  setData([]);
                  setCurrentPage(1);
                  setSearchQuery(e.target.value);
                }}
                placeholder="Search"
                aria-label="Favorites"
              />
              {Boolean(Number(access?.is_add)) && (
                <Button
                  size="small"
                  // onClick={() => navigate('/vendor/add-vendor')}
                  onClick={() => {
                    setShowAddModal(true);
                  }}
                  startIcon={<Add />}
                  color="primary"
                  variant="text"
                >
                  Issue Book
                </Button>
              )}
            </Stack>
          </Grid2>

          {data?.length === 0 && loading && (
            <Grid2
              display={'flex'}
              alignItems={'center'}
              justifyContent={'center'}
              sx={{ minHeight: 500, maxHeight: 500 }}
              size={{ sm: 12, xs: 12, lg: 12 }}
            >
              <Spinner width={100} height={50} />
            </Grid2>
          )}

          {data?.length === 0 && !loading && (
            <Grid2
              display={'flex'}
              justifyContent={'center'}
              alignItems={'center'}
              size={{ sm: 12, xs: 12, lg: 12 }}
            >
              <NoDataImg width={400} />
            </Grid2>
          )}

          {data?.length > 0 && (
            <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
              <TableContainer
                component={Paper}
                sx={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                }}
              >
                <Table>
                  <TableHead>
                    <TableRow
                      sx={{
                        boxShadow: 'none',
                        background: '#5d87ff',
                      }}
                    >
                      {['#', 'Branch Name', 'Name', 'Class', 'Title', 'Date', 'Action'].map(
                        (ele, idx) => (
                          <TableCell
                            key={idx}
                            sx={ele === 'Note' ? { width: '10px' } : undefined} // Adjust width as needed
                          >
                            <Typography
                              key={idx}
                              variant="body1"
                              color="#ffffff"
                              fontWeight={'bold'}
                            >
                              {ele}
                            </Typography>
                          </TableCell>
                        ),
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.map((item, idx) => (
                      <TableRow
                        sx={{
                          backgroundColor: idx % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                          '&:hover': {
                            boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)',
                            transform: 'translateY(-2px)',
                            transition: 'box-shadow 0.3s ease-in-out, transform 0.3s ease-in-out',
                          },
                        }}
                        key={idx}
                        ref={idx === data.length - 1 ? lastSubjectRef : null}
                      >
                        {/* Sl No */}
                        <TableCell>
                          <Typography>{idx + 1}</Typography>
                        </TableCell>
                        {/* Branch Name */}
                        <TableCell>
                          <Typography variant="body2" color="#000">
                            {item.branchName}
                          </Typography>
                        </TableCell>
                        {/* Name */}
                        <TableCell>
                          <Typography fontWeight={1000} variant="body2">
                            {item.first_name} {item.last_name}
                          </Typography>
                        </TableCell>
                        {/* Class */}
                        <TableCell>
                          <Typography>
                            <strong>
                              {item.clasName} <small>({item?.sectionName})</small>{' '}
                            </strong>
                          </Typography>
                        </TableCell>
                        {/* Title */}
                        <TableCell>
                          <Typography variant="body2" color="#000">
                            <strong>{item.title}</strong>
                          </Typography>
                        </TableCell>
                        {/* Title */}
                        <TableCell>
                          <Typography variant="body2" color="#000">
                            {item.date_of_issue?.split('-').reverse().join('-')}
                            <strong> to </strong>
                            {item.date_of_issue?.split('-').reverse().join('-')}
                          </Typography>
                        </TableCell>
                        {/* Action */}
                        <TableCell>
                          <Tooltip title="More">
                            <IconButton
                              color={'primary'}
                              onClick={(e) => handleMenuClick(e, item.id)}
                            >
                              <MoreVert />
                            </IconButton>
                          </Tooltip>
                          <Menu
                            anchorEl={anchorEls[item.id]}
                            open={Boolean(anchorEls[item.id])}
                            onClose={() => handleMenuClose(item.id)}
                          >
                            <Box px={1} py={0.5} display="flex" flexDirection="column" gap={1}>
                              {Boolean(Number(access?.is_edit)) && (
                                <Button
                                  color="primary"
                                  startIcon={
                                    isEditEnable ? (
                                      <CircularProgress size={16} />
                                    ) : (
                                      <RepeatRounded />
                                    )
                                  }
                                  onClick={() => {
                                    getDetailsForUpdate(item);
                                    if (isEditEnable) {
                                      handleMenuClose(item.id);
                                    }
                                  }}
                                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                                >
                                  {isEditEnable ? 'Wait..' : 'Return or Renew'}
                                </Button>
                              )}
                              {Boolean(Number(access?.is_delete)) && (
                                <Button
                                  color="error"
                                  startIcon={<Delete />}
                                  onClick={() => {
                                    handleMenuClose(item.id);
                                    setSelectedRow(item?.id);
                                    setDeleteModal(true);
                                  }}
                                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                                >
                                  Delete
                                </Button>
                              )}
                            </Box>
                          </Menu>
                        </TableCell>
                      </TableRow>
                    ))}
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={10}>
                          <Typography textAlign={'center'} variant="body2" color="#000">
                            Loading...
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      <TableRow>
                        <TableCell colSpan={10}>
                          <Typography textAlign={'center'} variant="body2" color="#000">
                            No more record.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid2>
          )}

          {/* Delete */}
          <Dialog
            open={deleteModal}
            onClose={() => {
              setSelectedRow(null);
              setDeleteModal(false);
            }}
            aria-labelledby="delete-the-user"
            aria-describedby="alert-for-confirming-delete"
          >
            <Box py={2} px={1}>
              <DialogTitle color="error" id="delete-the-user">
                {'Confirm Delete'}
              </DialogTitle>
              <DialogContent>
                <DialogContentText color="error" id="alert-for-confirming-delete">
                  Are you sure, that you want to delete this record?
                  <br /> This action cannot be reverted.
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button
                  variant="text"
                  startIcon={<Cancel />}
                  onClick={() => {
                    setSelectedRow(null);
                    setDeleteModal(false);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  disabled={isBtnDisabled}
                  color="error"
                  startIcon={isBtnDisabled ? <CircularProgress size={16} /> : <Delete />}
                  onClick={() => {
                    handleDelete(selectedRow);
                  }}
                  autoFocus
                >
                  {isBtnDisabled ? 'Loading...' : 'Delete'}
                </Button>
              </DialogActions>
            </Box>
          </Dialog>

          {/* Add */}
          <Modal
            open={showAddModal}
            onClose={() => {
              setFormErrors({});
              setShowAddModal(false);
              setIssueBookFormData({
                accountName: '',
                accountNo: '',
                ifscCode: '',
                openingBalance: '',
                note: '',
              });
            }}
            aria-labelledby="add-modal-title"
            aria-describedby="add-modal-description"
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: '80%', md: 500 }, // ✅ Responsive width
                maxHeight: { xs: '90vh', md: '85vh' }, // ✅ Responsive height
                bgcolor: 'background.paper',
                boxShadow: 24,
                borderRadius: 3,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              {/* Header with gradient */}
              <Box
                sx={{
                  background: '#5d87ff',
                  color: 'white',
                  px: { xs: 2, sm: 3 },
                  py: 1.5,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Typography
                  variant="h6"
                  component="h2"
                  sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.2rem' } }}
                >
                  Issue Book
                </Typography>
                <IconButton
                  onClick={() => {
                    setFormErrors({});
                    setShowAddModal(false);
                    setIssueBookFormData({
                      accountName: '',
                      accountNo: '',
                      ifscCode: '',
                      openingBalance: '',
                      note: '',
                    });
                  }}
                  sx={{ color: 'white' }}
                >
                  <Close />
                </IconButton>
              </Box>

              {/* Scrollable Form Section */}
              <Box
                sx={{
                  p: { xs: 2, sm: 3 },
                  flex: 1,
                  overflowY: 'auto',
                }}
              >
                <form onSubmit={handleAdd}>
                  <Grid2 container spacing={2}>
                    {/* Branch Name */}
                    <Grid2 size={{ xs: 12 }}>
                      <FormControl
                        size="small"
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      >
                        <InputLabel id="branchLabel">Select Branch</InputLabel>
                        <Select
                          labelId="branchLabel"
                          label="Select Branch"
                          name="branch"
                          value={issueBookFormData?.branch || ''}
                          onChange={handleAddChange}
                          renderValue={(selected) => {
                            const selectedBranch = fetchedBranchData?.find(
                              (branch) => branch.id === selected
                            );
                            return (
                              <Typography
                                noWrap
                                sx={{
                                  maxWidth: '100%',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {selectedBranch ? selectedBranch.name : 'Select Branch'}
                              </Typography>
                            );
                          }}
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                maxHeight: 300, // scrollable if too many items
                              },
                            },
                          }}
                        >
                          {fetchedBranchData?.map((branch) => (
                            <MenuItem
                              key={branch.id}
                              value={branch.id}
                              sx={{
                                maxWidth: '100%',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                              title={branch.name} // tooltip on hover for full name
                            >
                              {branch.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* Category */}
                    <Grid2 size={{ xs: 12 }}>
                      <FormControl
                        size="small"
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      >
                        <InputLabel id="categoryLabel">Select Category</InputLabel>
                        <Select
                          labelId="categoryLabel"
                          label="Select Category"
                          name="category"
                          value={issueBookFormData?.category || ''}
                          onChange={handleAddChange}
                        >
                          {categoryData?.map((category) => (
                            <MenuItem key={category.id} value={category.id}>
                              {category.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* Book Title */}
                    <Grid2 size={{ xs: 12 }}>
                      <FormControl
                        size="small"
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      >
                        <InputLabel id="titleLabel">Select Book Title</InputLabel>
                        <Select
                          labelId="titleLabel"
                          label="Select Book Title"
                          name="title"
                          value={issueBookFormData?.title || ''}
                          onChange={handleAddChange}
                        >
                          {bookTitleData?.map((book) => (
                            <MenuItem key={book.id} value={book.id}>
                              {book.title}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* Role */}
                    <Grid2 size={{ xs: 12 }}>
                      <FormControl
                        size="small"
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      >
                        <InputLabel id="roleLabel">Select Role</InputLabel>
                        <Select
                          labelId="roleLabel"
                          label="Select Role"
                          name="role"
                          value={issueBookFormData?.role || ''}
                          onChange={handleAddChange}
                        >
                          {roleData?.map((role) => (
                            <MenuItem key={role.id} value={role.id}>
                              {role.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* User */}
                    <Grid2 size={{ xs: 12 }}>
                      <FormControl
                        size="small"
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      >
                        <InputLabel id="userIdLabel">Select User</InputLabel>
                        <Select
                          labelId="userIdLabel"
                          label="Select User"
                          name="userId"
                          value={issueBookFormData?.userId || ''}
                          onChange={handleAddChange}
                        >
                          {userNameData?.map((user) => (
                            <MenuItem key={user.id} value={user.id}>
                              {user.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* Expiry Date */}
                    <Grid2 size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        size="small"
                        name="expiryDate"
                        label="Expiry Date"
                        type="date"
                        value={issueBookFormData.expiryDate}
                        onChange={handleAddChange}
                        error={!!formErrors.expiryDate}
                        helperText={formErrors.expiryDate}
                        InputLabelProps={{ shrink: true }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      />
                    </Grid2>
                  </Grid2>

                  {/* Actions */}
                  <Box
                    sx={{
                      p: { xs: 2, sm: 3 },
                      bgcolor: '#f5f5f5',
                      display: 'flex',
                      gap: 2,
                      justifyContent: 'flex-end',
                      borderTop: '1px solid #e0e0e0',
                    }}
                  >
                    <Button
                      variant="contained"
                      color="error"
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        px: { xs: 2, sm: 3 },
                      }}
                      disabled={isBtnDisabled}
                      onClick={() => {
                        setFormErrors({});
                        setIssueBookFormData({
                          accountName: '',
                          accountNo: '',
                          ifscCode: '',
                          openingBalance: '',
                          note: '',
                        });
                        setShowAddModal(false);
                      }}
                      startIcon={<Cancel />}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="contained"
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        px: { xs: 2, sm: 3 },
                      }}
                      disabled={isBtnDisabled}
                      type="submit"
                      startIcon={isBtnDisabled ? <CircularProgress size={18} /> : <Add />}
                    >
                      {isBtnDisabled ? 'Loading...' : 'Add'}
                    </Button>
                  </Box>
                </form>
              </Box>
            </Box>
          </Modal>

          {/* Return or Renew */}
          <Modal
            open={showEditModal}
            onClose={() => {
              setFormErrors({});
              setIssueBookFormData({
                accountName: '',
                accountNo: '',
                ifscCode: '',
                openingBalance: '',
                note: '',
              });
              setShowEditModal(false);
            }}
            aria-labelledby="edit-modal-title"
            aria-describedby="edit-modal-description"
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 500,
                bgcolor: 'background.paper',
                boxShadow: 24,
                borderRadius: 3,
                p: 0,
                overflow: 'hidden',
              }}
            >
              {/* Header with gradient */}
              <Box
                sx={{
                  background: '#5d87ff',
                  color: 'white',
                  px: 3,
                  py: 1,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: 'none',
                }}
              >
                <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
                  Return Or Renew
                </Typography>
                <IconButton
                  onClick={() => {
                    setFormErrors({});
                    setIssueBookFormData({
                      advanceDate: '',
                      customerName: '',
                      amount: '',
                      paymentType: '',
                      note: '',
                    });
                    setShowEditModal(false);
                  }}
                  sx={{ color: 'white' }}
                >
                  <Close />
                </IconButton>
              </Box>
              <form onSubmit={handleEdit}>
                <input type="hidden" name="id" value={returnOrRenew.id} />
                <input type="hidden" name="bookId" value={returnOrRenew.bookId} />
                <Box p={3}>
                  <Grid2 container spacing={3}>
                    {/* Return or Renew */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <FormControl
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': {
                              borderColor: '#e0e0e0',
                            },
                            '&:hover fieldset': {
                              borderColor: '#3f51b5',
                            },
                          },
                        }}
                        size="small"
                        fullWidth
                      >
                        <InputLabel id="branchLabel">Select Return/Renew</InputLabel>
                        <Select
                          size="small"
                          labelId="branchLabel"
                          label="Select Return/Renew"
                          name="type"
                          value={returnOrRenew?.type || null}
                          onChange={(e) => {
                            const { name, value } = e.target;
                            setreturnOrRenew((prev) => ({
                              ...prev,
                              [name]: value,
                            }));
                          }}
                        >
                          <MenuItem value={'return'}>Return</MenuItem>
                          <MenuItem value={'renewal'}>Renew</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid2>
                    {/* Date */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <TextField
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': {
                              borderColor: '#e0e0e0',
                            },
                            '&:hover fieldset': {
                              borderColor: '#3f51b5',
                            },
                          },
                        }}
                        size="small"
                        name="returnOrRenewalDate"
                        label="Return or Renewal Date"
                        type="date"
                        value={returnOrRenew?.returnOrRenewalDate}
                        onChange={(e) => {
                          const { name, value } = e.target;
                          setreturnOrRenew((prev) => ({
                            ...prev,
                            [name]: value,
                          }));
                        }}
                        error={!!formErrors.returnOrRenewalDate}
                        helperText={formErrors.returnOrRenewalDate}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{
                          min: new Date().toISOString().split('T')[0], // 👈 today's date as min
                        }}
                      />
                    </Grid2>
                    {/* Fine Amount */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <TextField
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': {
                              borderColor: '#e0e0e0',
                            },
                            '&:hover fieldset': {
                              borderColor: '#3f51b5',
                            },
                          },
                        }}
                        size="small"
                        name="fine_amount"
                        label="Fine Amount"
                        type="text"
                        value={returnOrRenew.fine_amount}
                        onChange={(e) => {
                          const { name, value } = e.target;
                          setreturnOrRenew((prev) => ({
                            ...prev,
                            [name]: value,
                          }));
                        }}
                        error={!!formErrors.fine_amount}
                        helperText={formErrors.fine_amount}
                      // InputLabelProps={{ shrink: true }}
                      />
                    </Grid2>
                  </Grid2>
                </Box>
                {/* Actions */}
                <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                  <Box
                    sx={{
                      p: 2,
                      bgcolor: '#f5f5f5',
                      display: 'flex',
                      gap: 2,
                      justifyContent: 'flex-end',
                      borderTop: '1px solid #e0e0e0',
                    }}
                  >
                    <Button
                      variant="contained"
                      color="error"
                      sx={{ mr: 2, borderRadius: 2, textTransform: 'none', px: 3 }}
                      disabled={isBtnDisabled}
                      onClick={() => {
                        setFormErrors({});
                        setIssueBookFormData({
                          accountName: '',
                          accountNo: '',
                          openingBalance: '',
                          note: '',
                        });
                        setShowEditModal(false);
                      }}
                      startIcon={<Cancel />}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="contained"
                      sx={{ mr: 2, borderRadius: 2, textTransform: 'none', px: 3 }}
                      disabled={isBtnDisabled}
                      type="submit"
                      startIcon={isBtnDisabled ? <CircularProgress size={18} /> : <Edit />}
                    >
                      {isBtnDisabled ? 'Loading...' : 'Edit'}
                    </Button>
                  </Box>
                </Grid2>
              </form>
            </Box>
          </Modal>
        </Grid2>
      )}
    </>
  );
}

export default BookIssuePage;
