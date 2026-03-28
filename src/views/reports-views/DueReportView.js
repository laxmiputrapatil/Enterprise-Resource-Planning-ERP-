import React from 'react';
import PageContainer from '../../components/container/PageContainer';
import DueReportsPage from '../../components/apps/userprofile/reports/due-report/DueReportsPage';

const DueReportView = () => {
  return (
    <PageContainer title="Due Report" description="this is Due Report page">
      <DueReportsPage />
    </PageContainer>
  );
};

export default DueReportView;
