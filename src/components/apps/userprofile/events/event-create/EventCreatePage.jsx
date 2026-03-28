import { Add, Delete, Upload } from '@mui/icons-material';
import {
  Autocomplete,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormGroup,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { IconArrowLeft } from '@tabler/icons';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { hitApi } from '../../../../../api/apiCall';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { getAcadamicData } from '../../../../../api/acadamic';
import TiptapEdit2 from '../../../../../views/forms/from-tiptap/TiptapEdit2';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi2 } from '../../../../../api/apiCall2';

const mId = 10;
const sId = 1;

const audience = [
  { value: '1', label: 'Everybody' },
  { value: '2', label: 'Selected Class' },
  { value: '3', label: 'Selected Section' },
];

function EventCreatePage() {
  const navigate = useNavigate();
  const [selectdAudiance, setSelectdAudiance] = useState('');
  const [editorContent, setEditorContent] = useState('<p>Hello, world!</p>');
  const [selectedTextImage, setSelectedTextImage] = useState(null);

  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSections, setSelectedSections] = useState([]);

  const [fetchedBranches, setFetchedBranches] = useState(null);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedEventList, setFetchedEventList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [showWebsite, setShowWebsite] = useState(true); // Default true
  // console.log(selectedSections);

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

  // console.log(editorContent);

  async function fetchBranches() {
    try {
      const fd = new FormData();
      const res = await hitApi('branch/branchCurl', 'getBranchDetailsAll', fd);
      //
      setFetchedBranches(res?.data || []);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  }

  // Fetch class list based on branch selection
  async function getClassList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    //

    setFetchedClassList(res.success ? res.data : [{ id: '', name: 'No Record Found' }]);
  }

  // Fetch event type list based on branch selection
  async function getEventTypeList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('events/eventType', 'getEventTypeOnChangeOfBranch', fd);

    setFetchedEventList(
      res.success && res.data.length > 0 ? res.data : [{ id: '', name: 'No Record Found' }],
    );
  }

  // Fetch section list based on branch and class selection
  async function getSectionList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res = await getAcadamicData('events/events', 'getSectionDetailsForEvent', fd);

    setFetchedSectionList(res.success ? res.data : [{ id: '', name: 'No Record Found' }]);
  }

  // Text
  const handleTextImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedTextImage(URL.createObjectURL(file));
    }
  };
  const handleTextRemoveImage = () => {
    setSelectedTextImage(null);
  };

  async function handleAddEvent(e) {
    e.preventDefault();
    const loadingId = toast.loading('Processing...');
    const fd = new FormData(e.target);
    fd.append('description', editorContent);
    selectedSections.length > 0 &&
      selectedSections.forEach((ele) => fd.append('section[]', `${ele.class_id}-${ele.key}`));
    selectedClass.length > 0 && selectedClass.forEach((ele) => fd.append('class[]', ele.id));

    // fd.forEach((v, k) => console.log(k, v));

    const res = await hitApi('events/events', 'addEvent', fd);
    // console.log(res);

    toast.dismiss(loadingId);

    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        if (res?.messages.length > 0) {
          res?.messages.forEach((ele) => toast.error(ele));
        } else {
          toast.error(res.message);
        }
      }
    }
  }

  useEffect(() => {
    fetchBranches();
  }, []);

  return (
    <>
      {/* No Permission */}
      {access?.is_add === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {access?.is_add === '1' && (
        <form onSubmit={handleAddEvent}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack justifyContent="end" alignItems="end">
                <Button
                  type="button"
                  startIcon={<IconArrowLeft />}
                  variant="contained"
                  color="secondary"
                  onClick={() => navigate(-1)}
                >
                  Go Back
                </Button>
              </Stack>
            </Grid>

            {/* Branch */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="branchLabel">Select Branch *</InputLabel>
                <Select
                  labelId="branchLabel"
                  label="Select Branch *"
                  name="branch"
                  onChange={(e) => {
                    setSelectedClass([]);
                    setSelectedSections([]);
                    getSectionList(e.target.value);
                    getEventTypeList(e.target.value);
                    getClassList(e.target.value);
                  }}
                  sx={{
                    '& .MuiSelect-select': {
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: 'block',
                      maxWidth: '100%',
                    },
                  }}
                >
                  {fetchedBranches?.map((branch) => (
                    <MenuItem
                      key={branch.id}
                      value={branch.id}
                      sx={{
                        whiteSpace: 'normal', // allows wrapping in dropdown
                        wordBreak: 'break-word',
                      }}
                    >
                      {branch.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>


            {/* Title */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                fullWidth
                name="title"
                label="Enter Title *"
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            {/* Event Type */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="branchLabel">Select Event Type *</InputLabel>
                <Select labelId="branchLabel" label="Select Event Type *" name="type">
                  {fetchedEventList?.map((branch) => (
                    <MenuItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Audience */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="audienceLabel">Select Audience *</InputLabel>
                <Select
                  value={selectdAudiance}
                  onChange={(e) => {
                    setSelectedClass([]);
                    setSelectedSections([]);
                    setSelectdAudiance(e.target.value);
                  }}
                  labelId="audienceLabel"
                  label="Select Audience *"
                  name="audience"
                >
                  {audience?.map((audience) => (
                    <MenuItem key={audience.value} value={audience.value}>
                      {audience.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Class Autocomplete */}
            {selectdAudiance === '2' && (
              <Grid Grid size={{ xs: 12, md: 12, lg: 12 }}>
                <Autocomplete
                  multiple
                  fullWidth
                  options={fetchedClassList}
                  getOptionLabel={(option) => option.name}
                  value={selectedClass}
                  onChange={(e, newValue) => {
                    setSelectedClass(newValue);
                  }}
                  filterSelectedOptions
                  renderInput={(params) => (
                    <CustomTextField
                      {...params}
                      placeholder="Select Classes"
                      aria-label="classes"
                    />
                  )}
                />
              </Grid>
            )}

            {/* Section Autocomplete */}
            {selectdAudiance === '3' && (
              <Grid Grid size={{ xs: 12, md: 12, lg: 12 }}>
                <Autocomplete
                  multiple
                  fullWidth
                  options={fetchedSectionList}
                  groupBy={(option) => option.className || 'Others'}
                  getOptionLabel={(option) => option.label}
                  value={selectedSections}
                  onChange={(e, newValue) => {
                    setSelectedSections(newValue);
                  }}
                  filterSelectedOptions
                  renderInput={(params) => (
                    <CustomTextField
                      {...params}
                      placeholder="Select Sections"
                      aria-label="sections"
                    />
                  )}
                />
              </Grid>
            )}

            {/* Start Date */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                type="date"
                label="Start Date *"
                name="fromDate"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Start Date */}
            <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                type="date"
                label="End Date *"
                name="toDate"
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <TiptapEdit2
                content={editorContent}
                onChange={setEditorContent}
                placeholder="Write something cool..."
              />
            </Grid>
            {/* Text Logo and Show Website - Same row on desktop, separate on mobile */}
            <Grid container spacing={2} sx={{ marginBottom: "10px" }}>
              {/* Text Logo Section */}
              <Grid item xs={12} md={6}>
                <Stack spacing={1}>
                  {/* Main Row */}
                  <Stack direction="row" alignItems="center" spacing={2}>
                    {/* Upload Box */}
                    <Box
                      width={80}
                      height={80}
                      display="flex"
                      justifyContent="center"
                      alignItems="center"
                      border={!selectedTextImage ? '1px dashed gray' : 'none'}
                      borderRadius={2}
                      sx={{ cursor: 'pointer' }}
                      component="label"
                    >
                      {selectedTextImage ? (
                        <img
                          src={selectedTextImage}
                          alt="Uploaded"
                          width="100%"
                          height="100%"
                          style={{ objectFit: 'contain', borderRadius: 8 }}
                        />
                      ) : (
                        <Upload fontSize="large" color="disabled" />
                      )}
                    </Box>

                    {/* Buttons - Stack vertically on mobile */}
                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1}>
                      <label htmlFor="upload-txt-button">
                        <input
                          id="upload-txt-button"
                          type="file"
                          name="file"
                          hidden
                          onChange={handleTextImageChange}
                          accept="image/png, image/jpeg, image/svg+xml"
                        />
                        <Button
                          variant="outlined"
                          component="span"
                          fullWidth={{ xs: true, md: false }}
                        >
                          Upload Document
                        </Button>
                      </label>

                      <Button
                        variant="contained"
                        color="primary"
                        startIcon={<Delete />}
                        onClick={handleTextRemoveImage}
                        disabled={!selectedTextImage}
                        fullWidth={{ xs: true, md: false }}
                      >
                        Delete
                      </Button>
                    </Stack>
                  </Stack>

                  {/* Image Upload Info */}
                  <Typography variant="body2" color="gray">
                    Upload image size 4MB, Format JPG, PNG, SVG
                  </Typography>
                </Stack>
              </Grid>

              {/* Show Website - Separate row on mobile, same row on desktop */}
              <Grid item xs={12} md={6}>
                <FormGroup>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={showWebsite}
                        onChange={(e) => setShowWebsite(e.target.checked)}
                        defaultChecked
                      />
                    }
                    label="Show Website"
                    sx={{
                      justifyContent: { xs: 'flex-start', md: 'flex-start' }
                    }}
                  />
                </FormGroup>
              </Grid>
            </Grid>

            <input type="hidden" name="showWebsite" value={showWebsite ? '1' : '0'} />

            {/* Create Event Button */}
            <Grid item xs={12}>
              <Box
                sx={{
                  position: { xs: 'static', md: 'fixed' },
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  px: { xs: 0, md: 3 },
                  py: { xs: 2, md: 2 },
                  zIndex: 999,
                  backgroundColor: 'white',
                  borderTop: { xs: '1px solid #e0e0e0', md: 'none' },
                  mt: { xs: 2, md: 0 },
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="center"
                  sx={{ width: '100%' }}
                >
                  <Button
                    sx={{
                      width: '100%',
                      maxWidth: '100%',
                      minWidth: { xs: '350px', md: 'auto' }, // ✅ min width 350px only for mobile
                    }}
                    type="submit"
                    variant="contained"
                    startIcon={<Add />}
                  >
                    Create Event
                  </Button>
                </Stack>
              </Box>
            </Grid>

          </Grid>
        </form>
      )}
    </>
  );
}

export default EventCreatePage;
