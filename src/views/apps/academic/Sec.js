import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import ClassSectionBanner from '../../../components/apps/userprofile/Academic/ClassSection/ClassSectionBanner';
import Section from '../../../components/apps/userprofile/Academic/ClassSection/Section';

const Sec = () => {
  return (
    <PageContainer title="Class & Section" description="this is Class & Section page">
      <Breadcrumb
        title="Class & Section"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <ClassSectionBanner />
        </Grid>
        <Grid size={12}>
          <Section />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default Sec;
