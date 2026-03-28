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
} from '@mui/material';
import { useNavigate } from 'react-router';
import BlankCard from '../../../../shared/BlankCard';
import { IconBuilding, IconTrash } from '@tabler/icons';
import toast from 'react-hot-toast';
import { getReceptionData } from '../../../../../api/reception';
import { Edit, Delete, Person, School } from '@mui/icons-material';
import userImg from 'src/assets/images/profile/user-1.jpg';
import { getAcadamicData } from '../../../../../api/acadamic';
import { getBranchData } from '../../../../../api/branchData';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';
import * as XLSX from 'xlsx';
import NoData from 'src/assets/NoData.jpg';

const mId = 6;
const sId = 1;

function StudentsListPage() {
  const navigate = useNavigate(); // Initialize navigation hook
  const [detailsModal, setDetailsModal] = useState(false);
  const [deleteEmpModal, setDeleteEmpModal] = useState(false);
  const [reloadData, setReloadData] = useState(false);
  const [FetchedBranchList, setFetchedBranchList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState(null);
  const [selectedClass, setSelectedClass] = useState(localStorage.getItem('slsClass'));
  const [selectedBranch, setSelectedBranch] = useState(localStorage.getItem('slsBranch'));
  const [selectedSection, setSelectedSection] = useState(localStorage.getItem('slsSection'));
  const [fetchedSectionList, setFetchedSectionList] = useState(null);
  const [fetchedStudentsList, setFetchedStudentsLists] = useState([]); // State to store student data
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available
  const [noOfRows, setNoOfRows] = useState(null); // Track if more data is available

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
      setshowCallLogDeleteModal(!showCallLogDeleteModal);
    } else {
      toast.dismiss(loadingId);
      toast.error(res.message);
    }
  }
  // Loading Class
  async function getClassList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    //
    if (res.success) {
      setFetchedClassList(res.data);
    } else {
      setFetchedClassList([{ value: '', label: 'No Record Found' }]);
    }
  }
  // Loading Section
  async function getSectionList(selectedBranch, classId) {
    const fd = new FormData();
    fd.append('branch[]', selectedBranch);
    fd.append('class[]', classId);
    // const res = await getAcadamicData('academic/sectionCurl', 'getSectionDetailsOnChangeOfBranch', fd);
    const res = await getAcadamicData(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    //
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
          // console.log("Intersected");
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
    fd.append('status', '1'); // for active students

    try {
      const response = await hitApi('admission/createAddmissionMain', 'getStudentDetails', fd);
      // console.log(response);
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

    console.log("eeeeeeeeeeeeeeeeeeeeee",res);
    const data = res.data;
    if (data?.length > 0) {
      const worksheet = XLSX.utils.json_to_sheet(data);

      // Create a new workbook and append the worksheet
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'List of Students');

      // Write the workbook to binary format
      const workbookBinary = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array',
      });

      // Create a Blob and trigger download (like you wanted)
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

  async function downloadXlSXprevious(branchId, classId, sectionId) {
    const fd = new FormData();
    fd.append('branch', branchId);
    fd.append('class', classId);
    fd.append('section', sectionId || '0');
    const res = await hitApi('admission/studentInfo', 'getPreviousSchoolDetailsForStudents', fd);

    const data = res.data;
    if (data?.length > 0) {
      // Transform the data to rename Register_No to Roll_No and place it first
      const transformedData = data.map(item => {
        const { Register_No, ...rest } = item;
        return {
          Roll_No: Register_No, // Place Roll_No first
          ...rest // Spread the rest of the properties
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(transformedData);

      // Create a new workbook and append the worksheet
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Previous School Details');

      // Write the workbook to binary format
      const workbookBinary = XLSX.write(workbook, {
        bookType: 'xlsx',
        type: 'array',
      });

      // Create a Blob and trigger download
      const blob = new Blob([workbookBinary], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
      });

      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${data[0]?.Branch_Name}-${data[0]?.Class_Name} (PreviousSchoolDetails)`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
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
          <>
            {/* Select Branch */}
            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <FormControl size="small" sx={{ width: '100%' }}>
                <TextField
                  size="small"
                  id="branch"
                  name="branch"
                  select
                  displayEmpty
                  value={selectedBranch}
                  label="Select Branch"
                  onChange={(e) => {
                    localStorage.setItem('slsBranch', e.target.value);
                    setSelectedBranch(e.target.value);
                    setSelectedClass(null);
                    setSelectedSection(null);
                    setFetchedStudentsLists([]);
                    setCurrentPage(1);
                    setHasMore(true);
                  }}
                  SelectProps={{
                    renderValue: (selected) => {
                      if (!selected) return 'Select a Branch';
                      const selectedObj = FetchedBranchList?.find(
                        (b) => b.id === selected
                      );
                      const name = selectedObj?.name || '';
                      return (
                        <Box
                          title={name} // full name on hover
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
                    },
                    MenuProps: {
                      PaperProps: {
                        sx: {
                          maxHeight: 300,
                          width: 'auto',
                        },
                      },
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: 'black' },
                      '&:hover fieldset': { borderColor: 'black' },
                      '&.Mui-focused fieldset': { borderColor: 'black' },
                    },
                    '& .MuiInputBase-input': {
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    },
                    '& .MuiInputLabel-root': {
                      color: 'gray',
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: 'black',
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select a Branch
                  </MenuItem>
                  {FetchedBranchList?.map((branch) => (
                    <MenuItem
                      key={branch.id}
                      value={branch.id}
                      sx={{
                        maxWidth: '100%',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={branch.name}
                    >
                      {branch.name}
                    </MenuItem>
                  ))}
                </TextField>
              </FormControl>
            </Grid>


            {/* Select Class */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl size="small" sx={{ width: '100%' }} disabled={!selectedBranch}>
                <TextField
                  size="small"
                  label="Select Class"
                  value={selectedClass || ''}
                  displayEmpty
                  select
                  onChange={(e) => {
                    localStorage.setItem('slsClass', e.target.value);
                    setSelectedClass(e.target.value);
                    setSelectedSection(null);
                    setFetchedStudentsLists([]);
                    setCurrentPage(1);
                    setHasMore(true);
                  }}
                  SelectProps={{
                    MenuProps: {
                      PaperProps: {
                        sx: {
                          // maxHeight: 300,
                          width: 'auto',
                        },
                      },
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: 'black',
                      },
                      '&:hover fieldset': {
                        borderColor: 'black',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'black',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: 'gray',
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: 'black',
                    },
                    '& .MuiSelect-select': {
                      display: 'flex',
                      alignItems: 'center',
                      // paddingTop: '12px',
                      // paddingBottom: '12px',
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select Class
                  </MenuItem>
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
                </TextField>
              </FormControl>
            </Grid>

            {/* Select Section */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl size="small" sx={{ width: '100%' }} disabled={!selectedClass}>
                <TextField
                  size="small"
                  displayEmpty
                  select
                  label="Select Section"
                  labelId="sectionLabel"
                  value={selectedSection || ''}
                  // onChange={(e) => {
                  //   setHasMore(true);
                  //   setSelectedSection(e.target.value);
                  // }}
                  onChange={(e) => {
                    localStorage.setItem('slsSection', e.target.value);
                    setSelectedSection(e.target.value);
                    setFetchedStudentsLists([]);
                    setCurrentPage(1);
                    setHasMore(true);
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: 'gray', // default border color
                      },
                      '&:hover fieldset': {
                        borderColor: 'black', // on hover
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'black', // on focus
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: 'gray',
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: 'black',
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select a Branch
                  </MenuItem>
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
                </TextField>
              </FormControl>
            </Grid>

            {/* Search */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                size="small"
                fullWidth
                onChange={(e) => {
                  setFetchedStudentsLists([]);
                  setHasMore(true);
                  setCurrentPage(1);
                  setSearchQuery(e.target.value);
                }}
                placeholder="Search..."
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: 'gray',
                    },
                    '&:hover fieldset': {
                      borderColor: 'black',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: 'black',
                    },
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: 'black',
                  },
                }}
              />
            </Grid>
            {/* Student Count */}
            <Grid
              spacing={2}
              sx={{ display: 'flex', justifyContent: 'center' }}
              item
              size={{ xs: 6, md: 6, lg: 6 }}
            >
              <Tooltip title="Total Number of Students">
                <Button
                  fullWidth
                  size="small"
                  onClick={() => {
                    downloadXlSX(selectedBranch, selectedClass, selectedSection);
                  }}
                  sx={{ height: '100%', color: 'black' }}
                  startIcon={<Person sx={{ color: 'black' }} />}
                >
                  {noOfRows}
                </Button>
              </Tooltip>
              &nbsp;&nbsp;
              <Tooltip title="Previous school details of Students">
                <Button
                  fullWidth
                  size="small"
                  onClick={() => {
                    downloadXlSXprevious(selectedBranch, selectedClass, selectedSection);
                  }}
                  sx={{ height: '100%', color: 'black' }}
                  startIcon={<School sx={{ color: 'black' }} />}
                >
                  {noOfRows}
                </Button>
              </Tooltip>
            </Grid>
          </>

          {/* {console.log(fetchedStudentsList)} */}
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
              ref={
                // idx === fetchedStudentsList.length - 1 && searchQuery === '' ? lastSubjectRef : null
                idx === fetchedStudentsList.length - 1 ? lastSubjectRef : null
              }
              size={{ xs: 12, md: 6, lg: 6, xl: 6 }}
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
                    <Stack direction={'row'} gap={2} alignItems={'center'}>
                      {/* Pic */}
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
                      <Stack
                        // direction={'row'}
                        alignItems={'left'}
                        justifyContent={'start'}
                        fontWeight={'600'}
                        fontSize={'1rem'}
                      >
                        <Typography variant="h6">
                          {students?.first_name} &nbsp;
                          {students?.last_name && students?.last_name !== '.'
                            ? students?.last_name
                            : ''}
                        </Typography>
                        <Typography fontWeight={600} variant="body1">
                          {students?.gender === 'Male' ? `S/O` : `D/O`} &nbsp;
                          {students?.father_name}
                        </Typography>
                        <Typography fontWeight={600} variant="body2">
                          Class: {students?.className} &nbsp; {students?.sectionName}
                          &nbsp;&nbsp; &nbsp; &nbsp;
                        </Typography>
                        <Typography fontWeight={600} variant="body2">
                          Roll No: {students?.roll}
                        </Typography>
                        <Typography fontWeight={600} variant="body2">
                          Mobile No: {students?.mobileno}{' '}
                          {students?.isHostel === '1' && (
                            <span
                              style={{
                                color: '#fff',
                                fontWeight: 'bold',
                                backgroundColor: '#5d87ff',
                                padding: '2px 4px',
                                borderRadius: '4px',
                              }}
                            >
                              <i>{students?.isHostel === '1' ? 'Hostel' : ''}</i>
                            </span>
                          )}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                </CardContent>
              </BlankCard>
            </Grid>
          ))}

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
                p: 4,
                borderRadius: 2,
                maxWidth: 600,
                margin: 'auto',
                mt: 5,
              }}
            >
              <Typography variant="h6" component="h2" gutterBottom>
                Employee Details
              </Typography>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={2}>
                      {/* Merging cells to allow proper alignment */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {/* Profile Image */}
                        <Box>
                          {selectedRow?.photo === 'defualt.png' ? (
                            <img src={userImg} alt="Profile" width={80} />
                          ) : (
                            <img src={selectedRow?.photo} alt="Profile" width={80} />
                          )}
                        </Box>

                        {/* Text Content */}
                        <Box>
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
              <Box sx={{ mt: 2, textAlign: 'right' }}>
                <Button
                  variant="text"
                  color="primary"
                  startIcon={<Edit />}
                  onClick={() => {
                    navigate(`/edit-studentsloyee/${selectedRow?.id}`);
                  }}
                  sx={{ mr: 2 }}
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
                width: 400,
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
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
              <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
                <Button
                  onClick={() => {
                    setDeleteEmpModal(false);
                    setSelectedRow(null);
                  }}
                  variant="text"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDeletEmployee(selectedRow?.id)}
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

export default StudentsListPage;
