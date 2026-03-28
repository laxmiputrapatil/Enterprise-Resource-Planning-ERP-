import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudyCertificateBanner from '/src/components/apps/userprofile/certificates/study-certificate/StudyCertificateBanner';
import AddFeesGroupPage from '../../components/apps/userprofile/student-accounting/fees-group/AddFeesGroupPage';

const AddFeesGroupView = () => {
  return (
    <PageContainer title="Add Fee Group" description="this is Add Fee Group page">
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <Breadcrumb
            title="Add Fees Group"
            subtitle={localStorage.getItem('currentBranchName') || ''}
          >
            <Box>
              <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
            </Box>
          </Breadcrumb>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <StudyCertificateBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ xs: 12 }}>
          <AddFeesGroupPage />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default AddFeesGroupView;
