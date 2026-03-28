import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import ExamList from '../../../components/apps/userprofile/exams/ExamList';

const ExamL = () => {
  const BCrumb = [
    {
      to: '/academic',
      title: 'Home',
    },
    {
      title: 'Class',
    },
  ];
  return (
    <PageContainer title="Exam List" description="this is Exam List page">
      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Breadcrumb title="Exam List" subtitle={localStorage.getItem('currentBranchName') || ''}>
            <Box>
              <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
            </Box>
          </Breadcrumb>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <ExamList />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default ExamL;
