import React from 'react';
import FeesReportsPage from '../../components/apps/userprofile/reports/fee-report/FeesReportsPage';
import PageContainer from '../../components/container/PageContainer';

const FeesReportsReportView = () => {
  return (
    <PageContainer title="Allocation Report" description="this is Allocation report page">
      <FeesReportsPage />
    </PageContainer>
  );
};

export default FeesReportsReportView;
