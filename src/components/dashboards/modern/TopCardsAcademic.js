import React, { useEffect } from 'react';
import { Box, CardContent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import { useNavigate } from 'react-router-dom';


import icon1 from '../../../assets/images/svgs/icon-connect.svg';
import icon2 from '../../../assets/images/svgs/icon-user-male.svg';
import icon3 from '../../../assets/images/svgs/icon-briefcase.svg';
import icon4 from '../../../assets/images/svgs/icon-mailbox.svg';
import icon5 from '../../../assets/images/svgs/icon-favorites.svg';
import icon6 from '../../../assets/images/svgs/icon-speech-bubble.svg';
import { Link } from 'react-router';
import { hitApi } from '../../../api/apiCall';
import accessDenied from "src/assets/access-denied.png";


const topcards = [
  {
    icon: icon2,
    route: '/class-section',
    title: 'Class & Section',
    // digits: '96',
    bgcolor: 'primary',
  },
  {
    icon: icon3,
    route: '/subject',
    title: 'Subject',
    // digits: '3,650',
    bgcolor: 'warning',
  },
  {
    icon: icon4,
    route: '/acadamic/class-schedule',
    title: 'Class Schedule',
    // digits: '356',
    bgcolor: 'secondary',
  },
  {
    icon: icon5,
    route: '/acadamic/teachers-schedule',
    title: 'Teachers Schedule',
    // digits: '696',
    bgcolor: 'error',
  },
  {
    icon: icon6,
    route: '/acadamic/promotion',
    title: 'Promotion',
    // digits: '$96k',
    bgcolor: 'success',
  },
  {
    icon: icon1,
    route: '/time-table',
    title: 'Time Table',

    bgcolor: 'info',
  },
];

const pageId = 3;

const TopCardsAcademic = () => {

  const [permissions, setPermissions] = React.useState([]);

  useEffect(() => {
    async function fetchSubMenu() {
      try {
        const fd = new FormData();
        fd.append("menuId", pageId);

        const res = await hitApi(
          "permission/permission",
          "getSubmenuDetails",
          fd
        );

        // console.log("Submenu API response", res);

        if (res.success) {
          setPermissions(res.data);
        }
      } catch (err) {
        console.log("Failed to fetch exam submenu", err);
      }
    }

    fetchSubMenu();
  }, []);

  const allowedCards = topcards.filter((card) => {
    const permission = permissions.find((p) => p.link === card.route);
    return permission?.is_view === "1";
  });


  return (
    <Grid
      container
      spacing={3}
      alignItems={"center"}
      justifyContent={"center"}
      sx={{ marginTop: "20px" }}
    >
      {allowedCards.length === 0 ? (
        <Grid size={{ xs: 12 }}>
          <Box textAlign="center">
                                   <img src={accessDenied} alt="Access Denied" width={200} />
           
            <Typography variant="h4" color="error">
              Access Denied
            </Typography>
          </Box>
        </Grid>
      ) : (
        allowedCards.map((topcard, i) => (
          <Grid size={{ xs: 12, sm: 4, lg: 2 }} key={i}>
            <Link to={topcard.route}>
              <Box bgcolor={topcard.bgcolor + ".light"} textAlign="center">
                <CardContent className="hoverCard">
                  <img src={topcard.icon} alt={topcard.icon} width="50" />
                  <Typography
                    color={topcard.bgcolor + ".main"}
                    mt={1}
                    variant="subtitle1"
                    fontWeight={600}
                  >
                    {topcard.title}
                  </Typography>
                </CardContent>
              </Box>
            </Link>
          </Grid>
        ))
      )}
    </Grid>
  );
}

export default TopCardsAcademic