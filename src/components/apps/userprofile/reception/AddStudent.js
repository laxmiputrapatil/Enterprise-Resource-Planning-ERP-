// import React, { useEffect, useState } from 'react';
// import ParentCard from '../../../shared/ParentCard';
// import BasicHeaderFormCode from '../../../forms/form-layouts/code/BasicHeaderFormCode';
// import { Box, FormControlLabel, Button, MenuItem, FormControl, Alert } from '@mui/material';
// import Grid from '@mui/material/Grid2';
// import CustomFormLabel from '../../../forms/theme-elements/CustomFormLabel';
// import CustomTextField from '../../../forms/theme-elements/CustomTextField';
// import CustomSelect from '../../../forms/theme-elements/CustomSelect';
// import CustomRadio from '../../../forms/theme-elements/CustomRadio';
// import { axiosInstance } from '../../../../views/authentication/authForms/ApiInstance';

// const currencies = [
//   {
//     value: '1',
//     label: 'Female',
//   },
//   {
//     value: '2',
//     label: 'Male',
//   },
// ];

// const staffs = [
//   {
//     value: 'Satff 1',
//     label: 'Satff 1',
//   },
//   {
//     value: 'Satff 2',
//     label: 'Satff 2',
//   },
//   {
//     value: 'Satff 3',
//     label: 'Satff 3',
//   },
// ];

// const classes = [
//   {
//     value: 'Class 1',
//     label: 'Class 1',
//   },
//   {
//     value: 'Class 2',
//     label: 'Class 2',
//   },
//   {
//     value: 'Class 3',
//     label: 'Class 3',
//   },
//   {
//     value: 'Class 4',
//     label: 'Class 4',
//   },
//   {
//     value: 'Class 5',
//     label: 'Class 5',
//   },
//   {
//     value: 'Class 6',
//     label: 'Class 6',
//   },
//   {
//     value: 'Class 7',
//     label: 'Class 7',
//   },
//   {
//     value: 'Class 8',
//     label: 'Class 8',
//   },
//   {
//     value: 'Class 9',
//     label: 'Class 9',
//   },
//   {
//     value: 'Class 10',
//     label: 'Class 10',
//   },
// ];

// const AddStudent = () => {
//   const [currency, setCurrency] = React.useState('');
//   const [staff, setStaff] = React.useState('');
//   const [authToken, setAuthToken] = useState(localStorage.getItem('authToken'));
//   const [token, setToken] = useState(localStorage.getItem('token'));
//   const [branches, setBranches] = useState([]); // State to store fetched branches
//   const [selectedBranch, setSelectedBranch] = useState('');
//   const [selectedReference, setSelectedReference] = useState('');
//   const [selectedResponse, setSelectedResponse] = useState('');
//   const [references, setReferences] = useState([]); // State to store fetched references
//   const [responses, setResponses] = useState([]); // State to store fetched responses
//   const [Class, setClass] = useState(''); // State to store selected class

//   console.log("selected ref", selectedReference);

//   async function fetchBranches() {
//     const fd = new FormData();
//     fd.append('programType', 'getBranchDetails');
//     fd.append('authToken', authToken);
//     fd.append('token', token);

//     console.log('token', token);
//     console.log('authToken', authToken);

//     try {
//       const response = await axiosInstance.post('branch/branchCurl', fd);
//       console.log('Fetched Branches:', response?.data?.data);
//       setBranches(response?.data?.data || []); // Set fetched branches
//     } catch (error) {
//       console.error('Error fetching token:', error);
//       return null;
//     }
//   }

//   const handleChange2 = (event) => {
//     setCurrency(event.target.value);
//   };

//   const handleChange5 = (event) => {
//     setStaff(event.target.value);
//   };

//   const handleChange6 = (event) => {
//     setClass(event.target.value);
//   };

//   const [selectedValue, setSelectedValue] = React.useState('');

//   const handleChange3 = (event) => {
//     setSelectedValue(event.target.value);
//   };

//   const [country, setCountry] = React.useState('');

