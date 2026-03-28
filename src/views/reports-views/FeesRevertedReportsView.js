import React from 'react';
import PageContainer from '../../components/container/PageContainer';
import FeesRevertedReportsPage from '../../components/apps/userprofile/reports/fee-reverted-report/FeesRevertedReportsPage';

const FeesRevertedReportsView = () => {
  return (
    <PageContainer title="Fee Reverted Reports" description="this is Fee Reverted Reports page">
      <FeesRevertedReportsPage />
    </PageContainer>
  );
};

export default FeesRevertedReportsView;
