import React from 'react';
import Grid from '@mui/material/Grid2';
import { Box } from '@mui/material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import SubjectBanner from '../../../components/apps/userprofile/Academic/Subject/SubjectBanner';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import ClassSchedule from '../../../components/apps/userprofile/Academic/class-schedule/ClassSchedule';

const ClassScheduleView = () => {
  return (
    <PageContainer title="Class Schedule" description="this is Class Schedule page">
     
      <Grid container spacing={3}>
        {/* <Grid size={12}>
          <SubjectBanner />
        </Grid> */}
        <Grid size={12}>
          <ClassSchedule />
        </Grid>
      </Grid>
    </PageContainer>
  )
}

export default ClassScheduleView