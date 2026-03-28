import React, { useEffect } from 'react';
import Breadcrumb from '../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import TopCardsExam from '../../../dashboards/modern/TopCardsExam';
import PageContainer from '../../../container/PageContainer';

const Exams = () => {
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
    <PageContainer title="Exams" description="this is Exams page">
      <Breadcrumb
        title="Exams"
        //  items={BCrumb}
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <TopCardsExam />
    </PageContainer>
  );
};

export default Exams;
