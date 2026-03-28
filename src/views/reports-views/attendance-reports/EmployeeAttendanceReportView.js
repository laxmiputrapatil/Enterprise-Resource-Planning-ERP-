import React from 'react';
import PageContainer from '../../../components/container/PageContainer';
import EmployeeAttendanceReportPage from '../../../components/apps/userprofile/reports/attendance-report/day-report/EmployeeAttendanceReportPage';

const EmployeeAttendanceReportView = () => {
  return (
    <PageContainer
      title="Employee Attendance Reports"
      description="this is Employee Day Wise reports page"
    >
      <EmployeeAttendanceReportPage />
    </PageContainer>
  );
};

export default EmployeeAttendanceReportView;
