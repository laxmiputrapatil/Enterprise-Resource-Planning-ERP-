import { Add, Delete, Edit, Upload } from '@mui/icons-material';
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
import { useNavigate, useParams } from 'react-router';
import { hitApi } from '../../../../../api/apiCall';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { getAcadamicData } from '../../../../../api/acadamic';
import TiptapEdit2 from '../../../../../views/forms/from-tiptap/TiptapEdit2';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';

const mId = 10;
const sId = 1;

const audience = [
  { value: '1', label: 'Everybody' },
  { value: '2', label: 'Selected Class' },
  { value: '3', label: 'Selected Section' },
];

function EventEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectdAudiance, setSelectdAudiance] = useState('');
  const [editorContent, setEditorContent] = useState('<p>Hello, world!</p>');
  const [selectedTextImage, setSelectedTextImage] = useState(null);
  const [rowData, setRowData] = useState({});

  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSections, setSelectedSections] = useState([]);

  const [fetchedBranches, setFetchedBranches] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedEventList, setFetchedEventList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [showWebsite, setShowWebsite] = useState(true); // Default true
  const [pendingClassIds, setPendingClassIds] = useState([]);
  const [pendingSectionIds, setPendingSectionIds] = useState([]);

  //   console.log(fetchedSectionList.map((ele) => ele.key === '2' && ele));
  console.log(fetchedSectionList);

  //   Default Class Setting
  useEffect(() => {
    if (pendingClassIds.length && fetchedClassList.length > 0) {
      const matched = fetchedClassList.filter((cls) => pendingClassIds.includes(cls.id));
      setSelectedClass(matched);
    }
  }, [pendingClassIds, fetchedClassList]);

  //   Default Section Setting
  useEffect(() => {
    if (pendingSectionIds.length > 0 && fetchedSectionList.length > 0) {
      const matched = fetchedSectionList.filter((cls) => pendingSectionIds.includes(cls.key));
      setSelectedSections(matched);
    }
  }, [pendingSectionIds, fetchedSectionList]);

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
    async function getRowData(id) {
      const fd = new FormData();
      fd.append('id', id);
      const res = await hitApi('events/events', 'getDetailsForUpdate', fd);
      //
      if (res.success) {
        setRowData(res.data[0]);
        // setSelectdAudiance(res.data[0].audition);
        setSelectdAudiance(res.data[0].audition);
        setSelectedTextImage(res.data[0].image);
        setEditorContent(res.data[0].remark);

        // Save class IDs for later matching
        if (res.data[0]?.selectedClass) {
          const ids = res.data[0].selectedClass.split(',');
          setPendingClassIds(ids);
        }
        // Save class IDs for later matching
        if (res.data[0]?.selectedSection) {
          const ids = res.data[0].selectedSection.split(',');
          setPendingSectionIds(ids);
        }
      } else {
        setRowData({});
      }
    }
    id && getRowData(id);
  }, [id]);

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
    //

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

  async function handleEditEvent(e) {
    e.preventDefault();
    const loadingId = toast.loading('Processing...');
    const fd = new FormData(e.target);
    fd.append('description', editorContent);
    selectedSections.length > 0 &&
      selectedSections.forEach((ele) => fd.append('section[]', ele.key));
    selectedClass.length > 0 && selectedClass.forEach((ele) => fd.append('class[]', ele.id));

    fd.forEach((v, k) => console.log(k, v));

    const res = await hitApi('events/events', 'updateEvent', fd);
    toast.dismiss(loadingId);

    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      toast.error(res.message);
    }
  }

  useEffect(() => {
    rowData?.branch_id && getClassList(rowData?.branch_id);
    rowData?.branch_id && getEventTypeList(rowData?.branch_id);
    rowData?.branch_id && getSectionList(rowData?.branch_id);
  }, [rowData?.branch_id]);

  useEffect(() => {
    fetchBranches();
  }, []);

  return (
    <>
      {/* No Permission */}
      {access?.is_edit === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {access?.is_edit === '1' && (
        <form onSubmit={handleEditEvent}>
          {rowData.branch_id && rowData?.audition && (
            <Grid container spacing={3}>
              <input type="hidden" name="id" value={rowData?.id} />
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
                    defaultValue={rowData?.branch_id}
                    labelId="branchLabel"
                    onChange={(e) => {
                      setSelectedClass([]);
                      setSelectedSections([]);
                      getSectionList(e.target.value);
                      getEventTypeList(e.target.value);
                      getClassList(e.target.value);
                    }}
                    label="Select Branch *"
                    name="branch"
                  >
                    {fetchedBranches?.map((branch) => (
                      <MenuItem key={branch.id} value={branch.id}>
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
                  defaultValue={rowData?.title}
                  label="Enter Title"
                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                />
              </Grid>

              {/* Event Type */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="branchLabel">Select Event Type *</InputLabel>
                  <Select
                    labelId="branchLabel"
                    label="Select Event Type *"
                    defaultValue={rowData?.type}
                    name="type"
                  >
                    {fetchedEventList?.map((event) => (
                      <MenuItem key={event.id} value={event.id}>
                        {event.name}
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
                    // value={selectdAudiance}
                    onChange={(e) => {
                      setSelectedClass([]);
                      setSelectedSections([]);
                      setSelectdAudiance(e.target.value);
                    }}
                    labelId="audienceLabel"
                    label="Select Audience *"
                    value={selectdAudiance}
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

              {/* eND Date */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  type="date"
                  defaultValue={rowData?.start_date}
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
                  defaultValue={rowData?.end_date}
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

              {/* Text Logo */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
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
                      {/* <input name='textLogo' type="file" hidden onChange={handleTextImageChange} accept="image/png, image/jpeg, image/svg+xml" /> */}
                    </Box>

                    {/* Buttons */}
                    <label htmlFor="upload-txt-button">
                      <input
                        // name='textLogo'
                        id="upload-txt-button"
                        type="file"
                        name="file"
                        hidden
                        onChange={handleTextImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                      <Button variant="outlined" component="span">
                        Upload Document
                      </Button>
                    </label>

                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<Delete />}
                      onClick={handleTextRemoveImage}
                      disabled={!selectedTextImage}
                    >
                      Remove
                    </Button>
                  </Stack>

                  {/* Image Upload Info */}
                  <Typography variant="body2" color="gray">
                    Upload image size 4MB, Format JPG, PNG, SVG
                  </Typography>
                </Stack>
              </Grid>
              <input type="hidden" name="showWebsite" value={showWebsite ? '1' : '0'} />
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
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
                  />
                </FormGroup>
              </Grid>

              <Grid justifyContent={'end'} item size={{ xs: 12, md: 12, lg: 12 }}>
                <Stack alignItems={'end'} justifyContent={'end'}>
                  <Button type="submit" variant="text" startIcon={<Edit />}>
                    Update
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          )}
        </form>
      )}
    </>
  );
}

export default EventEditPage;