//   const handleChange4 = (event) => {
//     setCountry(event.target.value);
//   };

//   async function referenceOnChange(branchId) {
//     if (!branchId) return; // Avoid fetching if no branch is selected

//     const fd = new FormData();
//     fd.append('programType', 'getReferenceDetailsOnChangeOfBranch');
//     fd.append('authToken', authToken);
//     fd.append('token', token);
//     fd.append('branch', branchId); // Pass branchId instead of selectedBranch

//     console.log('Selected Branch ID:', branchId);

//     try {
//       const response = await axiosInstance.post('reception/configReception_referenceCurl', fd);
//       console.log('Fetched References:', response);
//       setReferences(response?.data?.data || []); // Set fetched references
//     } catch (error) {
//       console.error('Error fetching references:', error);
//     }
//   }

//   async function responseOnChange(branchId) {
//     if (!branchId) return; // Avoid fetching if no branch is selected

//     const fd = new FormData();
//     fd.append('programType', 'getResponseDetailsOnChangeOfBranch');
//     fd.append('authToken', authToken);
//     fd.append('token', token);
//     fd.append('branch', branchId); // Pass branchId instead of selectedBranch

//     console.log('Selected Branch ID:', branchId);

//     try {
//       const response = await axiosInstance.post('reception/configReception_responseCurl', fd);
//       console.log('Fetched responses:', response);
//       setResponses(response?.data?.data || []); // Set fetched references
//     } catch (error) {
//       console.error('Error fetching references:', error);
//     }
//   }

//   async function handleSubmit(event) {
//     event.preventDefault(); // Prevent default form submission

//     const fd = new FormData();
//     fd.append('programType', 'addEnquiry');
//     fd.append('authToken', authToken);
//     fd.append('token', token);
//     fd.append('branch', selectedBranch);
//     fd.append('name', document.getElementById('fullname')?.value || '');
//     fd.append('gender', currency);
//     fd.append('birthday', document.getElementById('birthday')?.value || '');
//     fd.append('father_name', document.getElementById('father_name')?.value || '');
//     fd.append('mother_name', document.getElementById('mother_name')?.value || '');
//     fd.append('email', document.getElementById('email')?.value || '');
//     fd.append('mobile_no', document.getElementById('mobile_no')?.value || '');
//     fd.append('address', document.getElementById('address')?.value || '');
//     fd.append('previous_school', document.getElementById('previous_school')?.value || '');
//     fd.append('no_of_child', document.getElementById('no_of_child')?.value || '');
//     fd.append('reference_id', selectedReference);
//     fd.append('response_id', selectedResponse);
//     fd.append('response', document.getElementById('response')?.value || '');
//     fd.append('date', document.getElementById('date')?.value || '');
//     fd.append('assigned_id', staff);
//     fd.append('note', document.getElementById('note')?.value || '');
//     fd.append('class_id', Class);

//     // Logging the submitted data
//     console.log('Submitting the following data:');
//     for (let pair of fd.entries()) {
//       console.log(pair[0] + ': ' + pair[1]);
//     }

//     try {
//       const response = await axiosInstance.post('reception/admissionEnquiryCurl', fd);
//       console.log('Response from server:', response);
//       // setResponses(response?.data?.data || []);
//     } catch (error) {
//       console.error('Error submitting form:', error);
//     }
//   }

//   // Fetch references whenever selectedBranch changes
//   useEffect(() => {
//     if (selectedBranch) {
//       referenceOnChange(selectedBranch);
//     }
//   }, [selectedBranch]);

//   useEffect(() => {
//     if (selectedBranch) {
//       responseOnChange(selectedBranch);
//     }
//   }, [selectedBranch]);

