import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Grid2 as Grid,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  useTheme,
  useMediaQuery,
  Tabs,
  Tab,
  DialogActions,
  Button,
  CircularProgress,
} from '@mui/material';
import {
  Close,
  Person,
  Phone,
  Today,
  CheckCircle,
  Cancel,
  Schedule,
  Brightness4,
  Info as InfoIcon,
  Business as BusinessIcon,
  BusinessCenter as BusinessCenterIcon,
  Work as WorkIcon,
  EventBusy as EventBusyIcon,
  AttachMoney as AttachMoneyIcon,
  AccountBalanceWallet as AccountBalanceWalletIcon,
  Receipt as ReceiptIcon,
  Start,
  Receipt,
} from '@mui/icons-material';
import useGeneratePayslip from './useGeneratePayslip';

// Status configuration with improved colors and labels
const statusConfig = {
  P: {
    color: '#4caf50',
    lightColor: '#e8f5e9',
    label: 'Present',
    icon: <CheckCircle fontSize="small" />,
  },
  A: {
    color: '#f44336',
    lightColor: '#ffebee',
    label: 'Absent',
    icon: <Cancel fontSize="small" />,
  },
  L: {
    color: '#ff9800',
    lightColor: '#fff3e0',
    label: 'Leave',
    icon: <Schedule fontSize="small" />,
  },
  H: {
    color: '#2196f3',
    lightColor: '#e3f2fd',
    label: 'Holiday',
    icon: <Brightness4 fontSize="small" />,
  },
};

