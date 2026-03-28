import React from 'react';
import PageContainer from '../../components/container/PageContainer';
import GapReportsPage from '../../components/apps/userprofile/reports/gap-report/GapReportsPage';

const GapReportView = () => {
  return (
    <PageContainer title="Gap Report" description="this is Gap Report page">
      <GapReportsPage />
    </PageContainer>
  );
};

export default GapReportView;