import React from 'react';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, Grid2 } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PageContainer from '../../components/container/PageContainer';
import HomeworkPage from '../../components/apps/userprofile/homework/HomeworkPage';

const HomeworkView = () => {
  return (
    <PageContainer title="Homework" description="this is Homework page">
      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12 }}>
          <Breadcrumb title="Homework" subtitle={localStorage.getItem('currentBranchName') || ''}>
            <Box>
              <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
            </Box>
          </Breadcrumb>
        </Grid2>
        <Grid2 size={{ xs: 12 }}>
          <HomeworkPage />
        </Grid2>
      </Grid2>
    </PageContainer>
  );
};

export default HomeworkView;
