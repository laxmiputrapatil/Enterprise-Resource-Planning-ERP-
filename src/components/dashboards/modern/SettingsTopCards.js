import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon_tasks from '../../../assets/images/svgs/icon-tasks.svg';
import icon_pie from '../../../assets/images/svgs/icon-pie.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';

const topcards = [
  {
    icon: icon_pie,
    route: '/settings/roles-and-permissions',
    title: 'Role & Permission',
    // digits: '96',
    bgcolor: 'primary',
  },
  {
    icon: icon_tasks,
    route: '/settings/session-settings',
    title: 'Session Settings',
    // digits: '3,650',
    bgcolor: 'secondary',
  },
];
const pageId = 7;

const SettingsTopCards = () => {
  const [cards, setCards] = useState([]);
  const [icons] = useState([icon_tasks, icon_pie]);

useEffect(() => {
  async function fetchSubMenu() {
    try {
      const storageKey = 'settings_cards';

      // ✅ Load cached data first
      const cachedCards = localStorage.getItem(storageKey);

      if (cachedCards) {
        setCards(JSON.parse(cachedCards));
      }

      // ✅ Always refresh from API
      const fd = new FormData();
      fd.append('menuId', pageId);

      const res = await hitApi('permission/permission', 'getSubmenuDetails', fd);

      if (res?.data) {
        const filtered = res.data.filter((item) => item.is_view === '1');

        setCards(filtered);

        // ✅ Update cache
        localStorage.setItem(
          storageKey,
          JSON.stringify(filtered)
        );
      }
    } catch (err) {
      console.log('Failed to fetch settings submenu', err);
    }
  }

  fetchSubMenu();
}, []);



  return (
    <Grid
      container
      spacing={3}
      alignItems={'center'}
      justifyContent={'center'}
      sx={{ marginTop: '20px' }}
    >
      {cards?.map((topcard, i) => (
        <Grid size={{ xs: 12, sm: 4, lg: 2 }} key={i}>
          <Link to={topcard.link}>
            <Box bgcolor={topcard.bgcolor + '.light'} textAlign="center">
              <CardContent className="hoverCard">
                <img src={icons[i]} alt={icons[i]} width="50" />
                <Typography
                  color={topcard.bgcolor + '.main'}
                  mt={1}
                  variant="subtitle1"
                  fontWeight={600}
                >
                  {topcard.subMenuName}
                </Typography>
                <Typography color={topcard.bgcolor + '.main'} variant="h4" fontWeight={600}>
                  {topcard.digits}
                </Typography>
              </CardContent>
            </Box>
          </Link>
        </Grid>
      ))}
    </Grid>
  );
};

export default SettingsTopCards;
