// import React, { useEffect, useState } from 'react';
// import BlankCard from '../../../shared/BlankCard';
// import {
//   CardContent,
//   Box,
//   Stack,
//   Avatar,
//   Button,
//   Typography,
//   Chip,
//   TextField,
//   InputAdornment,
// } from '@mui/material';
// import Grid from '@mui/material/Grid2';
// import { IconMapPin } from '@tabler/icons';
// import CustomTextField from '../../../forms/theme-elements/CustomTextField';
// import { axiosInstance } from '../../../../views/authentication/authForms/ApiInstance';
// import { useNavigate } from 'react-router'; // Import useNavigate

// const AdmissionEnquiry = () => {
//   const navigate = useNavigate(); // Initialize navigation hook

//   const [authToken, setAuthToken] = useState(localStorage.getItem('authToken'));
//   const [token, setToken] = useState(localStorage.getItem('token'));
//   const [students, setStudents] = useState([]); // State to store student data

//   async function fetchStudents() {
//     const fd = new FormData();
//     fd.append('programType', 'getEnquiryDetails');
//     fd.append('authToken', authToken);
//     fd.append('token', 'kasejfksjdhfywterjwefbdskgfhsdfjh');

//     console.log('token', 'kasejfksjdhfywterjwefbdskgfhsdfjh');
//     console.log('authToken', authToken);

//     try {
//       const response = await axiosInstance.post('reception/admissionEnquiryCurl', fd);
//       console.log('API Response:', response);

//       // ✅ Check if response.data.data is an array before setting state
//       if (response.data && Array.isArray(response.data.data)) {
//         setStudents(response.data.data);
//       } else {
//         setStudents([]); // Fallback to an empty array if response is not as expected
//       }
//     } catch (error) {
//       console.error('Error fetching student data:', error);
//       setStudents([]); // Ensure state is always an array to avoid `.map()` error
//     }
//   }

//   useEffect(() => {
//     fetchStudents();
//   }, []);
//   return (
//     <>
//       <Grid container spacing={3}>
//         <CustomTextField placeholder="Search" aria-label="Favorites" />
//         <Box ml="auto">
//           <Button variant="contained" color="primary" onClick={() => navigate('/add-student')}>
//             Add+
//           </Button>
//         </Box>

//         {students.map((student) => (
//           <Grid key={student.id} size={{ xs: 12, md: 12, lg: 12 }}>
//             <BlankCard>
//               <CardContent>
//                 <Stack direction={'row'} gap={2} alignItems="center">
//                   <Avatar alt="Remy Sharp" />
//                   <Box>
//                     <Typography variant="h6" textOverflow={'ellipsis'} noWrap>
//                       {student.name}
//                     </Typography>
//                     <Typography
//                       variant="caption"
//                       noWrap
//                       textOverflow={'ellipsis'}
//                       sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
//                     >
//                       <IconMapPin size="14" />
//                       {student.className}
//                     </Typography>
//                   </Box>
//                   <Box ml="auto">{student.mobile_no}</Box>
//                 </Stack>
//               </CardContent>
//             </BlankCard>
//           </Grid>
//         ))}
//       </Grid>
//     </>
//   );
// };

// export default AdmissionEnquiry;
import React from 'react';

function AdmissionEnquiry() {
  return <div>AdmissionEnquiry</div>;
}

export default AdmissionEnquiry;
