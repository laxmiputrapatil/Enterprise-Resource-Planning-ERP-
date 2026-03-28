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
  Avatar,
} from '@mui/material';
import { Add, Cancel, Close, Delete, Edit, LockRounded, MoreVert } from '@mui/icons-material';
import { ReactComponent as Spinner } from 'src/assets/loders/Spinner.svg';
import { ReactComponent as NoDataImg } from '/public/noData.svg';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../api/apiCall';
import { getBranchData } from '../../../../api/branchData';
import { hitApi2 } from '../../../../api/apiCall2';
import { formatCurrency } from '../../../../utils/currency-formatter/currencyFormater';

const mId = 17;
const sId = 2;

function BooksPage() {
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
  const [fetchedCategoryData, setFetchedCategoryData] = useState(null);
  const [bookFormDate, setBookFormData] = useState({
    id: '',
    programType: '',
    branch: '',
    title: '',
    purchaseDate: '',
    bookCategory: '',
    publisher: '',
    price: '',
    totalStock: '',
    isbn_no: '',
    edition: '',
    author: '',
    description: '',
    file: '',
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
    if (!bookFormDate.accountName) newErrors.accountName = 'Account name is required';
    if (!bookFormDate.accountNo) newErrors.accountNo = 'Account No. is required';
    if (!bookFormDate.openingBalance) newErrors.openingBalance = 'Opening balance is required';
    setFormErrors(newErrors);
    // Return true if no errors
    return Object.keys(newErrors).length === 0;
  };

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
      const response = await hitApi('/library/book', 'bookDetails', fd);
      console.log(response.data);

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
    setBookFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  async function handleDelete(id) {
    setIsBtnDisable(true);
    const fd = new FormData();
    fd.append('id', id);
    // fd.forEach((k, v) => console.log(v, k));
    const res = await hitApi('/library/book', 'bookDetails', fd);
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
    fd.forEach((k, v) => console.log(v, k));
    const res = await hitApi2('/library/book', 'addBook', fd);
    console.log(res);

    setIsBtnDisable(false);
    if (res.success) {
      setData([]);
      setCurrentPage(1);
      setSearchQuery('');
      setHasMore(true);
      fetchSubjects(currentPage, searchQuery.trim());
      setBookFormData({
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

  async function getDetailsForUpdate(id) {
    setIsEditEnable(true);
    const fd = new FormData();
    fd.append('id', id);
    const res = await hitApi2('/library/book', 'getDetailsForUpdate', fd);
    // console.log("category",res);
    setIsEditEnable(false);
    if (res.success) {
      setBookFormData({
        author: res.data?.[0]?.author,
        branch: res.data?.[0]?.branch_id,
        bookCategory: res.data?.[0]?.category_id,
        file: res.data?.[0]?.cover,
        // c: res.data?.[0]?.created_at,
        description: res.data?.[0]?.description,
        edition: res.data?.[0]?.edition,
        id: res.data?.[0]?.id,
        isbn_no: res.data?.[0]?.isbn_no,
        // c: res.data?.[0]?.issued_copies,
        price: res.data?.[0]?.price,
        publisher: res.data?.[0]?.publisher,
        purchaseDate: res.data?.[0]?.purchase_date,
        // c: res.data?.[0]?.status,
        title: res.data?.[0]?.title,
        totalStock: res.data?.[0]?.total_stock,
        // c: res.data?.[0]?.updated_at,
      });
      setShowEditModal(true);
    } else {
      if (res.messages?.length > 0) res.messages.forEach((msg) => toast.error(msg));
      else toast.error(res.message);
    }
  }

  async function handleEdit(e) {
    e.preventDefault();
    // if (!validateForm()) return;
    setIsBtnDisable(true);
    const fd = new FormData(e.target);
    // fd.forEach((k, v) => console.log(v, k));
    const res = await hitApi('/library/book', 'updateBookCategory', fd);
    console.log(res);
    setIsBtnDisable(false);
    if (res.success) {
      setData([]);
      setCurrentPage(1);
      setSearchQuery('');
      setHasMore(true);
      fetchSubjects(currentPage, searchQuery.trim());
      setBookFormData({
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
    console.log(res);
    setFetchedBranchData(res.data);
  }

  // Fetch Category List
  async function getCategoryList(id) {
    const fd = new FormData();
    fd.append('branch', id);
    const res = await hitApi('/library/bookCategory', 'getBokCategoryOnChangeOfBranch', fd);
    // console.log("catgory",res);
    setFetchedCategoryData(res.data);
  }

  // Fetching Branch
  useEffect(() => {
    getBranchList();
  }, []);

  // Fetching Category
  useEffect(() => {
    getCategoryList(bookFormDate.branch);
  }, [bookFormDate.branch]);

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

  console.log(data);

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
                  Add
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
                      {[
                        '#',
                        'Branch Name',
                        'Book Details',
                        'Edition & ISNB No.',
                        'Price',
                        'Publisher',
                        'Purchase Date',
                        'Total Stock',
                        'Issued Copies',
                        'Action',
                      ].map((ele, idx) => (
                        <TableCell
                          key={idx}
                          sx={ele === 'Note' ? { width: '10px' } : undefined} // Adjust width as needed
                        >
                          <Typography key={idx} variant="body1" color="#ffffff" fontWeight={'bold'}>
                            {ele}
                          </Typography>
                        </TableCell>
                      ))}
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
                        {/* Sl. No. */}
                        <TableCell>
                          <Typography variant="body2" color="#000">
                            {idx + 1}
                          </Typography>
                        </TableCell>
                        {/* Branch Name */}
                        <TableCell width={200}>
                          <Typography variant="body2" color="#000">
                            {item.branchName}
                          </Typography>
                        </TableCell>
                        {/* Book Details */}
                        <TableCell>
                          <Stack alignItems={'center'} spacing={2} direction={'row'}>
                            <Box>
                              <Avatar
                                sx={{ width: 60, height: 80 }}
                                alt={item?.title}
                                variant="rounded"
                                src={`http://192.168.1.103/projects/schoolErp/${item?.cover}`}
                              />
                            </Box>
                            <Stack>
                              <Typography variant="body1" color="#000" fontWeight={1000}>
                                {item?.title}
                              </Typography>
                              <Typography variant="body2" color="#000" fontWeight={1000}>
                                {item?.author}
                              </Typography>
                              <Typography variant="body2" color="#000">
                                {item?.categoryName}
                              </Typography>
                              <Typography variant="body2" color="#000">
                                {item?.description}
                              </Typography>
                            </Stack>
                          </Stack>
                        </TableCell>
                        {/* Edition And ISNB */}
                        <TableCell>
                          <Typography variant="body2" color="#000">
                            <strong>Edition:</strong> {item?.edition}
                            <br />
                            <strong>ISNB No.: </strong>
                            {item?.isbn_no}
                          </Typography>
                        </TableCell>
                        {/* Price */}
                        <TableCell>
                          <Typography variant="body2" color="#000" fontWeight={1000}>
                            {formatCurrency(item.price || 0)}
                          </Typography>
                        </TableCell>
                        {/* Publisher */}
                        <TableCell>
                          <Typography variant="body2" color="#000" fontWeight={1000}>
                            {item.publisher}
                          </Typography>
                        </TableCell>
                        {/* Purchase Date */}
                        <TableCell>
                          <Typography variant="body2" color="#000">
                            {item.purchase_date?.split('-').reverse().join('-')}
                          </Typography>
                        </TableCell>
                        {/* Total Stock */}
                        <TableCell>
                          <Typography variant="body2" color="#000" fontWeight={1000}>
                            {item.total_stock}
                          </Typography>
                        </TableCell>
                        {/* Issued Copies */}
                        <TableCell>
                          <Typography variant="body2" color="#000" fontWeight={1000}>
                            {item.issued_copies}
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
                                    isEditEnable ? <CircularProgress size={16} /> : <Edit />
                                  }
                                  onClick={() => {
                                    getDetailsForUpdate(item?.id);
                                    if (isEditEnable) {
                                      handleMenuClose(item.id);
                                    }
                                  }}
                                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                                >
                                  {isEditEnable ? 'Wait..' : 'Edit'}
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
              setBookFormData({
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
                width: { xs: '90%', sm: '90%', md: 700 },
                maxHeight: { xs: '90vh', md: 'auto' },
                overflowY: { xs: 'auto', md: 'visible' },
                bgcolor: 'background.paper',
                boxShadow: 24,
                borderRadius: 3,
                p: 0,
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
                }}
              >
                <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
                  Add Book
                </Typography>
                <IconButton
                  onClick={() => {
                    setFormErrors({});
                    setShowAddModal(false);
                    setBookFormData({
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

              <form onSubmit={handleAdd}>
                <Box p={{ xs: 2, sm: 3 }}>
                  <Grid2 container spacing={2}>
                    {/* Branch */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <FormControl
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                        size="small"
                        fullWidth
                      >
                        <InputLabel id="branchLabel">
                          Select Branch <span style={{ color: 'red' }}>*</span>
                        </InputLabel>
                        <Select
                          size="small"
                          labelId="branchLabel"
                          label={
                            <>
                              Select Branch <span style={{ color: 'red' }}>*</span>
                            </>
                          }
                          name="branch"
                          value={bookFormDate?.branch || ''}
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
                                maxHeight: 300, // makes dropdown scrollable if too long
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
                              title={branch.name} // optional tooltip on hover
                            >
                              {branch.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* Book Title */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        size="small"
                        name="title"
                        label={
                          <>
                            Book Title<span style={{ color: 'red' }}>*</span>
                          </>
                        }
                        value={bookFormDate.title}
                        onChange={handleAddChange}
                        error={!!formErrors.title}
                        helperText={formErrors.title}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      />
                    </Grid2>

                    {/* ISBN No */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        size="small"
                        name="isbn_no"
                        label="Book ISBN No"
                        value={bookFormDate.isbn_no}
                        onChange={handleAddChange}
                        error={!!formErrors.isbn_no}
                        helperText={formErrors.isbn_no}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      />
                    </Grid2>

                    {/* Author */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        size="small"
                        name="author"
                        label="Author"
                        value={bookFormDate.author}
                        onChange={handleAddChange}
                        error={!!formErrors.author}
                        helperText={formErrors.author}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      />
                    </Grid2>

                    {/* Edition */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        size="small"
                        name="edition"
                        label="Edition"
                        value={bookFormDate.edition}
                        onChange={handleAddChange}
                        error={!!formErrors.edition}
                        helperText={formErrors.edition}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      />
                    </Grid2>

                    {/* Purchase Date */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        type="date"
                        size="small"
                        name="purchaseDate"
                        label={
                          <>
                            Purchase Date <span style={{ color: 'red' }}>*</span>
                          </>
                        }
                        value={bookFormDate.purchaseDate}
                        onChange={handleAddChange}
                        error={!!formErrors.purchaseDate}
                        helperText={formErrors.purchaseDate}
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

                    {/* Category */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <FormControl
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                        size="small"
                        fullWidth
                      >
                        <InputLabel id="categoryLabel">
                          Select Category <span style={{ color: 'red' }}>*</span>
                        </InputLabel>
                        <Select
                          size="small"
                          labelId="categoryLabel"
                          name="bookCategory"
                          value={bookFormDate?.bookCategory || ''}
                          onChange={handleAddChange}
                          label="Select Category"
                        >
                          {fetchedCategoryData?.map((category) => (
                            <MenuItem key={category.id} value={category.id}>
                              {category.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* Publisher */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        size="small"
                        name="publisher"
                        label={
                          <>
                            Publisher <span style={{ color: 'red' }}>*</span>
                          </>
                        }
                        value={bookFormDate.publisher}
                        onChange={handleAddChange}
                        error={!!formErrors.publisher}
                        helperText={formErrors.publisher}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      />
                    </Grid2>

                    {/* Price */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <TextField
                        type="number"
                        inputMode="numeric"
                        fullWidth
                        size="small"
                        name="price"
                        label={
                          <>
                            Price <span style={{ color: 'red' }}>*</span>
                          </>
                        }
                        value={bookFormDate.price}
                        onChange={handleAddChange}
                        error={!!formErrors.price}
                        helperText={formErrors.price}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      />
                    </Grid2>

                    {/* Total Stock */}
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <TextField
                        type="number"
                        inputMode="numeric"
                        fullWidth
                        size="small"
                        name="totalStock"
                        label={
                          <>
                            Total Stock <span style={{ color: 'red' }}>*</span>
                          </>
                        }
                        value={bookFormDate.totalStock}
                        onChange={handleAddChange}
                        error={!!formErrors.totalStock}
                        helperText={formErrors.totalStock}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            '& fieldset': { borderColor: '#e0e0e0' },
                            '&:hover fieldset': { borderColor: '#3f51b5' },
                          },
                        }}
                      />
                    </Grid2>

                    {/* Description */}
                    <Grid2 size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        size="small"
                        name="description"
                        label="Description"
                        value={bookFormDate.description}
                        onChange={handleAddChange}
                        error={!!formErrors.description}
                        helperText={formErrors.description}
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
                </Box>

                {/* Actions */}
                <Box
                  sx={{
                    p: 2,
                    bgcolor: '#f5f5f5',
                    display: 'flex',
                    gap: 2,
                    justifyContent: 'flex-end',
                    borderTop: '1px solid #e0e0e0',
                    flexWrap: 'wrap',
                  }}
                >
                  <Button
                    variant="contained"
                    color="error"
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      px: 3,
                      flexGrow: { xs: 1, sm: 0 },
                    }}
                    disabled={isBtnDisabled}
                    onClick={() => {
                      setFormErrors({});
                      setBookFormData({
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
                      px: 3,
                      flexGrow: { xs: 1, sm: 0 },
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
          </Modal>

        </Grid2>
      )}
    </>
  );
}

export default BooksPage;
