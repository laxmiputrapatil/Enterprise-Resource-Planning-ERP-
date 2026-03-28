import React, { useEffect } from 'react';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
  styled,
} from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import TopCards from '../components/dashboards/modern/TopCards';


const Reception = () => {

  return (
    <>
      <Breadcrumb title="Reception" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <TopCards />
    </>
  );
};

export default Reception;
