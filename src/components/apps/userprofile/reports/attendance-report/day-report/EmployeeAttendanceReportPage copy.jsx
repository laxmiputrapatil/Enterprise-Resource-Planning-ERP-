import React from 'react';
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Paper,
  Typography,
  Grid2 as Grid,
} from '@mui/material';

// Example data (array of staff objects)
const data = [
  {
    name: 'SRI.ASHOK KABA',
    mobileno: '9611106647',
    attendance: {
      '2025-09-01': 'P',
      '2025-09-02': 'A',
      '2025-09-03': 'H',
      '2025-09-04': 'H',
      '2025-09-05': 'H',
      '2025-09-06': 'L',
      '2025-09-07': 'H',
      '2025-09-08': 'A',
      '2025-09-09': 'P',
      '2025-09-10': 'P',
      '2025-09-11': 'P',
      '2025-09-12': 'H',
      '2025-09-13': 'H',
      '2025-09-14': 'L',
      '2025-09-15': 'L',
      '2025-09-16': 'A',
      '2025-09-17': 'A',
      '2025-09-18': 'H',
      '2025-09-19': 'H',
      '2025-09-20': 'H',
      '2025-09-21': 'L',
      '2025-09-22': 'A',
      '2025-09-23': 'P',
      '2025-09-24': 'P',
      '2025-09-25': 'L',
      '2025-09-26': 'P',
      '2025-09-27': 'H',
      '2025-09-28': 'P',
      '2025-09-29': 'H',
      '2025-09-30': 'A',
    },
    totalPresent: 8,
    totalAbsent: 6,
    totalLate: 5,
    totalHalfDay: 11,
    totalDays: 30,
    staff_id: '52',
  },
  {
    name: 'SHRI.PAVAN KUMAR',
    mobileno: '9740730879',
    attendance: {
      '2025-09-01': 'L',
      '2025-09-02': 'P',
      '2025-09-03': 'A',
      '2025-09-04': 'A',
      '2025-09-05': 'H',
      '2025-09-06': 'L',
      '2025-09-07': 'H',
      '2025-09-08': 'P',
      '2025-09-09': 'A',
      '2025-09-10': 'H',
      '2025-09-11': 'H',
      '2025-09-12': 'P',
      '2025-09-13': 'P',
      '2025-09-14': 'A',
      '2025-09-15': 'H',
      '2025-09-16': 'H',
      '2025-09-17': 'H',
      '2025-09-18': 'P',
      '2025-09-19': 'L',
      '2025-09-20': 'H',
      '2025-09-21': 'H',
      '2025-09-22': 'L',
      '2025-09-23': 'H',
      '2025-09-24': 'H',
      '2025-09-25': 'H',
      '2025-09-26': 'H',
      '2025-09-27': 'H',
      '2025-09-28': 'L',
      '2025-09-29': 'L',
      '2025-09-30': 'P',
    },
    totalPresent: 6,
    totalAbsent: 4,
    totalLate: 6,
    totalHalfDay: 14,
    totalDays: 30,
    staff_id: '53',
  },
];

export default function EmployeeAttendanceReportPage() {
  // Extract dates (dynamic headers) from first row
  const dateKeys = Object.keys(data[0].attendance);

  return (
    <Grid container spacing={3}>
      <TableContainer
        id="receipt-table"
        component={Paper}
        sx={{
          maxHeight: '55vh',
          overflowY: 'auto',
          overflowX: 'auto',
          scrollbarWidth: 'none', // Firefox
          '&::-webkit-scrollbar': { display: 'none' }, // Chrome/Safari
        }}
      >
        <Table sx={{ minWidth: '100%', whiteSpace: 'nowrap' }}>
          <TableHead sx={{ position: 'sticky', top: 0, backgroundColor: '#fff', zIndex: 2 }}>
            <TableRow sx={{ position: 'sticky', top: 0, background: '#5d87ff' }}>
              <TableCell>
                <Typography variant="body1" color="#fff" fontWeight={800}>
                  #
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body1" color="#fff" fontWeight={800}>
                  Name
                </Typography>
                <Typography variant="body1" color="#fff" fontWeight={800}>
                  Mobile
                </Typography>
              </TableCell>
              {dateKeys.map((date) => (
                <TableCell key={date} align="center">
                  <Typography variant="body1" color="#fff" fontWeight={800}>
                    {date.split('-')[2]} {/* show only day number */}
                  </Typography>
                </TableCell>
              ))}
              <TableCell sx={{ color: 'hotpink', fontWeight: 'bold' }}>
                <Typography variant="body1" color="#fff" fontWeight={800}>
                  P
                </Typography>
              </TableCell>
              <TableCell sx={{ color: 'crimson', fontWeight: 'bold' }}>
                <Typography variant="body1" color="#fff" fontWeight={800}>
                  A
                </Typography>
              </TableCell>
              <TableCell sx={{ color: 'blue', fontWeight: 'bold' }}>
                <Typography variant="body1" color="#fff" fontWeight={800}>
                  L
                </Typography>
              </TableCell>
              <TableCell sx={{ color: 'yellow', fontWeight: 'bold' }}>
                <Typography variant="body1" color="#fff" fontWeight={800}>
                  H
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body1" color="#fff" fontWeight={800}>
                  Total
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {data.map((row, idx) => (
              <TableRow
                sx={{
                  backgroundColor: idx % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                }}
                key={idx}
              >
                <TableCell>
                  <Typography variant="body2" fontWeight={800}>
                    {idx + 1}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={800}>
                    {row.name}
                    <br />
                    <small>{row.mobileno}</small>
                  </Typography>
                </TableCell>
                {dateKeys.map((date) => {
                  const status = row.attendance[date];
                  let color = '';

                  switch (status) {
                    case 'P':
                      color = 'green'; // Present
                      break;
                    case 'A':
                      color = 'red'; // Absent
                      break;
                    case 'L':
                      color = 'orange'; // Late
                      break;
                    case 'H':
                      color = 'blue'; // Half Day / Holiday
                      break;
                    default:
                      color = 'black';
                  }

                  return (
                    <TableCell key={date} align="center">
                      <Typography variant="body2" fontWeight={1000} sx={{ color }}>
                        {status}
                      </Typography>
                    </TableCell>
                  );
                })}

                <TableCell>
                  <Typography variant="body2" fontWeight={800}>
                    {row.totalPresent}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={800}>
                    {row.totalAbsent}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={800}>
                    {row.totalLate}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={800}>
                    {row.totalHalfDay}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={800}>
                    {row.totalDays}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Grid>
  );
}