//   useEffect(() => {
//     fetchBranches();
//     referenceOnChange();
//   }, []);
//   return (
//     <div>
//       {/* ------------------------------------------------------------------------------------------------ */}
//       {/* Basic Checkbox */}
//       {/* ------------------------------------------------------------------------------------------------ */}
//       <ParentCard
//         title="Add Student"
//         sx={{ backgroundColor: (theme) => theme.palette.grey[100] }}
//         footer={
//           <>
//             <Button variant="contained" color="error" sx={{ mr: 1 }}>
//               Cancel
//             </Button>
//             <Button variant="contained" color="primary" onClick={handleSubmit}>
//               Submit
//             </Button>
//           </>
//         }
//       >
//         <Alert severity="info">Person Info</Alert>
//         <form sx={{ backgroundColor: (theme) => theme.palette.grey[100] }}>
//           <Grid container spacing={3} mb={3}>
//             <Grid size={{ lg: 6, md: 12, sm: 12 }}>
//               <CustomFormLabel htmlFor="branch-select">Select Branch</CustomFormLabel>
//               <CustomSelect
//                 id="branch"
//                 name="branch"
//                 value={selectedBranch}
//                 onChange={(e) => setSelectedBranch(e.target.value)}
//                 fullWidth
//                 variant="outlined"
//                 displayEmpty
//               >
//                 <MenuItem value="" disabled>
//                   Select a Branch
//                 </MenuItem>
//                 {branches.map((branch) => (
//                   <MenuItem key={branch.id} value={branch.id}>
//                     {' '}
//                     {/* Use branch.id instead of branch.name */}
//                     {branch.name}
//                   </MenuItem>
//                 ))}
//               </CustomSelect>

//               <CustomFormLabel htmlFor="gender">Select Gender</CustomFormLabel>
//               <CustomSelect
//                 id="gender"
//                 name="gender"
//                 value={currency}
//                 onChange={handleChange2}
//                 fullWidth
//                 variant="outlined"
//                 displayEmpty
//               >
//                 <MenuItem value="" name="gender" disabled>
//                   Select gender
//                 </MenuItem>
//                 {currencies.map((option) => (
//                   <MenuItem key={option.value} value={option.value}>
//                     {option.label}
//                   </MenuItem>
//                 ))}
//               </CustomSelect>
//               <CustomFormLabel htmlFor="father_name">Father Name</CustomFormLabel>
//               <CustomTextField
//                 id="father_name"
//                 name="father_name"
//                 placeholder="Father Name"
//                 variant="outlined"
//                 fullWidth
//               />
//               <CustomFormLabel htmlFor="mobile_no">Mobile Number</CustomFormLabel>
//               <CustomTextField
//                 id="mobile_no"
//                 name="mobile_no"
//                 placeholder="Mobile Number"
//                 variant="outlined"
//                 fullWidth
//               />
//               <CustomFormLabel htmlFor="address">Address</CustomFormLabel>
//               <CustomTextField
//                 id="address"
//                 name="address"
//                 placeholder="Enter Address"
//                 variant="outlined"
//                 fullWidth
//               />
//               <CustomFormLabel htmlFor="no_of_child">No of child</CustomFormLabel>
//               <CustomTextField
//                 id="no_of_child"
//                 name="no_of_child"
//                 placeholder="No of child"
//                 variant="outlined"
//                 fullWidth
//               />
//               <CustomFormLabel htmlFor="reference_id">Select Reference</CustomFormLabel>
//               <CustomSelect
//                 id="reference_id"
//                 name="reference_id"
//                 value={selectedReference}
//                 onChange={(e) => {
//                   setSelectedReference(e.target.value);
//                   console.log('Selected Reference:', e.target.value);
//                 }}
//                 fullWidth
//                 variant="outlined"
//                 displayEmpty
//               >
//                 <MenuItem value="" disabled>
//                   Select a Reference
//                 </MenuItem>
//                 {references.map((ref) => (
//                   <MenuItem key={ref.id} value={ref.id}>
//                     {ref.name}
//                   </MenuItem>
//                 ))}
//               </CustomSelect>
//               <CustomFormLabel htmlFor="response">Response</CustomFormLabel>
//               <CustomTextField id="response" name="response" variant="outlined" fullWidth />
//               <CustomFormLabel htmlFor="date">Date</CustomFormLabel>
//               <CustomTextField
//                 id="date"
//                 type="date"
//                 variant="outlined"
//                 fullWidth
//                 InputLabelProps={{
//                   shrink: true,
//                 }}
//               />
//             </Grid>
//             <Grid size={{ lg: 6, md: 12, sm: 12 }}>
//               <CustomFormLabel htmlFor="fullname">Name</CustomFormLabel>

