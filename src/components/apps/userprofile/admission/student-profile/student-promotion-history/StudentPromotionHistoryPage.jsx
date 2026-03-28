import React, { useEffect, useState } from 'react';
import {
  Grid2 as Grid,
  Stack,
  Typography,
  Card,
  CardContent,
  Divider,
  Box,
} from '@mui/material';
import { hitApi } from '../../../../../../api/apiCall';
import accessDenied from 'src/assets/access-denied.png';
import { axiosInstance } from '../../../../../../api/apiInstance';
import { useParams } from 'react-router';

const mId = 6;
const sId = 1;

function StudentPromotionHistoryPage() {
  const [access, setAccess] = useState({});
  const [history, setHistory] = useState([]);
  const { sid } = useParams();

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

  async function fetchHistory() {
    const fd = new FormData();

    fd.append('programType', 'getStudentPromotionHistory');
    fd.append('branch[]', localStorage.getItem('currentBranchId') || '');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('token', localStorage.getItem('token') || '');
    fd.append('student_id', sid);

    try {
      const response = await axiosInstance.post('admission/transfer', fd);

      console.log('history', response);

      if (response?.data?.success) {
        setHistory(response.data.data);
      }
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <Grid container spacing={3}>
      {/* No Permission */}
      {access?.is_view === '0' && (
        <Grid size={{ xs: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}

      {/* Promotion History */}
      {access?.is_view !== '0' && (
        <>
          {history?.length === 0 ? (
            <Grid size={{ xs: 12 }}>
              <Stack alignItems="center" justifyContent="center" sx={{ py: 6 }}>
                <Typography variant="h5" color="text.secondary">
                  No Promotion History Found
                </Typography>
              </Stack>
            </Grid>
          ) : (
            history.map((item, index) => (
              <Grid key={index} size={{ xs: 12 }}>
                <Card
                  sx={{
                    borderRadius: 4,
                    overflow: "hidden",
                    boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
                    transition: "0.3s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: "0 12px 35px rgba(0,0,0,0.12)",
                    },
                  }}
                >
                  {/* Header */}
                  <Box
                    sx={{
                      background:
                        "#EEF2FF",
                      color: "white",
                      px: 3,
                      py: 2,
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Typography fontWeight={600} sx={{ color: "#000" }}>
                        Promotion #{index + 1}
                      </Typography>

                      <Typography fontSize={13} sx={{ color: "#000" }}>
                        {item.promoted_at}
                      </Typography>
                    </Stack>
                  </Box>

                  <CardContent sx={{ p: 3 }}>
                    <Grid container spacing={3}>
                      {/* Student Info */}
                      <Grid size={{ xs: 12, md: 6 }}>
                        <Stack spacing={1}>
                          <Typography variant="subtitle2" color="text.secondary">
                            Student Name :{" "}
                            <Box component="span" fontWeight={600} color="text.primary">
                              {item.first_name} {item.last_name}
                            </Box>
                          </Typography>
                        </Stack>
                      </Grid>

                      <Grid size={{ xs: 12, md: 6 }}>
                        <Stack spacing={1}>
                          <Typography variant="subtitle2" color="text.secondary">
                            Roll Number :{" "}
                            <Box component="span" fontWeight={600} color="text.primary">
                              {item.roll}
                            </Box>
                          </Typography>
                        </Stack>
                      </Grid>

                      {/* Old Details */}
                      <Grid size={{ xs: 12, md: 6 }}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            background: "#fff3f3",
                            border: "1px solid #ffd6d6",
                          }}
                        >
                          <Typography
                            fontWeight={600}
                            fontSize={14}
                            color="error"
                            mb={1}
                          >
                            Old Details
                          </Typography>

                          <Typography variant="body2">
                            <b>Class:</b> {item.old_class}
                          </Typography>

                          <Typography variant="body2">
                            <b>Section:</b> {item.old_section}
                          </Typography>

                          <Typography variant="body2">
                            <b>Session:</b> {item.old_session}
                          </Typography>
                        </Box>
                      </Grid>

                      {/* New Details */}
                      <Grid size={{ xs: 12, md: 6 }}>
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            background: "#f1f8ff",
                            border: "1px solid #d6e9ff",
                          }}
                        >
                          <Typography
                            fontWeight={600}
                            fontSize={14}
                            color="primary"
                            mb={1}
                          >
                            New Details
                          </Typography>

                          <Typography variant="body2">
                            <b>Class:</b> {item.new_class}
                          </Typography>

                          <Typography variant="body2">
                            <b>Section:</b> {item.new_section}
                          </Typography>

                          <Typography variant="body2">
                            <b>Session:</b> {item.new_session}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </>
      )}
    </Grid>
  );
}

export default StudentPromotionHistoryPage;