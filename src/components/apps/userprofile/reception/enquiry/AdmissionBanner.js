import React, { useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Avatar,
  Stack,
  CardMedia,
  styled,
  Fab,
  Skeleton,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import profilecover from 'src/assets/images/backgrounds/profilebg.jpg';
import userimg from 'src/assets/images/profile/user-1.jpg';
import {
  IconBrandDribbble,
  IconBrandFacebook,
  IconBrandTwitter,
  IconBrandYoutube,
  IconFileDescription,
  IconUserCheck,
  IconUserCircle,
} from '@tabler/icons';

import BlankCard from '/src/components/shared/BlankCard';
import AdmissionTab from './AdmissionTab';

const AdmissionBanner = () => {

  return (
    <>
      <BlankCard >
        {/* {isLoading ? (
        <>
          <Skeleton variant="square" animation="wave" width="100%" height={330}></Skeleton>
        </>
      ) : (
        <CardMedia component="img" image={profilecover} alt={profilecover} width="100%" />
      )} */}

        {/**TabbingPart**/}
        <AdmissionTab />
      </BlankCard>
    </>
  )
}

export default AdmissionBanner