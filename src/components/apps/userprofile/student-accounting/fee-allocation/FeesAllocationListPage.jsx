import React, { useEffect, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { Add } from '@mui/icons-material';
import { getAcadamicData } from '../../../../../api/acadamic';
import { getBranchData } from '../../../../../api/branchData';
import { hitApi } from '../../../../../api/apiCall';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import accessDenied from 'src/assets/access-denied.png';
import userImg from 'src/assets/images/profile/user-1.jpg';
import { hitApi2 } from '../../../../../api/apiCall2';

const mId = 11;
const sId = 3;

function FeesAllocationListPage() {
  const navigate = useNavigate(); // Initialize navigation hook
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [disableSubmitButton, setDisableSubmitButton] = useState(false);
  const [FetchedBranchList, setFetchedBranchList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState(null);
  const [fetchedFeeGroupList, setFetchedFeeGroupList] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [fetchedSectionList, setFetchedSectionList] = useState(null);
  const [fetchedFeeTypeList, setFetchedFeeTypeList] = useState([]);
  const [fetchedStudentsList, setFetchedStudentsLists] = useState([]); // State to store student data
  const [selectedRows, setSelectedRows] = useState([]); // Track selected student IDs
  const [selectAll, setSelectAll] = useState(false); // Track "Select All" state
  const [access, setAccess] = useState({});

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
    selectedBranch && getClassAndFeeGroupList(selectedBranch);
  }, [selectedBranch]);

  async function fetchStudentsList(branchId, classId, sectionId) {
    const fd = new FormData();
    fd.append('branch', branchId);
    fd.append('class', classId);
    fd.append('section', sectionId);
    fd.append('limit', 1000);
    const res = await hitApi('admission/createAddmissionMain', 'getStudentDetails', fd);
    console.log(res);
    if (res.success) {
      setFetchedStudentsLists(res.data);
    } else {
      setFetchedStudentsLists(res.data);
    }
  }

  useEffect(() => {
    fetchStudentsList(selectedBranch, selectedClass, selectedSection);
  }, [selectedBranch, selectedClass, selectedSection]);

  // Loading Class
  async function getClassAndFeeGroupList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res1 = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    if (res1.success) {
      setFetchedClassList(res1.data);
    } else {
      setFetchedClassList([{ value: '', label: 'No Record Found' }]);
    }
    const res2 = await hitApi('studentAccounting/feesGroup', 'getGroupDetailsInFeeAllocation', fd);
    if (res2.success) {
      setFetchedFeeGroupList(res2.data);
    } else {
      setFetchedFeeGroupList([{ value: '', label: 'No Record Found' }]);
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

  useEffect(() => {
    getBranchList();
  }, []);

  async function getBranchList() {
    const fd2 = new FormData();
    fd2.append('programType', 'getBranchDetailsAll');
    fd2.append('authToken', localStorage.getItem('authToken') || '');
    const res = await getBranchData(fd2);
    setFetchedBranchList(res.data);
  }

  useEffect(() => {
    selectedClass && getSectionList(selectedBranch, selectedClass);
  }, [selectedBranch, selectedClass]);

  useEffect(() => {
    async function getFeesType(feeGroupId) {
      const fd = new FormData();
      fd.append('groupId', feeGroupId);
      const res = await hitApi(
        'studentAccounting/feeAllocation',
        'getGroupDetailsOnChangeOfGroup',
        fd,
      );
      // console.log(res);
      if (res.success) {
        setFetchedFeeTypeList(res.data);
      } else {
        setFetchedFeeTypeList([]);
      }
    }
    selectedGroup && getFeesType(selectedGroup);
  }, [selectedGroup]);

  // Handle "Select All"
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRows([]); // Deselect all
    } else {
      setSelectedRows(fetchedStudentsList.map((student) => student.id)); // Select all
    }
    setSelectAll(!selectAll);
  };

  // Handle selecting/deselecting a single student
  const handleSelectRow = (id) => {
    setSelectedRows(
      (prevSelected) =>
        prevSelected.includes(id)
          ? prevSelected.filter((rowId) => rowId !== id) // Remove if already selected
          : [...prevSelected, id], // Add if not selected
    );
  };

  async function handleAllocateFees() {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    fd.append('groupId', selectedGroup);
    selectedRows.forEach((ele) => fd.append('students[]', ele));
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi2('studentAccounting/feeAllocation', 'allocationOfFees', fd);
    // console.log(res);

    if (res.success) {
      setDisableSubmitButton(false);
      toast.success(res.message);
      navigate(-1);
    } else {
      setDisableSubmitButton(false);
      if (res.messages?.length > 0) {
        res.messages.forEach((ele) => toast.error(ele));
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
        <Grid container spacing={3}>
          <>
            {/* Select Branch */}
            <Grid item size={{ xs: 12, md: 5, lg: 5, xl: 5 }}>
              <FormControl fullWidth size="small">
                <InputLabel id="branchLabel">Select Branch</InputLabel>
                <Select
                  fullWidth
                  size="small"
                  label="Select Branch"
                  labelId="branchLabel"
                  value={selectedBranch || ''}
                  onChange={(e) => {
                    setSelectedBranch(e.target.value);
                    setSelectedClass(null);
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
                        title={name} // Full name shown on hover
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
                      title={branch.name} // Tooltip for full name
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
            <Grid item size={{ xs: 12, md: 2, lg: 2, xl: 2 }}>
              <FormControl fullWidth size="small" disabled={!selectedBranch}>
                <InputLabel id="classLabel">Select Class</InputLabel>
                <Select
                  fullWidth
                  size="small"
                  label="Select Class"
                  labelId="classLabel"
                  value={selectedClass || ''}
                  onChange={(e) => setSelectedClass(e.target.value)}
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
            <Grid item size={{ xs: 12, md: 2, lg: 2, xl: 2 }}>
              <FormControl size="small" fullWidth disabled={!selectedClass}>
                <InputLabel id="sectionLabel">Select Section</InputLabel>
                <Select
                  fullWidth
                  size="small"
                  label="Select Section"
                  labelId="sectionLabel"
                  value={selectedSection || ''}
                  onChange={(e) => setSelectedSection(e.target.value)}
                >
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

            {/* FeeGroup/Search */}
            <Grid item size={{ xs: 12, md: 3, lg: 3, xl: 3 }}>
              <Autocomplete
                size="small"
                freeSolo
                fullWidth
                id="free-solo-2-demo"
                disableClearable
                onChange={(e, value) => setSelectedGroup(value?.id)}
                options={fetchedFeeGroupList || [{ id: '', name: 'No Record' }]}
                getOptionLabel={(option) => option.name} // Display name
                renderInput={(params) => (
                  <CustomTextField
                    {...params}
                    placeholder="Search fee group"
                    aria-label="Search fee group"
                    inputProps={{
                      ...params.inputProps,
                      type: 'search',
                    }}
                  />
                )}
              />
            </Grid>
          </>
          {/* Left Column */}
          <Grid size={{ xs: 12, md: 12, lg: 4, xl: 4 }}>
            <Box
              sx={{
                position: 'relative',
                overflow: 'auto',
                scrollbarWidth: 'none',
                // py: 1,
                // height: '52vh',
              }}
            >
              <Grid container spacing={1}>
                {fetchedFeeTypeList.map((ele, idx) => {
                  return (
                    <Grid item xs={12} key={idx}>
                      <Alert variant="standard" severity="info" icon={false} sx={{ width: '100%' }}>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            width: '100%',
                          }}
                        >
                          <Typography sx={{ textAlign: 'left' }}>{ele?.feeTypeName}</Typography>
                          <Typography sx={{ textAlign: 'right', fontWeight: 'bold' }}>
                            {ele?.amount}
                          </Typography>
                        </Box>
                      </Alert>
                    </Grid>
                  );
                })}
              </Grid>

              {/* Sticky Total */}
              <Box
                sx={{
                  position: 'sticky',
                  bottom: 0,
                  backgroundColor: '#fff',
                  mt: 2,
                  pt: 1,
                  pb: 1,
                  zIndex: 1,
                }}
              >
                <Typography width="100%" variant="body1" color="#000">
                  Total: {fetchedFeeTypeList.reduce((acc, cur) => acc + Number(cur.amount), 0)}
                </Typography>
              </Box>
            </Box>
          </Grid>
          {/* Right Column */}
          <Grid
            overflow={'auto'}
            sx={{ scrollbarWidth: 'none' }}
            // p={1}
            position={'relative'}
            height={'60vh'}
            size={{ xs: 12, md: 12, lg: 8, xl: 8 }}
          >
            {/* Check Box */}
            <Grid container spacing={3}>
              <Grid
                bgcolor={'white'}
                zIndex={999}
                left={0}
                right={0}
                top={0}
                position={'sticky'}
                sx={{ width: '100%' }}
                size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
              >
                <Grid bgcolor={'#fff'} spacing={3} container sx={{ width: '100%' }}>
                  <Grid display={!selectedGroup && 'none'} size={{ xs: 9, md: 9, lg: 9, xl: 9 }}>
                    <TextField fullWidth id="" label="" placeholder="Search..." />
                  </Grid>
                  <Grid
                    display={!selectedGroup && 'none'}
                    item
                    size={{ xs: 3, md: 3, lg: 3, xl: 3 }}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={
                            selectedRows?.length === fetchedStudentsList?.length &&
                            fetchedStudentsList?.length > 0
                          }
                          onChange={handleSelectAll}
                        />
                      }
                      label="Select All"
                    />
                  </Grid>
                </Grid>
              </Grid>

              {selectedGroup &&
                fetchedStudentsList?.map((students) => {
                  return (
                    <Grid p={1} key={students.id} size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: 2,
                          width: '100%',
                          transition: '0.3s',
                          '&:hover': {
                            boxShadow: 6, // Increases the shadow on hover
                            transform: 'scale(1.02)', // Slightly enlarges the card
                            backgroundColor: '#f5f5f5', // Light gray background on hover
                          },
                        }}
                      >
                        <Stack
                          direction={'row'}
                          gap={1}
                          alignItems="center"
                          justifyContent={'space-between'}
                        >
                          <Stack direction={'row'} marginBottom={1} gap={4} alignItems={'center'}>
                            {/* Checkbox for each student */}
                            <Checkbox
                              checked={selectedRows.includes(students.id)}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleSelectRow(students.id);
                              }}
                            />
                            {/* Pic */}
                            <Stack
                              direction={'row'}
                              alignItems={'center'}
                              gap={1}
                              fontWeight={'600'}
                              fontSize={'1rem'}
                            >
                              {!students?.photo ? (
                                <img
                                  style={{ borderRadius: '50%' }}
                                  // style={{ borderRadius: '0.5rem' }}
                                  src={userImg}
                                  alt=""
                                  width={80}
                                />
                              ) : (
                                <img src={students?.photo} alt="" width={80} />
                              )}
                            </Stack>
                            <Stack
                              // direction={'row'}
                              alignItems={'left'}
                              justifyContent={'start'}
                              gap={1}
                              fontWeight={'600'}
                              fontSize={'1rem'}
                            >
                              <Typography variant="h6">
                                {students?.first_name} &nbsp;{' '}
                                {students?.last_name && students?.last_name !== '.'
                                  ? students?.last_name
                                  : ''}{' '}
                                &nbsp; {students?.gender?.toLowerCase() === 'male' ? `S/O` : `D/O`}{' '}
                                &nbsp; {students?.father_name}
                              </Typography>
                              <Typography fontWeight={600} variant="body2">
                                Class: {students?.className} &nbsp; {students?.sectionName}
                                &nbsp;&nbsp; &nbsp; &nbsp; Roll No: {students?.roll}
                              </Typography>
                              <Typography fontWeight={600} variant="body2">
                                Mobile No: {students?.mobileno}
                              </Typography>
                            </Stack>
                          </Stack>
                        </Stack>
                      </Paper>
                    </Grid>
                  );
                })}
            </Grid>
          </Grid>

          {/* Submit Button */}
          {/* <Grid
            position="fixed" // Fixed at a specific position on the screen
            bottom={20} // 20px from the bottom
            right={81} // 20px from the right
            zIndex={1000} // Ensure it's above other elements
          >
            <Button
              disabled={disableSubmitButton}
              onClick={() => {
                setDisableSubmitButton(true);
                handleAllocateFees();
              }}
              startIcon={<Add />}
              variant="contained"
              color="primary"
            >
              Allocate Fee
            </Button>
          </Grid> */}
          <Grid
            position="fixed" // Fixed at a specific position on the screen
            bottom={20} // 20px from the bottom
            right={81} // 20px from the right
            zIndex={1000} // Ensure it's above other elements
          >
            <Box
              sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                width: '100%',
                px: 3,
                py: 2,
                zIndex: 999,
                backgroundColor: 'white',
              }}
            >
              <Stack
                direction="row"
                justifyContent={{ xs: 'center', md: 'flex-end' }}
                spacing={1}
                flexWrap="nowrap" // prevent wrapping, keep side by side
              >
                <Button
                  disabled={disableSubmitButton}
                  onClick={() => {
                    setDisableSubmitButton(true);
                    handleAllocateFees();
                  }}
                  startIcon={<Add />}
                  variant="contained"
                  color="primary"
                  sx={{
                    width: { xs: '100%', sm: 'auto' },
                  }}
                >
                  Allocate Fee
                </Button>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      )}
    </>
  );
}

export default FeesAllocationListPage;
