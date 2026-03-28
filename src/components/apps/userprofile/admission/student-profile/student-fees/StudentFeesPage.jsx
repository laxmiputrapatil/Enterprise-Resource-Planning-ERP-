import React, { useEffect, useState } from 'react';
import { TabContext, TabPanel } from '@mui/lab';
import {
  Box,
  CardContent,
  Grid2 as Grid,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { IconList, IconRefresh, IconReceipt } from '@tabler/icons';
import User from '../../../../../../assets/images/profile/user-1.jpg';
// Components
import Invoice from './collect-fees/collect-fees-components/Invoice';
import RevertPayment from './collect-fees/collect-fees-components/RevertPayment';
import ReceiptHistory from './collect-fees/collect-fees-components/ReceiptHistory';
import { useParams } from 'react-router';
import { hitApi } from '../../../../../../api/apiCall';
import BlankCard from '../../../../../shared/BlankCard';
import accessDenied from 'src/assets/access-denied.png';
import { axiosInstance } from '../../../../../../api/apiInstance';

const mId = 11;
const sId = 5;

function StudentFeesPage() {
  const { sid, eid } = useParams();
  const [value, setValue] = useState('1');
  const [fetchedBasicData, setFetchedBasicData] = useState({});

  const [access, setAccess] = useState({});
  const [loading, setLoading] = useState(true);
  const [ipAllowed, setIpAllowed] = useState(true);


useEffect(() => {
  async function fetchBasicDetails(stdId, enrId) {
    setLoading(true);

    const fd = new FormData();
    fd.append('studentId', stdId);
    fd.append('enrollId', enrId);

    try {
      const res = await hitApi(
        'admission/createAddmissionMain',
        'getStudentDetailsAllInfo',
        fd
      );

      if (res?.data?.length) {
        setFetchedBasicData(res.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false); // ✅ VERY IMPORTANT
    }
  }

  sid && eid && fetchBasicDetails(sid, eid);
}, [sid, eid]);

    useEffect(() => {
        fetchProfile();
    }, []);

// async function fetchProfile() {
//   try {
//     const fd = new FormData();
//     fd.append("programType", "getDetailsForUpdate");
//     fd.append("authToken", localStorage.getItem("authToken") || "");
//     fd.append("token", localStorage.getItem("token") || "");
//     fd.append("id", localStorage.getItem("staffId") || "");

//     const response = await axiosInstance.post(
//       "employee/employeeCurl",
//       fd
//     );

//     console.log("Profile response", response);

//     if (response?.data?.data?.length) {
//       const user = response.data.data[0];

//       // parse allowed ips
//       const allowedIps = JSON.parse(user.allowed_ips || "[]");

//       // get real client ip
//       const ipRes = await fetch("https://api.ipify.org?format=json");
//       const ipData = await ipRes.json();

//       const currentIp = ipData.ip;

//       console.log("Current Real IP:", currentIp);
//       console.log("Allowed IPs:", allowedIps);

//       const isAllowed = allowedIps.some(ip =>
//         currentIp.includes(ip.replace("http://", "").replace("https://", ""))
//       );

//       console.log("IP Allowed:", isAllowed);

//       setIpAllowed(isAllowed);
//     }

//   } catch (error) {
//     console.error(error);
//   }
// }


async function fetchProfile() {
  try {
    const fd = new FormData();
    fd.append("programType", "getDetailsForUpdate");
    fd.append("authToken", localStorage.getItem("authToken") || "");
    fd.append("token", localStorage.getItem("token") || "");
    fd.append("id", localStorage.getItem("staffId") || "");

    const response = await axiosInstance.post("employee/employeeCurl", fd);

    // console.log("Profile response", response);

    if (response?.data?.data?.length) {
      const user = response.data.data[0];

      // ✅ If allowed_ips is empty → allow access
      if (!user.allowed_ips || user.allowed_ips.trim() === "") {
        console.log("No IP restriction → Allow access");
        setIpAllowed(true);
        return;
      }

      // Parse allowed IPs
      const allowedIps = JSON.parse(user.allowed_ips).map(ip =>
        ip.replace(/^(https?:\/\/)/, "").replace(/\/$/, "").trim()
      );

      // Get current public IP
      const ipRes = await fetch("https://api.ipify.org?format=json");
      const ipData = await ipRes.json();
      const currentIp = ipData.ip.trim();

      // console.log("Current IP:", currentIp);
      // console.log("Allowed IPs:", allowedIps);

      const isAllowed = allowedIps.includes(currentIp);

      setIpAllowed(isAllowed);
    }
  } catch (error) {
    console.error(error);
    setIpAllowed(false);
  }
}


  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  // useEffect(() => {
  //   if (access.is_edit === '1') {
  //     const temp = [...allTabs];
  //     temp.splice(1, 0, revertBasedOnPermission);
  //     setAllTabs(temp);
  //   }
  // }, [access]); // 🔥 This runs AFTER access is updated

  const allTabs = [
    {
      value: '1',
      icon: <IconReceipt width={20} height={20} />,
      label: 'Invoice',
      component: <Invoice />,
      props: { studentData: fetchedBasicData, toggleTab: setValue },
    },
    {
      value: '2',
      icon: <IconRefresh width={20} height={20} />,
      label: 'Revert Payment',
      component: <RevertPayment />,
      props: { studentData: fetchedBasicData },
    },
    {
      value: '3',
      icon: <IconList width={20} height={20} />,
      label: 'Receipt History',
      component: <ReceiptHistory />,
      props: { studentData: fetchedBasicData },
    },
  ];

  if (loading) {
  return (
    <Grid container justifyContent="center" alignItems="center" height="60vh">
      <Typography variant="h5">Loading Invoice...</Typography>
    </Grid>
  );
}

if (!ipAllowed) {
  return (
    <Grid container justifyContent="center" alignItems="center" height="60vh">
      <Stack alignItems="center" spacing={2}>
        <img src={accessDenied} width={200} alt="Forbidden" />
        <Typography variant="h4" color="error">
          Forbidden - IP Not Allowed
        </Typography>
      </Stack>
    </Grid>
  );
}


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
        <>
          <Grid container size={{ xs: 12, sm: 12, md: 12, lg: 3, xl: 3 }}>
            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <Paper>
                <BlankCard>
                  <CardContent>
                    <Stack spacing={2}>
                      <Stack
                        sx={{
                          alignItems: 'center',
                        }}
                        spacing={2}
                      >
                        <Box
                          sx={{
                            width: {
                              xs: '50%',
                              md: '80%',
                            },
                          }}
                          src={fetchedBasicData?.photo ? fetchedBasicData?.photo : User}
                          component={'img'}
                        />
                      </Stack>
                      <Typography textAlign={'center'} fontWeight={600} variant="p" color="initial">
                        {fetchedBasicData?.first_name}
                        &nbsp;
                        {fetchedBasicData?.last_name &&
                          fetchedBasicData?.last_name !== '.' &&
                          fetchedBasicData?.last_name}
                      </Typography>

                      <Typography fontWeight={500} variant="p" color="initial">
                        {fetchedBasicData?.gender?.toLowerCase() === 'male' ? 'S/O' : 'D/O'}
                        &nbsp;
                        {fetchedBasicData?.father_name}
                        <br />
                        {fetchedBasicData?.mobileno}
                      </Typography>

                      <Typography variant="p" color="initial">
                        {fetchedBasicData?.className}
                        &nbsp; <small>({fetchedBasicData?.sectionName})</small>
                        <br />
                        Roll No :{fetchedBasicData?.roll}
                      </Typography>
                    </Stack>
                  </CardContent>
                </BlankCard>
              </Paper>
            </Grid>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 9, xl: 9 }}>
            <TabContext value={value}>
              <Tabs
                value={value}
                orientation="horizontal"
                onChange={(_event, newValue) => {
                  setValue(newValue);
                }}
                variant="scrollable"
                scrollButtons="auto"
              >
                {allTabs.map((tab, index) => (
                  <Tab
                    key={tab.value}
                    icon={tab.icon}
                    label={tab.label}
                    iconPosition="top"
                    value={tab.value}
                    disabled={tab.disabled}
                  />
                ))}
              </Tabs>
              <Box width="100%">
                {allTabs.map((panel, index) => (
                  <TabPanel sx={{ p: 0, py: 2 }} key={panel.value} value={panel.value}>
                    {React.cloneElement(panel.component, panel.props)}
                  </TabPanel>
                ))}
              </Box>
            </TabContext>
          </Grid>
        </>
      )}
    </Grid>
  );
}

export default StudentFeesPage;
