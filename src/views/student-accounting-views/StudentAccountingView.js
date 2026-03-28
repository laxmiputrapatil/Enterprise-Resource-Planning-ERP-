import React from 'react';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentAccountingTopCards from '../../components/dashboards/modern/StudentAccountingTopCards';
import PageContainer from '../../components/container/PageContainer';

const StudentAccountingView = () => {
  return (
    <PageContainer title="Student Accounting" description="this is Student Accounting page">
      <Breadcrumb
        title="Student Accounting"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <StudentAccountingTopCards />
    </PageContainer>
  );
};

export default StudentAccountingView;
