import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { FilterAlt, PictureAsPdf, TableView } from '@mui/icons-material';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import useGetStaffAttendanceReport from './useGetStaffAttendanceReport';
import useFetchRoles from './useFetchRoles';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import Breadcrumb from '../../../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '../../../../../../api/apiCall';
import usePermissionForEmpAttRep from './usePermissionForEmpAttRep';

// Create a new Date object for the current date.
const today = new Date();

// Get the year from the date object.
const year = today.getFullYear();

// Get the month from the date object (0-11) and add 1.
// Then, use padStart to ensure it's always two digits (e.g., '01', '02').
const month = String(today.getMonth() + 1).padStart(2, '0');

// Combine the year and month to get the YYYY-MM format.
const currentMonth = `${year}-${month}`;

const attendanceStatus = {
  P: { label: 'P', color: 'success' }, // green
  A: { label: 'A', color: 'error' }, // red
  L: { label: 'L', color: 'warning' }, // orange
  H: { label: 'H', color: 'info' }, // blue
};

function AttendanceReportsPage() {
  const [fetchedReport, setFetchedReport] = useState([]);
  const { staffAttErr, loadingStaffAtt, staffAtt, dateKeys, monthLabel, getStaffAttendanceReport } =
    useGetStaffAttendanceReport();
  const { roleData, loadingRoles, errorRoles } = useFetchRoles();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedRole, setSelectedRole] = useState('3');
  const { access, loadingPermission } = usePermissionForEmpAttRep();

  const downloadPDF = () => {
    const doc = new jsPDF('landscape');
    doc.setFontSize(10);
    doc.text('Attendance Report', 140, 10, { align: 'center' });

    autoTable(doc, {
      styles: { fontSize: 8 },
      headStyles: { fontSize: 9 },
      head: [
        [
          {
            content: monthLabel,
            colSpan: dateKeys.length + 7,
            styles: { halign: 'center', fillColor: '#5d87ff', fontStyle: 'bold', fontSize: 10 },
          },
        ],
        [
          { content: '#', styles: { fillColor: '#5d87ff', fontSize: 9 } },
          { content: 'Name', styles: { fillColor: '#5d87ff', fontStyle: 'bold', fontSize: 9 } },
          ...dateKeys.map((d) => ({
            content: new Date(d).getDate().toString(),
            styles: { halign: 'center', fillColor: '#5d87ff', fontSize: 9 },
          })),
          { content: 'P', styles: { fillColor: '#5d87ff', fontSize: 9 } },
          { content: 'A', styles: { fillColor: '#5d87ff', fontSize: 9 } },
          { content: 'L', styles: { fillColor: '#5d87ff', fontSize: 9 } },
          { content: 'H', styles: { fillColor: '#5d87ff', fontSize: 9 } },
          { content: 'T', styles: { fillColor: '#5d87ff', fontSize: 9 } },
        ],
      ],
      body: staffAtt.map((row, i) => [
        i + 1,
        { content: row.name, styles: { fontStyle: 'bold' } },
        ...dateKeys.map((d) => row.attendance[d] || ''),
        row.totalPresent,
        row.totalAbsent,
        row.totalLate,
        row.totalHalfDay,
        row.totalDays,
      ]),
    });

    doc.save(`${getFileName()}.pdf`);
  };

  const downloadExcel = () => {
    const wb = XLSX.utils.book_new();
    const wsData = [];

    // Month header row
    wsData.push([monthLabel]);

    // Column headers
    const headers = [
      '#',
      'Name',
      ...dateKeys.map((d) => new Date(d).getDate()),
      'P',
      'A',
      'L',
      'H',
      'T',
    ];
    wsData.push(headers);

    // Body rows
    staffAtt.forEach((row, i) => {
      wsData.push([
        i + 1,
        row.name,
        ...dateKeys.map((d) => row.attendance[d] || ''),
        row.totalPresent,
        row.totalAbsent,
        row.totalLate,
        row.totalHalfDay,
        row.totalDays,
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Apply basic styling (bold headers, color attendance cells)
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
        if (!ws[cellAddress]) continue;

        ws[cellAddress].s = {
          font: { bold: R === 1 || R === 0 },
          alignment: { horizontal: 'center', vertical: 'center' },
          fill: R === 0 ? { fgColor: { rgb: '5D87FF' } } : undefined,
        };

        // Color attendance cells
        if (R > 1 && C >= 2 && C < 2 + dateKeys.length) {
          const status = ws[cellAddress].v;
          const colorMap = { P: 'C6EFCE', A: 'FFC7CE', L: 'FFEB9C', H: 'BDD7EE' };
          ws[cellAddress].s.fill = { fgColor: { rgb: colorMap[status] || 'FFFFFF' } };
        }
      }
    }

    XLSX.utils.book_append_sheet(wb, ws, `${getFileName()}.xlsx`);
    XLSX.writeFile(wb, `${getFileName()}.xlsx`);
  };

  useEffect(() => {
    getStaffAttendanceReport(selectedMonth, null, selectedRole);
  }, [selectedMonth, selectedRole]);

  const getFileName = () => {
    const [year, month] = selectedMonth.split('-'); // "YYYY-MM"
    const roleName = roleData?.find((r) => r.id === selectedRole)?.name || 'Role';
    return `${roleName}-${month}-${year}`;
  };
  console.log(access);

  if (loadingRoles || loadingStaffAtt) {
    return <LoadingSpinner />;
  }

  if (!Boolean(Number(access?.is_view))) {
    return <AccessDenied />;
  }

  return (
    <Grid container spacing={2}>
      <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
        <Breadcrumb
          title="Employees Attendance Report"
          subtitle={localStorage.getItem('currentBranchName') || ''}
        >
          <Box>
            <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
          </Box>
        </Breadcrumb>
      </Grid>

      {/* Month */}
      <Grid size={{ xs: 6, md: 6, lg: 6 }}>
        <TextField
          fullWidth
          type="month"
          size="small"
          label="Search..."
          placeholder="Search..."
          value={selectedMonth}
          onChange={(e) => {
            setSelectedMonth(e.target.value);
          }}
          InputLabelProps={{ shrink: true }}
        />
      </Grid>
      {/* Role Select */}
      <Grid size={{ xs: 6, md: 6, lg: 6 }}>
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

      {/* {staffAtt?.length > 0 ? ( */}
      {Array.isArray(staffAtt) && staffAtt.length !== 0 ? (
        <Grid size={{ xs: 12 }}>
          <TableContainer
            id="receipt-table"
            component={Paper}
            sx={{
              maxHeight: '58vh',
              overflowY: 'auto',
              overflowX: 'auto',
              scrollbarWidth: 'none', // Firefox
              '&::-webkit-scrollbar': { display: 'none' }, // Chrome/Safari
            }}
          >
            <Table size="small">
              <TableHead sx={{ background: '#5d87ff' }}>
                <TableRow sx={{ position: 'sticky', top: 0, background: '#5d87ff' }}>
                  <TableCell>
                    <Typography variant="body2" color="#fff" fontWeight={800}>
                      #
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="#fff" fontWeight={800}>
                      Name
                    </Typography>
                    <Typography variant="body2" color="#fff" fontWeight={800}>
                      Mobile
                    </Typography>
                  </TableCell>
                  {dateKeys.map((date) => (
                    <TableCell key={date} align="center">
                      <Typography variant="body2" color="#fff" fontWeight={800}>
                        {date.split('-')[2]} {/* show only day number */}
                      </Typography>
                    </TableCell>
                  ))}
                  <TableCell sx={{ color: 'hotpink', fontWeight: 'bold' }}>
                    <Typography variant="body2" color="#fff" fontWeight={800}>
                      P
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: 'crimson', fontWeight: 'bold' }}>
                    <Typography variant="body2" color="#fff" fontWeight={800}>
                      A
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: 'blue', fontWeight: 'bold' }}>
                    <Typography variant="body2" color="#fff" fontWeight={800}>
                      L
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: 'yellow', fontWeight: 'bold' }}>
                    <Typography variant="body2" color="#fff" fontWeight={800}>
                      H
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="#fff" fontWeight={800}>
                      Total
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {staffAtt.map((row, i) => (
                  <TableRow
                    sx={{
                      backgroundColor: i % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                    }}
                    key={i}
                  >
                    <TableCell>{i + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 1000 }}>
                      {row.name}
                      <br />
                      <small>{row.mobileno}</small>
                    </TableCell>
                    {/* {dateKeys.map((date) => (
                      <TableCell
                        key={date}
                        align="center"
                        sx={{
                          fontWeight: 600,
                          color:
                            row.attendance[date] === 'P'
                              ? 'green'
                              : row.attendance[date] === 'A'
                              ? 'red'
                              : row.attendance[date] === 'L'
                              ? 'orange'
                              : 'blue',
                        }}
                      >
                        {row.attendance[date]}
                      </TableCell>
                    ))} */}
                    {dateKeys.map((date) => {
                      const status = row.attendance[date];
                      return (
                        <TableCell key={date} align="center">
                          {status ? (
                            // <Chip
                            //   label={attendanceStatus[status]?.label || status}
                            //   color={attendanceStatus[status]?.color || 'default'}
                            //   size="small"
                            // />
                            <Typography
                              fontWeight={800}
                              variant="body2"
                              color={attendanceStatus[status]?.color || 'default'}
                            >
                              {attendanceStatus[status]?.label || status}
                            </Typography>
                          ) : (
                            ''
                          )}
                        </TableCell>
                      );
                    })}
                    <TableCell
                      sx={{
                        fontWeight: 800,
                        // color: 'green',
                      }}
                    >
                      {/* {row.totalPresent} */}
                      <Chip label={row.totalPresent} color="success" size="small" />
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 800,
                        // color: 'crimson',
                      }}
                    >
                      {/* {row.totalAbsent} */}
                      <Chip label={row.totalAbsent} color="error" size="small" />
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 800,
                        // color: 'orange',
                      }}
                    >
                      <Chip label={row.totalLate} color="warning" size="small" />
                      {/* {row.totalLate} */}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 800,
                        // color: 'skyblue',
                      }}
                    >
                      <Chip label={row.totalHalfDay} color="info" size="small" />
                      {/* {row.totalHalfDay} */}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontWeight: 800,
                        // color: 'green',
                      }}
                    >
                      {row.totalDays}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box display="flex" justifyContent={'flex-end'} gap={2} mt={2}>
            <Button startIcon={<PictureAsPdf />} variant="text" onClick={downloadPDF}>
              PDF
            </Button>
            <Button startIcon={<TableView />} variant="text" onClick={downloadExcel}>
              Excel
            </Button>
          </Box>
        </Grid>
      ) : (
        <NoDataFound />
      )}
    </Grid>
  );
}

export default AttendanceReportsPage;

const NoDataFound = () => (
  <Grid size={{ xs: 12, md: 12, lg: 12 }}>
    <Stack alignItems={'center'} justifyContent={'center'}>
      <img src={NoData} alt="No Data" width={350} />
      <Typography variant="h1" color="initial">
        No Record Found.
      </Typography>
      <Typography variant="body2" color="initial">
        Try changing the month or role.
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