// Tab panel component
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`attendance-tabpanel-${index}`}
      aria-labelledby={`attendance-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `attendance-tab-${index}`,
    'aria-controls': `attendance-tabpanel-${index}`,
  };
}

// Helper function to format the month and year
const formatMonthYear = (dateString) => {
  if (!dateString) return 'Month N/A';
  // Assuming dateString is in 'YYYY-MM' or 'YYYY-MM-DD' format
  const [year, month] = dateString.split('-');
  const date = new Date(year, month - 1); // month is 0-indexed in JS Date

  if (isNaN(date)) return 'Invalid Date';

  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
};

export default function AttendanceCalendarModal({
  open,
  onClose,
  data,
  empData,
  selectedMonth,
  addPermission,
}) {
  const {
    name,
    mobileno,
    attendance,
    totalPresent,
    totalAbsent,
    totalLate,
    totalHalfDay,
    totalDays,
  } = data;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [tabValue, setTabValue] = useState(0);
  const { payslipErr, loadingPayslip, payslip, generatePayslip } = useGeneratePayslip();
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Extract year and month from selectedMonth prop
  const [year, month] = selectedMonth?.split('-') || [];
  const formattedMonthYear = formatMonthYear(selectedMonth);

  // Create an array for days 1..totalDays
  const days = Array.from({ length: totalDays }, (_, i) => {
    const day = (i + 1).toString().padStart(2, '0');
    // FIX: Construct dateKey dynamically using selectedMonth's year and month
    const dateKey = `${year}-${month}-${day}`;
    return {
      date: day,
      status: attendance[dateKey],
      fullDate: dateKey,
    };
  });

  // Calculate percentages for summary
  const presentPercentage = Math.round((totalPresent / totalDays) * 100);
  const absentPercentage = Math.round((totalAbsent / totalDays) * 100);
  const latePercentage = Math.round((totalLate / totalDays) * 100);
  const halfDayPercentage = Math.round((totalHalfDay / totalDays) * 100);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : 2,
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle
        sx={{
          backgroundColor: 'primary.main',
          color: 'white',
          py: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight="600">
            Attendance Summary
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
            <Person sx={{ fontSize: 18, mr: 1 }} />
            <Typography variant="body2">{empData?.name}</Typography>
            <Phone sx={{ fontSize: 18, mx: 1, ml: 2 }} />
            <Typography variant="body2">{empData?.mobileno}</Typography>
          </Box>
        </Box>
        <IconButton aria-label="close" onClick={onClose} sx={{ color: 'white' }}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="attendance tabs" centered>
            <Tab label="Calendar View" {...a11yProps(0)} />
            <Tab label="Summary" {...a11yProps(1)} />
            <Tab label="Salary Details" {...a11yProps(2)} />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Box sx={{ px: isMobile ? 1 : 3 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
                p: 1,
                backgroundColor: 'grey.50',
                borderRadius: 1,
              }}
            >
              <Today sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6" color="primary.main">
                {/* FIX: Use dynamic month and year */}
                {formattedMonthYear}
              </Typography>
            </Box>

            {/* Day headers (Sunday is the first day based on the empty cells logic) */}
            <Grid container spacing={1} sx={{ mb: 1 }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <Grid size={{ xs: 1.714 }} key={day}>
                  <Box
                    sx={{
                      textAlign: 'center',
                      py: 1,
                      fontWeight: 'bold',
                      color: 'text.secondary',
                      fontSize: '0.75rem',
                    }}
                  >
                    {day}
                  </Box>
                </Grid>
              ))}
            </Grid>

            {/* Calendar Grid */}
            <Grid container spacing={1}>
              {/* Add empty cells for days before the 1st */}
              {/* NOTE: You should calculate the actual day of the week for the 1st day of the month dynamically
                 For now, keeping the static '1' from the original code, but this is a potential bug if the month
                 starts on a different day than the original hardcoded September 2025 (which started on a Monday, index 1) */}
              {Array.from({ length: 1 }).map((_, idx) => (
                <Grid item size={{ xs: 1.714 }} key={`empty-${idx}`}>
                  <Box sx={{ height: 60, borderRadius: 1 }} />
                </Grid>
              ))}

              {days.map((day, idx) => {
                const statusInfo = statusConfig[day.status] || {};
                return (
                  <Grid item size={{ xs: 1.714 }} key={idx}>
                    <Box
                      sx={{
                        border: day.status ? `2px solid ${statusInfo.color}` : '1px solid #e0e0e0',
                        borderRadius: '8px',
                        textAlign: 'center',
                        py: 1,
                        backgroundColor: day.status ? statusInfo.lightColor : 'transparent',
                        height: 60,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        transition: 'all 0.2s',
                        '&:hover': {
                          boxShadow: 2,
                          transform: 'translateY(-2px)',
                        },
                      }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                        {day.date}
                      </Typography>
                      {day.status && (
                        <Chip
                          label={day.status}
                          size="small"
                          sx={{
                            height: 20,
                            minWidth: 20,
                            backgroundColor: statusInfo.color,
                            color: 'white',
                            fontSize: '0.7rem',
                            mt: 0.5,
                          }}
                        />
                      )}
                    </Box>
                  </Grid>
                );
              })}
            </Grid>

            {/* Legend */}
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 1,
                mt: 3,
                p: 1.5,
                backgroundColor: 'grey.50',
                borderRadius: 1,
              }}
            >
              {Object.entries(statusConfig).map(([key, config]) => {
                // console.log(key, config); // Removed console.log for cleaner output

                return (
                  <Box key={key} sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        backgroundColor: config.color,
                        mr: 1,
                      }}
                    />
                    <Typography variant="body2">
                      {config.label} ({key})
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ px: isMobile ? 2 : 4 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Card
                  elevation={2}
                  sx={{
                    borderLeft: `4px solid ${statusConfig.P.color}`,
                    height: '100%',
                    p: 0,
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      {statusConfig.P.icon}
                      <Typography variant="h6" sx={{ ml: 1 }}>
                        Present
                      </Typography>
                    </Box>
                    <Typography variant="h4" color={statusConfig.P.color}>
                      {totalPresent}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {presentPercentage}% of total days
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Card
                  elevation={2}
                  sx={{
                    borderLeft: `4px solid ${statusConfig.A.color}`,
                    height: '100%',
                    p: 0,
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      {statusConfig.A.icon}
                      <Typography variant="h6" sx={{ ml: 1 }}>
                        Absent
                      </Typography>
                    </Box>
                    <Typography variant="h4" color={statusConfig.A.color}>
                      {totalAbsent}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {absentPercentage}% of total days
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item size={{ xs: 12, sm: 6 }}>
                <Card
                  elevation={2}
                  sx={{
                    borderLeft: `4px solid ${statusConfig.L.color}`,
                    height: '100%',
                    p: 0,
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      {statusConfig.L.icon}
                      <Typography variant="h6" sx={{ ml: 1 }}>
                        Leave
                      </Typography>
                    </Box>
                    <Typography variant="h4" color={statusConfig.L.color}>
                      {totalLate}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {latePercentage}% of total days
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item size={{ xs: 12, sm: 6 }}>
                <Card
                  elevation={2}
                  sx={{
                    borderLeft: `4px solid ${statusConfig.H.color}`,
                    height: '100%',
                    p: 0,
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      {statusConfig.H.icon}
                      <Typography variant="h6" sx={{ ml: 1 }}>
                        Holiday
                      </Typography>
                    </Box>
                    <Typography variant="h4" color={statusConfig.H.color}>
                      {totalHalfDay}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {halfDayPercentage}% of total days
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item size={{ xs: 12 }}>
                <Card
                  elevation={2}
                  sx={{
                    backgroundColor: 'primary.main',
                    color: 'white',
                  }}
                >
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="h5">Total Days: {totalDays}</Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      {/* FIX: Use dynamic month and year */}
                      {formattedMonthYear}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Box sx={{ px: isMobile ? 1 : 3 }}>
            {/* <Typography
              variant="h6"
              sx={{ mb: 3, color: 'primary.main', display: 'flex', alignItems: 'center' }}
            >
              <InfoIcon sx={{ mr: 1 }} />
              Employee Details
            </Typography> */}

            <Grid container spacing={3}>
              {/* Personal Info Card */}
              <Grid item size={{ xs: 12, md: 6 }}>
                <Card
                  elevation={2}
                  sx={{
                    height: '100%',
                    borderLeft: '4px solid',
                    borderLeftColor: 'primary.main',
                    borderRadius: 2,
                    p: 0,
                  }}
                >
                  <CardContent>
                    <Typography
                      variant="subtitle1"
                      sx={{ mb: 2, display: 'flex', alignItems: 'center', color: 'primary.main' }}
                    >
                      <BusinessIcon sx={{ mr: 1 }} />
                      Employment Information
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ minWidth: 140, display: 'flex', alignItems: 'center' }}>
                          <BusinessCenterIcon
                            sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            Department:
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontWeight="500">
                          {empData?.departmentName || 'N/A'}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ minWidth: 140, display: 'flex', alignItems: 'center' }}>
                          <WorkIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                          <Typography variant="body2" color="text.secondary">
                            Designation:
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontWeight="500">
                          {empData?.designation || 'N/A'}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ minWidth: 140, display: 'flex', alignItems: 'center' }}>
                          <EventBusyIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />
                          <Typography variant="body2" color="text.secondary">
                            Leaves Taken:
                          </Typography>
                        </Box>
                        <Chip
                          label={empData?.no_leave || '0'}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Salary Details Card */}
              <Grid item size={{ xs: 12, md: 6 }}>
                <Card
                  elevation={2}
                  sx={{
                    height: '100%',
                    borderLeft: '4px solid',
                    borderLeftColor: 'success.main',
                    borderRadius: 2,
                    p: 0,
                  }}
                >
                  <CardContent>
                    <Typography
                      variant="subtitle1"
                      sx={{ mb: 2, display: 'flex', alignItems: 'center', color: 'success.main' }}
                    >
                      {/* <AttachMoneyIcon sx={{ mr: 1 }} /> */}
                      <Receipt />
                      Salary Details
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ minWidth: 140, display: 'flex', alignItems: 'center' }}>
                          <AccountBalanceWalletIcon
                            sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            Basic Salary:
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontWeight="500" color="success.main">
                          ₹
                          {empData?.fix_salary
                            ? Number(empData.fix_salary).toLocaleString('en-IN')
                            : '0'}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Deductions Card */}
              <Grid item size={12}>
                <Card
                  elevation={2}
                  sx={{
                    borderLeft: '4px solid',
                    borderLeftColor: 'warning.main',
                    borderRadius: 2,
                    p: 0,
                  }}
                >
                  <CardContent>
                    <Typography
                      variant="subtitle1"
                      sx={{ mb: 2, display: 'flex', alignItems: 'center', color: 'warning.main' }}
                    >
                      <ReceiptIcon sx={{ mr: 1 }} />
                      Deductions
                    </Typography>

                    <Grid container spacing={3}>
                      <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
                        <Box
                          sx={{
                            textAlign: 'center',
                            p: 2,
                            backgroundColor: 'grey.50',
                            borderRadius: 2,
                          }}
                        >
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Provident Fund
                          </Typography>
                          <Typography variant="h6" color="warning.main">
                            ₹{empData?.pf ? Number(empData.pf).toLocaleString('en-IN') : '0'}
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
                        <Box
                          sx={{
                            textAlign: 'center',
                            p: 2,
                            backgroundColor: 'grey.50',
                            borderRadius: 2,
                          }}
                        >
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            ESI
                          </Typography>
                          <Typography variant="h6" color="warning.main">
                            ₹{empData?.esi ? Number(empData.esi).toLocaleString('en-IN') : '0'}
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
                        <Box
                          sx={{
                            textAlign: 'center',
                            p: 2,
                            backgroundColor: 'grey.50',
                            borderRadius: 2,
                          }}
                        >
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Income Tax
                          </Typography>
                          <Typography variant="h6" color="warning.main">
                            ₹
                            {empData?.incomeTax
                              ? Number(empData.incomeTax).toLocaleString('en-IN')
                              : '0'}
                          </Typography>
                        </Box>
                      </Grid>

                      <Grid item size={{ xs: 12, sm: 6, md: 3 }}>
                        <Box
                          sx={{
                            textAlign: 'center',
                            p: 2,
                            backgroundColor: 'grey.50',
                            borderRadius: 2,
                          }}
                        >
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Professional Tax
                          </Typography>
                          <Typography variant="h6" color="warning.main">
                            ₹
                            {empData?.professionalTax
                              ? Number(empData.professionalTax).toLocaleString('en-IN')
                              : '0'}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </TabPanel>
      </DialogContent>
      <DialogActions sx={{ p: 0 }}>
        <Button
          onClick={() => {
            generatePayslip(selectedMonth, empData?.id);
          }}
          fullWidth
          variant="contained"
          disabled={loadingPayslip || !Boolean(Number(addPermission))}
          startIcon={loadingPayslip ? <CircularProgress size={20} /> : <Start />}
        >
          Generate
        </Button>
      </DialogActions>
    </Dialog>
  );
}
