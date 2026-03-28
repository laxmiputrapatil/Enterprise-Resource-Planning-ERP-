import {
  Box,
  Button,
  CircularProgress,
  Modal,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import React from 'react';
import useGeneratePayslip from './useGeneratePayslip';
import { Start } from '@mui/icons-material';

function AttOverViewOfSelectedEmpsModal({ open, onClose, data, selectedMonth, addPermission }) {
  const { payslipErr, loadingPayslip, payslip, generatePayslip } = useGeneratePayslip();
  const staffIds = data?.map((emp) => String(emp.staff_id));
  //   console.log(staffIds);

  return (
    <div>
      <Modal
        open={open}
        onClose={onClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            boxShadow: 24,
            borderRadius: 2,
            p: 1,
            minWidth: 300,
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 1,
            }}
          >
            <Typography mb={1} id="modal-modal-title" variant="h6" component="h2">
              Attendance Details
            </Typography>
            <TableContainer
              component={Paper}
              sx={{
                maxHeight: 400, // restrict height
                overflowY: 'auto', // enable vertical scroll
                /* Hide scrollbar for Chrome, Safari and Opera */
                '&::-webkit-scrollbar': {
                  display: 'none',
                },
                /* Hide scrollbar for IE, Edge and Firefox */
                msOverflowStyle: 'none', // IE and Edge
                scrollbarWidth: 'none', // Firefox
              }}
            >
              <Table stickyHeader>
                <TableHead sx={{ bgcolor: '#5D87FF' }}>
                  <TableRow>
                    {[
                      '#',
                      'Staff Details',
                      'Total Working Days',
                      'Present',
                      'Leave',
                      'Holiday',
                      'Absent',
                    ].map((head) => (
                      <TableCell
                        key={head}
                        sx={{
                          bgcolor: '#5D87FF',
                          color: '#fff',
                          fontWeight: 800,
                          top: 0,
                          zIndex: 1, // ensures header stays on top
                        }}
                      >
                        <Typography variant="body2" fontWeight={800} color="#ffffff">
                          {head}
                        </Typography>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data?.map((ele, idx) => (
                    <TableRow
                      sx={{
                        bgcolor: idx % 2 !== 0 ? '#ECF2FF' : '#fff',
                        color: '#fff',
                        fontWeight: 800,
                        top: 0,
                        zIndex: 1, // ensures header stays on top
                      }}
                    >
                      <TableCell>
                        <Typography variant="body2" color="initial">
                          {idx + 1}.
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="initial">
                          {ele.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="initial">
                          {ele.totalDays}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="initial">
                          {ele.totalPresent}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="initial">
                          {ele.totalLate}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="initial">
                          {ele.totalHalfDay}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="initial">
                          {ele.totalAbsent}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
          <Stack direction={'row'} spacing={2}>
            <Button onClick={onClose} fullWidth variant="contained" color="error">
              Cancel
            </Button>
            <Button
              onClick={() => {
                generatePayslip(selectedMonth, staffIds);
              }}
              fullWidth
              variant="contained"
              disabled={loadingPayslip || !Boolean(Number(addPermission))}
              startIcon={loadingPayslip ? <CircularProgress /> : <Start />}
            >
              Generate Payslip
            </Button>
          </Stack>
        </Box>
      </Modal>
    </div>
  );
}

export default AttOverViewOfSelectedEmpsModal;
