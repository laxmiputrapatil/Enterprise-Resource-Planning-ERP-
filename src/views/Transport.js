import React, { useEffect } from 'react';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PageContainer from '../components/container/PageContainer';
import TopCardsTransport from '../components/dashboards/modern/TopCardsTransport';

const Transport = () => {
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
        title="Transport Page"
        //  items={BCrumb}
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <TopCardsTransport />
    </PageContainer>
  );
};

export default Transport;
