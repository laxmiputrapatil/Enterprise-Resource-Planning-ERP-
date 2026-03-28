import React from 'react';
import Grid from '@mui/material/Grid2';
import { Box } from '@mui/material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import SubjectBanner from '../../../components/apps/userprofile/Academic/Subject/SubjectBanner';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import Subject from '../../../components/apps/userprofile/Academic/Subject/Subject';

const Sub = () => {
  return (
    <PageContainer  title="Subjects" description="this is Subjects page">
    <Breadcrumb title="Subject" subtitle={localStorage.getItem('currentBranchName') || ''}>
      <Box>
        <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
      </Box>
    </Breadcrumb>
    <Grid container spacing={3}>
      <Grid size={12}>
        <SubjectBanner />
      </Grid>
      <Grid size={12}>
        <Subject />
      </Grid>
    </Grid>
  </PageContainer>
  )
}

export default Sub