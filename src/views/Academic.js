import React from 'react';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
} from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PageContainer from '../components/container/PageContainer';
import TopCardsAcademic from '../components/dashboards/modern/TopCardsAcademic';


const Academic = () => {

  return (
    <PageContainer title="Acadamic" description="this is Academic page">
      <Breadcrumb title="Academic" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <TopCardsAcademic />
    </PageContainer>
  )
}

export default Academic