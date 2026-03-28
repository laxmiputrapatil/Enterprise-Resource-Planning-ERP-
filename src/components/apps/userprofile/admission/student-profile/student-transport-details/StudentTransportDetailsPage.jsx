import React, { useEffect, useState } from 'react';
import { Grid2 as Grid, Stack, Typography } from '@mui/material';
import { hitApi } from '../../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';

const mId = 6;
const sId = 1;

function StudentTransportDetailsPage() {
  const [access, setAccess] = useState({});

  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      //
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  return (
    <Grid container spacing={3}>
      {/* No Permission */}
      {access?.is_view === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {access?.is_view === '1' && (
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <Typography mt={10} textAlign={'center'} variant="h1" color="initial">
            Comming Soon...
          </Typography>
        </Grid>
      )}
    </Grid>
  );
}

export default StudentTransportDetailsPage;
