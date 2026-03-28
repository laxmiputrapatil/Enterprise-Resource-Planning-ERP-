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
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography,
  Tooltip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { useNavigate } from 'react-router';
import BlankCard from '../../../../shared/BlankCard';
import { IconTrash } from '@tabler/icons';
import toast from 'react-hot-toast';
import { getReceptionData } from '../../../../../api/reception';
import { Edit, Delete, Person } from '@mui/icons-material';
import userImg from 'src/assets/images/profile/user-1.jpg';
import { getAcadamicData } from '../../../../../api/acadamic';
import { getBranchData } from '../../../../../api/branchData';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';
import * as XLSX from 'xlsx';
import NoData from 'src/assets/NoData.jpg';
const mId = 6;
const sId = 1;

function DeactivatedStudentsListPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [detailsModal, setDetailsModal] = useState(false);
  const [deleteEmpModal, setDeleteEmpModal] = useState(false);
  const [reloadData, setReloadData] = useState(false);
  const [FetchedBranchList, setFetchedBranchList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [fetchedSectionList, setFetchedSectionList] = useState(null);
  const [fetchedStudentsList, setFetchedStudentsLists] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true);
  const [noOfRows, setNoOfRows] = useState(null);
  const [access, setAccess] = useState({});

  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  useEffect(() => {
    selectedBranch && getClassList(selectedBranch);
  }, [selectedBranch]);

  async function handleDeletEmployee(e) {
    const loadingId = toast.loading('Deleting...');
    const fd = new FormData();
    fd.append('id', e);
    const res = await getReceptionData('studentsloyee/studentsloyeeCurl', 'deleteEmployee', fd);

    if (res.success) {
      toast.dismiss(loadingId);
      setDeleteEmpModal(false);
      toast.success(res.message);
      setReloadData((prev) => !prev);
    } else {
      toast.dismiss(loadingId);
      toast.error(res.message);
    }
  }

  async function getClassList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    if (res.success) {
      setFetchedClassList(res.data);
    } else {
      setFetchedClassList([{ value: '', label: 'No Record Found' }]);
    }
  }

  async function getSectionList(selectedBranch, classId) {
    const fd = new FormData();
    fd.append('branch[]', selectedBranch);
    fd.append('class[]', classId);
    const res = await getAcadamicData(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    if (res.success) {
      setFetchedSectionList(res.data);
    } else {
      setFetchedSectionList([{ value: '', label: 'No Record Found' }]);
    }
  }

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

  useEffect(() => {
    selectedClass && getSectionList(selectedBranch, selectedClass);
  }, [selectedBranch, selectedClass]);

  const lastSubjectRef = useCallback(
    (node) => {
      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function fetchStudentsList(branchId, classId, sectionId, page, query) {
    if (!hasMore) {
      return;
    }
    setLoading(true);
    const fd = new FormData();
    fd.append('branch', branchId);
    fd.append('class', classId);
    fd.append('section', sectionId || '0');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    fd.append('status', '0');

    try {
      const response = await hitApi('admission/createAddmissionMain', 'getStudentDetails', fd);
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        setNoOfRows(response?.noOfRows);
        setFetchedStudentsLists((prev) =>
          page === 1 ? response.data : [...prev, ...response.data],
        );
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
    if (selectedBranch && selectedClass) {
      fetchStudentsList(selectedBranch, selectedClass, selectedSection, currentPage, searchQuery);
    }
  }, [selectedBranch, selectedClass, selectedSection, currentPage, searchQuery, hasMore]);

  async function downloadXlSX(branchId, classId, sectionId) {
    const fd = new FormData();
    fd.append('branch', branchId);
    fd.append('class', classId);
    fd.append('section', sectionId || '0');
    const res = await hitApi('admission/createAddmissionMain', 'getStudentDetailsForExcel', fd);
    const data = res.data;
    if (data?.length > 0) {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
      const workbookBinary = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array',
      });
      const blob = new Blob([workbookBinary], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
      });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${data[0]?.Branch_Name}-${data[0]?.Class_Name}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  return (
    <>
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
          {/* Filter Controls - Mobile Responsive */}
          <Grid container spacing={1} sx={{ width: '100%' }}>

            {/* Select Branch */}
            <Grid item size={{ xs: 12, md: 6, lg: 5, xl: 5 }}>
              <FormControl size="small" sx={{ width: '100%' }}>
                <InputLabel id="branchLabel">Select Branch</InputLabel>
                <Select
                  size="small"
                  label="Select Branch"
                  labelId="branchLabel"
                  value={selectedBranch || ''}
                  onChange={(e) => {
                    setSelectedBranch(e.target.value);
                    setSelectedClass(null);
                    setSelectedSection(null);
                    setFetchedStudentsLists([]);
                    setCurrentPage(1);
                    setHasMore(true);
                  }}
                  displayEmpty
                  renderValue={(selected) => {
                    if (!selected) return 'Select Branch';
                    const selectedObj = FetchedBranchList?.find(
                      (b) => b.id === selected
                    );
                    const name = selectedObj?.name || '';
                    return (
                      <Box
                        title={name} // Show full name on hover
                        sx={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: 'block',
                          width: '100%',
                        }}
                      >
                        {name}
                      </Box>
                    );
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        maxHeight: 300,
                        width: 'auto',
                      },
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'black',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'black',
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'black',
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select Branch
                  </MenuItem>
                  {FetchedBranchList?.map((branch) => (
                    <MenuItem
                      key={branch.id}
                      value={branch.id}
                      title={branch.name}
                      sx={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '100%',
                      }}
                    >
                      {branch.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>


            {/* Select Class */}
            <Grid item size={{ xs: 12, md: 6, lg: 2, xl: 2 }}>
              <FormControl size="small" sx={{ width: '100%' }} disabled={!selectedBranch}>
                <InputLabel id="classLabel">Select Class</InputLabel>
                <Select
                  size="small"
                  label="Select Class"
                  labelId="classLabel"
                  value={selectedClass || ''}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    setSelectedSection(null);
                    setFetchedStudentsLists([]);
                    setCurrentPage(1);
                    setHasMore(true);
                  }}
                >
                  {fetchedClassList?.length > 0 ? (
                    fetchedClassList.map((classes) => (
                      <MenuItem key={classes.id} value={classes.id}>
                        {classes.name}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem value="" disabled>
                      No Records
                    </MenuItem>
                  )}
                </Select>
              </FormControl>
            </Grid>

            {/* Select Section */}
            <Grid item size={{ xs: 12, md: 5, lg: 2, xl: 2 }}>
              <FormControl size="small" sx={{ width: '100%' }} disabled={!selectedClass}>
                <InputLabel id="sectionLabel">Select Section</InputLabel>
                <Select
                  size="small"
                  label="Select Section"
                  labelId="sectionLabel"
                  value={selectedSection || ''}
                  onChange={(e) => {
                    setSelectedSection(e.target.value);
                    setFetchedStudentsLists([]);
                    setCurrentPage(1);
                    setHasMore(true);
                  }}
                >
                  <MenuItem value="">Select All</MenuItem>
                  {fetchedSectionList?.length > 0 ? (
                    fetchedSectionList.map((sections) => (
                      <MenuItem key={sections.key} value={sections.key}>
                        {sections.label}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem value="" disabled>
                      No Records
                    </MenuItem>
                  )}
                </Select>
              </FormControl>
            </Grid>

            {/* Search */}
            <Grid item size={{ xs: 12, md: 5, lg: 2, xl: 2 }}>
              <TextField
                size="small"
                fullWidth
                onChange={(e) => {
                  setFetchedStudentsLists([]);
                  setHasMore(true);
                  setCurrentPage(1);
                  setSearchQuery(e.target.value);
                }}
                label="Search..."
                variant="outlined"
              />
            </Grid>

            {/* Student Count Button */}
            <Grid item size={{ xs: 12, md: 2, lg: 1, xl: 1 }}>
              <Tooltip title="Total Number of Students">
                <Button
                  size="small"
                  onClick={() => {
                    downloadXlSX(selectedBranch, selectedClass, selectedSection);
                  }}
                  sx={{ height: '100%', width: isMobile ? '100%' : 'auto' }}
                  startIcon={<Person />}
                >
                  {noOfRows}
                </Button>
              </Tooltip>
            </Grid>
          </Grid>

          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>

          {/* Students List - Mobile Responsive */}
          {fetchedStudentsList.map((students, idx) => (
            <Grid
              onClick={() => {
                localStorage.setItem('studentId', students.id);
                localStorage.setItem('enrollId', students.enrollId);
                navigate(
                  `/admission/student-profile/basic-details/${students.id}/${students?.enrollId}`,
                );
              }}
              key={idx}
              ref={idx === fetchedStudentsList.length - 1 ? lastSubjectRef : null}
              size={{ xs: 12, md: 6, lg: 6, xl: 6 }}
              sx={{
                '&:hover': {
                  backgroundColor: '#f0f0f0',
                  cursor: 'pointer',
                  transform: 'scale(1.02)',
                  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                },
                transition: 'all 0.2s ease',
                mb: isMobile ? 2 : 0,
              }}
            >
              <BlankCard>
                <CardContent sx={{ p: isMobile ? 2 : 'inherit' }}>
                  <Stack
                    direction={isMobile ? 'column' : 'row'}
                    gap={1}
                    alignItems={isMobile ? 'flex-start' : 'center'}
                    justifyContent={'space-between'}
                  >
                    <Stack
                      direction={'row'}
                      gap={1}
                      alignItems={'center'}
                      sx={{ width: isMobile ? '100%' : 'auto' }}
                    >
                      {/* Student Image */}
                      <Stack
                        direction={'row'}
                        alignItems={'center'}
                        gap={1}
                        fontWeight={'600'}
                        fontSize={'1rem'}
                      >
                        {!students?.photo ? (
                          <img src={userImg} alt="" width={80} />
                        ) : (
                          <img src={students?.photo} alt="" width={80} />
                        )}
                      </Stack>

                      {/* Student Details */}
                      <Stack
                        alignItems={'left'}
                        justifyContent={'start'}
                     
                        fontWeight={'600'}
                        fontSize={'1rem'}
                        sx={{ flex: 1 }}
                      >
                        <Typography variant="h6">
                          {students?.first_name} &nbsp;{' '}
                          {students?.last_name && students?.last_name !== '.'
                            ? students?.last_name
                            : ''}{' '}
                          &nbsp; {students?.gender === 'Male' ? `S/O` : `D/O`} &nbsp;{' '}
                          {students?.father_name}
                        </Typography>
                        <Typography fontWeight={600} variant="body2">
                          Class: {students?.className} {students?.sectionName}
                          <br />
                          <span style={{ fontWeight: '700',  }}>
                            Roll No: {students?.roll}
                          </span>
                        </Typography>

                        <Typography fontWeight={600} variant="body2">
                          Mobile No: {students?.mobileno}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                </CardContent>
              </BlankCard>
            </Grid>
          ))}

          {/* Loading and No More Data Messages */}
          {loading ? (
            <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography align="center">Loading...</Typography>
            </Grid>
          ) : fetchedStudentsList.length === 0 ? (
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
            }}
            aria-labelledby="studentsloyee-details-modal"
            aria-describedby="studentsloyee-details-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: isMobile ? 2 : 4,
                borderRadius: 2,
                maxWidth: isMobile ? '95%' : 600,
                margin: 'auto',
                mt: 5,
                maxHeight: isMobile ? '90vh' : 'auto',
                overflow: 'auto',
              }}
            >
              <Typography variant="h6" component="h2" gutterBottom>
                Employee Details
              </Typography>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={2}>
                      <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        flexDirection: isMobile ? 'column' : 'row'
                      }}>
                        {/* Profile Image */}
                        <Box>
                          {selectedRow?.photo === 'defualt.png' ? (
                            <img src={userImg} alt="Profile" width={80} />
                          ) : (
                            <img src={selectedRow?.photo} alt="Profile" width={80} />
                          )}
                        </Box>

                        {/* Text Content */}
                        <Box sx={{ textAlign: isMobile ? 'center' : 'left' }}>
                          <Typography variant="h6">
                            {selectedRow?.first_name} &nbsp; {selectedRow?.last_name} &nbsp;
                            {selectedRow?.gender === 'Male'
                              ? `S/O ${selectedRow?.father_name}`
                              : `D/O ${selectedRow?.father_name}`}
                          </Typography>
                          <Typography fontWeight={600} variant="body2">
                            Class: {selectedRow?.className} &nbsp; {selectedRow?.sectionName}
                            &nbsp;&nbsp; &nbsp; &nbsp; Roll No: {selectedRow?.roll}
                          </Typography>
                          <Typography fontWeight={600} variant="body2">
                            Mobile No: {selectedRow?.mobileno}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>Admission Date</TableCell>
                    <TableCell>{selectedRow?.admission_date}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>Register No</TableCell>
                    <TableCell>{selectedRow?.register_no}</TableCell>
                  </TableRow>

                  {selectedRow?.satNo && (
                    <TableRow>
                      <TableCell>SAT No</TableCell>
                      <TableCell>{selectedRow?.satNo}</TableCell>
                    </TableRow>
                  )}
                  <TableRow>
                    <TableCell>Enroll Id</TableCell>
                    <TableCell>{selectedRow?.enrollId}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>Birthday</TableCell>
                    <TableCell>{selectedRow?.birthday}</TableCell>
                  </TableRow>

                  {selectedRow?.mother_tongue && selectedRow?.mother_tongue !== '.' && (
                    <TableRow>
                      <TableCell>Mother Tongue</TableCell>
                      <TableCell>{selectedRow?.mother_tongue}</TableCell>
                    </TableRow>
                  )}

                  {selectedRow?.religion && selectedRow?.religion !== '.' && (
                    <TableRow>
                      <TableCell>Religion</TableCell>
                      <TableCell>{selectedRow?.religion}</TableCell>
                    </TableRow>
                  )}

                  {selectedRow?.caste && selectedRow?.caste !== '.' && (
                    <TableRow>
                      <TableCell>Religion</TableCell>
                      <TableCell>{selectedRow?.caste}</TableCell>
                    </TableRow>
                  )}

                  <TableRow>
                    <TableCell>Branch Name</TableCell>
                    <TableCell>
                      <Typography fontWeight={600} fontSize={14} variant="p">
                        {selectedRow?.branchName}
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <Box sx={{
                mt: 2,
                textAlign: 'right',
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                gap: 1,
                justifyContent: 'flex-end'
              }}>
                <Button
                  variant="text"
                  color="primary"
                  startIcon={<Edit />}
                  onClick={() => {
                    navigate(`/edit-studentsloyee/${selectedRow?.id}`);
                  }}
                  sx={{ mr: isMobile ? 0 : 2 }}
                  fullWidth={isMobile}
                >
                  Edit
                </Button>
                <Button
                  variant="text"
                  color="error"
                  startIcon={<Delete />}
                  onClick={() => {
                    setDetailsModal(false);
                    setDeleteEmpModal(true);
                  }}
                  fullWidth={isMobile}
                >
                  Delete
                </Button>
              </Box>
            </Box>
          </Modal>

          {/* Delete Modal */}
          <Modal
            open={deleteEmpModal}
            onClose={() => {
              setDeleteEmpModal(false);
            }}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: isMobile ? '90%' : 400,
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: isMobile ? 2 : 4,
                borderRadius: 2,
                border: 'none',
                outline: 'none',
              }}
            >
              <Typography id="modal-modal-title" variant="h6" component="h2">
                Delete Record
              </Typography>
              <Typography id="modal-modal-description" sx={{ mt: 2 }}>
                Are you sure you want to delete this record? This action cannot be reverted.
              </Typography>
              <Stack
                mt={3}
                direction={isMobile ? 'column' : 'row'}
                gap={2}
                justifyContent={'end'}
              >
                <Button
                  onClick={() => {
                    setDeleteEmpModal(false);
                    setSelectedRow(null);
                  }}
                  variant="text"
                  fullWidth={isMobile}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDeletEmployee(selectedRow?.id)}
                  startIcon={<IconTrash width={18} />}
                  variant="text"
                  color="error"
                  fullWidth={isMobile}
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

export default DeactivatedStudentsListPage;