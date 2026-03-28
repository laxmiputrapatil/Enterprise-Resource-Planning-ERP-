import React, { useEffect, useState } from 'react';
import usePermissionForViewingPayslip from './usePermissionForViewingPayslip';
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import useFetchRoles from './useFetchRoles';
import useFetchEmployees from './useFetchEmployees';
import PayslipTemplate from './PayslipTemplate';
import PayslipTable from './PayslipTable';
// import PayslipDownload from './PayslipDownload2';
import PayslipDownload from './PayslipDownload';
import useFetchPayRoleDetails from './useFetchPayRoleDetails';
import { Download, DownloadingTwoTone } from '@mui/icons-material';
import { downloadPayslip } from './downloadPayslip';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import usePermissionForPayslip from './usePermissionForPayslip';
import * as XLSX from 'xlsx';
import { IconFileTypeXls } from '@tabler/icons-react';

// Create a new Date object for the current date.
const today = new Date();

// Get the year from the date object.
const year = today.getFullYear();

// Get the month from the date object (0-11) and add 1.
// Then, use padStart to ensure it's always two digits (e.g., '01', '02').
const month = String(today.getMonth() + 1).padStart(2, '0');

// Combine the year and month to get the YYYY-MM format.
const currentMonth = `${year}-${month}`;

// helper to clean numeric strings
const clean = (val) => {
  if (val == null || val === '') return 0;
  return parseFloat(val.toString().replace(/,/g, ''));
};

