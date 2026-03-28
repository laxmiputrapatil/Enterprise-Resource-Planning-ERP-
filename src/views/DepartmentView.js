import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import EmployeeBanner from '../components/apps/userprofile/employee/EmployeeBanner';
import DepartmentPage from '../components/apps/userprofile/employee/deptartment/DepartmentPage';

const DepartmentView = () => {
  return (
    <PageContainer title="Department" description="this is department page">
      <Breadcrumb title="Department" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <EmployeeBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <DepartmentPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default DepartmentView;
