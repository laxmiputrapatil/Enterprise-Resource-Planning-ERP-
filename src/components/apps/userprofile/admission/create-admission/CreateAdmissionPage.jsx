import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  useForkRef,
} from '@mui/material';
import { Add, ArrowBack, Delete, Upload } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { getSettingsData } from '../../../../../api/settings';
import { getAcadamicData } from '../../../../../api/acadamic';
import { useNavigate } from 'react-router';
import { getAdmissionData } from '../../../../../api/admission';
import { hitApi } from '../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';

const gender = [
  { id: '1', name: 'Male' },
  { id: '2', name: 'Female' },
];

const language = [
  { id: 1, name: 'Kannada' },
  { id: 2, name: 'English' },
  { id: 3, name: 'Hindi' },
  { id: 4, name: 'Urdu' },
];

const combination = [
  { id: '1', name: 'PCMB' },
  { id: '2', name: 'PCME' },
  { id: '3', name: 'PCMCS' },
];

const mId = 6;
const sId = 1;

function CreateAdmissionPage() {
  const navigate = useNavigate();
  const [currentBranchFromStorage] = useState(localStorage.getItem('currentBranchId'));
  const [sessionData, setSessionData] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [fetchedClassList, setFetchedClassList] = useState(null);
  const [fetchedCategoryList, setFetchedCategoryList] = useState(null);
  const [fetchedStatesList, setFetchedStatesList] = useState(null);
  const [fetchedDistrictList, setFetchedDistrictList] = useState(null);
  const [fetchedSectionList, setFetchedSectionList] = useState(null);
  const [selectedProfileImg, setSelectedProfileImg] = useState(null);
  const [fetchedMotherTongueData, setFetchedMotherTongueData] = useState(null);
  const [selectedState, setSelectedState] = useState(null);

  const [access, setAccess] = useState({});

  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      console.log(res);

      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  useEffect(() => {
    setSelectedState(() => {
      const result = fetchedStatesList?.find((ele) => {
        return ele.label === 'Karnataka';
      })?.label;
      return result;
    });
  }, [fetchedStatesList]);

  useEffect(() => {
    selectedState && getDistrict(selectedState);
  }, [selectedState]);
  const fetchSession = async () => {
    const fd = new FormData();
    const result = await getSettingsData(
      'settings/sessionSettingsCurl',
      'getSessionDetailsForSelect',
      fd,
    );

    if (result.success) {
      setSessionData(result.data);
    } else {
      setSessionData([{ value: '', label: 'No Record' }]);
    }
  };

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

  async function getStatesAndCities() {
    // States
    const fd1 = new FormData();
    const res1 = await hitApi('location/states', 'getDetails', fd1);
    // console.log(res1);
    if (res1.success) {
      setFetchedStatesList(res1.data);
    } else {
      setFetchedStatesList([{ value: '', label: 'No Record Found' }]);
    }
  }

  async function getDistrict(stateId) {
    // Cities
    const fd2 = new FormData();
    fd2.append('stateId', stateId);
    const res2 = await hitApi('location/district', 'getDistrictDetailsForSelect', fd2);
    // console.log(res2);
    if (res2.success) {
      setFetchedDistrictList(res2.data);
    } else {
      setFetchedDistrictList([{ value: '', label: 'No Record Found' }]);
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
    //
    if (res.success) {
      setFetchedSectionList(res.data);
    } else {
      setFetchedSectionList([{ value: '', label: 'No Record Found' }]);
    }
  }

  useEffect(() => {
    selectedClass && getSectionList(currentBranchFromStorage, selectedClass);
  }, [currentBranchFromStorage, selectedClass]);

  async function fetchCategory() {
    const fd = new FormData();
    const res = await hitApi('others/category', 'getCategoryDetails', fd);
    //
    if (res.success) {
      setFetchedCategoryList(res.data);
    } else {
      setFetchedCategoryList([]);
    }
  }

  useEffect(() => {
    fetchCategory();
    fetchSession();
    getStatesAndCities();
    getMotherTongue();
    getClassList(currentBranchFromStorage);
  }, []);

  async function handleCreateAdmission(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await getAdmissionData('admission/createAddmissionMain', 'createAdmission', fd);
    console.log(res);

    if (res.success) {
      toast.success(res.message);
      navigate(-1);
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

  // Report Card
  const handleProfileImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedProfileImg(URL.createObjectURL(file));
    }
  };
  const handleProfileImageRemove = () => {
    setSelectedProfileImg(null);
  };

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
        <form onSubmit={handleCreateAdmission} action="">
          <Grid container spacing={2} sx={{ marginBottom: "10px" }}>
            {/* Academic Details */}
            <>
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <Typography variant="h5" component={'h5'} align="center">
                  Academic Details
                </Typography>
              </Grid>
              <input type="hidden" name="branch" value={localStorage.getItem('currentBranchId')} />
              <input type="hidden" name="academicYear" value={localStorage.getItem('sessionId')} />

              {/* Admission No */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="admissionNo"
                  label="Enter Admission No *"
                  variant="outlined"
                />
              </Grid>

              {/* Roll No */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  inputProps={{
                    style: { display: 'flex', alignItems: 'center' }, // Centers input text
                  }}
                  fullWidth
                  name="roll"
                  label="Enter Roll No *"
                  variant="outlined"
                />
              </Grid>

              {/* Admission Date */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  name="admissionDate"
                  fullWidth
                  defaultValue={new Date().toISOString().split('T')[0]}
                  label="Select Admission Date"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              {/* SAT No */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="satNo" label="Enter SAT No" variant="outlined" />
              </Grid>

              {/* APAAR No */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="apaarId" label="Enter APAAR No" variant="outlined" />
              </Grid>

              {/* Class  */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="classLabel">Select CLass *</InputLabel>
                  <Select
                    labelId="classLabel"
                    label="Select CLass *"
                    onChange={(e) => setSelectedClass(e.target.value)}
                    name="class"
                  >
                    {fetchedClassList?.map((classes) => (
                      <MenuItem key={classes.id} value={classes.id}>
                        {classes.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Section  */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="classLabel">Select Section *</InputLabel>
                  <Select labelId="classLabel" label="Select Section *" name="section">
                    {fetchedSectionList?.map((sections) => (
                      <MenuItem key={sections.key} value={sections.key}>
                        {sections.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </>

            {/* Student Details */}
            <>
              {/* Heading */}
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <Typography variant="h5" component={'h5'} align="center">
                  Student Details
                </Typography>
              </Grid>

              {/* Firstname */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="firstName" label="Enter Firstname *" variant="outlined" />
              </Grid>

              {/* Lastname */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="lastName" label="Enter Lastname" variant="outlined" />
              </Grid>

              {/* Gender */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="genderLabel">Select Gender *</InputLabel>
                  <Select labelId="genderLabel" label="Select Gender" name="gender">
                    {gender?.map((gender) => (
                      <MenuItem key={gender.id} value={gender.name}>
                        {gender.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Date Of Birth */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  name="dob"
                  fullWidth
                  label="Date Of Birth"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              {/* Birth Place */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="placeOfBirth" label="Enter Birth Place" variant="outlined" />
              </Grid>

              {/* Mother Tongue */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="classLabel">Select Mother Tongue</InputLabel>
                  <Select labelId="classLabel" label="Select Mother Tongue" name="mother_tongue">
                    {fetchedMotherTongueData?.map((lang) => (
                      <MenuItem key={lang.key} value={lang.label}>
                        {lang.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Religion */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="religion" label="Enter Religion" variant="outlined" />
              </Grid>

              {/* Caste */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="caste" label="Enter Caste" variant="outlined" />
              </Grid>

              {/* Sub Caste */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="subCast" label="Enter Sub Caste" variant="outlined" />
              </Grid>

              {/* Category */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="categoryLabel">Select Category</InputLabel>
                  <Select labelId="categoryLabel" label="Select Category" name="categoryId">
                    {fetchedCategoryList?.map((cat) => (
                      <MenuItem key={cat.key} value={cat.key}>
                        {cat.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Mobile */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="mobileNo" label="Enter Mobile *" variant="outlined" />
              </Grid>

              {/* State */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="stateLabel">Select State</InputLabel>
                  <Select
                    labelId="stateLabel"
                    label="Select State"
                    defaultValue={selectedState}
                    onChange={(e) => {
                      setSelectedState(e.target.value);
                      getDistrict(e.target.value);
                    }}
                    name="state"
                  >
                    {fetchedStatesList?.map((state) => (
                      <MenuItem key={state.key} value={state.label}>
                        {state.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* District */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="distLabel">Select District</InputLabel>
                  <Select labelId="distLabel" label="Select District" name="district">
                    {fetchedDistrictList?.map((dists) => (
                      <MenuItem key={dists.districtid} value={dists.district_title}>
                        {dists.district_title}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* City */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="city" label="City" />
              </Grid>

              {/* Optional Language */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="optLangLabel">Select Optional Language</InputLabel>
                  <Select labelId="optLangLabel" label="Select Optional Language" name="optionalLanguage">
                    {language?.map((lang) => (
                      <MenuItem key={lang.id} value={lang.name}>
                        {lang.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Combinations */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="combinationLabel">Select Combinations</InputLabel>
                  <Select labelId="combinationLabel" label="Select Combinations" name="selectCombination">
                    {combination?.map((comb) => (
                      <MenuItem key={comb.id} value={comb.name}>
                        {comb.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Present Address */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="presentAddress"
                  label="Enter Present Address"
                  multiline
                  rows={1}
                />
              </Grid>

              {/* Permanent Address */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="permanentAddress"
                  label="Enter Permanent Address"
                  multiline
                  rows={1}
                />
              </Grid>

              {/* ✅ Profile Image + Username Section */}
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <Grid container spacing={3}>
                  {/* Desktop / Tablet View */}
                  <Grid
                    item
                    size={{ xs: 12, md: 6, lg: 6 }}
                    sx={{ display: { xs: 'none', sm: 'flex' } }}
                    justifyContent="center"
                    alignItems="center"
                  >
                    <Stack direction="row" justifyContent="center" alignItems="center" spacing={2}>
                      {/* Upload Box */}
                      <Box
                        width={80}
                        height={80}
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        border={!selectedProfileImg ? '1px dashed gray' : 'none'}
                        borderRadius={2}
                        sx={{ cursor: 'pointer' }}
                        component="label"
                      >
                        {selectedProfileImg ? (
                          <img
                            src={selectedProfileImg}
                            alt="Uploaded"
                            width="100%"
                            height="100%"
                            style={{ objectFit: 'contain', borderRadius: 8 }}
                          />
                        ) : (
                          <Upload fontSize="large" color="disabled" />
                        )}
                        <input
                          type="file"
                          hidden
                          onChange={handleProfileImageChange}
                          accept="image/png, image/jpeg, image/svg+xml"
                        />
                      </Box>

                      {/* Buttons + Info */}
                      <Stack spacing={2}>
                        <Stack direction="row" spacing={2} justifyContent="center" alignItems="center">
                          <Button variant="outlined" component="label">
                            Profile Pic
                            <input
                              type="file"
                              hidden
                              onChange={handleProfileImageChange}
                              accept="image/png, image/jpeg, image/svg+xml"
                            />
                          </Button>

                          <Button
                            variant="contained"
                            color="primary"
                            startIcon={<Delete />}
                            onClick={handleProfileImageRemove}
                            disabled={!selectedProfileImg}
                          >
                            Remove
                          </Button>
                        </Stack>

                        <Typography variant="body2" color="gray" textAlign="center">
                          Upload image size ≤ 4MB (JPG, PNG, SVG)
                        </Typography>
                      </Stack>
                    </Stack>
                  </Grid>

                  {/* Mobile View */}
            <Grid
  item
  size={{ xs: 12 }}
  sx={{
    display: { xs: 'flex', sm: 'none' },
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2, // adds a small space between upload and remove button
  }}
>
  {/* Upload section */}
  <Box
    display="flex"
    flexDirection="column"
    alignItems="center"
    justifyContent="center"
  >
    <Box
      width={100}
      height={100}
      display="flex"
      justifyContent="center"
      alignItems="center"
      border={!selectedProfileImg ? '1px dashed gray' : 'none'}
      borderRadius={3}
      sx={{ cursor: 'pointer' }}
      component="label"
    >
      {selectedProfileImg ? (
        <img
          src={selectedProfileImg}
          alt="Uploaded"
          width="100%"
          height="100%"
          style={{ objectFit: 'cover', borderRadius: 8 }}
        />
      ) : (
        <Upload fontSize="large" color="disabled" />
      )}
      <input
        type="file"
        hidden
        onChange={handleProfileImageChange}
        accept="image/png, image/jpeg, image/svg+xml"
      />
    </Box>
    <Typography variant="body2" color="gray" mt={1}>
      Upload Profile Picture
    </Typography>
  </Box>

  {/* Remove button */}
  <Button
    variant="contained"
    color="primary"
    startIcon={<Delete />}
    onClick={handleProfileImageRemove}
    disabled={!selectedProfileImg}
    sx={{ height: 40 }}
  >
    Remove
  </Button>
</Grid>


                  {/* Username & Password */}
                  <Grid item size={{ xs: 12, md: 6, lg: 6 }}>
                    <Grid container spacing={2}>
                      <Grid item size={{ xs: 12 }}>
                        <TextField fullWidth label="Enter Username" variant="outlined" />
                      </Grid>
                      <Grid item size={{ xs: 12 }}>
                        <TextField fullWidth type="password" label="Enter Password" variant="outlined" />
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </>


            {/* Parent Details */}
            <>
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <Typography variant="h5" component={'h5'} align="center">
                  Parent Details
                </Typography>
              </Grid>

              {/* Father Name */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="fatherName"
                  label="Enter Father Name"
                  variant="outlined"
                />
              </Grid>

              {/* Mother Name */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="motherName"
                  label="Enter Mother Name"
                  variant="outlined"
                />
              </Grid>

              {/* Mobile Number */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="parentMobileNo"
                  inputMode="numeric"
                  label="Enter Mobile Number"
                  variant="outlined"
                />
              </Grid>

              {/* Remark */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="remark" label="Enter Remark" variant="outlined" />
              </Grid>

              {/* Username */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  // name="parentMobileNo"
                  inputMode="numeric"
                  label="Enter Username"
                  variant="outlined"
                />
              </Grid>

              {/* Password */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  type="password"
                  // name="remark"
                  label="Enter Password"
                  variant="outlined"
                />
              </Grid>
            </>
            {/* Buttons */}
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
                  startIcon={<ArrowBack />}
                  variant="contained"
                  color="secondary"
                  onClick={() => navigate(-1)}
                  sx={{
                    width: { xs: '100%', sm: 'auto' }, // fixed width on mobile, auto on bigger screens
                  }}
                >
                  Go Back
                </Button>
                <Button
                  startIcon={<Add />}
                  type="submit"
                  variant="contained"
                  color="primary"
                  sx={{
                    width: { xs: '100%', sm: 'auto' },
                  }}
                >
                  Create
                </Button>
              </Stack>
            </Box>
          </Grid>
        </form>
      )}
    </>
  );
}

export default CreateAdmissionPage;
