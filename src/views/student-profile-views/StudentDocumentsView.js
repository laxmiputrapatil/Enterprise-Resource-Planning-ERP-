import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentDocumentsBanner from '../../components/apps/userprofile/admission/student-profile/student-documents/StudentDocumentsBanner';
import StudentDocumentsPage from '../../components/apps/userprofile/admission/student-profile/student-documents/StudentDocumentsPage';

const StudentDocumentsView = () => {
  
  return (
    <PageContainer title="Student Documents" description="this is Student Documents page">
      <Breadcrumb title="Student Documents" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentDocumentsBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentDocumentsPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentDocumentsView;
