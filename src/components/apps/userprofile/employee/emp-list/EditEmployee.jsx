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
  FormControlLabel,
  Checkbox,
  Typography,
  Stack,
  Autocomplete,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import { getReceptionData } from '../../../../../api/reception';
import { getBranchData } from '../../../../../api/branchData';
import { getEmployeeData } from '../../../../../api/emolpyee';
import { getSettingsData } from '../../../../../api/settings';
import { ArrowBack, Edit } from '@mui/icons-material';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { hitApi } from '../../../../../api/apiCall';

const bloodGroup = [
  { value: 'O +ve', label: 'O +ve' },
  { value: 'O -ve', label: 'O -ve' },
  { value: 'B +ve', label: 'B +ve' },
];

const gender = [
  { value: '1', label: 'Male' },
  { value: '2', label: 'Female' },
];

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [RowData, setRowData] = useState({});
  const [FetchedBranchList, setFetchedBranchList] = useState([]);
  const [selectedBirthDate, setSelectedBirthDate] = useState('');
  const [selectedJoinDate, setSelectedJoinDate] = useState('');
  const [roleData, setRoleData] = useState([]);
  const [FetchedDeptList, setFetchedDeptList] = useState(null);
  const [FetchedDesigList, setFetchedDesigList] = useState(null);
  const [selectedMultipleBranch, setSelectedMultipleBranch] = useState([]);

  useEffect(() => {
    if (FetchedBranchList.length && RowData?.allocatedBranch) {
      const ids = RowData.allocatedBranch.split(',');
      const matched = FetchedBranchList.filter((branch) => ids.includes(branch.id));
      setSelectedMultipleBranch(matched);
    }
  }, [FetchedBranchList, RowData]);

  async function getRowData(id) {
    const fd = new FormData();
    fd.append('id', id);
    const res = await getEmployeeData('employee/employeeCurl', 'getDetailsForUpdate', fd);
    // console.log({ ...res.data[0], fixed_salary: res.data[0].fix_salary });

    setRowData({ ...res.data[0], fixed_salary: res.data[0].fix_salary });
    setSelectedJoinDate(
      new Date(res.data[0].joining_date?.split('-').reverse().toLocaleString().replaceAll(',', '-'))
        .toISOString()
        .split('T')[0],
    );
    setSelectedBirthDate(
      new Date(res.data[0].birthday?.split('-').reverse().toLocaleString().replaceAll(',', '-'))
        .toISOString()
        .split('T')[0],
    );
  }

  // Initial Role Data
  async function fetchRoleData() {
    const formData = new FormData();
    const result = await getSettingsData('settings/roleCurl', 'getRoleDetailsAll', formData);
    setRoleData(result.data);
  }

  async function GetDeptAndDesg(id) {
    console.log('Branch for Dept&Desig ', id);
    const deptAndDesgForm = new FormData();
    deptAndDesgForm.append('branch', id?.toString());
    const deptRes = await getEmployeeData(
      'department/departmentCurl',
      'getDepartmentDetailsOnChangeOfBranch',
      deptAndDesgForm,
    );
    setFetchedDeptList(deptRes.data);
    const desgRes = await getEmployeeData(
      'designation/designationCurl',
      'getDesignationDetailsOnChangeOfBranch',
      deptAndDesgForm,
    );
    setFetchedDesigList(desgRes.data);
  }

  useEffect(() => {
    RowData && GetDeptAndDesg(RowData.branch_id);
  }, [RowData]);

  useEffect(() => {
    id && getRowData(id);
  }, [id]);

  useEffect(() => {
    getBranchList();
    fetchRoleData();
  }, []);

  async function getBranchList() {
    const fd2 = new FormData();
    const res = await hitApi('branch/branchCurl', 'getBranchDetailsAllForAssigningEmployee', fd2);
    setFetchedBranchList(res.data);
  }

  async function handleEditEmployee(e) {
    e.preventDefault();
    const loadingId = toast.loading('Processing...');
    const fd = new FormData(e.target);
    selectedMultipleBranch.forEach((ele) => fd.append('allowedBranch[]', ele?.id));
    const res = await getEmployeeData('employee/employeeCurl', 'updateEmployeeBasicDetails', fd);
    console.log(res);

    toast.dismiss(loadingId);
    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      if (res.messages?.length > 0) {
        res.messages?.forEach((ele) => toast.error(ele));
      } else {
        toast.error(res.message);
      }
    }
  }

  return (
    <>
      {Object.keys(RowData).length > 0 && (
        <form onSubmit={handleEditEmployee}>
          <Grid container spacing={2}>
            <input type="hidden" name="id" value={id} />
            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography variant="h5" component={'h5'} align="center">
                Personal Information
              </Typography>
            </Grid>
            {/* Name */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="name"
                label="Name"
                value={RowData?.name || ''}
                onChange={(e) => setRowData({ ...RowData, name: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.name }}
              />
            </Grid>

            {/* Gender */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel id="genderLabel">Gender</InputLabel>
                <Select
                  labelId="genderLabel"
                  label="Gender"
                  name="gender"
                  value={RowData?.sex || ''}
                  onChange={(e) => {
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
              <TextField
                fullWidth
                margin="normal"
                name="email"
                label="Email"
                value={RowData?.email || ''}
                onChange={(e) => setRowData({ ...RowData, email: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.email }}
              />
            </Grid>

            {/* Mobile */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="mobileNo"
                label="Mobile No"
                value={RowData?.mobileno || ''}
                onChange={(e) => setRowData({ ...RowData, mobileno: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.mobileno }}
              />
            </Grid>

            {/* Religion */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="religion"
                label="Religion"
                value={RowData?.religion || ''}
                onChange={(e) => setRowData({ ...RowData, religion: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.religion }}
              />
            </Grid>

            {/* Branch */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel id="branchLabel">Branch *</InputLabel>
                <Select
                  labelId="branchLabel"
                  label="Branch *"
                  name="branch"
                  value={RowData?.branch_id || ''}
                  onChange={(e) => {
                    GetDeptAndDesg(e.target.value);
                    setRowData({ ...RowData, branch_id: e.target.value });
                  }}
                >
                  {FetchedBranchList &&
                    FetchedBranchList?.map((branch) => (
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
              <FormControl fullWidth margin="normal">
                <InputLabel id="roleLabel">Role</InputLabel>
                <Select
                  label="Role"
                  labelId="roleLabel"
                  name="role"
                  value={RowData?.role || ''}
                  onChange={(e) => setRowData({ ...RowData, role: e.target.value })}
                >
                  {roleData.map((option) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Department */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel id="departmentLabel">Department</InputLabel>
                <Select
                  label="Department"
                  labelId="departmentLabel"
                  name="department"
                  value={RowData?.department || ''}
                  onChange={(e) => setRowData({ ...RowData, department: e.target.value })}
                >
                  {FetchedDeptList?.map((option) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Designation */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel id="DesignationLabel">Designation</InputLabel>
                <Select
                  label="Designation"
                  labelId="DesignationLabel"
                  name="designation"
                  value={RowData?.designation || ''}
                  onChange={(e) => setRowData({ ...RowData, designation: e.target.value })}
                >
                  {FetchedDesigList?.map((option) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Date of Joining */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                name="joiningDate"
                fullWidth
                margin="normal"
                label="Date of Joining"
                type="date"
                value={RowData?.joining_date || ''}
                onChange={(e) => setRowData({ ...RowData, joining_date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Date of Birth */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                name="dob"
                fullWidth
                margin="normal"
                label="Date of Birth"
                type="date"
                value={RowData?.birthday || ''}
                onChange={(e) => setRowData({ ...RowData, birthday: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {/* Qualification */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="qualification"
                label="Qualification *"
                value={RowData?.qualification || ''}
                onChange={(e) => setRowData({ ...RowData, qualification: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.qualification }}
              />
            </Grid>

            {/* BloodGroup */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel id="bloodGroupLabel">Blood Group *</InputLabel>
                <Select
                  label="Blood Group *"
                  labelId="bloodGroupLabel"
                  name="bloodGroup"
                  value={RowData?.blood_group || ''}
                  onChange={(e) => setRowData({ ...RowData, blood_group: e.target.value })}
                >
                  {bloodGroup.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Work Experience */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="experience"
                label="Work Experience *"
                value={RowData?.experience_details || ''}
                onChange={(e) => setRowData({ ...RowData, experience_details: e.target.value })}
                InputLabelProps={{ shrink: !!RowData?.experience_details }}
              />
            </Grid>

            {/* Total Experience */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="totalExperience"
                label="Total Experience *"
                value={RowData?.total_experience || ''}
                onChange={(e) => setRowData({ ...RowData, total_experience: e.target.value })}
                InputLabelProps={{ shrink: !!RowData?.total_experience }}
              />
            </Grid>

            {/* Present Address */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="presentAddress"
                label="Address *"
                value={RowData?.present_address || ''}
                onChange={(e) => setRowData({ ...RowData, present_address: e.target.value })}
                InputLabelProps={{ shrink: !!RowData?.present_address }}
              />
            </Grid>

            {/* Permanent Address */}
            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <TextField
                fullWidth
                margin="normal"
                name="permanentAddress"
                label="Permanent Address *"
                multiline
                rows={1}
                value={RowData?.permanent_address || ''}
                onChange={(e) => setRowData({ ...RowData, permanent_address: e.target.value })}
                InputLabelProps={{ shrink: !!RowData?.permanent_address }}
              />
            </Grid>

            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography variant="h5" component={'h5'} align="center">
                Bank Account Detail
              </Typography>
            </Grid>

            {/* Account Holder Name */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="holderName"
                label="Account Holder Name *"
                value={RowData?.holder_name || ''}
                onChange={(e) => setRowData({ ...RowData, holder_name: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.holder_name }}
              />
            </Grid>

            {/* Bank Name */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="bankName"
                label="Bank Name *"
                value={RowData?.bank_name || ''}
                onChange={(e) => setRowData({ ...RowData, bank_name: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.bank_name }}
              />
            </Grid>

            {/* Account Number */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="accountNo"
                label="Account Number *"
                value={RowData?.account_no || ''}
                onChange={(e) => setRowData({ ...RowData, account_no: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.account_no }}
              />
            </Grid>

            {/* IFSC Code */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="ifscNo"
                label="IFSC Code"
                value={RowData?.ifsc_code || ''}
                onChange={(e) => setRowData({ ...RowData, ifsc_code: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.ifsc_code }}
              />
            </Grid>

            {/* Branch Name */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="bankBranch"
                label="Branch Name *"
                value={RowData?.bank_branch || ''}
                onChange={(e) => setRowData({ ...RowData, bank_branch: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.bank_branch }}
              />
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

            {/* Social Media Links */}
            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography variant="h5" component={'h5'} align="center">
                Social Media Links
              </Typography>
            </Grid>

            {/* Facebook URL */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="facebook"
                label="Enter Facebook URL"
                value={RowData?.facebook_url || ''}
                onChange={(e) => setRowData({ ...RowData, facebook_url: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.facebook_url }}
              />
            </Grid>

            {/* Twitter URL */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="twitter"
                label="Enter Twitter URL"
                value={RowData?.twitter_url || ''}
                onChange={(e) => setRowData({ ...RowData, twitter_url: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.twitter_url }}
              />
            </Grid>

            {/* LinkedIn URL */}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="linkedIn"
                label="Enter LinkedIn URL"
                value={RowData?.linkedin_url || ''}
                onChange={(e) => setRowData({ ...RowData, linkedin_url: e.target.value })}
                variant="outlined"
                InputLabelProps={{ shrink: !!RowData?.linkedin_url }}
              />
            </Grid>

            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <Typography variant="h5" component={'h5'} align="center">
                Password
              </Typography>
              <Typography
                variant="small"
                fontSize={'small'}
                component={'p'}
                margin={'auto'}
                align="center"
              >
                (Enter, only if you want to Change Password)
              </Typography>
            </Grid>

            {/* Password*/}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="password"
                type="password"
                label="Enter Password"
                variant="outlined"
              />
            </Grid>

            {/* Re-enter Password*/}
            <Grid item size={{ xs: 12, md: 12, lg: 6 }}>
              <TextField
                fullWidth
                margin="normal"
                name="reTypePassword"
                type="password"
                label="Enter New Password"
                variant="outlined"
              />
            </Grid>

            {/* <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack
                direction={'row'}
                item
                xs={12}
                justifyContent={'end'}
                alignItems={'end'}
                spacing={3}
              >
                <Button
                  startIcon={<ArrowBack />}
                  variant="text"
                  color="secondary"
                  onClick={() => navigate(-1)}
                >
                  Go Back
                </Button>
                <Button startIcon={<Edit />} type="submit" variant="text" color="primary">
                  Update
                </Button>
              </Stack>
            </Grid> */}

            {/* Actions */}
            <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack
                direction="row"
                spacing={2}
                sx={{
                  position: 'fixed',
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  backgroundColor: 'white',
                  p: 2,
                  zIndex: 1000,
                  justifyContent: {
                    xs: 'space-between', // mobile: buttons spread out (full width)
                    md: 'flex-end', // desktop: both buttons pushed right together
                  },
                }}
              >
                <Button
                  fullWidth
                  startIcon={<ArrowBack />}
                  variant="contained"
                  color="secondary"
                  onClick={() => navigate(-1)}
                  sx={{
                    width: { md: 'auto' }, // shrink cancel button on desktop
                  }}
                >
                  Go Back
                </Button>
                <Button
                  sx={{
                    width: { md: 'auto' }, // shrink create button on desktop
                  }}
                  fullWidth
                  variant="contained"
                  color="primary"
                  startIcon={<Edit />}
                  type="submit"
                >
                  Update
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </form>
      )}
    </>
  );
}

export default EditEmployee;
