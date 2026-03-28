import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import ProfileBanner from 'src/components/apps/userprofile/profile/ProfileBanner';
import IntroCard from 'src/components/apps/userprofile/profile/IntroCard';
import PhotosCard from 'src/components/apps/userprofile/profile/PhotosCard';
import Post from 'src/components/apps/userprofile/profile/Post';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AdmissionBanner from '../components/apps/userprofile/reception/enquiry/AdmissionBanner';
import AdmissionEnquiry from '../components/apps/userprofile/reception/enquiry/AdmissionEnquiry';
import ReferenceConfig from '../components/apps/userprofile/reception/enquiry/ReferenceConfig';




const Enquiry = () => {
  return (
    <PageContainer title="User Profile" description="this is User Profile page">
      <Breadcrumb  title="Reception" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <AdmissionBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 4 }}>
          
            <Grid size={12}>
              <AdmissionEnquiry />
            </Grid>
            
           
         
        </Grid>
       
      </Grid>
    </PageContainer>
  )
}

export default Enquiry