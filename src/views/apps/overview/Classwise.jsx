import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Card,
  Typography,
  FormControl,
  MenuItem,
  Select,
  CircularProgress,
  Stack,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import PageContainer from "../../../components/container/PageContainer";
import Breadcrumb from "../../../layouts/full/shared/breadcrumb/Breadcrumb";
import breadcrumbImg from "src/assets/images/breadcrumb/emailSv.png";
import { getBranchData } from "../../../api/branchData";
import { hitApi } from "../../../api/apiCall";
import { getSettingsData } from "../../../api/settings";
import CustomTextField from "../../../components/forms/theme-elements/CustomTextField";
import Autocomplete from "@mui/material/Autocomplete";
import toast from "react-hot-toast";
import { formatCurrency } from '../../../utils/currency-formatter/currencyFormater';

function Classwise() {
  const [branches, setBranches] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [feesData, setFeesData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [noData, setNoData] = useState(false);

  // Fetch branches and sessions
  useEffect(() => {
    async function fetchInitialData() {
      try {
        const fd = new FormData();
        fd.append("programType", "getBranchDetailsAll");
        const branchRes = await getBranchData(fd);
        if (branchRes?.success) {
          setBranches(branchRes.data);
        }

        const sessionRes = await getSettingsData(
          "settings/sessionSettingsCurl",
          "getSessionDetailsForSelect",
          new FormData()
        );
        if (sessionRes?.success) {
          setSessions(sessionRes.data);
        }
      } catch (err) {
        console.error("Error fetching branch/session data:", err);
      }
    }
    fetchInitialData();
  }, []);

  // Fetch classes for selected branch
  async function fetchClasses(branch) {
    if (!branch) return;
    try {
      const fd = new FormData();
      fd.append("branch[]", branch.id);
      const res = await hitApi(
        "multiple/getMultipleDetails",
        "getMultipleClassDetailsOnChangeOfBranch",
        fd
      );
      if (res?.success) {
        setClasses(res.data);
      } else {
        setClasses([]);
        toast.error("No classes found for this branch");
      }
    } catch (err) {
      console.error("Error fetching classes:", err);
    }
  }

  // Fetch Fees Summary Data
  // Fetch Fees Summary Data - Fixed version
async function fetchFeesData() {
  if (!selectedBranch || !selectedClass || !selectedSession) return;

  try {
    setLoading(true); // ✅ simple boolean

    const fd = new FormData();
    fd.append("programType", "getFeesSummary");
    fd.append("branchId", selectedBranch.id);
    fd.append("sessionId", selectedSession);
    fd.append("classId", selectedClass.key);
    fd.append("authToken", localStorage.getItem("authToken"));

    const res = await hitApi("overview/student", "getFeesSummary", fd);
    // console.log("API Response:", res);

    if (res?.success && typeof res?.type === "object" && res.type !== null) {
      setFeesData(res.type);
      setNoData(false);
    } else {
      setFeesData(null);
      setNoData(true);
      toast.error(res?.message || "No data found");
    }
  } catch (err) {
    console.error("Error fetching fees data:", err);
    toast.error("Error fetching fees data");
    setFeesData(null);
    setNoData(true);
  } finally {
    setLoading(false); // ✅ simple boolean
  }
}

  // Auto-fetch when all fields are selected (similar to DueReportsPage)
  useEffect(() => {
    if (selectedBranch && selectedClass && selectedSession) {
      fetchFeesData();
    }
  }, [selectedBranch, selectedClass, selectedSession]);

  const handleBranchChange = (event, newValue) => {
    setSelectedBranch(newValue);
    setSelectedClass(null);
    setClasses([]);
    setFeesData(null);
    setNoData(false);

    if (newValue) {
      fetchClasses(newValue);
    }
  };

  const handleClassChange = (event, newValue) => {
    setSelectedClass(newValue);
    setFeesData(null);
    setNoData(false);
  };

  const handleSessionChange = (event) => {
    setSelectedSession(event.target.value);
    setFeesData(null);
    setNoData(false);
  };

  return (
    <PageContainer title="Classwise Fee Summary" description="View total allowance, collection, and balance.">
      <Grid container spacing={3}>
        {/* Breadcrumb */}
        <Grid item xs={12}>
          <Breadcrumb
            title="Classwise Fee Summary"
            subtitle={localStorage.getItem('currentBranchName') || ''}
          >
            <Box>
              <img src={breadcrumbImg} alt="breadcrumb" width="165px" />
            </Box>
          </Breadcrumb>
        </Grid>

        {/* Selection Fields */}
        <Grid item xs={12} md={4}>
          <Autocomplete
            fullWidth
            options={branches}
            getOptionLabel={(option) => option.name || ""}
            value={selectedBranch}
            onChange={handleBranchChange}
            renderInput={(params) => (
              <CustomTextField
                {...params}
                placeholder="Select Branch"
                aria-label="branch"
              />
            )}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <Autocomplete
            fullWidth
            options={classes}
            getOptionLabel={(option) => option.label || ""}
            value={selectedClass}
            onChange={handleClassChange}
            disabled={!selectedBranch}
            renderInput={(params) => (
              <CustomTextField
                {...params}
                placeholder="Select Class"
                aria-label="class"
              />
            )}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <FormControl fullWidth>
            <Select
              value={selectedSession || ""}
              onChange={handleSessionChange}
              displayEmpty
            >
              <MenuItem value="">
                <em>Select Session</em>
              </MenuItem>
              {sessions.map((session) => (
                <MenuItem key={session.id} value={session.id}>
                  {session.school_year}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Loading Indicator */}
        {loading && (
          <Grid item xs={12}>
            <Stack alignItems="center" justifyContent="center">
              <CircularProgress />
              <Typography variant="body1" sx={{ mt: 2 }}>
                Fetching fee summary...
              </Typography>
            </Stack>
          </Grid>
        )}

        {/* Fees Summary Cards */}
       {feesData && !loading && (

          <Grid item xs={12}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Card
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background: "#e6fff5",
                    boxShadow: "0 4px 16px -6px #00b89444",
                    textAlign: "center",
                  }}
                >
                  <Typography variant="h6" color="primary">
                    Total Allowance
                  </Typography>
                  <Typography variant="h5" sx={{ mt: 1 }}>
                    {formatCurrency(feesData.total_assigned || 0, 'INR')}
                  </Typography>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background: "#f0f4ff",
                    boxShadow: "0 4px 16px -6px #5d87ff44",
                    textAlign: "center",
                  }}
                >
                  <Typography variant="h6" color="primary">
                    Total Collection
                  </Typography>
                  <Typography variant="h5" sx={{ mt: 1 }}>
                    {formatCurrency(feesData.total_paid || 0, 'INR')}
                  </Typography>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Card
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background: "#fff4e6",
                    boxShadow: "0 4px 16px -6px #ff8a0044",
                    textAlign: "center",
                  }}
                >
                  <Typography variant="h6" color="primary">
                    Balance
                  </Typography>
                  <Typography variant="h5" sx={{ mt: 1 }}>
                    {formatCurrency(feesData.total_pending || 0, 'INR')}
                  </Typography>
                </Card>
              </Grid>
            </Grid>

            {/* Detailed Table View (similar to DueReportsPage) */}
            <Grid item xs={12} sx={{ mt: 3 }}>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead sx={{ backgroundColor: '#5d87ff' }}>
                    <TableRow>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600} color="#fff">
                          Branch
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600} color="#fff">
                          Class
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600} color="#fff">
                          Session
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600} color="#fff">
                          Total Allowance
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600} color="#fff">
                          Total Collection
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight={600} color="#fff">
                          Balance
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>{selectedBranch?.name}</TableCell>
                      <TableCell>{selectedClass?.label}</TableCell>
                      <TableCell>
                        {sessions.find(s => s.id === selectedSession)?.school_year}
                      </TableCell>
                      <TableCell>{formatCurrency(feesData.total_assigned || 0, 'INR')}</TableCell>
                      <TableCell>{formatCurrency(feesData.total_paid || 0, 'INR')}</TableCell>
                      <TableCell>{formatCurrency(feesData.total_pending || 0, 'INR')}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        )}

        {/* No Data Message */}
        {noData && !loading && (
          <Grid item xs={12}>
            <Stack alignItems="center" justifyContent="center" sx={{ py: 4 }}>
              <Typography variant="h4" color="textSecondary">
                No Data Found
              </Typography>
              <Typography variant="body1" color="textSecondary" sx={{ mt: 1 }}>
                Please try different selection criteria.
              </Typography>
            </Stack>
          </Grid>
        )}

        {/* Selection Required Message */}
        {!selectedBranch && !selectedClass && !selectedSession && !loading && !noData && (
          <Grid item xs={12}>
            <Stack alignItems="center" justifyContent="center" sx={{ py: 4 }}>
              <Typography variant="h6" color="textSecondary">
                Please select Branch, Class, and Session to view fee summary
              </Typography>
            </Stack>
          </Grid>
        )}
      </Grid>
    </PageContainer>
  );
}

export default Classwise;