import React, { useEffect, useState } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import icon_tasks from '../../../assets/images/svgs/icon-tasks.svg';
import icon_bars from '../../../assets/images/svgs/icon-bars.svg';
import icon_dd_chat from '../../../assets/images/svgs/icon-dd-chat.svg';
import icon_pie from '../../../assets/images/svgs/icon-pie.svg';
import icon_account from '../../../assets/images/svgs/icon-account.svg';
import icon_dd_application from '../../../assets/images/svgs/icon-dd-application.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';


const createAdmissionData = {
  bgcolor: 'primary',
  icon: 'na',
  link: '/admission/create-admission',
  subMenuName: 'Create Admission',
  submenuId: '27',
  menuId: '6',
  id: '82',
  roleId: '6',
  is_add: '1',
  is_edit: '1',
  is_view: '1',
  is_delete: '1',
};

const deactivateStudentData = {
  bgcolor: 'success',
  icon: 'na',
  link: '/admission/deactivated-students-list',
  subMenuName: 'Inactive Students',
  submenuId: '27',
  menuId: '6',
  id: '82',
  roleId: '6',
  is_add: '1',
  is_edit: '1',
  is_view: '1',
  is_delete: '1',
};

const pageId = 6;
const sId = 1;

const AdmissionTopCards = () => {
  const [cards, setCards] = useState([]);
  const [icons] = useState([
    icon_tasks,
    icon_bars,
    icon_dd_chat,
    icon_pie,
    icon_account,
    icon_bars,
    icon_dd_application,
  ]);



useEffect(() => {
  async function fetchSubMenu() {
    try {
      // ✅ Load cache first (instant UI)
      const cachedCards = localStorage.getItem('admission_cards');

      if (cachedCards) {
        setCards(JSON.parse(cachedCards));
      }

      // ✅ Always call API in background
      const fd = new FormData();
      fd.append('menuId', pageId);

      const res = await hitApi('permission/permission', 'getSubmenuDetails', fd);

      if (res?.data) {
        let filtered = res.data.filter((item) => item.is_view === '1');

        const checkCreate = filtered.some(
          (item) =>
            item.subMenuName === 'Students List' && item.is_add === '1'
        );

        if (checkCreate) filtered.splice(1, 0, createAdmissionData);

        const checkDeactivate = filtered.some(
          (item) =>
            item.subMenuName === 'Students List' && item.is_delete === '1'
        );

        if (checkDeactivate) filtered.push(deactivateStudentData);

        setCards(filtered);

        localStorage.setItem(
          'admission_cards',
          JSON.stringify(filtered)
        );
      }
    } catch (err) {
      console.log(err);
    }
  }

  fetchSubMenu();
}, []);


  useEffect(() => {}, [cards]);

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

export default AdmissionTopCards;
