import {
  Backdrop,
  Box,
  Button,
  Fade,
  Grid2 as Grid,
  IconButton,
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
  TextField,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { hitApi } from '../../../../../api/apiCall';
import { formatCurrency } from '../../../../../utils/currency-formatter/currencyFormater';
import { Add, Collections, Delete, Edit, Menu } from '@mui/icons-material';
import { Link } from 'react-router';
import toast from 'react-hot-toast';
import { IconEye } from '@tabler/icons';
import accessDenied from 'src/assets/access-denied.png';

const mId = 12;
const sId = 3;

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  // width: 'fit-content',
  width: 'fit-content',
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

function NewExpensePage() {
  const [branchId] = useState(localStorage.getItem('currentBranchId'));
  const [selectedRow, setSelectedRow] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reload, setReload] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [showDocModal, setShowDocModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [fetchedPaymentMode, setFetchedPaymentMode] = useState([]);

  const [access, setAccess] = useState({});
  // console.log(access);
  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      //
      if (res.success) {
        setAccess(res.data[0]);
      } else {
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  useEffect(() => {
    async function getTransaction(bid, query) {
      const fd = new FormData();
      fd.append('branch', bid);
      fd.append('searchTerm', query);
      const res = await hitApi('officeAccounting/expense', 'getExpenseDetails', fd);
      //
      if (res.success) {
        setTransactions(res.data);
      } else {
        setTransactions([]);
      }
    }
    getTransaction(branchId, searchQuery);
  }, [branchId, reload, searchQuery]);

  async function handleDelete(id) {
    const fd = new FormData();
    fd.append('id', id);
    const res = await hitApi('officeAccounting/expense', 'deleteExpense', fd);
    //
    if (res.success) {
      toast.success(res.message);
      setReload((prev) => !prev);
      setShowDeleteModal(false);
    } else {
      toast.success(res.message);
      setReload((prev) => !prev);
      setShowDeleteModal(false);
    }
  }

  useEffect(() => {
    async function fetPaymentDetails() {
      const res = await hitApi(
        'settings/payment_types',
        'getPaymentTypeDetailsForList',
        new FormData(),
      );
      //
      setFetchedPaymentMode(res.data);
    }
    fetPaymentDetails();
  }, []);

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
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <Stack alignItems={'center'} justifyContent={'space-between'} direction={'row'}>
              <TextField onChange={(e) => setSearchQuery(e.target.value)} label="Search..." />
              {access?.is_add === '1' && (
                <Button
                  component={Link}
                  to="/office-accounting/add-new-expense"
                  startIcon={<Add />}
                >
                  Add
                </Button>
              )}
            </Stack>
          </Grid>
          <Box sx={{ overflowX: 'auto', width: '100%' }}>
            <TableContainer
              component={Paper}
              sx={{ maxHeight: '60vh', overflowY: 'auto', width: '100%', scrollbarWidth: 'none' }}
            >
              <Table sx={{ width: '100%', position: 'relative' }}>
                {' '}
                {/* ✅ Prevent column shrinking */}
                {/* Table Head */}
                <TableHead sx={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 2 }}>
                  <TableRow sx={{ backgroundColor: '#5d87ff' }}>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Sl No.
                    </TableCell>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Branch
                    </TableCell>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Account Name
                    </TableCell>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Voucher Head
                    </TableCell>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Ref No
                    </TableCell>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Description
                    </TableCell>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Paid via.,
                    </TableCell>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Amount
                    </TableCell>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Date
                    </TableCell>
                    <TableCell
                      align="left"
                      sx={{ fontWeight: 'bold', color: '#fff', width: '10%' }}
                    >
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions?.map((ele, idx) => {
                    return (
                      <TableRow
                        sx={{
                          '&:hover': {
                            backgroundColor: '#edf3ff',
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
                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          {ele?.date?.split('-').reverse().join('-')}
                        </TableCell>

                        <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                          <Stack direction={'row'}>
                            <IconButton
                              color="primary"
                              aria-label=""
                              onClick={() => {
                                setSelectedDoc(ele.attachments);
                                setShowDocModal(true);
                              }}
                            >
                              <IconEye />
                            </IconButton>
                            {access?.is_edit === '1' && (
                              <IconButton
                                color="primary"
                                aria-label=""
                                component={Link}
                                to={'/office-accounting/edit-new-expense/' + ele?.id}
                                onClick={() => {}}
                              >
                                <Edit />
                              </IconButton>
                            )}
                            {access?.is_delete === '1' && (
                              <IconButton
                                color="error"
                                aria-label=""
                                onClick={() => {
                                  setSelectedRow(ele.id);
                                  setShowDeleteModal(true);
                                }}
                              >
                                <Delete />
                              </IconButton>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
                <TableFooter
                  sx={{ position: 'sticky', bottom: 0, backgroundColor: 'white', zIndex: 2 }}
                >
                  <TableCell colSpan={6}></TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#000' }}>Total:</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#000' }}>
                    {formatCurrency(
                      transactions?.reduce((accu, curr) => {
                        return accu + Number(curr?.amount);
                      }, 0),
                      'INR',
                      'en-IN',
                    )}
                  </TableCell>
                  <TableCell colSpan={2}></TableCell>
                </TableFooter>
              </Table>
            </TableContainer>
          </Box>

          {/* Doc Modal */}
          <Modal
            aria-labelledby="doc-modal-title"
            aria-describedby="doc-modal-description"
            open={showDocModal}
            onClose={() => {
              setSelectedDoc(null);
              setShowDocModal(false);
            }}
          >
            <Box sx={style}>
              <Typography color="error" mb={2} id="doc-modal-title" variant="h6" component="h2">
                {selectedDoc ? (
                  selectedDoc.startsWith('data:image/') ? (
                    <img
                      src={selectedDoc}
                      alt="Preview"
                      style={{ maxWidth: '100%', maxHeight: '500px' }}
                    />
                  ) : selectedDoc.startsWith('data:application/pdf') ? (
                    <iframe
                      src={selectedDoc}
                      width="100%"
                      height="500px"
                      style={{ border: 'none' }}
                    ></iframe>
                  ) : (
                    <Typography variant="body1">Unsupported file format.</Typography>
                  )
                ) : (
                  <Typography variant="body1">No document selected.</Typography>
                )}
              </Typography>
            </Box>
          </Modal>

          {/* Delete Modal */}
          <Modal
            aria-labelledby="transition-modal-title"
            aria-describedby="transition-modal-description"
            open={showDeleteModal}
            onClose={() => {
              setShowDeleteModal(false);
            }}
            closeAfterTransition
            slots={{ backdrop: Backdrop }}
            slotProps={{
              backdrop: {
                timeout: 500,
              },
            }}
          >
            <Fade in={showDeleteModal}>
              <Box sx={style}>
                <Typography
                  color="error"
                  mb={2}
                  id="transition-modal-title"
                  variant="h6"
                  component="h2"
                >
                  Delete Data!
                </Typography>
                <Typography
                  color="error"
                  mb={2}
                  id="transition-modal-title"
                  variant="p"
                  component="p"
                >
                  Are you sure to delete the selected row?
                  <br />
                  Once the data is deleted, cannot be retrived.
                </Typography>
                <Stack>
                  <Button
                    onClick={() => {
                      handleDelete(selectedRow);
                    }}
                    color="error"
                    startIcon={<Delete />}
                  >
                    Delete
                  </Button>
                </Stack>
              </Box>
            </Fade>
          </Modal>
        </Grid>
      )}
    </>
  );
}

export default NewExpensePage;
