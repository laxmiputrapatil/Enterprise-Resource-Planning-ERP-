import React, { useEffect } from 'react';
import Breadcrumb from '../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled, Grid2 as Grid } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import TopCardsExam from '../../../dashboards/modern/TopCardsExam';
import PageContainer from '../../../container/PageContainer';
import DetailedExamList from './DetailedExamList';

const DetailedExamListView = () => {
  const BCrumb = [
    {
      to: '/',
      title: 'Home',
    },
    {
      title: 'Exams',
    },
  ];

  return (
    <PageContainer title="Detailed Exam List" description="this is Detailed Exam List page">
      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Breadcrumb
            title="Detailed Exam List"
            //  items={BCrumb}
            subtitle={localStorage.getItem('currentBranchName') || ''}
          >
            <Box>
              <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
            </Box>
          </Breadcrumb>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <DetailedExamList />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default DetailedExamListView;
