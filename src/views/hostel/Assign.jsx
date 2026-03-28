import React, { useEffect, useState } from "react";
import PageContainer from "../../components/container/PageContainer";
import Breadcrumb from "../../layouts/full/shared/breadcrumb/Breadcrumb";
import {
  Box,
  Stack,
  Typography,
  CardContent,
  Chip,
  Skeleton,
  Avatar,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import BlankCard from "src/components/shared/BlankCard";
import breadcrumbImg from "src/assets/images/breadcrumb/emailSv.png";
import NoData from "src/assets/NoData.jpg";
import { axiosInstance } from "../../api/apiInstance";

const Assign = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchList();
  }, []);

  async function fetchList() {
    try {
      setLoading(true);

      const fd = new FormData();
      fd.append("programType", "getStudentHostelReport");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("branch_id", localStorage.getItem("currentBranchId") || "");

      const response = await axiosInstance.post("academic/hostel", fd);

      if (response?.data?.success) {
        setRows(response.data.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  

  return (
    <PageContainer title="Student Hostel Report" description="Student Hostel Report">
      <Breadcrumb
        title="Student Hostel Report"
        subtitle={localStorage.getItem("currentBranchName") || ""}
      >
        <Box>
          <img src={breadcrumbImg} alt="breadcrumb" width={"165px"} />
        </Box>
      </Breadcrumb>

      <Grid container spacing={2} mt={2}>
        {/* 🔥 Skeleton Loader (only initial load) */}
        {loading && rows.length === 0 &&
          Array.from(new Array(4)).map((_, index) => (
            <Grid key={index} size={{ xs: 12 }}>
              <BlankCard>
                <CardContent>
                  <Skeleton variant="text" width={250} height={24} />
                </CardContent>
              </BlankCard>
            </Grid>
          ))}

        {/* 🔥 Student Cards */}
        {rows.map((row, index) => (
          <Grid key={row.student_id} size={{ xs: 12 }}>
            <BlankCard>
              <Box
                sx={{
                  backgroundColor: index % 2 === 0 ? "white" : "#ECF2FF",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: "#f5f5f5",
                    transform: "scale(1.01)",
                  },
                }}
              >
                <CardContent>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={2}
                  >
                    {/* Left Section */}
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar
                        src={row.photo}
                        alt={row.first_name}
                        sx={{ width: 50, height: 50 }}
                      />

                      <Box>
                        <Typography fontWeight={600}>
                          {row.first_name} {row.last_name}
                        </Typography>

                        <Typography variant="body2">
                          Register No: {row.register_no}
                        </Typography>

                        <Typography variant="body2">
                          Class: {row.class_name} - {row.section_name}
                        </Typography>

                        <Typography variant="caption" display="block">
                          Hostel: {row.hostel_name} ({row.hostel_code})
                        </Typography>

                        <Typography variant="caption" display="block">
                          Room: {row.room_number} | Bed: {row.bed_number}
                        </Typography>
                      </Box>
                    </Stack>

                    {/* Right Section */}
                    <Stack spacing={1} alignItems={{ xs: "flex-start", sm: "flex-end" }}>
                      <Chip
                        label={row.status}
                        color={row.status === "active" ? "success" : "error"}
                        size="small"
                      />

                      <Typography variant="caption">
                        Assigned: {row.assign_date}
                      </Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </Box>
            </BlankCard>
          </Grid>
        ))}

        {/* 🔥 No Data */}
        {!loading && rows.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Stack alignItems="center" mt={3}>
              <img src={NoData} alt="No Data" width={300} />
              <Typography variant="h6">No Records Found</Typography>
            </Stack>
          </Grid>
        )}
      </Grid>
    </PageContainer>
  );
};

export default Assign;