function PayslipPage() {
  const { accessViewing, loadingPermissionViewing } = usePermissionForViewingPayslip({
    empId: localStorage.getItem('username'),
  });
  const { access, loadingPermission } = usePermissionForPayslip({
    empId: localStorage.getItem('username'),
  });
  const { is_view = '0', is_edit = '0', is_delete = '0', is_add = '0' } = accessViewing || {};
  const [selectedEmployees, setSelectedEmployees] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedRole, setSelectedRole] = useState('3');
  const { roleData, loadingRoles, errorRoles } = useFetchRoles();
  const { branch, employees, loading, error } = useFetchEmployees(selectedRole, '');
  const { payRoleData, loadingPayRoles, errorPayRoles, fetchPayRoleData } =
    useFetchPayRoleDetails();

  useEffect(() => {
    if (!Boolean(Number(is_view))) {
      // console.log('user here');

      const selectedEmployees = localStorage.getItem('username');
      fetchPayRoleData(selectedMonth, selectedEmployees);
    } else {
      // console.log('admin here');

      fetchPayRoleData(selectedMonth, selectedEmployees);
    }
  }, [selectedMonth, selectedEmployees, is_view, selectedRole]);

  const handleDownload = () => {
    downloadPayslip(payRoleData[0], branch);
  };

  if (loadingRoles || loading || loadingPayRoles) {
    return <LoadingSpinner />;
  }

  if (!Boolean(Number(access.is_view))) {
    return <AccessDenied />;
  }

  const handleDownloadXlsxCA = () => {
    const dataForXlsx = payRoleData?.map((ele, idx) => {
      return {
        'Sl No.': idx + 1,
        Staffname: ele.employee_name,
        Designation: ele.designation,
        'Fixed salary': ele.salary_details.fix_salary,
        'L.O.P.': ele.deduction_details.leave_deduction,
        'P.T.': ele.deduction_details.professional_tax_deduction,
        'I.T.': ele.deduction_details.income_tax_deduction,
        'E.S.I. (emp)': ele.deduction_details.esi_deduction,
        'P.F. (emp)': ele.deduction_details.pf_deduction,
        Total:
          clean(ele.salary_details.fix_salary) -
          clean(ele.deduction_details.leave_deduction) -
          clean(ele.deduction_details.professional_tax_deduction) -
          clean(ele.deduction_details.income_tax_deduction) -
          clean(ele.deduction_details.esi_deduction) -
          clean(ele.deduction_details.pf_deduction),

        __empty1: '',
        __empty2: '',
        'E.S.I. (emper)': ele.salary_details.esiEmployer || 0,
        'P.F. (emper)': ele.salary_details.pfEmployer || 0,
      };
    });

    // Convert JSON to worksheet
    const worksheet = XLSX.utils.json_to_sheet(dataForXlsx);

    // Find last row index
    const range = XLSX.utils.decode_range(worksheet['!ref']);
    const lastRow = range.e.r + 3; // next empty row

    const totalFixedSalary = payRoleData.reduce((sum, ele) => {
      return sum + clean(ele.salary_details.fix_salary);
    }, 0);

    const totalLop = payRoleData.reduce((sum, ele) => {
      return sum + clean(ele.deduction_details.leave_deduction);
    }, 0);

    const totalPt = payRoleData.reduce((sum, ele) => {
      return sum + clean(ele.deduction_details.professional_tax_deduction);
    }, 0);

    const totalIt = payRoleData.reduce((sum, ele) => {
      return sum + clean(ele.deduction_details.income_tax_deduction);
    }, 0);

    const totalEsi = payRoleData.reduce((sum, ele) => {
      return sum + clean(ele.deduction_details.esi_deduction);
    }, 0);

    const totalPf = payRoleData.reduce((sum, ele) => {
      return sum + clean(ele.deduction_details.pf_deduction);
    }, 0);

    worksheet[`C${lastRow}`] = { t: 's', v: 'TOTAL' }; // label
    worksheet[`D${lastRow}`] = { t: 'n', v: totalFixedSalary };
    worksheet[`E${lastRow}`] = { t: 'n', v: totalLop };
    worksheet[`F${lastRow}`] = { t: 'n', v: totalPt };
    worksheet[`G${lastRow}`] = { t: 'n', v: totalIt };
    worksheet[`H${lastRow}`] = { t: 'n', v: totalEsi };
    worksheet[`I${lastRow}`] = { t: 'n', v: totalPf };

    // Update sheet range (!ref)
    worksheet['!ref'] = XLSX.utils.encode_range({
      s: range.s,
      e: { r: lastRow, c: range.e.c },
    });

    // Create a new workbook
    const workbook = XLSX.utils.book_new();

    // Append worksheet to workbook
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      `${selectedMonth?.split('-').reverse().join('-')}`,
    );

    // Download as .xlsx
    XLSX.writeFile(workbook, `${selectedMonth?.split('-').reverse().join('-')}-Payslip.xlsx`);
  };

  // console.log(payRoleData);

  const handleDownloadXlsxBank = () => {
    const dataForXlsx = payRoleData.map((ele, idx) => ({
      'SL. NO.': idx + 1,
      'NAME OF THE STAFF MEMBERS': ele.employee_name,
      DESIGNATION: ele.designation,
      'NET SALARY': clean(ele.salary_details.net_salary), // assume this is already calculated
      'S. B. ACCOUNT NO.': ele.employee_bank_Details.account_no,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataForXlsx);

    // optional: add TOTAL row at the bottom
    const range = XLSX.utils.decode_range(worksheet['!ref']);
    const lastRow = range.e.r + 3;

    worksheet[`C${lastRow}`] = { t: 's', v: 'TOTAL' };
    worksheet[`D${lastRow}`] = {
      t: 'n',
      v: payRoleData.reduce(
        (sum, e) => sum + parseFloat(clean(e.salary_details.net_salary) || 0),
        0,
      ),
    };

    // fix the range so Excel doesn’t freak out
    worksheet['!ref'] = XLSX.utils.encode_range({
      s: range.s,
      e: { r: lastRow, c: range.e.c },
    });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      `${selectedMonth?.split('-').reverse().join('-')}-SalarySheet`,
    );
    XLSX.writeFile(workbook, `${selectedMonth?.split('-').reverse().join('-')}-SalarySheet.xlsx`);
  };

  return (
    <Grid container spacing={2}>
      {/* Month */}
      <Grid
        size={{
          xs: Boolean(Number(is_view)) ? 6 : 12,
          md: Boolean(Number(is_view)) ? 4 : 6,
          lg: Boolean(Number(is_view)) ? 4 : 6,
        }}
      >
        <TextField
          fullWidth
          margin="auto"
          type="month"
          size="small"
          label="Month"
          placeholder="Month"
          value={selectedMonth}
          onChange={(e) => {
            setSelectedMonth(e.target.value);
          }}
          InputLabelProps={{ shrink: true }}
        />
      </Grid>
      {Boolean(Number(is_view)) ? (
        <>
          {/* Role Select */}
          <Grid size={{ xs: 6, md: 4, lg: 4 }}>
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
                {roleData?.map((role) => {
                  return (
                    <MenuItem key={role.id} value={role.id}>
                      {role.name} ( {role?.countOfRole} )
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          </Grid>
          {/* Download Button */}
          <Grid size={{ xs: 6, md: 2, lg: 2 }}>
            <Button
              onClick={handleDownloadXlsxCA}
              fullWidth
              variant="contained"
              startIcon={<IconFileTypeXls />}
            >
              CA Copy
            </Button>
          </Grid>
          {/* Download CA */}
          <Grid size={{ xs: 6, md: 2, lg: 2 }}>
            <Button
              onClick={handleDownloadXlsxBank}
              fullWidth
              variant="contained"
              startIcon={<IconFileTypeXls />}
            >
              Bank Copy
            </Button>
          </Grid>
          {/* Employee Select */}
          <Grid size={{ xs: 12, md: 12, lg: 12 }}>
            <Autocomplete
              size="small"
              multiple
              fullWidth
              disableCloseOnSelect
              options={[{ id: '__ALL__', name: 'Select All' }, ...(employees || [])]}
              getOptionLabel={(option) => option.name}
              value={employees.filter((emp) => (selectedEmployees || []).includes(emp.id))}
              onChange={(e, newValue) => {
                if (newValue.some((opt) => opt.id === '__ALL__')) {
                  if ((selectedEmployees || []).length === employees.length) {
                    setSelectedEmployees([]); // clear all
                  } else {
                    setSelectedEmployees(employees.map((emp) => emp.id)); // select all
                  }
                } else {
                  setSelectedEmployees(newValue.map((emp) => emp.id));
                }
              }}
              filterSelectedOptions
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Select Employee(s)"
                  aria-label="employees-select"
                />
              )}
            />
          </Grid>
        </>
      ) : (
        <Grid size={{ xs: 6, md: 6, lg: 6 }}>
          <Button
            startIcon={<DownloadingTwoTone />}
            sx={{ height: '100%' }}
            variant="contained"
            fullWidth
            onClick={handleDownload}
          >
            Download PDF
          </Button>
        </Grid>
      )}

      {/* Payslip Data Section */}
      {loadingPayRoles ? (
        <Grid size={{ xs: 12 }}>
          <Stack alignItems="center" justifyContent="center" mt={4}>
            <CircularProgress />
          </Stack>
        </Grid>
      ) : Array.isArray(payRoleData) && payRoleData.length > 0 ? (
        Boolean(Number(is_view)) ? (
          <Grid size={{ xs: 12 }}>
            {/* Payslip Data Preview Table */}
            <PayslipTable data={payRoleData} branch={branch} />
          </Grid>
        ) : (
          <Grid size={{ xs: 12 }}>
            {/* Payslip Preview */}
            <PayslipDownload payslip={payRoleData[0]} branch={branch} />
          </Grid>
        )
      ) : (
        <NoDataFound />
      )}

    </Grid>
  );
}

export default PayslipPage;

const NoDataFound = () => (
  <Grid size={{ xs: 12, md: 12, lg: 12 }}>
    <Stack alignItems={'center'} justifyContent={'center'}>
      <img src={NoData} alt="No Data" width={350} />
      <Typography variant="h1" color="initial">
        No Record Found.
      </Typography>
      <Typography variant="body2" color="initial">
        Try changing the month.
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
