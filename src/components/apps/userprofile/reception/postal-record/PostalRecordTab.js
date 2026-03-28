import React, { useEffect } from 'react';
import { Tabs, Tab, Box } from '@mui/material';
import { IconHeart, IconPhoto, IconUserCircle } from '@tabler/icons';
import { Link, useLocation } from 'react-router';

const PostalRecordTab = () => {
  const location = useLocation();
  const [value, setValue] = React.useState(location.pathname);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  useEffect(() => {
    setValue(location.pathname); // Update value when the route changes
  }, [location.pathname]);

  const ProfileTabs = [
    {
      label: 'Postal Record',
      icon: <IconUserCircle size="20" />,
      to: '/postal-record',
    },
    {
      label: 'Edit Postal Record',
      icon: <IconHeart size="20" />,
      to: '/postal-record-edit/:id',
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

export default PostalRecordTab;
