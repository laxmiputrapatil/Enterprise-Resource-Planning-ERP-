import React, { useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  CardContent,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Tooltip,
  IconButton,
  Modal,
  Divider,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router';
import { hitApi } from '../../../../../../api/apiCall';
import { getAcadamicData } from '../../../../../../api/acadamic';
import { getBranchData } from '../../../../../../api/branchData';
import { Cancel, Delete, Lock, TransformRounded, Update, Upload } from '@mui/icons-material';
import user from '../../../../../../assets/images/profile/user-1.jpg';
import BlankCard from '../../../../../shared/BlankCard';
import { IconArrowLeft } from '@tabler/icons-react';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
import { getAdmissionData } from '../../../../../../api/admission';

const combination = [
  { id: '1', name: 'PCMB' },
  { id: '2', name: 'PCME' },
  { id: '3', name: 'PCMCS' },
];
const bloodGroup = [
  { id: 'A+', name: 'A+' },
  { id: 'A-', name: 'A-' },
  { id: 'B+', name: 'B+' },
  { id: 'B-', name: 'B-' },
  { id: 'O+', name: 'O+' },
  { id: 'O-', name: 'O-' },
  { id: 'AB+', name: 'AB+' },
  { id: 'AB-', name: 'AB-' },
];

const mId = 6;
const sId = 1;

function StudentProfilePage() {
  const navigate = useNavigate();
  const { sid, eid } = useParams();
  const [fetchedBasicData, setFetchedBasicData] = useState(null);

  const [fetchedSessionData, setFetchedSessionData] = useState(null);
  const [fetchedSectionData, setFetchedSectionData] = useState(null);
  const [fetchedClassData, setFetchedClassData] = useState(null);
  const [fetchedBranchData, setFetchedBranchData] = useState(null);

  const [fetchedCategoryData, setFetchedCategoryData] = useState(null);
  const [fetchedMotherTongueData, setFetchedMotherTongueData] = useState(null);
  const [fetchedStatesData, setFetchedStatesData] = useState(null);
  const [fetchedDistrictData, setFetchedDistrictData] = useState(null);
  const [selectedProfileImage, setSelectedProfileImage] = useState(null);
  const [fetchedDistrictList, setFetchedDistrictList] = useState(null);
  const [access, setAccess] = useState({});
  const [fetchedClassDataForBranchTransfer, setFetchedClassDataForBranchTransfer] = useState(null);
  const [fetchedSectionDataForBranchTransfer, setFetchedSectionDataForBranchTransfer] =
    useState(null);
  const [openTransferBranchModal, setOpenTransferBranchModal] = useState(false);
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

  async function getSessions() {
    const fd = new FormData();
    const res = await hitApi('settings/sessionSettingsCurl', 'getSessionDetailsForSelect', fd);
    if (res.success) {
      setFetchedSessionData(res.data);
    } else {
      setFetchedSessionData(res.data);
    }
  }

  async function getCategory() {
    const fd = new FormData();
    const res = await hitApi('others/category', 'getCategoryDetails', fd);
    //
    if (res.success) {
      setFetchedCategoryData(res.data);
    } else {
      setFetchedCategoryData(res.data);
    }
  }

  async function getMotherTongue() {
    const fd = new FormData();
    const res = await hitApi('others/motherTongue', 'getDetails', fd);
    //
    if (res.success) {
      setFetchedMotherTongueData(res.data);
    } else {
      setFetchedMotherTongueData(res.data);
    }
  }

  async function getStates() {
    const fd = new FormData();
    const res = await hitApi('location/states', 'getDetails', fd);
    //
    if (res.success) {
      setFetchedStatesData(res.data);
    } else {
      setFetchedStatesData(res.data);
    }
  }

  async function getClassList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    if (res.success) {
      setFetchedClassData(res.data);
    } else {
      setFetchedClassData([{ value: '', label: 'No Record Found' }]);
    }
  }

  // Loading Section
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

  async function getBranchList() {
    const fd2 = new FormData();
    fd2.append('programType', 'getBranchDetailsAll');
    fd2.append('authToken', localStorage.getItem('authToken') || '');
    const res = await getBranchData(fd2);

    setFetchedBranchData(res.data);
  }

  // Profile Image
  const handleProfileImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedProfileImage(URL.createObjectURL(file));
    }
  };
  const handleProfileRemoveImage = () => {
    setSelectedProfileImage(null);
  };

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

  useEffect(() => {
    if (Boolean(branchTransferData.newBranch)) {
      getClassForTransfer(branchTransferData.newBranch);
    }
  }, [branchTransferData.newBranch]);

  useEffect(() => {
    if (Boolean(branchTransferData.newBranch) && Boolean(branchTransferData.newClass)) {
      getSectionForTransfer(branchTransferData.newBranch, branchTransferData.newClass);
    }
  }, [branchTransferData.newBranch, branchTransferData?.newClass]);

  useEffect(() => {
    fetchBasicDetails(sid);
  }, [sid]);

  useEffect(() => {
    getSessions();
    getBranchList();
    getCategory();
    getMotherTongue();
    getStates();
  }, []);

  useEffect(() => {
    fetchedBasicData?.branch_id && getClassList(fetchedBasicData?.branch_id);
    fetchedBasicData?.branch_id && getDistrict(fetchedBasicData?.state);
  }, [fetchedBasicData?.branch_id]);

  useEffect(() => {
    fetchedBasicData?.branch_id &&
      fetchedBasicData?.class_id &&
      getSectionList(fetchedBasicData?.branch_id, fetchedBasicData?.class_id);
  }, [fetchedBasicData?.branch_id, fetchedBasicData?.class_id]);

  async function handleUpdateBasicDetails(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('enrollId', eid)
    fd.forEach((value, key) => { console.log(key, value); });
    const res = await hitApi('admission/createAddmissionMain', 'updateStudentDetails', fd);
    // console.log(res);

    if (res.success) {
      fetchBasicDetails(sid);
      toast.success(res.message);
     
    } else {
      if (res.messages) {
        res.messages.forEach((msg) => toast.error(msg));
      } else {
        if (res.messages?.length > 0) {
          res.messages?.forEach((ele) => toast.error(ele));
        } else {
          toast.error(res.message);
        }
      }
    }
  }

  async function getDistrict(stateId) {
    // Cities
    const fd2 = new FormData();
    fd2.append('stateId', stateId);
    const res2 = await hitApi('location/district', 'getDistrictDetailsForSelect', fd2);
    // console.log(res2);
    if (res2.success) {
      setFetchedDistrictData(res2.data);
    } else {
      setFetchedDistrictData([{ value: '', label: 'No Record Found' }]);
    }
  }

  async function toggleActivity(studId, currStatus) {
    const fd = new FormData();
    fd.append('status', currStatus);
    fd.append('studentId', studId);
    const res = await hitApi('admission/createAddmissionMain', 'statusChange', fd);
    // console.log(res);
    fetchBasicDetails(sid);
  }

  async function handelTransfer(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.forEach((v, k) => console.log(k, v));
    // const res = await hitApi('admission/transfer', 'transferStudent', fd);
    const res = await getAdmissionData('admission/transfer', 'transferStudent', fd);
    console.log(res);
    if (res.success) {
      toast.success(res.message);
      // window.location.reload();
    } else {
      // if (res.messages?.length > 0) {
      //   res.messages.forEach((message) => {
      //     toast.error(message);
      //   });
      // }
      if (res.messages?.length > 0) {
        res.messages.forEach((element) => {
          toast.error(element);
        });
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
        <form onSubmit={handleUpdateBasicDetails}>
          <input type="hidden" name="studentId" value={branchTransferData?.studentId} />
          {fetchedBasicData && fetchedSessionData && (
            <Grid container spacing={3}>
              {/* Profile Picture */}
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <BlankCard>
                  <CardContent
                    sx={{ bgcolor: fetchedBasicData?.status === '1' ? '#fff' : '#FDEDE8' }}
                  >
                    <Box textAlign="center" display="flex" justifyContent="center">
                      <Box>
                        {selectedProfileImage || fetchedBasicData?.photo ? (
                          <Avatar
                            src={selectedProfileImage || fetchedBasicData?.photo}
                            alt={selectedProfileImage || fetchedBasicData?.photo}
                            sx={{ width: 120, height: 120, margin: '0 auto' }}
                          />
                        ) : (
                          <Avatar
                            src={user}
                            alt={user}
                            sx={{ width: 120, height: 120, margin: '0 auto' }}
                          />
                        )}

                        <Stack direction="row" justifyContent="center" spacing={2} my={1}>
                          <Typography variant="h6" color="primary">
                            {fetchedBasicData?.first_name}{' '}
                            {fetchedBasicData?.last_name && fetchedBasicData?.last_name !== '.'
                              ? fetchedBasicData?.last_name
                              : ''}
                          </Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="center" spacing={2} my={3}>
                          <label htmlFor="upload-txt-button">
                            <input
                              id="upload-txt-button"
                              type="file"
                              name="file"
                              hidden
                              onChange={handleProfileImageChange}
                              accept="image/png, image/jpeg, image/svg+xml"
                            />
                            <Button variant="outlined" component="span">
                              Upload
                            </Button>
                          </label>
                          <Button
                            variant="contained"
                            color="primary"
                            startIcon={<Delete />}
                            onClick={handleProfileRemoveImage}
                            disabled={!selectedProfileImage}
                          >
                            Reset
                          </Button>
                        </Stack>
                        <Typography variant="" color="textSecondary">
                          Allowed JPG, GIF or PNG. Max size of 800K
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </BlankCard>
              </Grid>
              {/* Acadamic Details */}
              <>
                <Grid position={'relative'} item size={{ xs: 12, md: 12, lg: 12 }}>
                  <Typography variant="h5" component={'h5'} align="center">
                    Academic Details
                  </Typography>
                  {access?.is_delete === '1' && (
                    <Box sx={{ position: 'absolute', top: 0, right: 0 }}>
                      <Tooltip
                        title={
                          fetchedBasicData?.status === '1'
                            ? 'Deactivate Student'
                            : 'Activate Student'
                        }
                      >
                        <IconButton
                          onClick={() => {
                            const initialStatus = fetchedBasicData?.status;
                            toggleActivity(sid, initialStatus === '1' ? '0' : '1');
                          }}
                          color={fetchedBasicData?.status === '1' ? 'primary' : 'error'}
                          aria-label="disable-button"
                        >
                          <Lock />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}
                </Grid>

                {/* Acadamic Year */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="academicYearLabel">Select Acadamic Year</InputLabel>
                    <Select
                      labelId="academicYearLabel"
                      label="Select Acadamic Year"
                      defaultValue={fetchedBasicData?.session_id}
                      name="academicYear"
                    >
                      {fetchedSessionData?.map((sessions) => (
                        <MenuItem key={sessions.id} value={sessions.id}>
                          {sessions.school_year}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Register No. */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="admissionNo"
                    label="Register No"
                    defaultValue={fetchedBasicData?.register_no}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, register_no: e.target.value })
                    }
                    InputLabelProps={{ shrink: true }}
                    variant="outlined"
                  />
                </Grid>

                {/* Roll No. */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="roll"
                    label="Roll No"
                    defaultValue={fetchedBasicData?.roll}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, roll: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.roll }}
                    variant="outlined"
                  />
                </Grid>

                {/* Appar No. */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="apaarId"
                    label="Apaar No"
                    defaultValue={fetchedBasicData?.apaarId}
                    // onChange={e => setFetchedBasicData({ ...fetchedBasicData, roll: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                    variant="outlined"
                  />
                </Grid>

                {/* SATS No. */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="satNo"
                    label="SATS No"
                    defaultValue={fetchedBasicData?.satNo}
                    // onChange={e => setFetchedBasicData({ ...fetchedBasicData, roll: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                    variant="outlined"
                  />
                </Grid>

                {/* Admission Date */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    name="admissionDate"
                    fullWidth
                    margin="normal"
                    label="Select Admission Date"
                    type="date"
                    defaultValue={fetchedBasicData?.admission_date}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, admission_date: e.target.value })
                    }
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* Branch */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="branchLabel">Select Branch</InputLabel>
                    <Select
                      disabled
                      labelId="branchLabel"
                      label="Select Branch"
                      defaultValue={fetchedBasicData?.branch_id}
                      onChange={(e) =>
                        setFetchedBasicData({ ...fetchedBasicData, branch_id: e.target.value })
                      }
                      name="branch"
                    >
                      {fetchedBranchData?.map((branch) => (
                        <MenuItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Class  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="classLabel">Select CLass</InputLabel>
                    <Select
                      labelId="classLabel"
                      label="Select CLass"
                      defaultValue={fetchedBasicData?.class_id}
                      onChange={(e) =>
                        setFetchedBasicData({ ...fetchedBasicData, class_id: e.target.value })
                      }
                      name="class"
                    >
                      {fetchedClassData?.map((classes) => (
                        <MenuItem key={classes.id} value={classes.id}>
                          {classes.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Section  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="classLabel">Select Section</InputLabel>
                    <Select
                      labelId="classLabel"
                      label="Select Section"
                      defaultValue={fetchedBasicData?.section_id}
                      onChange={(e) =>
                        setFetchedBasicData({ ...fetchedBasicData, section_id: e.target.value })
                      }
                      name="section"
                    >
                      {fetchedSectionData?.map((sections) => (
                        <MenuItem key={sections.key} value={sections.key}>
                          {sections.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Is Hostel  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="classLabel">Is Student From Hostel?</InputLabel>
                    <Select
                      labelId="classLabel"
                      label="Is Student From Hostel?"
                      defaultValue={fetchedBasicData?.isHostel}
                      onChange={(e) =>
                        setFetchedBasicData({ ...fetchedBasicData, section_id: e.target.value })
                      }
                      name="hostel"
                    >
                      <MenuItem value={''}>Select Option</MenuItem>
                      <MenuItem value={1}>Yes</MenuItem>
                      <MenuItem value={0}>No</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </>

              {/* Student Details */}
              <>
                <Grid position={'relative'} item size={{ xs: 12, md: 12, lg: 12 }}>
                  <Typography variant="h5" component={'h5'} align="center">
                    Student Details
                  </Typography>
                  {access?.is_edit === '1' && (
                    <Button
                      onClick={() => {
                        // setOpenTransferBranchModal(true);
                        navigate(
                          `/admission/student-profile/basic-details/student-branch-transfer/${eid}/${sid}`,
                        );
                      }}
                      sx={{ position: 'absolute', right: 0, top: 0 }}
                    >
                      Transfer Branch
                    </Button>
                  )}
                </Grid>

                {/* Fname */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="first_name"
                    label="Firstname"
                    defaultValue={fetchedBasicData?.first_name}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, first_name: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.first_name }}
                    variant="outlined"
                  />
                </Grid>

                {/* Lname */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="last_name"
                    label="Lastname"
                    defaultValue={fetchedBasicData?.last_name}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, last_name: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.last_name }}
                    variant="outlined"
                  />
                </Grid>

                {/* Gender */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="genderLabel">Gender</InputLabel>
                    <Select
                      labelId="genderLabel"
                      label="Gender"
                      defaultValue={fetchedBasicData?.gender}
                      name="gender"
                    >
                      {[
                        { id: 'male', name: 'Male' },
                        { id: 'female', name: 'Female' },
                      ]?.map((gender) => (
                        <MenuItem key={gender.id} value={gender.name}>
                          {gender.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Optional Language  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="classLabel">Select Optional Language</InputLabel>
                    <Select
                      labelId="classLabel"
                      defaultValue={fetchedBasicData?.optionalLanguage}
                      label="Select Optional Language"
                      name="optionalLanguage"
                    >
                      {fetchedMotherTongueData?.map((lang) => (
                        <MenuItem key={lang.key} value={lang.label}>
                          {lang.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Combinamtions  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="combinationLabel">Select Combinamtions</InputLabel>
                    <Select
                      labelId="combinationLabel"
                      label="Select Combinamtions"
                      defaultValue={fetchedBasicData?.selectCombination}
                      name="selectCombination"
                    >
                      {combination?.map((comb) => (
                        <MenuItem key={comb.id} value={comb.name}>
                          {comb.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Blood Group */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="bloodgroupLabel">Blood Group</InputLabel>
                    <Select
                      labelId="bloodgroupLabel"
                      label="Blood Group"
                      defaultValue={fetchedBasicData?.blood_group}
                      name="blood_group"
                    >
                      {bloodGroup?.map((blood_group) => (
                        <MenuItem key={blood_group.id} value={blood_group.id}>
                          {blood_group.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* DOB */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    name="birthday"
                    fullWidth
                    margin="normal"
                    label="Date Of Birth"
                    type="date"
                    defaultValue={fetchedBasicData?.birthday}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, birthday: e.target.value })
                    }
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* Place Of Birth */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="placeOfBirth"
                    label="Place Of Birth"
                    defaultValue={fetchedBasicData?.placeOfBirth}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, placeOfBirth: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.placeOfBirth }}
                    variant="outlined"
                  />
                </Grid>

                {/* Mother Tongue */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="bloodgroupLabel">Mother Tongue</InputLabel>
                    <Select
                      labelId="bloodgroupLabel"
                      label="Mother Tongue"
                      defaultValue={fetchedBasicData?.mother_tongue}
                      name="mother_tongue"
                    >
                      {fetchedMotherTongueData?.map((mother_tongue) => (
                        <MenuItem key={mother_tongue.key} value={mother_tongue.label}>
                          {mother_tongue.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Religion */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="religion"
                    label="Religion"
                    defaultValue={fetchedBasicData?.religion}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, religion: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.religion }}
                    variant="outlined"
                  />
                </Grid>

                {/* Caste */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="caste"
                    label="Caste"
                    defaultValue={fetchedBasicData?.caste}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, caste: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.caste }}
                    variant="outlined"
                  />
                </Grid>

                {/* Subcast */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="subCast"
                    label="Subcast"
                    defaultValue={fetchedBasicData?.subCast}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, subCast: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.subCast }}
                    variant="outlined"
                  />
                </Grid>

                {/* Category */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="academicYearLabel">Select Category</InputLabel>
                    <Select
                      labelId="academicYearLabel"
                      label="Select Category"
                      defaultValue={fetchedBasicData?.category_id}
                      onChange={(e) =>
                        setFetchedBasicData({ ...fetchedBasicData, category_id: e.target.value })
                      }
                      name="category_id"
                    >
                      {fetchedCategoryData?.map((ele) => (
                        <MenuItem key={ele.key} value={ele.key}>
                          {ele.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Mobile No */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="mobileno"
                    label="Mobile No"
                    defaultValue={fetchedBasicData?.mobileno}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, mobileno: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.mobileno }}
                    variant="outlined"
                  />
                </Grid>

                {/* Email */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="email"
                    label="Email"
                    defaultValue={fetchedBasicData?.email}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, email: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.email }}
                    variant="outlined"
                  />
                </Grid>

                {/* City */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="city"
                    label="City"
                    defaultValue={fetchedBasicData?.city}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, city: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.city }}
                    variant="outlined"
                  />
                </Grid>

                {/* State */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="StateLabel">State</InputLabel>
                    <Select
                      labelId="StateLabel"
                      label="State"
                      defaultValue={fetchedBasicData?.state}
                      onChange={(e) => {
                        getDistrict(e.target.value);
                      }}
                      name="state"
                    >
                      {fetchedStatesData?.map((state) => (
                        <MenuItem key={state.key} value={state.label}>
                          {state.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* District */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel id="districtLabel">District</InputLabel>
                    <Select
                      labelId="districtLabel"
                      label="District"
                      defaultValue={fetchedBasicData?.district}
                      name="district"
                    >
                      {fetchedDistrictData?.map((district) => (
                        <MenuItem key={district.districtid} value={district.district_title}>
                          {district.district_title}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Current Address  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="current_address"
                    label="Present Address *"
                    multiline
                    defaultValue={fetchedBasicData?.current_address}
                    onChange={(e) =>
                      setFetchedBasicData({ ...fetchedBasicData, current_address: e.target.value })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.current_address }}
                    rows={1}
                  />
                </Grid>

                {/* Permanent Address  */}
                <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    name="permanent_address"
                    label="Permanent Address *"
                    multiline
                    rows={1}
                    defaultValue={fetchedBasicData?.permanent_address}
                    onChange={(e) =>
                      setFetchedBasicData({
                        ...fetchedBasicData,
                        permanent_address: e.target.value,
                      })
                    }
                    InputLabelProps={{ shrink: !!fetchedBasicData?.permanent_address }}
                  />
                </Grid>
              </>

              {/* <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <Stack direction={'row'} gap={1} alignItems={'end'} justifyContent={'end'}>
                  <Button
                    onClick={() => {
                      // navigate(-1);
                      navigate('/admission/students-list');
                    }}
                    variant="outlined"
                    color="secondary"
                    startIcon={<IconArrowLeft />}
                  >
                    Go Back
                  </Button>
                  {access?.is_edit === '1' && (
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      startIcon={<Update />}
                    >
                      Update
                    </Button>
                  )}
                </Stack>
              </Grid> */}
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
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
                      sx={{
                        width: { xs: '100%', sm: 'auto' }, // fixed width on mobile, auto on bigger screens
                      }}
                      onClick={() => {
                        // navigate(-1);
                        navigate('/admission/students-list');
                      }}
                      variant="contained"
                      color="secondary"
                      startIcon={<IconArrowLeft />}
                    >
                      Go Back
                    </Button>
                    {access?.is_edit === '1' && (
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        startIcon={<Update />}
                        sx={{
                          width: { xs: '100%', sm: 'auto' }, // fixed width on mobile, auto on bigger screens
                        }}
                      >
                        Update
                      </Button>
                    )}
                  </Stack>
                </Box>
              </Grid>
            </Grid>
          )}
        </form>
      )}

      <Modal
        open={openTransferBranchModal}
        onClose={() => setOpenTransferBranchModal(false)}
        aria-labelledby="child-modal-title"
        aria-describedby="child-modal-description"
      >
        <Box sx={{ ...style }}>
          <form onSubmit={handelTransfer}>
            <Grid container spacing={2}>
              <Typography variant="h4" color="initial">
                Transfer Branch
              </Typography>
              <input type="hidden" name="studentId" value={sid} />
              {/* Old Fields Label */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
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
                      Old Branch Details
                    </Typography>
                    <Divider sx={{ ml: 1, flexGrow: 1 }} />
                  </Box>
                </Box>
              </Grid>
              {/* Branch */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl size="small" fullWidth margin="normal">
                  <InputLabel id="branchLabel">Old Branch</InputLabel>
                  <Select
                    size="small"
                    readOnly
                    labelId="branchLabel"
                    label="Old Branch"
                    name="oldBranch"
                    value={branchTransferData?.oldBranch}
                    onChange={(e) => {
                      setBranchTransferData((prev) => ({
                        ...prev,
                        oldBranch: e.target.value,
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
              </Grid>
              {/* Acadamic Year */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl size="small" fullWidth margin="normal">
                  <InputLabel id="academicYearLabel">Old Acadamic Year</InputLabel>
                  <Select
                    size="small"
                    readOnly
                    labelId="academicYearLabel"
                    label="Old Acadamic Year"
                    name="oldSession"
                    value={branchTransferData?.oldSession}
                    onChange={(e) => {
                      setBranchTransferData((prev) => ({
                        ...prev,
                        oldSession: e.target.value,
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
              </Grid>
              {/* Class  */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl size="small" fullWidth margin="normal">
                  <InputLabel id="classLabel">Old CLass</InputLabel>
                  <Select
                    size="small"
                    readOnly
                    labelId="classLabel"
                    label="Old CLass"
                    name="oldClass"
                    value={branchTransferData?.oldClass}
                    onChange={(e) => {
                      setBranchTransferData((prev) => ({
                        ...prev,
                        oldClass: e.target.value,
                      }));
                    }}
                  >
                    {fetchedClassData?.map((classes) => (
                      <MenuItem key={classes.id} value={classes.id}>
                        {classes.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              {/* Section  */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl size="small" fullWidth margin="normal">
                  <InputLabel id="classLabel">Old Section</InputLabel>
                  <Select
                    size="small"
                    readOnly
                    labelId="classLabel"
                    label="Old Section"
                    name="oldSection"
                    value={branchTransferData?.oldSection}
                    onChange={(e) => {
                      setBranchTransferData((prev) => ({
                        ...prev,
                        oldSection: e.target.value,
                      }));
                    }}
                  >
                    {fetchedSectionData?.map((sections) => (
                      <MenuItem key={sections.key} value={sections.key}>
                        {sections.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              {/* ********************  New Fields Label ******************** */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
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
              </Grid>
              {/* Branch */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl size="small" fullWidth margin="normal">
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
              </Grid>
              {/* Acadamic Year */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl size="small" fullWidth margin="normal">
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
              </Grid>
              {/* Class  */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl size="small" fullWidth margin="normal">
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
              </Grid>
              {/* Section  */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl size="small" fullWidth margin="normal">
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
              </Grid>
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <Stack spacing={2} direction={'row'} justifyContent={'flex-end'}>
                  <Button
                    onClick={() => {
                      setOpenTransferBranchModal(false);
                    }}
                    type="button"
                    startIcon={<Cancel />}
                    variant="outlined"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" startIcon={<TransformRounded />} variant="contained">
                    Transfer
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
    </>
  );
}

export default StudentProfilePage;

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};
