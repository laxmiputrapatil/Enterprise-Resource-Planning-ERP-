import React from 'react';
import { Tabs, Tab, Box } from '@mui/material';
import {
  IconAugmentedReality,
  IconUserCircle,
  IconBadge,
  IconBus,
  IconReceipt,
  IconBuilding,
  IconBuildingBank,
} from '@tabler/icons';
import { Link, useLocation } from 'react-router';

const StudentProfileTab = () => {
  const location = useLocation();
  const [value, setValue] = React.useState(location.pathname);
  const [studentId] = React.useState(localStorage.getItem('studentId'));
  const [enrollId] = React.useState(localStorage.getItem('enrollId'));
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const ProfileTabs = [
    {
      label: 'Basic Details',
      icon: <IconUserCircle size="20" />,
      to: '/admission/student-profile/basic-details/' + studentId + '/' + enrollId,
    },
    {
      label: 'Fees',
      icon: <IconAugmentedReality size="20" />,
      to: '/admission/student-profile/fees/' + studentId + '/' + enrollId,
    },
    {
      label: 'Exam Results',
      icon: <IconBadge size="20" />,
      to: '/admission/student-profile/exam-results/' + studentId + '/' + enrollId,
    },
    {
      label: 'Parent Information',
      icon: <IconAugmentedReality size="20" />,
      to: '/admission/student-profile/parent-information/' + studentId + '/' + enrollId,
    },
    {
      label: 'Documents',
      icon: <IconReceipt size="20" />,
      to: '/admission/student-profile/documents/' + studentId + '/' + enrollId,
    },
     {
      label: 'Health Details',
      icon: <IconBuilding size="20" />,
      to: '/admission/student-profile/health-details/' + studentId + '/' + enrollId,
    },
    // {
    //   label: 'Parent Details',
    //   icon: <IconBadge size="20" />,
    //   to: '/admission/student-profile/documents/' + studentId + '/' + enrollId,
    // },
    {
      label: 'Previous School Details',
      icon: <IconBuildingBank size="20" />,
      to: '/admission/student-profile/prev-school/' + studentId + '/' + enrollId,
    },
    {
      label: 'Transport Details',
      icon: <IconBus size="20" />,
      to: '/admission/student-profile/transport-details/' + studentId + '/' + enrollId,
    },
    {
      label: 'Promotion History',
      icon: <IconBadge size="20" />,
      to: '/admission/student-profile/promotion-history/' + studentId + '/' + enrollId,
    },
    {
      label: 'Book Issue',
      icon: <IconAugmentedReality size="20" />,
      to: '/admission/student-profile/book-issue/' + studentId + '/' + enrollId,
    },
    {
      label: 'Hostel Details',
      icon: <IconBuilding size="20" />,
      to: '/admission/student-profile/hostel-details/' + studentId + '/' + enrollId,
    },
  ];

  return (
    <Box mt={0}>
      <Box
        justifyContent={'center'}
        display="flex"
        sx={{ overflow: 'auto', width: { xs: '333px', sm: 'auto' } }}
      >
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label="scrollable prevent tabs example"
          variant="scrollable"
          scrollButtons="auto"
        >
          {ProfileTabs.map((tab) => {
            return (
              <Tab
                iconPosition="start"
                label={tab.label}
                sx={{ minHeight: '50px' }}
                icon={tab.icon}
                component={Link}
                to={tab.to}
                value={tab.to}
                key={tab.label}
                style={{ fontWeight: 'bold' }}
              />
            );
          })}
        </Tabs>
      </Box>
    </Box>
  );
};

export default StudentProfileTab;
