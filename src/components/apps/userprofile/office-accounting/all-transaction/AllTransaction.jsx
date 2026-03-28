import {
  Box,
  Grid2 as Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Modal,
  Fade,
  Typography,
  Button,
  Stack,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { hitApi } from '../../../../../api/apiCall';
import { formatCurrency } from '../../../../../utils/currency-formatter/currencyFormater';
import { useNavigate } from 'react-router';
import { Add, Collections, TimerSharp } from '@mui/icons-material';
import { IconEye } from '@tabler/icons';
import accessDenied from 'src/assets/access-denied.png';

const mId = 12;
const sId = 4;

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '600px',
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

function AllTransaction() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [showAttachment, setShowAttachment] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [branchId] = useState(localStorage.getItem('currentBranchId'));

  const [access, setAccess] = useState({});
  // console.log(access);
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

  useEffect(() => {
    async function getTransaction(bid) {
      const fd = new FormData();
      fd.append('branch', bid);
      const res = await hitApi('officeAccounting/allTransaction', 'getAllTransaction', fd);

      if (res.success) {
        setTransactions(res.data);
      } else {
        setTransactions([]);
      }
    }
    getTransaction(branchId);
  }, [branchId]);
  return (
    <>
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
        <Grid container spacing={3}>
          <Box sx={{ overflowX: 'auto', width: '100%' }}>
            <TableContainer
              component={Paper}
              sx={{ maxHeight: '60vh', overflowY: 'auto', scrollbarWidth: 'none' }}
            >
              <Table sx={{ width: '1400px', position: 'relative' }}>
                {' '}
                {/* ✅ Prevent column shrinking */}
                {/* Table Head */}
                <TableHead sx={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 2 }}>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Sl No.
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Branch
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Account Name
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Type
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Voucher Head
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Ref No
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Description
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Paid via.,
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Amount
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Debited
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Credited
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Date
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      File
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions?.map((ele, idx) => {
                    return (
                      <TableRow
                        sx={{
                          '&:hover': {
                            backgroundColor: '#e0f7fa',
                          },
                        }}
                        key={idx}
                      >
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {idx + 1}{' '}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {ele?.branchName}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {ele?.accountName}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {ele?.type === 'expense' ? 'Expense' : 'Deposit'}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {ele?.voucherName}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {ele?.ref ? ele?.ref : 'NA'}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {ele?.description ? ele?.description : 'NA'}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {ele?.paymentVia}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {formatCurrency(ele?.amount, 'INR', 'en-IN')}
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                          {ele?.type === 'expense' ? '✅' : '❌'}
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                          {ele?.type === 'expense' ? '❌' : '✅'}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {ele?.date?.split('-').reverse().join('-')}
                        </TableCell>
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          <IconButton
                            color={ele?.attachments ? 'primary' : 'error'}
                            aria-label=""
                            onClick={() => {
                              setShowAttachment(true);
                              setAttachment(ele?.attachments);
                            }}
                          >
                            <IconEye />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          {attachment && (
            <Modal
              open={showAttachment}
              onClose={() => {
                setShowAttachment(false);
              }}
              closeAfterTransition
            >
              <Fade in={showAttachment}>
                <Box sx={style}>
                  <Typography id="spring-modal-title" mb={2} variant="h4">
                    Attachment
                  </Typography>
                  <Grid container spacing={3}>
                    <Box src={attachment} width={500} component={'img'}></Box>
                    {/* Create Button */}
                    <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }} textAlign="end">
                      <Button
                        onClick={() => {
                          setShowAttachment(false);
                        }}
                        variant="contained"
                      >
                        Close
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              </Fade>
            </Modal>
          )}
        </Grid>
      )}
    </>
  );
}

export default AllTransaction;
