import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormGroup,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import useFetchRoles from './useFetchRoles';
import useFetchEmployees from './useFetchEmployees';
import useGeneratePayslip from './useGeneratePayslip';
import useGetStaffAttendanceReport from './useGetStaffAttendanceReport';
import AttendanceCalendarModal from './AttendanceCalendarModal';
import EmployeeListCard from './EmployeeListCard';
import { IconListCheck } from '@tabler/icons';
import AttOverViewOfSelectedEmpsModal from './AttOverViewOfSelectedEmpsModal';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import usePermissionForPayrole from './usePermissionForPayrole';
import toast from 'react-hot-toast';

// Create a new Date object for the current date.
const today = new Date();
const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, '0');
const currentMonth = `${year}-${month}`;

function PayrollPage() {
  const [showAttendance, setShowAttendance] = useState(false);
  const [showAttendanceForAll, setShowAttendanceForAll] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedStaffIds, setSelectedStaffIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedRole, setSelectedRole] = useState('3');
  const { roleData, loadingRoles, errorRoles } = useFetchRoles();
  const { employees, loading, error } = useFetchEmployees(selectedRole, searchQuery);
  const { payslipErr, loadingPayslip, payslip, generatePayslip } = useGeneratePayslip();
  const { access, loadingPermission } = usePermissionForPayrole();
  const { is_view = '0', is_edit = '0', is_delete = '0', is_add = '0' } = access || {};
  const [attendanceFetched, setAttendanceFetched] = useState(false);
  const [fetchType, setFetchType] = useState(null);

  const { staffAttErr, loadingStaffAtt, staffAtt, getStaffAttendanceReport } =
    useGetStaffAttendanceReport();

  const handleGeneratePayslip = (emp) => {
    setSelectedEmployee(emp);
    getStaffAttendanceReport(selectedMonth, emp?.id, selectedRole);
    setFetchType('single');
    setAttendanceFetched(true);
  };

  const handleGetSelectedStaffAtt = () => {
    getStaffAttendanceReport(selectedMonth, selectedStaffIds, selectedRole);
    setFetchType('all');
    setAttendanceFetched(true);
  };

  useEffect(() => {
    if (!attendanceFetched) return;
    if (loadingStaffAtt) return;

    if (Array.isArray(staffAtt) && staffAtt.length > 0) {
      if (fetchType === 'single') {
        setShowAttendance(true);
      } else if (fetchType === 'all') {
        setShowAttendanceForAll(true);
      }
    } else {
      toast.error('No Record Found');
    }
  }, [staffAtt, attendanceFetched, loadingStaffAtt, fetchType]);

  if (loadingRoles || loadingPayslip || loadingPermission) {
    return <LoadingSpinner />;
  }

  if (!Boolean(Number(is_view))) {
    return <AccessDenied />;
  }

  return (
    <Grid container spacing={2}>
      {/* Select All */}
      <Grid size={{ xs: 3, md: 3, lg: 2 }}>
        <FormGroup>
          <FormControlLabel
            disabled={!Boolean(Number(is_add))}
            control={
              <Checkbox
                checked={employees.length > 0 && selectedStaffIds.length === employees.length}
                indeterminate={
                  selectedStaffIds.length > 0 && selectedStaffIds.length < employees.length
                }
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedStaffIds(employees.map((emp) => emp.id));
                  } else {
                    setSelectedStaffIds([]);
                  }
                }}
              />
            }
            label="Select All"
          />
        </FormGroup>
      </Grid>

      {/* Search */}
      <Grid size={{ xs: 9, md: 9, lg: 4 }}>
        <TextField
          fullWidth
          size="small"
          label="Search..."
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
          }}
        />
      </Grid>

      {/* Month */}
      <Grid size={{ xs: 6, md: 6, lg: 2 }}>
        <TextField
          fullWidth
          type="month"
          size="small"
          label="Month"
          value={selectedMonth}
          onChange={(e) => {
            setSelectedMonth(e.target.value);
          }}
          InputLabelProps={{ shrink: true }}
        />
      </Grid>

      {/* Role Select */}
      <Grid size={{ xs: 6, md: 6, lg: 2 }}>
        <FormControl size="small" fullWidth>
          <InputLabel id="roleLabel">Role</InputLabel>
          <Select
            size="small"
            fullWidth
            labelId="roleLabel"
            label="Role"
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value);
            }}
          >
            {roleData?.map((role) => (
              <MenuItem key={role.id} value={role.id}>
                {role.name} ( {role?.countOfRole} )
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>

      {/* Generate All Button */}
      <Grid size={{ xs: 12, md: 12, lg: 2 }}>
        <Tooltip title="Generate Payslip for all">
          <Button
            onClick={handleGetSelectedStaffAtt}
            disabled={selectedStaffIds.length <= 0 || !Boolean(Number(is_add))}
            size="large"
            variant="contained"
            fullWidth
            startIcon={<IconListCheck />}
          >
            Generate
          </Button>
        </Tooltip>
      </Grid>

      {/* Employees Card Section */}
      {loading ? (
        <Grid size={{ xs: 12 }}>
          <Stack alignItems="center" justifyContent="center" mt={4}>
            <CircularProgress />
          </Stack>
        </Grid>
      ) : Array.isArray(employees) && employees.length > 0 ? (
        employees.map((emp, idx) => (
          <EmployeeListCard
            key={emp.id}
            emp={emp}
            idx={idx}
            handleGeneratePayslip={handleGeneratePayslip}
            setSelectedStaffIds={setSelectedStaffIds}
            selectedStaffIds={selectedStaffIds}
            addPermission={is_add}
          />
        ))
      ) : (
        <NoDataFound />
      )}

      {/* Details Modal */}
      {selectedEmployee && staffAtt && (
        <AttendanceCalendarModal
          open={showAttendance}
          onClose={() => setShowAttendance(false)}
          empData={selectedEmployee}
          data={staffAtt?.[0] || {}}
          loading={loadingStaffAtt}
          selectedMonth={selectedMonth}
          addPermission={is_add}
        />
      )}

      <AttOverViewOfSelectedEmpsModal
        open={showAttendanceForAll}
        onClose={() => setShowAttendanceForAll(false)}
        selectedMonth={selectedMonth}
        data={staffAtt}
        addPermission={is_add}
      />
    </Grid>
  );
}

export default PayrollPage;

/* ---------------- Reusable Components ---------------- */

const NoDataFound = () => (
  <Grid size={{ xs: 12, md: 12, lg: 12 }}>
    <Stack alignItems="center" justifyContent="center">
      <img src={NoData} alt="No Data" width={350} />
      <Typography variant="h6" color="initial">
        No Record Found
      </Typography>
      <Typography variant="body2" color="initial">
        Try changing the month or search criteria.
      </Typography>
    </Stack>
  </Grid>
);

const LoadingSpinner = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
    <CircularProgress />
  </Box>
);

const AccessDenied = () => (
  <Grid size={{ xs: 12 }}>
    <Stack alignItems="center" justifyContent="center">
      <img src={accessDenied} alt="Access Denied" />
      <Typography variant="h1" color="error">
        Access Denied
      </Typography>
    </Stack>
  </Grid>
);
