import React, { useEffect, useState } from 'react';
import ParentCard from '/src/components/shared/ParentCard';
import { Button, MenuItem, Alert, Stack, TextField, Select } from '@mui/material';
import Grid from '@mui/material/Grid2';
import CustomFormLabel from '/src/components/forms/theme-elements/CustomFormLabel';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import { axiosInstance } from 'src/views/authentication/authForms/ApiInstance';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router';
import { Add } from '@mui/icons-material';

const currencies = [
  {
    value: '2',
    label: 'Female',
  },
  {
    value: '1',
    label: 'Male',
  },
];

const AddStudent = () => {
  const navigate = useNavigate();
  const [currency, setCurrency] = React.useState('');
  const [staff, setStaff] = React.useState('');
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [branches, setBranches] = useState([]); // State to store fetched branches
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedReference, setSelectedReference] = useState('');
  const [selectedResponse, setSelectedResponse] = useState('');
  const [references, setReferences] = useState([]); // State to store fetched references
  const [responses, setResponses] = useState([]); // State to store fetched responses
  const [Class, setClass] = useState(''); // State to store selected class
  const [classes, setClasses] = useState([]); // State to store selected class
  const [selectedClass, setSelectedClass] = useState('');

  const [employees, setEmployees] = useState([]); // State to store selected class

  const [selectedEmployee, setSelectedEmployee] = useState('');
  // console.log('selected ref', selectedReference);

  async function fetchBranches() {
    const fd = new FormData();
    fd.append('programType', 'getBranchDetailsAll');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('branch/branchCurl', fd);
      console.log('Fetched Branches:', response?.data?.data);
      setBranches(response?.data?.data || []); // Set fetched branches
    } catch (error) {
      console.error('Error fetching token:', error);
      return null;
    }
  }

  async function fetchClasses() {
    const fd = new FormData();
    fd.append('programType', 'getClassDetails');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('academic/classCurl', fd);
      console.log('Fetched Classes:', response);
      setClasses(response?.data?.data ?? []);
      console.log('Fetched Classes Data:', response?.data?.data);
      console.log('Processed Classes:', classes);
    } catch (error) {
      console.error('Error fetching token:', error);
      return null;
    }
  }

  async function fetchEmployees() {
    const fd = new FormData();
    fd.append('programType', 'getEmployeeDetails');
    fd.append('authToken', authToken);
    fd.append('role', 8);
    fd.append('session', localStorage.getItem('sessionId') || '');
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

    try {
      const response = await axiosInstance.post('employee/employeeCurl', fd);
      console.log('Fetched Employees:', response);

      // Ensure response?.data?.data is an array before setting state
      if (Array.isArray(response?.data?.data)) {
        setEmployees(response.data.data);
      } else {
        setEmployees([]); // Reset to empty array if data is not valid
      }
    } catch (error) {
      console.error('Error fetching employee data:', error);
      setEmployees([]); // Ensure employees remains an array in case of error
    }
  }

  const handleChange2 = (event) => {
    setCurrency(event.target.value);
  };

  const handleChange5 = (event) => {
    setStaff(event.target.value);
  };

  const handleChange6 = (event) => {
    setClass(event.target.value);
  };

  const [selectedValue, setSelectedValue] = React.useState('');

  const handleChange3 = (event) => {
    setSelectedValue(event.target.value);
  };

  const [country, setCountry] = React.useState('');

  const handleChange4 = (event) => {
    setCountry(event.target.value);
  };

  async function referenceOnChange(branchId) {
    if (!branchId) return; // Avoid fetching if no branch is selected

    const fd = new FormData();
    fd.append('programType', 'getReferenceDetailsOnChangeOfBranch');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branchId); // Pass branchId instead of selectedBranch
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);
      console.log('Fetched References:', response);
      setReferences(response?.data?.data || []); // Set fetched references
    } catch (error) {
      console.error('Error fetching references:', error);
    }
  }

  async function responseOnChange(branchId) {
    if (!branchId) return; // Avoid fetching if no branch is selected

    const fd = new FormData();
    fd.append('programType', 'getResponseDetailsOnChangeOfBranch');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', branchId);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');

    try {
      const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
      console.log('Fetched responses:', response);
      setResponses(response?.data?.data || []); // Set fetched references
    } catch (error) {
      console.error('Error fetching references:', error);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault(); // Prevent default form submission

    const fd = new FormData();
    fd.append('programType', 'addEnquiry');
    fd.append('authToken', authToken);
    fd.append('token', token);
    fd.append('branch', selectedBranch);
    fd.append('name', document.getElementById('fullname')?.value || '');
    fd.append('gender', currency);
    fd.append('birthday', document.getElementById('birthday')?.value || '');
    fd.append('father_name', document.getElementById('father_name')?.value || '');
    fd.append('mother_name', document.getElementById('mother_name')?.value || '');
    fd.append('email', document.getElementById('email')?.value || '');
    fd.append('mobile_no', document.getElementById('mobile_no')?.value || '');
    fd.append('address', document.getElementById('address')?.value || '');
    fd.append('previous_school', document.getElementById('previous_school')?.value || '');
    fd.append('no_of_child', document.getElementById('no_of_child')?.value || '');
    fd.append('reference_id', selectedReference);
    fd.append('response_id', selectedResponse);
    fd.append('response', document.getElementById('response')?.value || '');
    fd.append('date', document.getElementById('date')?.value || '');
    fd.append('assigned_id', selectedEmployee);
    fd.append('note', document.getElementById('note')?.value || '');
    fd.append('class_id', selectedClass);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    fd.append('session', localStorage.getItem('sessionId') || '');
    try {
      const response = await axiosInstance.post('reception/admissionEnquiryCurl', fd);
      console.log('Response from server:', response);
      if (response.data.type === 'success') {
        toast.success(response.data.message);
        navigate(-1);
        // 🔥 Reset fields after successful submission
        setSelectedBranch('');
        setCurrency('');
        setSelectedReference('');
        setSelectedResponse('');
        setSelectedEmployee('');
        setSelectedClass('');

        // 🔥 Reset input fields manually
        const fieldsToReset = [
          'fullname',
          'birthday',
          'father_name',
          'mother_name',
          'email',
          'mobile_no',
          'address',
          'previous_school',
          'no_of_child',
          'response',
          'date',
          'note',
        ];

        fieldsToReset.forEach((field) => {
          const input = document.getElementById(field);
          if (input) input.value = '';
        });
      } else {
        if (response.data.messages?.length > 0) {
          response.data.messages.forEach((msg) => toast.error(msg));
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  }

  // Fetch references whenever selectedBranch changes
  useEffect(() => {
    if (selectedBranch) {
      referenceOnChange(selectedBranch);
    }
  }, [selectedBranch]);

  useEffect(() => {
    if (selectedBranch) {
      responseOnChange(selectedBranch);
    }
  }, [selectedBranch]);

  useEffect(() => {
    fetchBranches();
    fetchClasses();
    fetchEmployees();
    referenceOnChange();
  }, []);

  return (
    <div>
      <ParentCard
        title="Add Enquiry"
        sx={{ backgroundColor: (theme) => theme.palette.grey[100], mb: 10 }}
        // footer={
        //   <Stack direction="row" justifyContent="flex-end">
        //     <Button
        //       onClick={() => {
        //         navigate(-1);
        //       }}
        //       variant="text"
        //       color="error"
        //       sx={{ mr: 1 }}
        //     >
        //       Cancel
        //     </Button>
        //     <Button startIcon={<Add />} variant="text" color="primary" onClick={handleSubmit}>
        //       Create Enquiry
        //     </Button>
        //   </Stack>
        // }
      >
        <Alert severity="info">Person Info</Alert>

        <form sx={{ backgroundColor: (theme) => theme.palette.grey[100] }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="branch-select">Select Branch *</CustomFormLabel>
              <Select
                id="branch"
                name="branch"
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                fullWidth
                variant="outlined"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Select a Branch
                </MenuItem>
                {branches.map((branch) => (
                  <MenuItem key={branch.id} value={branch.id}>
                    {' '}
                    {/* Use branch.id instead of branch.name */}
                    {branch.name}
                  </MenuItem>
                ))}
              </Select>
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="date">Date</CustomFormLabel>
              <TextField
                id="date"
                type="date"
                onChange={(e) => console.log(e.target.value)}
                defaultValue={new Date().toISOString().split('T')[0]}
                variant="outlined"
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="fullname">Name *</CustomFormLabel>
              <CustomTextField
                id="fullname"
                name="fullname"
                placeholder="Enter Name *"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="gender">Select Gender *</CustomFormLabel>
              <Select
                id="gender"
                name="gender"
                value={currency}
                onChange={handleChange2}
                fullWidth
                variant="outlined"
                displayEmpty
              >
                <MenuItem value="" name="gender" disabled>
                  Select Gender
                </MenuItem>
                {currencies.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="father_name">Father Name *</CustomFormLabel>
              <CustomTextField
                id="father_name"
                name="father_name"
                placeholder="Father Name *"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="mother_name">Mother Name *</CustomFormLabel>
              <CustomTextField
                id="mother_name"
                name="mother_name"
                placeholder="Mother Name *"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="mobile_no">Mobile Number *</CustomFormLabel>
              <CustomTextField
                id="mobile_no"
                name="mobile_no"
                placeholder="Mobile Number *"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="email">Email *</CustomFormLabel>
              <CustomTextField
                id="email"
                name="email"
                placeholder="Enter Email"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="birthday">Date of Birth</CustomFormLabel>
              <TextField
                id="birthday"
                name="birthday"
                type="date"
                variant="outlined"
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="address">Address *</CustomFormLabel>
              <CustomTextField
                id="address"
                name="address"
                placeholder="Enter Address"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="no_of_child">No. of Child *</CustomFormLabel>
              <CustomTextField
                id="no_of_child"
                name="no_of_child"
                placeholder="No of Child *"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="reference_id">Select Reference *</CustomFormLabel>
              <Select
                id="reference_id"
                name="reference_id"
                value={selectedReference}
                onChange={(e) => {
                  setSelectedReference(e.target.value);
                  console.log('Selected Reference:', e.target.value);
                }}
                fullWidth
                variant="outlined"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Select a Reference
                </MenuItem>
                {references.map((ref) => (
                  <MenuItem key={ref.id} value={ref.id}>
                    {ref.name}
                  </MenuItem>
                ))}
              </Select>
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="response_id">Select Response *</CustomFormLabel>
              <Select
                id="response_id"
                name="response_id"
                value={selectedResponse}
                onChange={(e) => {
                  setSelectedResponse(e.target.value);
                  console.log('Selected Response:', e.target.value);
                }}
                fullWidth
                variant="outlined"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Select a Response
                </MenuItem>
                {responses.map((res) => (
                  <MenuItem key={res.id} value={res.value}>
                    {res.label}
                  </MenuItem>
                ))}
              </Select>
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="response">Response</CustomFormLabel>
              <CustomTextField
                id="response"
                placeholder="Enter Response"
                name="response"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="previous_school">Previous School</CustomFormLabel>
              <CustomTextField
                id="previous_school"
                name="previous_school"
                placeholder="Previous School"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="class_id">Class applying for *</CustomFormLabel>
              <Select
                id="class"
                name="class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                fullWidth
                variant="outlined"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Select a Class
                </MenuItem>
                {classes.map((clas, index) =>
                  clas.class ? (
                    <MenuItem key={clas.class.id || index} value={clas.class.id}>
                      {clas.class.name || 'Unnamed Class'}
                    </MenuItem>
                  ) : null,
                )}
              </Select>
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="note">Note</CustomFormLabel>
              <CustomTextField
                id="note"
                placeholder="Enter Note"
                name="note"
                variant="outlined"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <CustomFormLabel htmlFor="assigned_id">Assigned Staff *</CustomFormLabel>
              <Select
                id="staff"
                name="staff"
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                fullWidth
                variant="outlined"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Select a Staff
                </MenuItem>
                {employees.length > 0 &&
                  employees?.map((employee) => (
                    <MenuItem key={employee.id} value={employee.id}>
                      {' '}
                      {/* Use branch.id instead of branch.name */}
                      {employee.name}
                    </MenuItem>
                  ))}
              </Select>
            </Grid>
          </Grid>
        </form>
      </ParentCard>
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
            xs: 'space-between',
            md: 'flex-end',
          },
        }}
      >
        <Button
          onClick={() => navigate(-1)}
          variant="contained"
          color="error"
          fullWidth
          sx={{
            width: { md: 'auto' },
          }}
        >
          Cancel
        </Button>

        <Button
          startIcon={<Add />}
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          fullWidth
          sx={{
            width: { md: 'auto' },
          }}
        >
          Create
        </Button>
      </Stack>
    </div>
  );
};

export default AddStudent;
