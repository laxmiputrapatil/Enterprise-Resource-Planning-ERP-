import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import SubjectBanner from '../../../components/apps/userprofile/Academic/Subject/SubjectBanner';
import AssignSubject from '../../../components/apps/userprofile/Academic/Subject/AssignSubject';

const AssignSub = () => {
  return (
    <PageContainer title="Assign Subject" description="this isn Assign Subject page">
      <Breadcrumb title="Assign Subject" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <SubjectBanner />
        </Grid>
        <Grid size={12}>
          <AssignSubject />
        </Grid>
      </Grid>
    </PageContainer>
  )
}

export default AssignSub