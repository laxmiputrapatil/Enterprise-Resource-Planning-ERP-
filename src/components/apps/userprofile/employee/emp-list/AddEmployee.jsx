import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Grid2 as Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Typography,
  Stack,
  Autocomplete,
} from '@mui/material';
import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { getEmployeeData } from '../../../../../api/emolpyee';
import { getSettingsData } from '../../../../../api/settings';
import { Add, ArrowBack, Delete, Upload } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';

const bloodGroup = [
  { value: 'O +ve', label: 'O +ve' },
  { value: 'O -ve', label: 'O -ve' },
  { value: 'B +ve', label: 'B +ve' },
];

const gender = [
  { value: '1', label: 'Male' },
  { value: '2', label: 'Female' },
];

function AddEmployee() {
  const navigate = useNavigate();
  const [RowData, setRowData] = useState({});
  const [FetchedBranchList, setFetchedBranchList] = useState([]);
  const [selectedJoinDate, setSelectedJoinDate] = useState(new Date().toISOString().split('T')[0]);
  const [roleData, setRoleData] = useState([]);
  const [FetchedDeptList, setFetchedDeptList] = useState([]);
  const [FetchedDesigList, setFetchedDesigList] = useState([]);
  const [selectedProfileImg, setSelectedProfileImg] = useState(null);
  const [selectedMultipleBranch, setSelectedMultipleBranch] = useState([]);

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

  // Initial Role Data
  const fetchRoleData = async () => {
    const formData = new FormData();
    const result = await getSettingsData('settings/roleCurl', 'getRoleDetailsAll', formData);
    setRoleData(result.data);
  };

  async function GetDeptAndDesg(id) {
    const deptAndDesgForm = new FormData();
    deptAndDesgForm.append('branch', id?.toString());
    const deptRes = await getEmployeeData(
      'department/departmentCurl',
      'getDepartmentDetailsOnChangeOfBranch',
      deptAndDesgForm,
    );
    setFetchedDeptList(deptRes.data);
    console.log('Dept ', deptRes.data);
    const desgRes = await getEmployeeData(
      'designation/designationCurl',
      'getDesignationDetailsOnChangeOfBranch',
      deptAndDesgForm,
    );
    setFetchedDesigList(desgRes.data);
    console.log('Desig ', desgRes.data);
  }

  useEffect(() => {
    RowData && GetDeptAndDesg(RowData?.branch_id);
  }, [RowData]);

  useEffect(() => {
    fetchRoleData();
    getBranchList();
  }, []);

  async function getBranchList() {
    const fd2 = new FormData();
    const res = await hitApi('branch/branchCurl', 'getBranchDetailsAllForAssigningEmployee', fd2);
    setFetchedBranchList(res.data);
  }

  async function handleAddEmployee(e) {
    e.preventDefault();
    const loadingId = toast.loading('Processing...');
    const fd = new FormData(e.target);
    selectedMultipleBranch.forEach((ele) => fd.append('allowedBranch[]', ele?.id));
    fd.forEach((v, k) => console.log(k, v));
    const res = await getEmployeeData('employee/employeeCurl', 'addEmployee', fd);
    //

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      // console.log(res.insertedId);
      if (res.insertedId !== (null || undefined)) {
        navigate('/employee-list/user-based-permission/' + res.insertedId);
      }
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }

  return (
    <form onSubmit={handleAddEmployee}>
      <Grid container spacing={2}>
        <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
          <Typography variant="h5" component={'h5'} align="center">
            Personal Information
          </Typography>
        </Grid>
        {/* Name */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField fullWidth name="name" label="Name *" variant="outlined" />
        </Grid>

        {/* Gender */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <FormControl fullWidth>
            <InputLabel id="genderLabel">Gender</InputLabel>
            <Select
              labelId="genderLabel"
              label="Gender"
              name="gender"
              onChange={(e) => {
                console.log(e.target.value);

                setRowData({ ...RowData, sex: e.target.value });
              }}
            >
              {gender?.map((branch) => (
                <MenuItem key={branch.value} value={branch.label}>
                  {branch.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Email */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField fullWidth name="email" label="Email *" variant="outlined" />
        </Grid>

        {/* Mobile */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField fullWidth name="mobileNo" label="Mobile No *" variant="outlined" />
        </Grid>

        {/* Branch */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <FormControl fullWidth>
            <InputLabel id="branchLabel">Branch *</InputLabel>
            <Select
              labelId="branchLabel"
              label="Branch *"
              name="branch"
              onChange={(e) => {
                GetDeptAndDesg(e.target.value);
                // console.log(e.target.value);
                setRowData({ ...RowData, branch_id: e.target.value });
              }}
            >
              {FetchedBranchList?.map((branch) => (
                <MenuItem key={branch.id} value={branch.id}>
                  {branch.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Allowed Branch Autocomplete */}
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
          <Autocomplete
            multiple
            fullWidth
            options={FetchedBranchList}
            getOptionLabel={(option) => option.name} // 🔥 Use label instead of name
            value={selectedMultipleBranch}
            onChange={(e, newValue) => {
              setSelectedMultipleBranch(newValue);
            }}
            filterSelectedOptions
            renderInput={(params) => (
              <CustomTextField
                {...params}
                placeholder="Select Allowed Branch *"
                aria-label="fee-type"
              />
            )}
          />
        </Grid>

        {/* Role */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <FormControl fullWidth>
            <InputLabel id="roleLabel">Role *</InputLabel>
            <Select label="Role" labelId="roleLabel" name="role">
              {roleData?.map((option) => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Department */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <FormControl fullWidth>
            <InputLabel id="departmentLabel">Department *</InputLabel>
            <Select label="Department" labelId="departmentLabel" name="department">
              {FetchedDeptList &&
                FetchedDeptList?.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Designation */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <FormControl fullWidth>
            <InputLabel id="DesignationLabel">Designation *</InputLabel>
            <Select label="Designation" labelId="DesignationLabel" name="designation">
              {FetchedDesigList &&
                FetchedDesigList?.map((option) => {
                  return (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>
        </Grid>

        {/* Date of Joining */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            name="joiningDate"
            fullWidth
            label="Date of Joining"
            type="date"
            value={selectedJoinDate}
            onChange={(e) => setSelectedJoinDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        {/* Qualification */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField fullWidth name="qualification" label="Qualification *" variant="outlined" />
        </Grid>

        {/* Salary Details Label */}
        <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
          <Typography variant="h5" component={'h5'} align="center">
            Salary Details
          </Typography>
        </Grid>

        {/* Fixed Salary */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="number"
            margin="normal"
            name="fixed_salary"
            label="Fixed Salary *"
            value={RowData?.fixed_salary || ''}
            onChange={(e) => setRowData({ ...RowData, fixed_salary: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.fixed_salary }}
          />
        </Grid>

        {/* No Leave */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="number"
            margin="normal"
            name="no_leave"
            label="No. of Leaves *"
            value={RowData?.no_leave || ''}
            onChange={(e) => setRowData({ ...RowData, no_leave: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.no_leave }}
          />
        </Grid>

        {/* PF No */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="text"
            margin="normal"
            name="pfNo"
            label="Provident Fund No *"
            value={RowData?.pfNo || ''}
            onChange={(e) => setRowData({ ...RowData, pfNo: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.pfNo }}
          />
        </Grid>

        {/* PF */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="number"
            margin="normal"
            name="pf"
            label="Provident Fund *"
            value={RowData?.pf || ''}
            onChange={(e) => setRowData({ ...RowData, pf: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.pf }}
          />
        </Grid>

        {/* PF Employer */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="number"
            margin="normal"
            name="pfEmployer"
            label="Provident Fund Employeer*"
            value={RowData?.pfEmployer || ''}
            onChange={(e) => setRowData({ ...RowData, pfEmployer: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.pfEmployer }}
          />
        </Grid>

        {/* ESI No */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="text"
            margin="normal"
            name="esiNo"
            label="ESI No. *"
            value={RowData?.esiNo || ''}
            onChange={(e) => setRowData({ ...RowData, esiNo: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.esiNo }}
          />
        </Grid>

        {/* ESI */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="number"
            margin="normal"
            name="esi"
            label="ESI *"
            value={RowData?.esi || ''}
            onChange={(e) => setRowData({ ...RowData, esi: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.esi }}
          />
        </Grid>

        {/* ESI Employer */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="number"
            margin="normal"
            name="esiEmployer"
            label="ESI Employeer *"
            value={RowData?.esiEmployer || ''}
            onChange={(e) => setRowData({ ...RowData, esiEmployer: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.esiEmployer }}
          />
        </Grid>

        {/* UAN No */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="text"
            margin="normal"
            name="uanNo"
            label="UAN No *"
            value={RowData?.uanNo || ''}
            onChange={(e) => setRowData({ ...RowData, uanNo: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.uanNo }}
          />
        </Grid>

        {/* Income Tax */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="number"
            margin="normal"
            name="incomeTax"
            label="Income Tax *"
            value={RowData?.incomeTax || ''}
            onChange={(e) => setRowData({ ...RowData, incomeTax: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.incomeTax }}
          />
        </Grid>

        {/* Professional Tax */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <TextField
            fullWidth
            type="number"
            margin="normal"
            name="professionalTax"
            label="Professional Tax *"
            value={RowData?.professionalTax || ''}
            onChange={(e) => setRowData({ ...RowData, professionalTax: e.target.value })}
            variant="outlined"
            InputLabelProps={{ shrink: !!RowData?.professionalTax }}
          />
        </Grid>

        {/* Payment Method */}
        <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
          <FormControl fullWidth margin="normal">
            <InputLabel id="payment-method-label">Payment Method</InputLabel>
            <Select
              name="paymentType"
              labelId="payment-method-label"
              label="Payment Method"
              value={RowData?.paymentType || ''}
              onChange={(e) => setRowData({ ...RowData, paymentType: e.target.value })}
            >
              <MenuItem value="CASH">CASH</MenuItem>
              <MenuItem value="BANK">BANK</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
          <Grid container spacing={3}>
            {/* Profile Iamge */}
            <Grid
              size={{ xs: 12, md: 12, lg: 6 }}
              justifyContent="start"
              alignItems="center"
              display="flex"
              item
            >
              <Stack direction={'row'} justifyContent="center" alignItems="center" spacing={2}>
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
                </Box>
                <Stack spacing={2}>
                  {/* Buttons */}
                  <Stack direction="row" spacing={2} justifyContent="center" alignItems="center">
                    <label htmlFor="upload-sys-logo-button">
                      <input
                        id="upload-sys-logo-button"
                        name="file"
                        type="file"
                        hidden
                        onChange={handleProfileImageChange}
                        accept="image/png, image/jpeg, image/svg+xml"
                      />
                      <Button variant="outlined" component="span">
                        Profile Pic
                      </Button>
                    </label>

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

                  {/* Image Upload Info */}
                  <Typography variant="body2" color="gray" textAlign="center">
                    Upload image size 4MB, Format JPG, PNG, SVG
                  </Typography>
                </Stack>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 12, lg: 6 }}>
              <Grid container spacing={3}>
                {/* Profile Iamge */}
                {/* Password*/}
                <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                  <TextField
                    fullWidth
                    name="password"
                    type="password"
                    label="Enter Password*"
                    variant="outlined"
                    defaultValue={'123456'}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* Re-enter Password*/}
                <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                  <TextField
                    fullWidth
                    name="reTypePassword"
                    type="password"
                    label="Re-enter Password*"
                    variant="outlined"
                    defaultValue={'123456'}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        {/* <Grid
          item
          size={{ xs: 12, md: 12, lg: 12 }}
          display="flex"
          justifyContent="flex-end"
          gap={2}
        >
          <Button
            variant="text"
            startIcon={<ArrowBack />}
            color="secondary"
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
          <Button type="submit" startIcon={<Add />} variant="text" color="primary">
            Create Employee
          </Button>
        </Grid> */}

        {/* Actions */}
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
          <Stack direction="row" justifyContent="flex-end" spacing={1} flexWrap="wrap">
            <Button
              variant="contained"
              startIcon={<ArrowBack />}
              color="secondary"
              onClick={() => navigate(-1)}
              sx={{
                flex: { xs: 1, sm: 'unset' }, // 50% on mobile, auto on desktop
                minWidth: 0,
              }}
            >
              Go Back
            </Button>

            <Button
              variant="contained"
              startIcon={<Add />}
              color="primary"
              type="submit"
              sx={{
                flex: { xs: 1, sm: 'unset' },
                minWidth: 0,
              }}
            >
              Create
            </Button>
          </Stack>
        </Box>
      </Grid>
    </form>
  );
}

export default AddEmployee;