//               <CustomTextField
//                 id="fullname"
//                 name="fullname"
//                 placeholder="Enter Name"
//                 variant="outlined"
//                 fullWidth
//               />
//               <CustomFormLabel htmlFor="birthday">Date of Birth</CustomFormLabel>
//               <CustomTextField
//                 id="birthday"
//                 name="birthday"
//                 type="date"
//                 variant="outlined"
//                 fullWidth
//                 InputLabelProps={{
//                   shrink: true,
//                 }}
//               />

//               <CustomFormLabel htmlFor="mother_name">Mother Name</CustomFormLabel>
//               <CustomTextField
//                 id="mother_name"
//                 name="mother_name"
//                 placeholder="Mother Name"
//                 variant="outlined"
//                 fullWidth
//               />

//               <CustomFormLabel htmlFor="email">Email</CustomFormLabel>

//               <CustomTextField
//                 id="email"
//                 name="email"
//                 placeholder="Enter Email"
//                 variant="outlined"
//                 fullWidth
//               />

//               <CustomFormLabel htmlFor="previous_school">Previous School</CustomFormLabel>

//               <CustomTextField
//                 id="previous_school"
//                 name="previous_school"
//                 placeholder="Previous School"
//                 variant="outlined"
//                 fullWidth
//               />
//               <CustomFormLabel htmlFor="assigned_id">Assigned Staff</CustomFormLabel>
//               <CustomSelect
//                 id="assigned_id"
//                 name="assigned_id"
//                 value={staff}
//                 onChange={handleChange5}
//                 fullWidth
//                 variant="outlined"
//                 displayEmpty
//               >
//                 <MenuItem value="" disabled>
//                   Assigned Staff
//                 </MenuItem>
//                 {staffs.map((option) => (
//                   <MenuItem key={option.value} value={option.value}>
//                     {option.label}
//                   </MenuItem>
//                 ))}
//               </CustomSelect>
//               <CustomFormLabel htmlFor="response_id">Select Response</CustomFormLabel>
//               <CustomSelect
//                 id="response_id"
//                 name="response_id"
//                 value={selectedResponse}
//                 onChange={(e) => {setSelectedResponse(e.target.value)
//                   console.log('Selected Response:', e.target.value);
//                 }}
//                 fullWidth
//                 variant="outlined"
//                 displayEmpty
//               >
//                 <MenuItem value="" disabled>
//                   Select a Response
//                 </MenuItem>
//                 {responses.map((res) => (
//                   <MenuItem key={res.id} value={res.value}>
//                     {res.label}
//                   </MenuItem>
//                 ))}
//               </CustomSelect>
//               <CustomFormLabel htmlFor="note">Note</CustomFormLabel>

//               <CustomTextField id="note" name="note" variant="outlined" fullWidth />
//               <CustomFormLabel htmlFor="class_id">Class applying for:</CustomFormLabel>
//               <CustomSelect
//                 id="class_id"
//                 name="class_id"
//                 value={Class}
//                 onChange={handleChange6}
//                 fullWidth
//                 variant="outlined"
//                 displayEmpty
//               >
//                 <MenuItem value="" disabled>
//                   Select Class
//                 </MenuItem>
//                 {classes.map((option) => (
//                   <MenuItem key={option.value} value={option.value}>
//                     {option.label}
//                   </MenuItem>
//                 ))}
//               </CustomSelect>
//             </Grid>
//           </Grid>
//         </form>
//         {/* <Alert severity="info">Address</Alert> */}
//       </ParentCard>
//     </div>
//   );
// };

// export default AddStudent;
