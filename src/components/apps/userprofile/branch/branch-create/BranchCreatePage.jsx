import React, { useEffect, useState } from 'react';
import { Box, Button, Grid2 as Grid, Stack, TextField, Typography } from '@mui/material';
import { Add, ArrowBack, CreateNewFolder, Delete, Upload } from '@mui/icons-material';
import { createBranchData } from '../../../../../api/branchData';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../../api/apiCall';
import { useNavigate } from 'react-router';

const mId = 8;
const sId = 2;

function BranchCreatePage() {
  const navigate = useNavigate();
  const [selectedSystemImage, setSelectedSystemImage] = useState(null);
  const [selectedTextImage, setSelectedTextImage] = useState(null);
  const [selectedPrintImage, setSelectedPrintImage] = useState(null);
  const [selectedReportCardImage, setSelectedReportCardImage] = useState(null);

  const [selectedSystemImageToSend, setSelectedSystemImageToSend] = useState(null);
  const [selectedTextImageToSend, setSelectedTextImageToSend] = useState(null);
  const [selectedPrintImageToSend, setSelectedPrintImageToSend] = useState(null);
  const [selectedReportCardImageToSend, setSelectedReportCardImageToSend] = useState(null);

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

  // System
  const handleSystemImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedSystemImageToSend(file);
      setSelectedSystemImage(URL.createObjectURL(file));
    }
  };
  const handleSystemRemoveImage = () => {
    setSelectedSystemImageToSend(null);
    setSelectedSystemImage(null);
  };

  // Text
  const handleTextImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedTextImageToSend(file);
      setSelectedTextImage(URL.createObjectURL(file));
    }
  };
  const handleTextRemoveImage = () => {
    setSelectedTextImageToSend(null);
    setSelectedTextImage(null);
  };

  // Print
  const handlePrintImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedPrintImageToSend(file);
      setSelectedPrintImage(URL.createObjectURL(file));
    }
  };
  const handlePrintRemoveImage = () => {
    setSelectedPrintImageToSend(null);
    setSelectedPrintImage(null);
  };

  // Report Card
  const handleReportCardImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedReportCardImageToSend(file);
      setSelectedReportCardImage(URL.createObjectURL(file));
    }
  };
  const handleReportCardRemoveImage = () => {
    setSelectedReportCardImageToSend(null);
    setSelectedReportCardImage(null);
  };

  async function handleCreateBranch(e) {
    e.preventDefault();
    const loadingId = toast.loading('Processing...');
    const formData = new FormData(e.target);
    formData.append('programType', 'addBranch');
    formData.append('systemLogo', selectedSystemImageToSend);
    formData.append('textLogo', selectedTextImageToSend);
    formData.append('printingLogo', selectedPrintImageToSend);
    formData.append('reportCard', selectedReportCardImageToSend);
    formData.append('authToken', localStorage.getItem('authToken') || '');
    const res = await createBranchData(formData);

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      if (res.messages.length > 0) {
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
        <form onSubmit={handleCreateBranch}>
          <Grid container spacing={2}>
            {/* Details */}
            <>
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <Typography variant="h5" component={'h5'} align="center">
                  Branch Details
                </Typography>
              </Grid>

              {/* Branch Name */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="name" label="Enter Branch Name *" variant="outlined" />
              </Grid>

              {/* School Name */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="school_name"
                  label="Enter School Name *"
                  variant="outlined"
                />
              </Grid>

              {/* Branch Principal */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="branchHead"
                  label="Enter Branch Principal *"
                  variant="outlined"
                />
              </Grid>

              {/* Branch Trust */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="branchTrust"
                  label="Enter Branch Trust"
                  variant="outlined"
                />
              </Grid>

              {/* Email */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="email" label="Enter Email *" variant="outlined" />
              </Grid>

              {/* Mobile No */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="mobileno" label="Enter Mobile No *" variant="outlined" />
              </Grid>

              {/* Currency */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="currency" label="Enter Currency *" variant="outlined" />
              </Grid>

              {/* Currency Symbol */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  name="symbol"
                  label="Enter Currency Symbol *"
                  variant="outlined"
                />
              </Grid>

              {/* City */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="city" label="Enter City" variant="outlined" />
              </Grid>

              {/* State */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="state" label="Enter State" variant="outlined" />
              </Grid>

              {/* Address */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField fullWidth name="address" label="Enter Address" variant="outlined" />
              </Grid>
            </>

            {/* Logos */}
            <>
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <Typography variant="h5" component={'h5'} align="center">
                  Branch Logos
                </Typography>
              </Grid>
              {/* System Logo */}
              <Grid item size={{ md: 12, lg: 6 }}>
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
                      border={!selectedSystemImage ? '1px dashed gray' : 'none'}
                      borderRadius={2}
                      sx={{ cursor: 'pointer' }}
                      component="label"
                    >
                      {selectedSystemImage ? (
                        <img
                          src={selectedSystemImage}
                          alt="Uploaded"
                          width="100%"
                          height="100%"
                          style={{ objectFit: 'contain', borderRadius: 8 }}
                        />
                      ) : (
                        <Upload fontSize="large" color="disabled" />
                      )}
                      <input
                        name="systemLogo"
                        type="file"
                        hidden
                        onChange={handleSystemImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                    </Box>

                    {/* Buttons */}
                    <label htmlFor="upload-sys-button">
                      <input
                        // name='systemLogo'
                        id="upload-sys-button"
                        type="file"
                        hidden
                        onChange={handleSystemImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                      <Button variant="outlined" component="span">
                        System Logo
                      </Button>
                    </label>

                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<Delete />}
                      onClick={handleSystemRemoveImage}
                      disabled={!selectedSystemImage}
                    >
                      Remove
                    </Button>
                  </Stack>

                  {/* Image Upload Info */}
                  <Typography variant="body2" color="gray" >
                    Upload image size 4MB, Format JPG, PNG, SVG
                  </Typography>
                </Stack>
              </Grid>

              {/* Text Logo */}
              <Grid item size={{ md: 12, lg: 6 }}>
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
                      <input
                        name="textLogo"
                        type="file"
                        hidden
                        onChange={handleTextImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                    </Box>

                    {/* Buttons */}
                    <label htmlFor="upload-txt-button">
                      <input
                        // name='textLogo'
                        id="upload-txt-button"
                        type="file"
                        hidden
                        onChange={handleTextImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                      <Button variant="outlined" component="span">
                        Text Logo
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

              {/* Printing Logo */}
              <Grid item size={{ md: 12, lg: 6 }}>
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
                      border={!selectedPrintImage ? '1px dashed gray' : 'none'}
                      borderRadius={2}
                      sx={{ cursor: 'pointer' }}
                      component="label"
                    >
                      {selectedPrintImage ? (
                        <img
                          src={selectedPrintImage}
                          alt="Uploaded"
                          width="100%"
                          height="100%"
                          style={{ objectFit: 'contain', borderRadius: 8 }}
                        />
                      ) : (
                        <Upload fontSize="large" color="disabled" />
                      )}
                      <input
                        name="printingLogo"
                        type="file"
                        hidden
                        onChange={handlePrintImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                    </Box>

                    {/* Buttons */}
                    <label htmlFor="upload-prnt-button">
                      <input
                        // name='printingLogo'
                        id="upload-prnt-button"
                        type="file"
                        hidden
                        onChange={handlePrintImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                      <Button variant="outlined" component="span">
                        Printing Logo
                      </Button>
                    </label>

                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<Delete />}
                      onClick={handlePrintRemoveImage}
                      disabled={!selectedPrintImage}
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

              {/* Report Card */}
              <Grid item sx={{marginBottom:'10px'}} size={{ md: 12, lg: 6 }}>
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
                      border={!selectedReportCardImage ? '1px dashed gray' : 'none'}
                      borderRadius={2}
                      sx={{ cursor: 'pointer' }}
                      component="label"
                    >
                      {selectedReportCardImage ? (
                        <img
                          src={selectedReportCardImage}
                          alt="Uploaded"
                          width="100%"
                          height="100%"
                          style={{ objectFit: 'contain', borderRadius: 8 }}
                        />
                      ) : (
                        <Upload fontSize="large" color="disabled" />
                      )}
                      <input
                        name="reportCard"
                        type="file"
                        hidden
                        onChange={handleReportCardImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                    </Box>

                    {/* Buttons */}
                    <label htmlFor="upload-sys-logo-button">
                      <input
                        // name='reportCard'
                        id="upload-sys-logo-button"
                        type="file"
                        hidden
                        onChange={handleReportCardImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                      <Button variant="outlined" component="span">
                        System Logo
                      </Button>
                    </label>

                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<Delete />}
                      onClick={handleReportCardRemoveImage}
                      disabled={!selectedReportCardImage}
                    >
                      Remove
                    </Button>
                  </Stack>

                  {/* Image Upload Info */}
                  <Typography variant="body2" color="gray" >
                    Upload image size 4MB, Format JPG, PNG, SVG
                  </Typography>
                </Stack>
              </Grid>
            </>
            <Grid item size={{ md: 12, lg: 12 }}>
              {/* This empty grid is required for spacing purpose */}
            </Grid>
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

export default BranchCreatePage;
