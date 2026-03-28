// import React, { useEffect } from 'react';
// import {
//   Box,
//   Typography,
//   Button,
//   Avatar,
//   Stack,
//   CardMedia,
//   styled,
//   Fab,
//   Skeleton,
// } from '@mui/material';
// import Grid from '@mui/material/Grid2';
// import profilecover from 'src/assets/images/backgrounds/profilebg.jpg';
// import userimg from 'src/assets/images/profile/user-1.jpg';
// import {
//   IconBrandDribbble,
//   IconBrandFacebook,
//   IconBrandTwitter,
//   IconBrandYoutube,
//   IconFileDescription,
//   IconUserCheck,
//   IconUserCircle,
// } from '@tabler/icons';

// import BlankCard from '../../../shared/BlankCard';
// import AdmissionTab from './AdmissionTab';

// const AdmissionBanner = () => {

//     const ProfileImage = styled(Box)(() => ({
//         backgroundImage: 'linear-gradient(#50b2fc,#f44c66)',
//         borderRadius: '50%',
//         width: '110px',
//         height: '110px',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         margin: '0 auto',
//       }));
//       const [isLoading, setLoading] = React.useState(true);
    
//       useEffect(() => {
//         const timer = setTimeout(() => {
//           setLoading(false);
//         }, 500);
//         return () => clearTimeout(timer);
//       }, []);
//   return (
//     <>
//     <BlankCard>
//       {/* {isLoading ? (
//         <>
//           <Skeleton variant="square" animation="wave" width="100%" height={330}></Skeleton>
//         </>
//       ) : (
//         <CardMedia component="img" image={profilecover} alt={profilecover} width="100%" />
//       )} */}
    
//       {/**TabbingPart**/}
//       <AdmissionTab />
//     </BlankCard>
//   </>
//   )
// }

// export default AdmissionBanner
import React from 'react'

function AdmissionBanner() {
  return (
    <div>AdmissionBanner</div>
  )
}

export default AdmissionBanner