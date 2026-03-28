import React, { useEffect, useState } from 'react';
import { getAcadamicData } from '../../../../../api/acadamic';
import { getBranchData } from '../../../../../api/branchData';
import {
  Box,
  Button,
  FormControl,
  Grid2,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import toast from 'react-hot-toast';
import { Close } from '@mui/icons-material';

function ChangeRollNo() {
  const [FetchedBranchList, setFetchedBranchList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState(null);
  const [fetchedSectionList, setFetchedSectionList] = useState(null);
  const [fetchedStudentsList, setFetchedStudentsLists] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [reload, setReload] = useState(false);
  const [errorsArray, setErrorsArray] = useState([]);
  const [studentsFilter, setStudentsFilter] = useState({
    branchId: '',
    classId: '',
    sectionId: '',
  });

  // Fetch Class when Branch changes
  async function getClassList(selectedBranch) {
    setFetchedStudentsLists([]);
    setFetchedSectionList([]);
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
  useEffect(() => {
    if (studentsFilter.branchId) {
      getClassList(studentsFilter.branchId);
    }
  }, [studentsFilter]);

  // Fetch Section when Branch and Class changes
  async function getSectionList(selectedBranch, classId) {
    setFetchedStudentsLists([]);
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
  useEffect(() => {
    if (Boolean(studentsFilter.branchId) && Boolean(studentsFilter.classId)) {
      getSectionList(studentsFilter.branchId, studentsFilter.classId);
    }
  }, [studentsFilter]);

  async function getBranchList() {
    const fd2 = new FormData();
    setFetchedStudentsLists([]);
    setFetchedSectionList([]);
    setFetchedClassList([]);
    fd2.append('programType', 'getBranchDetailsAll');
    fd2.append('authToken', localStorage.getItem('authToken') || '');
    const res = await getBranchData(fd2);
    setFetchedBranchList(res.data);
  }
  useEffect(() => {
    getBranchList();
  }, []);

  // Fetch student list based on branch, class and section
  async function fetchStudentList(branchId, classId, sectionId) {
    setFetchedStudentsLists([]);
    const fd = new FormData();
    fd.append('branch[]', branchId || '');
    fd.append('class[]', classId || '');
    if (sectionId) {
      fd.append('section[]', sectionId || '');
    }
    fd.forEach((v, k) => {
      console.log(k, v);
    });
    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getStudentDetailsFromMultipleSelectOfClassAndSection',
      fd,
    );
    // console.log("stuuuu", res);

    if (res.success) {
      setFetchedStudentsLists(
        res.data?.map((ele) => ({
          ...ele,
          'newRoll[]': '',
        })),
      );
    } else {
      setFetchedStudentsLists(res.data);
    }
  }

  // Fetch students when class and section changes
  useEffect(() => {
    if (
      Boolean(studentsFilter.branchId) &&
      Boolean(studentsFilter.classId)
    ) {
      fetchStudentList(
        studentsFilter.branchId,
        studentsFilter.classId,
        studentsFilter.sectionId
      );
    }
  }, [
    studentsFilter.branchId,
    studentsFilter.classId,
    studentsFilter.sectionId,
    reload
  ]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setStudentsFilter((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  async function handleUpdateRollNo(e) {
    setErrorsArray([]);
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('class', studentsFilter.classId);
    fd.append('branch', studentsFilter.branchId);
    fd.append('section', studentsFilter.sectionId);
    fd.append('session', localStorage.getItem('sessionId'));

    // fd.forEach((v, k) => console.log(k, v));

    const res = await getAcadamicData('admission/studentInfo', 'changeRollNoOfStudents', fd);
    // console.log(res);

    if (res.success) {
      toast.success(res.message);
      setReload((p) => !p);
    } else {
      toast.error(res.message);
      setErrorsArray(res.data);
    }
  }

  const handleRowChange = (index, value) => {
    setFetchedStudentsLists((prev) =>
      prev.map((student, i) => (i === index ? { ...student, newRoll: value } : student)),
    );
  };

  return (
    <>
      <Grid2 container spacing={2}>
        {errorsArray?.length !== 0 && (
          <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
            <TableContainer
              sx={{
                position: 'relative',
                maxHeight: 200,
                overflowY: 'auto',
                scrollbarWidth: 'none',
                my: 2,
              }}
            >
              {/* Sticky Delete Button */}
              <Box
                sx={{
                  position: 'sticky',
                  top: 0,
                  right: 0,
                  zIndex: 2,
                  display: 'flex',
                  justifyContent: 'flex-end',
                  //   backgroundColor: 'white', // prevent overlap with table rows
                  p: 1, // optional padding
                }}
              >
                <Tooltip title="Clear List">
                  <IconButton
                    onClick={() => {
                      setErrorsArray([]);
                    }}
                    color="error"
                  >
                    <Close />
                  </IconButton>
                </Tooltip>
              </Box>

              {/* Table and Rows */}
              <Table>
                <TableBody>
                  {errorsArray?.map((ele, idx) => (
                    <TableRow sx={{ bgcolor: idx % 2 !== 0 ? '#FDEDE8' : '#fff' }} key={idx}>
                      <TableCell sx={{ borderBottom: 'none' }}>
                        <Typography variant="body1" color="red">
                          {idx + 1}. {ele}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid2>
        )}
        <Grid2 item size={{ sx: 12, md: 12, lg: 12, xl: 12 }}>
          <Typography variant="body2" p={0} m={0} color="textSecondary" paragraph>
            {/* 1. Download the sample file.
          <br />
          <br /> */}
            <span style={{ color: 'red' }}>
              Please Note:{' '}
              <span style={{ fontWeight: 'bold' }}>
                No two or more consecutive roll numbers can be the same.
              </span>
            </span>
            <br />
          </Typography>
        </Grid2>

        <>
          {/* <Grid2 item size={{ sx: 12, md: 12, lg: 12, xl: 12 }}> */}
          {/* <Grid2 container spacing={2}> */}
          {/* Select Branch */}
          <Grid2 item size={{ xs: 6, md: 6, lg: 5, xl: 5 }}>
            <FormControl size="small" sx={{ width: '100%' }}>
              <InputLabel id="branchLabel">Select Branch</InputLabel>
              <Select
                size="small"
                label="Select Branch"
                labelId="branchLabel"
                value={studentsFilter.branchId || ''}
                onChange={handleFilterChange}
                name="branchId"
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
          </Grid2>


          {/* Select Class */}
          <Grid2 item size={{ xs: 6, md: 6, lg: 2, xl: 2 }}>
            <FormControl size="small" sx={{ width: '100%' }}>
              <InputLabel id="classLabel">Select Class</InputLabel>
              <Select
                size="small"
                label="Select Class"
                labelId="classLabel"
                value={studentsFilter.classId || ''}
                name="classId"
                onChange={handleFilterChange}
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
          </Grid2>

          {/* Select Section */}
          <Grid2 item size={{ xs: 6, md: 6, lg: 2, xl: 2 }}>
            <FormControl size="small" sx={{ width: '100%' }}>
              <InputLabel id="sectionLabel">Select Section</InputLabel>
              <Select
                size="small"
                label="Select Section"
                labelId="sectionLabel"
                name="sectionId"
                value={studentsFilter.sectionId || ''}
                onChange={handleFilterChange}
              >
                {/* <MenuItem value="">Select All</MenuItem> */}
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
          </Grid2>

          {/* Search */}
          <Grid2 item size={{ xs: 6, md: 6, lg: 3, xl: 3 }}>
            <TextField
              size="small"
              fullWidth
              onChange={(e) => setSearchTerm(e.target.value)}
              label="Search..."
              variant="outlined"
            />
          </Grid2>
          {/* </Grid2> */}
          {/* </Grid2> */}

          {fetchedStudentsList.length > 0 && (
            <Grid2 item size={{ sx: 12, md: 12, lg: 12, xl: 12 }}>
              <form onSubmit={handleUpdateRollNo}>
                <TableContainer
                  sx={{
                    maxHeight: 500,
                    scrollbarWidth: 'thin',
                  }}
                >
                  <Table>
                    <TableHead
                      sx={{
                        position: 'sticky',
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 1000,
                      }}
                    >
                      <TableRow>
                        <TableCell sx={{ bgcolor: '#5d87ff' }}>
                          <Typography variant="body1" color="#fff" fontWeight={'bold'}>
                            Sl No.
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ bgcolor: '#5d87ff' }}>
                          <Typography variant="body1" color="#fff" fontWeight={'bold'}>
                            Student Name
                          </Typography>
                        </TableCell>
                        {/* <TableCell sx={{ bgcolor: '#5d87ff' }}>
                      <Typography variant="body1" color="#fff" fontWeight={'bold'}>
                        Father Name
                      </Typography>
                    </TableCell> */}
                        <TableCell sx={{ bgcolor: '#5d87ff' }}>
                          <Typography variant="body1" color="#fff" fontWeight={'bold'}>
                            Old Roll No.
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ bgcolor: '#5d87ff' }}>
                          <Typography variant="body1" color="#fff" fontWeight={'bold'}>
                            New Roll No.
                          </Typography>
                        </TableCell>
                        {/* <TableCell sx={{ bgcolor: '#5d87ff' }}>
                        <Typography variant="body1" color="#fff" fontWeight={'bold'}>
                          Action
                        </Typography>
                      </TableCell> */}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {[...fetchedStudentsList]
                        ?.sort((a, b) => a.label?.localeCompare(b.label))
                        ?.filter((student) =>
                          [student.newRoll, student.rollNo, student.label].some((field) =>
                            field?.toString().toLowerCase().includes(searchTerm.toLowerCase()),
                          ),
                        )
                        ?.map((ele, index) => {
                          return (
                            <TableRow
                              sx={{
                                // backgroundColor: index % 2 !== 0 ? 'rgba(0, 0, 0, 0.04)' : 'white', // Light gray for even rows
                                backgroundColor: index % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                              }}
                              key={index}
                            >
                              <input type="hidden" name="enrollId[]" value={ele?.enrollId} />
                              <TableCell>
                                <Typography variant="body1">{index + 1}</Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body1">{ele?.label}</Typography>
                              </TableCell>
                              {/* <TableCell>
                          <Typography variant="body1">Father Name</Typography>
                        </TableCell> */}
                              <TableCell>
                                <Typography variant="body1">{ele?.rollNo}</Typography>
                              </TableCell>
                              <TableCell>
                                <TextField
                                  value={ele?.newRoll}
                                  onChange={() => {
                                    handleRowChange(ele, index);
                                  }}
                                  name="rollNo[]"
                                />
                              </TableCell>
                            </TableRow>
                          );
                        })}
                    </TableBody>
                    <TableFooter
                      sx={{
                        position: 'sticky',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        zIndex: 1000,
                        alignItems: 'end',
                        bgcolor: '#5d87ff',
                      }}
                    >
                      <TableRow>
                        <TableCell align="right" colSpan={4}>
                          <Button type="submit">Update Roll Numbers</Button>
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </TableContainer>
              </form>
            </Grid2>
          )}

          {/* No Data Message */}
          {fetchedStudentsList.length === 0 && (
            <Grid2 width={'100%'} item size={{ sx: 12, md: 12, lg: 12, xl: 12 }}>
              <Stack width={'100%'} alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h3" color="initial">
                  It's Loenly Here!
                </Typography>
              </Stack>
            </Grid2>
          )}
        </>
      </Grid2>
    </>
  );
}

export default ChangeRollNo;
