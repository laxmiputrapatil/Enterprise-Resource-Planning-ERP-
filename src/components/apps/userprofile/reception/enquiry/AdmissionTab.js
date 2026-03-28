import React, { useEffect, useState } from 'react';
import { Tabs, Tab, Box } from '@mui/material';
import { IconUserCircle } from '@tabler/icons';
import { Link, useLocation } from 'react-router';
import SpeakerNotesIcon from '@mui/icons-material/SpeakerNotes';
import SettingsAccessibilityIcon from '@mui/icons-material/SettingsAccessibility';
import { hitApi } from '../../../../../api/apiCall';

const pageId = 2;

const AdmissionTab = () => {
  const location = useLocation();
  const [value, setValue] = useState(location.pathname);
  const [cards, setCards] = useState([]);

  // console.log(cards);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const ProfileTabs = [
    {
      label: 'Admission Enquiry',
      icon: <SpeakerNotesIcon size="20" />,
      to: '/enquiry',
    },
    {
      label: 'Reference Config',
      icon: <SettingsAccessibilityIcon size="20" />,
      to: '/apps/reference-config',
    },
    {
      label: 'Response Config',
      icon: <IconUserCircle size="20" />,
      to: '/apps/response-config',
    },
  ];

  useEffect(() => {
    async function fetchSubMenu() {
      const fd = new FormData();
      fd.append('menuId', pageId);
      const res = await hitApi('permission/permission', 'getSubmenuDetails', fd);
      //
      if (res?.data) {
        // Filter where any of the permission flags is "1"
        const filtered = res.data.filter(
          (item) =>
            item.is_view === '1' &&
            (item.is_add === '1' || item.is_edit === '1' || item.is_delete === '1'),
        );
        setCards(filtered);
      }
    }
    fetchSubMenu();
  }, []);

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

export default AdmissionTab;
