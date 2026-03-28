import {
  Avatar,
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  FormControl,
  Grid2,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { hitApi } from '../../../../../../api/apiCall';
import user from '../../../../../../assets/images/profile/user-1.jpg';
import { getBranchData } from '../../../../../../api/branchData';
import { getAcadamicData } from '../../../../../../api/acadamic';
import { axiosInstance } from '../../../../../../api/apiInstance';
import { getAdmissionData } from '../../../../../../api/admission';
import toast from 'react-hot-toast';
import { IconTransfer } from '@tabler/icons-react';
import { Cancel } from '@mui/icons-material';

// mapping raw keys → user friendly names
const fieldLabels = {
  account: 'Account',
  newFeetypeId: 'New Fee Type',
  oldFeeTypeId: 'Old Fee Type',
  uniqueId: 'Unique ID',
  allocation_id: 'Allocation ID',
  studentId: 'Student',
  oldSection: 'Old Section',
  oldClass: 'Old Class',
  oldSession: 'Old Session',
  oldBranch: 'Old Branch',
  newBranch: 'New Branch',
  newClass: 'New Class',
  newSection: 'New Section',
  newSession: 'New Session',
};

function StudentBranchTransferPage() {
  const { eid, sid } = useParams();
  const navigate = useNavigate();
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [fetchedBasicData, setFetchedBasicData] = useState(null);
  const [isTransfering, setIsTransfering] = useState(false);
  const [selectedProfileImage, setSelectedProfileImage] = useState(null);
  const [fetchedAllocatedFeeData, setFetchedAllocatedFeeData] = useState([]);
  const [fetchedSessionData, setFetchedSessionData] = useState(null);
  const [fetchedSectionData, setFetchedSectionData] = useState(null);
  const [fetchedClassData, setFetchedClassData] = useState(null);
  const [fetchedBranchData, setFetchedBranchData] = useState(null);
  const [fetchedNewFeesType, setFetchedNewFeesType] = useState([]);
  const [fetchedClassDataForBranchTransfer, setFetchedClassDataForBranchTransfer] = useState(null);
  const [fetchedAccDetailslist, setFetchedAccDetailslist] = useState([]);
  const [fetchedSectionDataForBranchTransfer, setFetchedSectionDataForBranchTransfer] =
    useState(null);

  const [branchTransferData, setBranchTransferData] = useState({
    oldBranch: '',
    newBranch: '',
    oldClass: '',
    newClass: '',
    oldSection: '',
    newSection: '',
    oldSession: '',
    newSession: '',
    studentId: '',
  });
  // Setting Default Value
  useEffect(() => {
    setBranchTransferData((prev) => ({
      ...prev,
      studentId: fetchedBasicData?.id,
      oldBranch: fetchedBasicData?.branch_id,
      oldClass: fetchedBasicData?.class_id,
      oldSection: fetchedBasicData?.section_id,
      oldSession: fetchedBasicData?.session_id,
    }));
  }, [fetchedBasicData]);

  // Fetch Basic Details
  async function fetchBasicDetails(stdId) {
    const fd = new FormData();
    fd.append('id', stdId);
    const res = await hitApi('admission/createAddmissionMain', 'getStudentBasicInfo', fd);
    // console.log(res);
    if (res.success) {
      setFetchedBasicData(res.data[0]);
    } else {
      setFetchedBasicData(res.data[0]);
    }
  }

  // Fetch Fees Allocation Details
  async function fetchAllocatedFeesData(stdId, bid, sid) {
    const fd = new FormData();
    fd.append('studentId', stdId);
    fd.append('branch', bid);
    fd.append('session', sid);
    const res = await hitApi(
      'studentAccounting/feeAllocation',
      'getAllocatedFeeDetailsForParticularStudent',
      fd,
    );
    // console.log(res);

    if (res.success) {
      const enrichedData = res.data.map((ft) => ({
        ...ft,
        'account[]': '',
        'newFeetypeId[]': '',
        'oldFeeTypeId[]': ft.fee_type_id,
        'uniqueId[]': ft.uniqueId,
        'allocation_id[]': ft.allocation_id,
      }));
      setFetchedAllocatedFeeData(enrichedData);
    } else {
      setFetchedAllocatedFeeData([]);
    }
  }

  // Fetch Session Details
  async function getSessions() {
    const fd = new FormData();
    const res = await hitApi('settings/sessionSettingsCurl', 'getSessionDetailsForSelect', fd);
    if (res.success) {
      setFetchedSessionData(res.data);
    } else {
      setFetchedSessionData(res.data);
    }
  }

  // Fetch Class List
  async function getClassList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    // console.log(res);

    if (res.success) {
      setFetchedClassData(res.data);
    } else {
      setFetchedClassData([{ value: '', label: 'No Record Found' }]);
    }
  }

  // Fetch Section List
  async function getSectionList(selectedBranch, classId) {
    const fd = new FormData();
    fd.append('branch[]', selectedBranch);
    fd.append('class[]', classId);
    // const res = await getAcadamicData('academic/sectionCurl', 'getSectionDetailsOnChangeOfBranch', fd);
    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    // console.log('Section ', res);

    if (res.success) {
      setFetchedSectionData(res.data);
    } else {
      setFetchedSectionData([{ value: '', label: 'No Record Found' }]);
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

  // Fetch Class List For Transfer
  async function getClassForTransfer(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    if (res.success) {
      setFetchedClassDataForBranchTransfer(res.data);
    } else {
      setFetchedClassDataForBranchTransfer([{ value: '', label: 'No Record Found' }]);
    }
  }

  // Fetch Section List for Transfer
  async function getSectionForTransfer(selectedBranch, classId) {
    const fd = new FormData();
    fd.append('branch[]', selectedBranch);
    fd.append('class[]', classId);
    // const res = await getAcadamicData('academic/sectionCurl', 'getSectionDetailsOnChangeOfBranch', fd);
    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    // console.log('Section ', res);

    if (res.success) {
      setFetchedSectionDataForBranchTransfer(res.data);
    } else {
      setFetchedSectionDataForBranchTransfer([{ value: '', label: 'No Record Found' }]);
    }
  }

  // Fetch New Fees Type
  async function fetchFeesType(selectedBranch, selectedSession) {
    const fd = new FormData();
    fd.append('limit', 100);
    fd.append('session', selectedSession);
    fd.append('centerBranch', selectedBranch);
    fd.append('programType', 'getFeesTypeDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    const res = await axiosInstance.post('studentAccounting/feesType', fd);
    // console.log(res.data);
    if (res.data.success) {
      setFetchedNewFeesType(res.data.data);
    } else {
      setFetchedNewFeesType([]);
    }
  }

  // Fetch New Fees Type
  async function fetchAccountList(selectedBranch, selectedSession) {
    const fd = new FormData();
    fd.append('limit', 100);
    fd.append('branch', selectedBranch);
    fd.append('programType', 'getAccountsDetailsOnChangeOfBranch');
    fd.append('authToken', authToken);
    fd.append('token', token);
    const res = await axiosInstance.post('officeAccounting/accounts', fd);
    // console.log(res);
    if (res.data.success) {
      setFetchedAccDetailslist(res.data.data);
    } else {
      setFetchedAccDetailslist([]);
    }
  }

  // Fetch Allocated Fee Data
  useEffect(() => {
    sid &&
      fetchedBasicData?.branch_id &&
      fetchedBasicData?.session_id &&
      fetchAllocatedFeesData(sid, fetchedBasicData?.branch_id, fetchedBasicData?.session_id);
  }, [sid, fetchedBasicData?.branch_id, fetchedBasicData?.session_id]);

  // Fetch Basic Details
  useEffect(() => {
    fetchBasicDetails(sid);
  }, [sid]);

  // Fetching Session And Branch
  useEffect(() => {
    getSessions();
    getBranchList();
  }, []);

  // Fetch Class List
  useEffect(() => {
    fetchedBasicData?.branch_id && getClassList(fetchedBasicData?.branch_id);
  }, [fetchedBasicData?.branch_id]);

  // Fetch Class For Transfer
  useEffect(() => {
    if (Boolean(branchTransferData.newBranch)) {
      getClassForTransfer(branchTransferData.newBranch);
    }
  }, [branchTransferData.newBranch]);

  // Fetch Section For Transfer
  useEffect(() => {
    if (Boolean(branchTransferData.newBranch) && Boolean(branchTransferData.newClass)) {
      getSectionForTransfer(branchTransferData.newBranch, branchTransferData.newClass);
    }
  }, [branchTransferData.newBranch, branchTransferData?.newClass]);

  // Fetch Section List
  useEffect(() => {
    fetchedBasicData?.branch_id &&
      fetchedBasicData?.class_id &&
      getSectionList(fetchedBasicData?.branch_id, fetchedBasicData?.class_id);
  }, [fetchedBasicData?.branch_id, fetchedBasicData?.class_id]);

  // Fetch New Fees Types
  useEffect(() => {
    fetchFeesType(branchTransferData.newBranch, branchTransferData.newSession);
  }, [branchTransferData]);

  // Fetch New Fees Types
  useEffect(() => {
    fetchAccountList(branchTransferData.newBranch, branchTransferData.newSession);
  }, [branchTransferData]);

  const handleChangeOfFeesType = (e, idx) => {
    const { name, value } = e.target;

    setFetchedAllocatedFeeData((prev) => {
      const updated = [...prev]; // copy array
      updated[idx] = {
        ...updated[idx], // copy the object
        [name]: value, // update the changed field
      };
      return updated;
    });
  };

  async function handleTransferBranch() {
    setIsTransfering(true);
    const fd = new FormData();
    fd.append;
    fetchedAllocatedFeeData?.forEach((ele) => {
      fd.append('account[]', ele['account[]']);
      fd.append('newFeetypeId[]', ele['newFeetypeId[]']);
      fd.append('oldFeeTypeId[]', ele['oldFeeTypeId[]']);
      fd.append('uniqueId[]', ele['uniqueId[]']);
      fd.append('allocation_id[]', ele['allocation_id[]']);
    });
    fd.append('studentId', sid);
    fd.append('oldSection', branchTransferData?.oldSection);
    fd.append('oldClass', branchTransferData?.oldClass);
    fd.append('oldSession', branchTransferData?.oldSession);
    fd.append('oldBranch', branchTransferData?.oldBranch);
    fd.append('newBranch', branchTransferData?.newBranch);
    fd.append('newClass', branchTransferData?.newClass);
    fd.append('newSection', branchTransferData?.newSection);
    fd.append('newSession', branchTransferData?.newSession);

    let missingFields = [];

    // Mapping Errors
    fd.forEach((v, k) => {
      if (v === null || v === undefined || v.toString().trim() === '') {
        // remove [] if exists
        const cleanKey = k.endsWith('[]') ? k.slice(0, -2) : k;
        missingFields.push(cleanKey);
      }
    });

    // Alerting User About Errors
    if (missingFields.length > 0) {
      const uniqueMissing = [...new Set(missingFields)];
      setIsTransfering(false);
      toast.error(
        <div>
          <p>
            <b>Please fill the following fields before proceeding:</b>
          </p>
          <ol style={{ margin: 0, paddingLeft: '1.2rem' }}>
            {uniqueMissing.map((field, index) => (
              <li key={index}>
                <b>{fieldLabels[field] || field}</b>
              </li>
            ))}
          </ol>
        </div>,
      );
      return; // 🚫 stop here, don’t call API
    }

    const res = await getAdmissionData('admission/transfer', 'transferStudent', fd);
    console.log(res);
    setIsTransfering(false);
    if (res.success) {
      toast.success(res.message);
      navigate(`/admission/student-profile/basic-details/${eid}/${sid}`);
    } else {
      toast.error(res.message);
    }
  }

  return (
    <Grid2 container spacing={2}>
      <Grid2 size={{ xs: 12 }}>
        <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
          {/* Profile Pic */}
          <Box flex={0.2}>
            <Card elevation={10}>
              {selectedProfileImage || fetchedBasicData?.photo ? (
                <Avatar
                  src={selectedProfileImage || fetchedBasicData?.photo}
                  alt={selectedProfileImage || fetchedBasicData?.photo}
                  sx={{ width: 110, height: 110, margin: '0 auto' }}
                />
              ) : (
                <Avatar src={user} alt={user} sx={{ width: 110, height: 110, margin: '0 auto' }} />
              )}
            </Card>
          </Box>
          {/* Candidate Details */}
          <Box flex={0.4}>
            <Card>
              <Stack>
                <Typography variant="body1" color="#000">
                  <strong>Name: </strong> {fetchedBasicData?.first_name}
                  {'  '}
                  {fetchedBasicData?.last_name} (
                  <small>
                    <strong>{fetchedBasicData?.roll}</strong>
                  </small>
                  )
                </Typography>
                <Typography variant="body1" color="#000">
                  <strong>Reg. No.: </strong> {fetchedBasicData?.register_no} and{' '}
                  <strong>SAT No.: </strong> {fetchedBasicData?.satNo}
                </Typography>
                <Typography variant="body1" color="#000">
                  <strong>Mobile: </strong> {fetchedBasicData?.mobileno}
                </Typography>
                <Typography variant="body1" color="#000">
                  <strong>Father: </strong> {fetchedBasicData?.father_name} (
                  <small>
                    <strong>{fetchedBasicData?.pMobile}</strong>
                  </small>
                  )
                  <br />
                  <strong>Mother: </strong>
                  {fetchedBasicData?.mother_name}
                </Typography>
              </Stack>
            </Card>
          </Box>
          {/* Academic Details */}
          <Box flex={0.4}>
            <Card>
              {/* Label */}
              <Grid2 size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Box sx={{ width: '100%' }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      width: '100%',
                      margin: '0.0rem auto',
                    }}
                  >
                    <Typography variant="body1" fontWeight={'bold'} color="primary">
                      Current Branch & Acadamic Details
                    </Typography>
                    <Divider sx={{ ml: 1, flexGrow: 1 }} />
                  </Box>
                </Box>
              </Grid2>
              <Stack>
                {/* Branch */}
                <Typography variant="body1" color="#000">
                  <strong>Branch name: </strong>{' '}
                  {fetchedBranchData?.find((ele) => ele.id === fetchedBasicData?.branch_id)?.name}
                </Typography>
                {/* Session */}
                <Typography variant="body1" color="#000">
                  <strong>Academic Year: </strong>{' '}
                  {
                    fetchedSessionData?.find((ele) => ele.id === fetchedBasicData?.session_id)
                      ?.school_year
                  }
                </Typography>
                {/* Class */}
                <Typography variant="body1" color="#000">
                  <strong>Class: </strong>
                  {fetchedClassData?.find((ele) => ele.id === fetchedBasicData?.class_id)?.name}
                </Typography>
                {/* Section */}
                <Typography variant="body1" color="#000">
                  <strong>Section: </strong>
                  {
                    fetchedSectionData?.find((ele) => ele.key === fetchedBasicData?.section_id)
                      ?.label
                  }
                </Typography>
              </Stack>
            </Card>
          </Box>
        </Stack>
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <Card>
          <Grid2 container spacing={2}>
            {/* Label */}
            <Grid2 size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <Box sx={{ width: '100%' }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    margin: '0.0rem auto',
                  }}
                >
                  <Typography variant="body1" fontWeight={'bold'} color="primary">
                    New Branch Details
                  </Typography>
                  <Divider sx={{ ml: 1, flexGrow: 1 }} />
                </Box>
              </Box>
            </Grid2>
            {/* Branch */}
            <Grid2 item size={{ xs: 12, md: 6, lg: 3 }}>
              <FormControl size="small" fullWidth>
                <InputLabel id="branchLabel">Select New Branch</InputLabel>
                <Select
                  size="small"
                  labelId="branchLabel"
                  label="Select New Branch"
                  name="newBranch"
                  value={branchTransferData?.newBranch}
                  onChange={(e) => {
                    setBranchTransferData((prev) => ({
                      ...prev,
                      newBranch: e.target.value,
                    }));
                  }}
                >
                  {fetchedBranchData?.map((branch) => (
                    <MenuItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid2>
            {/* Acadamic Year */}
            <Grid2 item size={{ xs: 12, md: 6, lg: 3 }}>
              <FormControl size="small" fullWidth>
                <InputLabel id="academicYearLabel">Select New Acadamic Year</InputLabel>
                <Select
                  size="small"
                  labelId="academicYearLabel"
                  label="Select New Acadamic Year"
                  name="newSession"
                  value={branchTransferData?.newSession}
                  onChange={(e) => {
                    setBranchTransferData((prev) => ({
                      ...prev,
                      newSession: e.target.value,
                    }));
                  }}
                >
                  {fetchedSessionData?.map((sessions) => (
                    <MenuItem key={sessions.id} value={sessions.id}>
                      {sessions.school_year}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid2>
            {/* Class  */}
            <Grid2 item size={{ xs: 12, md: 6, lg: 3 }}>
              <FormControl size="small" fullWidth>
                <InputLabel id="classLabel">Select New CLass</InputLabel>
                <Select
                  size="small"
                  labelId="classLabel"
                  label="Select New CLass"
                  name="newClass"
                  value={branchTransferData?.newClass}
                  onChange={(e) => {
                    setBranchTransferData((prev) => ({
                      ...prev,
                      newClass: e.target.value,
                    }));
                  }}
                >
                  {fetchedClassDataForBranchTransfer?.map((classes) => (
                    <MenuItem key={classes.id} value={classes.id}>
                      {classes.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid2>
            {/* Section  */}
            <Grid2 item size={{ xs: 12, md: 6, lg: 3 }}>
              <FormControl size="small" fullWidth>
                <InputLabel id="classLabel">Select New Section</InputLabel>
                <Select
                  size="small"
                  labelId="classLabel"
                  label="Select New Section"
                  name="newSection"
                  value={branchTransferData?.newSection}
                  onChange={(e) => {
                    setBranchTransferData((prev) => ({
                      ...prev,
                      newSection: e.target.value,
                    }));
                  }}
                >
                  {fetchedSectionDataForBranchTransfer?.map((sections) => (
                    <MenuItem key={sections.key} value={sections.key}>
                      {sections.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid2>
          </Grid2>
        </Card>
      </Grid2>
      <Grid2 mb={5} size={{ xs: 12 }}>
        <Card>
          <Grid2 container spacing={2}>
            {/* Label */}
            <Grid2 size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <Box sx={{ width: '100%' }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    margin: '0.0rem auto',
                  }}
                >
                  <Typography variant="body1" fontWeight={'bold'} color="primary">
                    Map Respective Fees Types & Account
                  </Typography>
                  <Divider sx={{ ml: 1, flexGrow: 1 }} />
                </Box>
              </Box>
            </Grid2>
            <Grid2 size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <TableContainer>
                <Table>
                  {/* Headers */}
                  <TableHead>
                    <TableRow>
                      {[
                        '#',
                        'Previous Fees Type',
                        'Allocated Amount',
                        'Select New Fees Type',
                        'Select Account',
                      ].map((ele, idx) => (
                        <TableCell sx={{ bgcolor: '#5d87ff' }} key={idx}>
                          <Typography fontWeight={1000} variant="body1" color="#fff">
                            {ele}
                          </Typography>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  {/* Body */}
                  <TableBody>
                    {fetchedAllocatedFeeData?.map((ele, idx) => {
                      return (
                        <TableRow
                          sx={{
                            bgcolor: idx % 2 === 0 ? '#ecf2ff' : '#fff',
                          }}
                        >
                          {/* # */}
                          <TableCell>
                            <Typography fontWeight={600} variant="body2" color="#000">
                              {idx + 1}
                            </Typography>
                          </TableCell>
                          {/* Old Fees Type */}
                          <TableCell>
                            <Typography fontWeight={600} variant="body2" color="#000">
                              {ele?.fee_type_name}
                            </Typography>
                          </TableCell>
                          {/* Allocated Amount */}
                          <TableCell>
                            <Typography fontWeight={600} variant="body2" color="#000">
                              {ele?.allocated_amount}
                            </Typography>
                          </TableCell>
                          {/* New Fees types */}
                          <TableCell>
                            <Select
                              sx={{ width: '20ch' }}
                              size="small"
                              name="newFeetypeId[]"
                              data-fee-type-id={idx}
                              value={ele['newFeetypeId[]'] || ''}
                              onChange={(e) => handleChangeOfFeesType(e, idx)}
                            >
                              {fetchedNewFeesType?.map((feesType) => (
                                <MenuItem key={feesType.id} value={feesType.id}>
                                  {feesType.feesTypeName}
                                </MenuItem>
                              ))}
                            </Select>
                          </TableCell>
                          {/* Account */}
                          <TableCell>
                            <Select
                              sx={{ width: '20ch' }}
                              size="small"
                              name="account[]"
                              data-fee-type-id={idx}
                              value={ele['account[]'] || ''}
                              onChange={(e) => handleChangeOfFeesType(e, idx)}
                            >
                              {fetchedAccDetailslist?.map((acc) => (
                                <MenuItem key={acc.id} value={acc.id}>
                                  {acc.name}
                                </MenuItem>
                              ))}
                            </Select>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid2>
          </Grid2>
        </Card>
      </Grid2>

      {/* Actions */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          width: '100%',
          borderRadius: 'none',
          px: 3,
          py: 2,
          zIndex: 999,
          // backgroundColor: 'red',
          backgroundColor: '#ECF2FF',
        }}
      >
        <Grid2 size={{ sm: 12, xs: 12, lg: 12 }}>
          <Stack
            direction="row"
            justifyContent={{ xs: 'space-between', md: 'flex-end' }}
            spacing={2}
            flexWrap="nowrap" // prevent wrapping, keep side by side
          >
            <Button
              onClick={() => {
                navigate(-1);
              }}
              variant="contained"
              startIcon={<Cancel />}
              color="success"
            >
              Cancel
            </Button>
            <Button
              color="error"
              variant="contained"
              startIcon={isTransfering ? <CircularProgress size={'1rem'} /> : <IconTransfer />}
              onClick={handleTransferBranch}
            >
              {!isTransfering ? 'Transfer Branch' : 'Transfering...'}
            </Button>
          </Stack>
        </Grid2>
      </Box>
    </Grid2>
  );
}

export default StudentBranchTransferPage;
