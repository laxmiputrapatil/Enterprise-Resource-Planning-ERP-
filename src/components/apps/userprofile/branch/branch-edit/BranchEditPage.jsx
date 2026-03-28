import React, { useEffect, useState } from 'react';
import { Box, Button, Grid2 as Grid, Stack, TextField, Typography } from '@mui/material';
import { ArrowBack, Delete, Update, Upload } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import { editBranchData, getDetailsForUpDate } from '../../../../../api/branchData';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi } from '../../../../../api/apiCall';

const mId = 8;
const sId = 2;

function BranchEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branchData, setBranchData] = useState(null);
  const [selectedSystemImage, setSelectedSystemImage] = useState(null);
  const [selectedTextImage, setSelectedTextImage] = useState(null);
  const [selectedPrintImage, setSelectedPrintImage] = useState(null);
  const [selectedReportCardImage, setSelectedReportCardImage] = useState(null);
  const [selectedSystemImageToSend, setSelectedSystemImageToSend] = useState(null);
  const [selectedTextImageToSend, setSelectedTextImageToSend] = useState(null);
  const [selectedPrintImageToSend, setSelectedPrintImageToSend] = useState(null);
  const [selectedReportCardImageToSend, setSelectedReportCardImageToSend] = useState(null);

  // console.log(branchData);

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

  useEffect(() => {
    async function getDetails(Id) {
      const loadingId = toast.loading('Loading...');
      const fd = new FormData();
      fd.append('programType', 'getDetailsForUpdate');
      fd.append('authToken', localStorage.getItem('authToken') || '');
      fd.append('id', Id);
      const res = await getDetailsForUpDate(fd);

      if (res.success) {
        toast.dismiss(loadingId);
        // toast.success(res.message);
      } else {
        toast.dismiss(loadingId);
        // toast.error(res.message);
      }
      setBranchData(res.data[0]);

      setSelectedSystemImage(res?.data[0]?.systemLogo);

      setSelectedPrintImage(res?.data[0]?.printingLogo);

      setSelectedTextImage(res?.data[0]?.textLogo);

      setSelectedReportCardImage(res?.data[0]?.reportCard);
    }
    getDetails(id);
  }, [id]);

  async function handleEditBranch(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.append('programType', 'updateBranch');
    formData.append('systemLogo', selectedSystemImageToSend);
    formData.append('textLogo', selectedTextImageToSend);
    formData.append('printingLogo', selectedPrintImageToSend);
    formData.append('reportCard', selectedReportCardImageToSend);
    formData.append('authToken', localStorage.getItem('authToken') || '');
    const res = await editBranchData(formData);

    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else toast.error(res.message);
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
        <form onSubmit={handleEditBranch}>
          <input type="hidden" name="id" value={id} />
          <Grid container spacing={3}>
            {/* Details */}
            <>
              <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                <Typography variant="h5" component={'h5'} align="center">
                  Branch Details
                </Typography>
              </Grid>

              {/* Branch Name */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="name"
                  label="Enter Branch Name"
                  defaultValue={branchData?.name}
                  InputLabelProps={{ shrink: !!branchData?.name }}
                  variant="outlined"
                />
              </Grid>

              {/* School Name */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="school_name"
                  label="Enter School Name"
                  defaultValue={branchData?.school_name}
                  InputLabelProps={{ shrink: !!branchData?.school_name }}
                  variant="outlined"
                />
              </Grid>

              {/* Branch Principal */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="branchHead"
                  label="Enter Branch Principal"
                  defaultValue={branchData?.branchHead}
                  InputLabelProps={{ shrink: !!branchData?.branchHead }}
                  variant="outlined"
                />
              </Grid>

              {/* Branch Trust */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="branchTrust"
                  label="Enter Branch Trust"
                  defaultValue={branchData?.branchTrust}
                  InputLabelProps={{ shrink: !!branchData?.branchTrust }}
                  variant="outlined"
                />
              </Grid>

              {/* Email */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="email"
                  label="Enter Email"
                  defaultValue={branchData?.email}
                  InputLabelProps={{ shrink: !!branchData?.email }}
                  variant="outlined"
                />
              </Grid>

              {/* Mobile No */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="mobileno"
                  label="Enter Mobile No"
                  defaultValue={branchData?.mobileno}
                  InputLabelProps={{ shrink: !!branchData?.mobileno }}
                  variant="outlined"
                />
              </Grid>

              {/* Currency */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="currency"
                  label="Enter Currency"
                  defaultValue={branchData?.currency}
                  InputLabelProps={{ shrink: !!branchData?.currency }}
                  variant="outlined"
                />
              </Grid>

              {/* Currency Symbol */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="symbol"
                  label="Enter Currency Symbol"
                  defaultValue={branchData?.symbol}
                  InputLabelProps={{ shrink: !!branchData?.symbol }}
                  variant="outlined"
                />
              </Grid>

              {/* State */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="state"
                  label="Enter State"
                  defaultValue={branchData?.state}
                  InputLabelProps={{ shrink: !!branchData?.state }}
                  variant="outlined"
                />
              </Grid>

              {/* City */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="city"
                  label="Enter City"
                  defaultValue={branchData?.city}
                  InputLabelProps={{ shrink: !!branchData?.city }}
                  variant="outlined"
                />
              </Grid>

              {/* Address */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="address"
                  label="Enter Address"
                  defaultValue={branchData?.address}
                  InputLabelProps={{ shrink: !!branchData?.address }}
                  variant="outlined"
                />
              </Grid>

              {/* TC Year */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="tc_year"
                  label="Enter TC Year"
                  defaultValue={branchData?.tc_year}
                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                />
              </Grid>

              {/* TC Number */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="tcNumber"
                  label="Enter TC Number"
                  defaultValue={branchData?.tcNumber}

                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                />
              </Grid>

              {/* Receipt */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="receipt"
                  label="Enter Receipt"
                  defaultValue={branchData?.receipt}
                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                />
              </Grid>

              {/* Receipt Prefix */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="receipt_prefix"
                  label="Enter Receipt Prefix"
                  defaultValue={branchData?.receipt_prefix}
                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                />
              </Grid>

              {/* Institution Code */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="institution_code"
                  label="Enter Institution Code"
                  defaultValue={branchData?.institution_code}
                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                />
              </Grid>

              {/* Marks Address */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="marksAddress"
                  label="Enter Marks Address"
                  defaultValue={branchData?.marksAddress}
                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                />
              </Grid>

              {/* Marks Collage Name */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="marksCollageName"
                  label="Enter Marks Collage Name"
                  defaultValue={branchData?.marksCollageName}
                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                />
              </Grid>

              {/* Marks Card Tag Line */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  fullWidth
                  margin="normal"
                  name="marksCardTagLine"
                  label="Enter Marks Card Tag Line"
                  defaultValue={branchData?.marksCardTagLine}
                  InputLabelProps={{ shrink: true }}
                  variant="outlined"
                />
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
                  <Typography variant="body2" color="gray">
                    Upload image size 4MB, Format JPG, PNG, SVG
                  </Typography>
                </Stack>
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
                  <Typography variant="body2" color="gray">
                    Upload image size 4MB, Format JPG, PNG, SVG
                  </Typography>
                </Stack>
              </Grid>
            </>
            <Grid item size={{ md: 12, lg: 6 }}>
              {/* This Is Required For Spacing */}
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
                  variant="text"
                  color="secondary"
                  onClick={() => navigate(-1)}
                >
                  Go Back
                </Button>
                <Button startIcon={<Update />} type="submit" variant="text" color="primary">
                  Update
                </Button>
              </Stack>
            </Box>
          </Grid>
        </form>
      )}
    </>
  );
}

export default BranchEditPage;
