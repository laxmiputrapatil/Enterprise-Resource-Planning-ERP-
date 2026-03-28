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
import { Add, Cancel, Close, Delete, Edit, LockRounded, MoreVert } from '@mui/icons-material';
import { ReactComponent as Spinner } from 'src/assets/loders/Spinner.svg';
import { ReactComponent as NoDataImg } from '/public/noData.svg';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../api/apiCall';
import { getBranchData } from '../../../../api/branchData';
import { hitApi2 } from '../../../../api/apiCall2';
import { getAcadamicData } from '../../../../api/acadamic';

const mId = 18;
const sId = 1;

function HomeworkPage() {
  const [currentBranchFromStorage] = useState(localStorage.getItem('currentBranchId'));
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
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [fetchedSectionList2, setFetchedSectionList2] = useState([]);
  const [fetchedClassList2, setFetchedClassList2] = useState([]);
  const [subjects2, setSubjects2] = useState([]);

  const [homeworkFormData, setHomeworkFormData] = useState({
    branch: '',
    class: '',
    section: '',
    subject: '',
    dateOfHomework: '',
    dateOfSubmission: '',
    scheduleDate: '',
    homeWork: '',
  });
  const [listFilter, setListFilter] = useState({
    subject: '',
    section: '',
    class: '',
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

  console.log(access);

  const validateForm = () => {
    const newErrors = {};
    if (!homeworkFormData.accountName) newErrors.accountName = 'Account name is required';
    if (!homeworkFormData.accountNo) newErrors.accountNo = 'Account No. is required';
    if (!homeworkFormData.openingBalance) newErrors.openingBalance = 'Opening balance is required';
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

  async function fetchSubjects(page, query, branchId, classId, sectionId, subjectId) {
    if (loading || !hasMore) return;

    setLoading(true);
    const fd = new FormData();
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    fd.append('centerBranch', branchId);
    fd.append('class', classId);
    fd.append('section', sectionId);
    fd.append('subject', subjectId);

    try {
      const response = await hitApi('/homeworks/homework', 'getHomeWorkDetails', fd);
      console.log('List ', response.data);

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
    if (
      currentPage &&
      currentBranchFromStorage &&
      listFilter.class &&
      listFilter.section &&
      listFilter.subject
    ) {
      fetchSubjects(
        currentPage,
        searchQuery.trim(),
        currentBranchFromStorage,
        listFilter.class,
        listFilter.section,
        listFilter.subject,
      );
    }
  }, [
    currentPage,
    searchQuery,
    hasMore,
    currentBranchFromStorage,
    listFilter.class,
    listFilter.section,
    listFilter.subject,
  ]);

  const handleAddChange = (e) => {
    const { name, value } = e.target;
    setHomeworkFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  async function handleDelete(id) {
    setIsBtnDisable(true);
    const fd = new FormData();
    fd.append('id', id);
    // fd.forEach((k, v) => console.log(v, k));
    const res = await hitApi('/library/bookCategory', 'deleteBookCategory', fd);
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
    const res = await hitApi2('/homeworks/homework', 'addHomeWork', fd);
    console.log(res);

    setIsBtnDisable(false);
    if (res.success) {
      setData([]);
      setCurrentPage(1);
      setSearchQuery('');
      setHasMore(true);
      fetchSubjects(currentPage, searchQuery.trim());
      setHomeworkFormData({
        branch: '',
        class: '',
        section: '',
        subject: '',
        dateOfHomework: '',
        dateOfSubmission: '',
        scheduleDate: '',
        homeWork: '',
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
    const res = await hitApi2('/library/bookCategory', 'getDetailsForUpdate', fd);
    console.log(res);
    setIsEditEnable(false);
    if (res.success) {
      setHomeworkFormData({
        id: res.data?.[0]?.id,
        branch: res.data?.[0]?.branch_id,
        categoryname: res.data?.[0]?.name,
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
    const res = await hitApi('/library/bookCategory', 'updateBookCategory', fd);
    console.log(res);
    setIsBtnDisable(false);
    if (res.success) {
      setData([]);
      setCurrentPage(1);
      setSearchQuery('');
      setHasMore(true);
      fetchSubjects(currentPage, searchQuery.trim());
      setHomeworkFormData({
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

  // Fetching Session And Branch
  useEffect(() => {
    getBranchList();
  }, []);

  // Fetch Classes
  async function getClassList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    console.log(res);
    if (res.success) {
      setFetchedClassList(res.data);
    } else {
      setFetchedClassList([{ value: '', label: 'No Record Found' }]);
    }
  }

  // Fetch Classes
  useEffect(() => {
    getClassList(currentBranchFromStorage);
  }, []);

  // Fetch Section
  async function getSectionList(selectedBranch, classId) {
    const fd = new FormData();
    fd.append('branch[]', selectedBranch);
    fd.append('class[]', classId);
    const res = await getAcadamicData(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    console.log(res);
    if (res.success) {
      setFetchedSectionList(res.data);
    } else {
      setFetchedSectionList([{ value: '', label: 'No Record Found' }]);
    }
  }

  // Fetch Section
  useEffect(() => {
    listFilter.class && getSectionList(currentBranchFromStorage, listFilter.class);
  }, [currentBranchFromStorage, listFilter.class]);

  // Fetch Subjects for selectec Class & Section
  async function fetchSubjectFromFilter(branchId, classId, sectionId) {
    if (!classId || !sectionId) return;
    const fd = new FormData();
    fd.append('branch', branchId);
    fd.append('class', classId);
    fd.append('section[]', sectionId);
    try {
      const response = await hitApi('exam_master/exam', 'getSubjectDetails', fd);
      console.log(response);
      if (response?.data.length > 0) {
        const subjectsData = response?.data || [];
        setSubjects(subjectsData);
      } else {
        response?.data.length === 0 &&
          toast.success('No subjects found for the selected class and sections');
        return;
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  }

  // Fetch Subjects for selectec Class & Section
  useEffect(() => {
    fetchSubjectFromFilter(currentBranchFromStorage, listFilter.class, listFilter.section);
  }, [currentBranchFromStorage, listFilter.class, listFilter.section]);

  // ******************  For Adding   ******************** ////

  // Fetch Classes
  async function getClassList2(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    console.log(res);
    if (res.success) {
      setFetchedClassList2(res.data);
    } else {
      setFetchedClassList2([{ value: '', label: 'No Record Found' }]);
    }
  }

  // Fetch Classes
  useEffect(() => {
    getClassList2(currentBranchFromStorage);
  }, []);

  // Fetch Section
  async function getSectionList2(selectedBranch, classId) {
    const fd = new FormData();
    fd.append('branch[]', selectedBranch);
    fd.append('class[]', classId);
    const res = await getAcadamicData(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    console.log(res);
    if (res.success) {
      setFetchedSectionList2(res.data);
    } else {
      setFetchedSectionList2([{ value: '', label: 'No Record Found' }]);
    }
  }

  // Fetch Section
  useEffect(() => {
    homeworkFormData.class && getSectionList2(currentBranchFromStorage, homeworkFormData.class);
  }, [currentBranchFromStorage, homeworkFormData.class]);

  // Fetch Subjects for selectec Class & Section
  async function fetchSubjectFromFilter2(branchId, classId, sectionId) {
    if (!classId || !sectionId) return;
    const fd = new FormData();
    fd.append('branch', branchId);
    fd.append('class', classId);
    fd.append('section[]', sectionId);
    try {
      const response = await hitApi('exam_master/exam', 'getSubjectDetails', fd);
      console.log(response);
      if (response?.data.length > 0) {
        const subjectsData = response?.data || [];
        setSubjects2(subjectsData);
      } else {
        response?.data.length === 0 &&
          toast.success('No subjects found for the selected class and sections');
        return;
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  }

  // Fetch Subjects for selectec Class & Section
  useEffect(() => {
    fetchSubjectFromFilter2(
      currentBranchFromStorage,
      homeworkFormData.class,
      homeworkFormData.section,
    );
  }, [currentBranchFromStorage, homeworkFormData.class, homeworkFormData.section]);

  // ******************************* ////

  // Filter Change Handler
  const handleChangeFilter = (e) => {
    const { name, value } = e.target;
    setHasMore(true);
    setListFilter((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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
          {/* Filters & Search */}
          <Grid2
            sx={{ borderBottom: '1px solid lightgrey', pb: 2 }}
            size={{ sm: 12, xs: 12, lg: 12 }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'column', md: 'row' }} // responsive stack
              spacing={2}
              justifyContent={'space-between'}
            >
              {/* Search */}
              <TextField
                label="Search description..."
                fullWidth
                size="small"
                onChange={(e) => {
                  setHasMore(true);
                  setData([]);
                  setCurrentPage(1);
                  setSearchQuery(e.target.value);
                }}
                placeholder="Search description..."
                aria-label="Favorites"
              />

              {/* Class */}
              <FormControl size="small" fullWidth>
                <InputLabel id="classLabel">Select Class</InputLabel>
                <Select
                  size="small"
                  labelId="classLabel"
                  label="Select Class"
                  name="class"
                  value={listFilter.class || null}
                  onChange={handleChangeFilter}
                >
                  {fetchedClassList?.map((classes) => (
                    <MenuItem key={classes.id} value={classes.id}>
                      {classes.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Section */}
              <FormControl size="small" fullWidth>
                <InputLabel id="sectionLabel">Select Section</InputLabel>
                <Select
                  size="small"
                  labelId="sectionLabel"
                  label="Select Section"
                  name="section"
                  value={listFilter.section || null}
                  onChange={handleChangeFilter}
                >
                  {fetchedSectionList?.map((sec) => (
                    <MenuItem key={sec.key} value={sec.key}>
                      {sec.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Subject */}
              <FormControl size="small" fullWidth>
                <InputLabel id="subjectLabel">Select Subject</InputLabel>
                <Select
                  size="small"
                  labelId="subjectLabel"
                  label="Select Subject"
                  name="subject"
                  value={listFilter.subject || null}
                  onChange={handleChangeFilter}
                >
                  {subjects?.map((sub) => (
                    <MenuItem key={sub.id} value={sub.id}>
                      {sub.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {Boolean(Number(access?.is_add)) && (
                <Button
                  size="small"
                  onClick={() => {
                    setShowAddModal(true);
                  }}
                  startIcon={<Add />}
                  color="primary"
                  variant="text"
                  fullWidth={{ xs: true, sm: true, md: false }} // full width only on mobile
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
                        'Class & Section',
                        'Subject',
                        'Date',
                        //  'Action'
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
                        <TableCell>
                          <Typography>{idx + 1}</Typography>
                        </TableCell>
                        {/* Class & Section */}
                        <TableCell>
                          <Typography variant="body1">
                            <strong> {item.className}</strong> ({item?.sectionName})
                          </Typography>
                        </TableCell>
                        {/* Subject */}
                        <TableCell>
                          <Typography variant="body1" fontWeight={1000}>
                            {item.subjectName}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Description:</strong> {item.description}
                          </Typography>
                        </TableCell>
                        {/* Date */}
                        <TableCell>
                          <Typography variant="body2" color="green" fontWeight={1000}>
                            Assinged: {item.date_of_homework?.split('-').reverse().join('-')}
                          </Typography>
                          <Typography variant="body2" color="red" fontWeight={1000}>
                            Submission: {item.date_of_homework?.split('-').reverse().join('-')}
                          </Typography>
                        </TableCell>
                        {/* Action */}
                        {/* <TableCell>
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
                        </TableCell> */}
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
              setHomeworkFormData({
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
                width: { xs: '95%', sm: '90%', md: 500 }, // responsive modal width
                bgcolor: 'background.paper',
                boxShadow: 24,
                borderRadius: 3,
                p: 0,
                overflow: 'hidden',
                maxHeight: { xs: '90vh', md: 'auto' },
                overflowY: { xs: 'auto', md: 'unset' },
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
                  Add Book Category
                </Typography>
                <IconButton
                  onClick={() => {
                    setFormErrors({});
                    setShowAddModal(false);
                    setHomeworkFormData({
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
                <Box p={3}>
                  <Grid2 container spacing={3}>
                    {/* Branch Name */}
                    {/* <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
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
                        <InputLabel id="branchLabel">Select Branch</InputLabel>
                        <Select
                          size="small"
                          labelId="branchLabel"
                          label="Select Branch"
                          name="branch"
                          value={homeworkFormData?.branch || null}
                          // onChange={(e) => {
                          //   setHomeworkFormData((prev) => ({
                          //     ...prev,
                          //     branch: e.target.value,
                          //   }));
                          // }}
                          onChange={handleAddChange}
                        >
                          {fetchedBranchData?.map((branch) => (
                            <MenuItem key={branch.id} value={branch.id}>
                              {branch.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2> */}

                    <input type="hidden" name="branch" value={currentBranchFromStorage} />

                    {/* Class */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <FormControl
                        size="small"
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
                      >
                        <InputLabel id="classLabel">Select Class</InputLabel>
                        <Select
                          size="small"
                          labelId="classLabel"
                          label="Select Class"
                          name="class"
                          value={homeworkFormData.class || null}
                          onChange={handleAddChange}
                        >
                          {fetchedClassList2?.map((classes) => (
                            <MenuItem key={classes.id} value={classes.id}>
                              {classes.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* Section */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <FormControl
                        size="small"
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
                      >
                        <InputLabel id="sectionLabel">Select Section</InputLabel>
                        <Select
                          size="small"
                          labelId="sectionLabel"
                          label="Select Section"
                          name="section"
                          value={homeworkFormData.section || null}
                          onChange={handleAddChange}
                        >
                          {fetchedSectionList2?.map((sec) => (
                            <MenuItem key={sec.key} value={sec.key}>
                              {sec.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* Subject */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <FormControl
                        size="small"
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
                      >
                        <InputLabel id="subjectLabel">Select Subject</InputLabel>
                        <Select
                          size="small"
                          labelId="subjectLabel"
                          label="Select Subject"
                          name="subject"
                          value={homeworkFormData.subject || null}
                          onChange={handleAddChange}
                        >
                          {subjects2?.map((sub) => (
                            <MenuItem key={sub.id} value={sub.id}>
                              {sub.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>

                    {/* Date of Assingment */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <TextField
                        fullWidth
                        type="date"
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
                        name="dateOfHomework"
                        label="Home Work Date"
                        value={homeworkFormData.dateOfHomework}
                        onChange={handleAddChange}
                        error={!!formErrors.dateOfHomework}
                        helperText={formErrors.dateOfHomework}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid2>

                    {/* Submission Date */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <TextField
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        type="date"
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
                        name="dateOfSubmission"
                        label="Date of Submission"
                        value={homeworkFormData.dateOfSubmission}
                        onChange={handleAddChange}
                        error={!!formErrors.dateOfSubmission}
                        helperText={formErrors.dateOfSubmission}
                      />
                    </Grid2>

                    {/* Schedule Date */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <TextField
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                        type="date"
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
                        name="scheduleDate"
                        label="Schedule Date"
                        value={homeworkFormData.scheduleDate}
                        onChange={handleAddChange}
                        error={!!formErrors.scheduleDate}
                        helperText={formErrors.scheduleDate}
                      />
                    </Grid2>

                    {/* Home Work */}
                    <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
                      <TextField
                        fullWidth
                        multiline
                        rows={4}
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
                        name="homeWork"
                        label="Homework Description"
                        placeholder="Enter homework details..."
                        value={homeworkFormData.homeWork}
                        onChange={handleAddChange}
                        error={!!formErrors.homeWork}
                        helperText={formErrors.homeWork}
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
                      sx={{
                        mr: 2,
                        borderRadius: 2,
                        textTransform: 'none',
                        px: 3,
                      }}
                      disabled={isBtnDisabled}
                      onClick={() => {
                        setFormErrors({});
                        setHomeworkFormData({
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
                        mr: 2,
                        borderRadius: 2,
                        textTransform: 'none',
                        px: 3,
                      }}
                      disabled={isBtnDisabled}
                      type="submit"
                      startIcon={isBtnDisabled ? <CircularProgress size={18} /> : <Add />}
                    >
                      {isBtnDisabled ? 'Loading...' : 'Add'}
                    </Button>
                  </Box>
                </Grid2>
              </form>
            </Box>
          </Modal>

          {/* Edit */}
          <Modal
            open={showEditModal}
            onClose={() => {
              setFormErrors({});
              setHomeworkFormData({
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
                width: { xs: '95%', sm: '90%', md: 500 }, // responsive modal width
                bgcolor: 'background.paper',
                boxShadow: 24,
                borderRadius: 3,
                p: 0,
                overflow: 'hidden',
                maxHeight: { xs: '90vh', md: 'auto' },
                overflowY: { xs: 'auto', md: 'unset' },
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
                  Edit Book Category
                </Typography>
                <IconButton
                  onClick={() => {
                    setFormErrors({});
                    setHomeworkFormData({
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
                <input type="hidden" name="id" value={homeworkFormData.id} />
                <Box p={3}>
                  <Grid2 container spacing={3}>
                    {/* Branch Name */}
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
                        <InputLabel id="branchLabel">Select Branch</InputLabel>
                        <Select
                          size="small"
                          labelId="branchLabel"
                          label="Select Branch"
                          name="branch"
                          value={homeworkFormData?.branch || null}
                          // onChange={(e) => {
                          //   setHomeworkFormData((prev) => ({
                          //     ...prev,
                          //     branch: e.target.value,
                          //   }));
                          // }}
                          onChange={handleAddChange}
                        >
                          {fetchedBranchData?.map((branch) => (
                            <MenuItem key={branch.id} value={branch.id}>
                              {branch.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid2>
                    {/* Category Name */}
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
                        name="categoryname"
                        label="Category Name"
                        value={homeworkFormData.categoryname}
                        onChange={handleAddChange}
                        error={!!formErrors.note}
                        helperText={formErrors.note}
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
                        setHomeworkFormData({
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

export default HomeworkPage;
