import React, { useEffect } from 'react';
import { Button, Grid2 as Grid, Stack, TextField, Typography } from '@mui/material';
import { useParams } from 'react-router';
import { hitApi } from '../../../../../../api/apiCall';
import { Edit } from '@mui/icons-material';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';

const mId = 6;
const sId = 1;

function StudentParentInformationPage() {
  const { sid } = useParams();
  const [data, setData] = React.useState({});
  const [access, setAccess] = React.useState({});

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

  async function fetchParentDetails(id) {
    const fd = new FormData();
    fd.append('studentId', id);
    const res = await hitApi('admission/createAddmissionMain', 'getStudentParentDetails', fd);
    console.log(res);

    if (res.success) {
      setData(res.data[0]);
    } else {
      setData({});
    }
  }
  useEffect(() => {
    fetchParentDetails(sid);
  }, [sid]);

  async function handleUpdateParentsInfo(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.forEach((value, key) => {
      console.log(key, value);
    });
    const res = await hitApi('admission/createAddmissionMain', 'updateParentDetails', fd);

    if (res.success) {
      fetchParentDetails(sid);
      toast.success(res.message);
    } else {
      if (res.messages) {
        res.messages.forEach((msg) => toast.error(msg));
      } else {
        toast.error(res.message);
      }
    }
  }

  return (
    <>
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
        <form onSubmit={handleUpdateParentsInfo}>
          <input type="hidden" name="id" value={data?.id} />
          <Grid container spacing={3}>
            {/* Father Details */}
            <Grid items size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                fullWidth
                defaultValue={data?.father_name}
                InputLabelProps={{ shrink: true }}
                name="fatherName"
                label="Father Name"
              />
            </Grid>
            {/* Mother Details */}
            <Grid items size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                fullWidth
                defaultValue={data?.mother_name}
                InputLabelProps={{ shrink: true }}
                name="motherName"
                label="Mother Name"
              />
            </Grid>
            {/* Email Details */}
            <Grid items size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                fullWidth
                defaultValue={data?.email}
                InputLabelProps={{ shrink: true }}
                name="email"
                label="Email"
              />
            </Grid>
            {/* Modile Details */}
            <Grid items size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                fullWidth
                defaultValue={data?.mobileno}
                InputLabelProps={{ shrink: true }}
                label="Mobile No."
                name="mobileno"
              />
            </Grid>
            {/* Address Details */}
            <Grid items size={{ xs: 6, md: 6, lg: 6 }}>
              <TextField
                fullWidth
                defaultValue={data?.address}
                InputLabelProps={{ shrink: true }}
                name="address"
                label="Address"
              />
            </Grid>
            {/* Button */}
            {access?.is_edit === '1' && (
              <Grid items size={{ xs: 6, md: 6, lg: 6 }}>
                <Button type="submit" fullWidth sx={{ height: '100%' }} startIcon={<Edit />}>
                  Update
                </Button>
              </Grid>
            )}
          </Grid>
        </form>
      )}
    </>
  );
}

export default StudentParentInformationPage;
