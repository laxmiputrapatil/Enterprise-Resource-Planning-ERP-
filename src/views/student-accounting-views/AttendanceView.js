import React, { useEffect } from 'react';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AttendanceTopCards from '../../components/dashboards/modern/AttendanceTopCards';

const AttendanceView = () => {
  
  return (
    <PageContainer title="Attendance" description="this is Attendance page">
      <Breadcrumb title="Attendance" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <AttendanceTopCards />
    </PageContainer>
  );
};

export default AttendanceView;
