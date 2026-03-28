import {
  Paper,
  TableContainer,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
  Button,
  Checkbox,
  Modal,
  Fade,
  Box,
  Backdrop,
  Grid2 as Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Stack,
  CircularProgress,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import CustomCheckbox from '../../../../../../../../forms/theme-elements/CustomCheckbox';
import { useNavigate, useParams } from 'react-router';
import { hitApi } from '../../../../../../../../../api/apiCall';
import { IconCoins } from '@tabler/icons';
import { formatCurrency } from '../../../../../../../../../utils/currency-formatter/currencyFormater';
import { Close, Delete, Edit, List } from '@mui/icons-material';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';
import { axiosInstance } from '../../../../../../../../../api/apiInstance';

const mId = 11;
const sId = 5;

const style = {
  // position: 'absolute',
  // top: '50%',
  // left: '50%',
  // transform: 'translate(-50%, -50%)',
  // width: 'fit-content',
  // width: '1080px',
  // bgcolor: 'background.paper',
  // border: '2px solid #000',
  // boxShadow: 24,
  // p: 4,
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '90%', sm: '80%', md: '70%', lg: '60%' }, // responsive width
  maxHeight: '90vh', // keep it within viewport
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: { xs: 2, sm: 3, md: 4 }, // responsive padding
  overflowY: 'auto', // scroll if content is tall
};

const styleForEditModal = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 3,
};

const styleForDeleteModal = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 3,
};

function Invoice({ studentData, toggleTab }) {
  const { sid, eid } = useParams();
  const navigate = useNavigate();
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedPaymentDate, setSelectedPaymentDate] = useState(
    new Date().toISOString().split('T')[0],
  );
  const [selectedPaymentMode, setSelectedPaymentMode] = useState('1');
  const [fetchedPaymentMode, setFetchedPaymentMode] = useState([]);
  const [remarks, setRemarks] = useState('');
  const [remarksForDelete, setRemarksForDelete] = useState('');
  const [feesModal, setFeesModal] = useState(false);
  const [fetchedAllocatedFeeData, setFetchedAllocatedFeeData] = useState([]);
  const [errors, setErrors] = useState({});
  const [reload, setReload] = useState(false);
  const [selectedRowForEdit, setSelectedRowForEdit] = useState(null);
  const [selectedRowForDelete, setSelectedRowForDelete] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [fetchedFeeTypelist, setFetchedFeeTypelist] = useState([]);
  const [fetchedAccDetailslist, setFetchedAccDetailslist] = useState([]);
  const [disableCollectPaymentButton, setDisableCollectPaymentButton] = useState(false);
  const [isEditDisabled, setIsEditDisabled] = useState(false);
  const [isDeleteDisabled, setIsDeleteDisabled] = useState(false);

  const [access, setAccess] = useState({});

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

  // Getting Basic Details
  useEffect(() => {
    async function fetchBasicDetails(stdId, bid, sid) {
      const fd = new FormData();
      fd.append('studentId', stdId);
      fd.append('branch', bid);
      fd.append('session', sid);
      const res = await hitApi(
        'studentAccounting/feeAllocation',
        'getAllocatedFeeDetailsForParticularStudent',
        fd,
      );
      console.log(res);

      if (res.success) {
        setFetchedAllocatedFeeData(res.data);
      } else {
        setFetchedAllocatedFeeData(res.data);
      }
    }
    sid &&
      studentData?.branch_id &&
      studentData?.session_id &&
      fetchBasicDetails(sid, studentData?.branch_id, studentData?.session_id);
  }, [sid, studentData?.branch_id, studentData?.session_id, reload]);

  const handleRowSelection = (row) => {
    setSelectedRows((prevSelected) => {
      const isAlreadySelected = prevSelected.some((selected) => selected.uniqueId === row.uniqueId);
      if (isAlreadySelected) {
        // Remove if unchecked
        return prevSelected?.filter((selected) => selected.uniqueId !== row.uniqueId);
      } else {
        // Add with updated payableAmount
        return [
          ...prevSelected,
          {
            ...row,
            enteredAmt: row.balance_amount,
            // enteredDisc: row.discountAtPayment,
            enteredDisc: '0',
          },
        ];
      }
    });
  };

  // Handle "Select All" functionality
  const handleSelectAll = () => {
    const selectableRows = fetchedAllocatedFeeData
      ?.filter(
        (allocFee) =>
          Number(allocFee?.allocated_amount) -
            (Number(allocFee?.total_paid) + Number(allocFee?.discountAtPayment)) !==
          0,
      )
      .map((row) => ({
        ...row,
        enteredAmt: row.balance_amount,
        // enteredDisc: row.discountAtPayment,
        enteredDisc: '0',
      }));

    if (selectedRows.length === selectableRows.length) {
      setSelectedRows([]); // Deselect all if already selected
    } else {
      setSelectedRows(selectableRows); // Select only those that have a balance due
    }
  };

  // Update State
  const handleInputChange = (uniqueId, field, value) => {
    setSelectedRows((prevSelectedRows) =>
      prevSelectedRows.map((row) => {
        if (row.uniqueId === uniqueId) {
          const updatedRow = { ...row, [field]: value };
          validateEntryAmount(updatedRow); // Validate the row
          return updatedRow;
        }
        return row;
      }),
    );
  };

  async function handleCollectFees() {
    setDisableCollectPaymentButton(true);
    const fd = new FormData();
    fd.append('date', selectedPaymentDate);
    fd.append('payVia', selectedPaymentMode);
    fd.append('remark', remarks || null);
    fd.append('studentId', sid);
    fd.append('roll', studentData?.roll);
    fd.append('branch', studentData?.branch_id);
    selectedRows.forEach((ele) => {
      fd.append('allocationId[]', ele?.allocation_id);
      fd.append('feesType[]', ele?.fee_type_id);
      fd.append('amount[]', ele?.enteredAmt);
      fd.append('discount[]', ele?.enteredDisc);
    });
    fd.append('programType', 'collectFees');
    fd.append('authToken', localStorage.getItem('authToken') || null);
    fd.append('session', localStorage.getItem('sessionId') || null);
    fd.append('centerBranch', localStorage.getItem('currentBranchId') || null);

    fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('studentAccounting/collect_fees', 'collectFees', fd);

    // const res = await hitApi('studentAccounting/collect_fees_backup', 'collectFees', fd);

    console.log(res);

    if (res.success) {
      setDisableCollectPaymentButton(false);
      setReload((prev) => !prev);
      toast.success(res.message);
      setSelectedRows([]);
      setFeesModal(false);
      toggleTab('3');
      // navigate(
      //   '/admission/student-profile/download-receit/' +
      //     res?.data?.studentId +
      //     '/' +
      //     res?.data?.receiptNo,
      // );
    } else {
      setDisableCollectPaymentButton(false);
      res.message?.map((ele) => toast.error(ele));
      setSelectedRows([]);
      setFeesModal(false);
    }
  }

  // retrurns status when: If paid === 0  Un Paid; If paid = allocated = Full Paid; else Partly Paid
  function getStatus(totalAllocatedFees, totalPaidFees, totalDiscountsAtPayment) {
    const status =
      Number(totalPaidFees) === 0
        ? 'Unpaid'
        : Number(totalPaidFees) + Number(totalDiscountsAtPayment) === Number(totalAllocatedFees)
        ? 'Full Paid'
        : 'Partly Paid';
    return status;
  }

  // Check for input size
  const sizeSixOrFour = selectedPaymentMode === '1' ? 6 : 4;

  // Error message for inputs
  const validateEntryAmount = (row) => {
    const toBePaid = Number(row.balance_amount);
    const amtEntered = Number(row.enteredAmt) + Number(row.enteredDisc);
    setErrors((prevErrors) => ({
      ...prevErrors,
      [row.uniqueId]:
        amtEntered > toBePaid ? `Max payable is ${toBePaid}, but entered ${amtEntered}` : null,
    }));
  };

  const isSubmitDisabled = Object.values(errors).some((error) => error !== null);

  useEffect(() => {
    async function fetPaymentDetails() {
      const res = await hitApi(
        'settings/payment_types',
        'getPaymentTypeDetailsForList',
        new FormData(),
      );

      setFetchedPaymentMode(res.data);
    }
    fetPaymentDetails();
    async function getFeesTypeAndAccount(branchId) {
      const fd = new FormData();
      fd.append('branch', branchId);
      const res1 = await hitApi('studentAccounting/feesType', 'getFeesTypeOnChangeOfBranch', fd);
      const res2 = await hitApi(
        'officeAccounting/accounts',
        'getAccountsDetailsOnChangeOfBranch',
        fd,
      );

      if (res1.success) setFetchedFeeTypelist(res1.data);
      if (res2.success) setFetchedAccDetailslist(res2.data);
    }
    studentData?.branch_id && getFeesTypeAndAccount(studentData?.branch_id);
  }, [studentData?.branch_id]);

  async function handleUpdateFees(e) {
    setIsEditDisabled(true);
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await hitApi('studentAccounting/collect_fees', 'updateAllocatedFee', fd);
    if (res.success) {
      toast.success(res.message);
      setReload((prev) => !prev);
      setShowEditModal(false);
      setSelectedRowForEdit(null);
      setIsEditDisabled(false);
    } else {
      toast.error(res.message);
      setReload((prev) => !prev);
      setIsEditDisabled(false);
    }
  }

  async function handleDeleteFees(e) {
    setIsDeleteDisabled(true);
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await hitApi('studentAccounting/collect_fees', 'deleteFeesType', fd);
    if (res.success) {
      setRemarksForDelete('');
      setReload((prev) => !prev);
      toast.success(res.message);
      setShowDeleteModal(false);
      setSelectedRowForDelete(null);
      setIsDeleteDisabled(false);
    } else {
      setReload((prev) => !prev);
      toast.error(res.message);
      setIsDeleteDisabled(false);
    }
  }

  return (
    <>
      <TableContainer
        component={Paper}
        sx={{ maxHeight: '85vh', overflowY: 'auto', overflowX: 'auto', scrollbarWidth: 'none' }}
      >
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
          <Table sx={{ whiteSpace: { xs: 'nowrap', md: 'unset' }, position: 'relative' }}>
            {/* Table Head */}
            <TableHead sx={{ position: 'sticky', top: 0, backgroundColor: '#5d87ff', zIndex: 2 }}>
              <TableRow>
                {/* Table Headers */}
                <TableCell padding="checkbox">
                  <CustomCheckbox
                    onChange={handleSelectAll}
                    checked={
                      selectedRows.length ===
                      fetchedAllocatedFeeData?.filter(
                        (ele) =>
                          Number(ele?.allocated_amount) -
                            (Number(ele?.total_paid) + Number(ele?.discountAtPayment)) !==
                          0,
                      ).length
                    }
                  />
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    #
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    Fee Type
                  </Typography>
                </TableCell>

                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    Status
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    Amount
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    Discount
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    Paid
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    Balance
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    Action
                  </Typography>
                </TableCell>
              </TableRow>
            </TableHead>

            {/* Table Body with scrollable rows */}
            <TableBody>
              {fetchedAllocatedFeeData?.map((allocFee, idx) => (
                <TableRow
                  sx={{
                    backgroundColor: idx % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                  }}
                  key={idx}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      disabled={
                        Number(allocFee?.allocated_amount) -
                          (Number(allocFee?.total_paid) + Number(allocFee?.discountAtPayment)) ===
                        0
                      }
                      checked={selectedRows.some(
                        (selected) => selected.uniqueId === allocFee.uniqueId,
                      )}
                      onChange={() => handleRowSelection(allocFee)}
                    />
                  </TableCell>
                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="body1">{idx + 1}</Typography>
                  </TableCell>
                  {/* <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="body1">{allocFee?.fee_type_name}</Typography>
                  </TableCell> */}

                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography
                      variant="body1"
                      sx={{
                        color: allocFee?.fee_type_name?.includes('II PUC') ? 'black' : 'maroon',
                      }}
                    >
                      {allocFee?.fee_type_name}
                    </Typography>
                  </TableCell>

                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography
                      fontSize={12}
                      fontWeight={'bold'}
                      color={
                        getStatus(
                          allocFee?.allocated_amount,
                          allocFee?.total_paid,
                          allocFee?.discountAtPayment,
                        ) === 'Unpaid'
                          ? 'red'
                          : getStatus(
                              allocFee?.allocated_amount,
                              allocFee?.total_paid,
                              allocFee?.discountAtPayment,
                            ) === 'Full Paid'
                          ? 'green'
                          : '#ff7a33'
                      }
                    >
                      {getStatus(
                        allocFee?.allocated_amount,
                        allocFee?.total_paid,
                        allocFee?.discountAtPayment,
                      )}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="body1">
                      {allocFee?.allocated_amount?.split('.')[0]}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                    <Typography variant="body1" color="#000">
                      {
                        // (Number(allocFee?.discountAtPayment) + Number(allocFee?.discountAtAllocation))
                        Number(allocFee?.discountAtPayment)?.toString()?.split('.')[0]
                      }
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body1">{allocFee?.total_paid?.split('.')[0]}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body1">{Number(allocFee?.balance_amount)}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Stack direction={'row'} justifyContent={'center'} alignItems={'center'}>
                      {Number(allocFee?.balance_amount) !== 0 && access?.is_edit === '1' && (
                        <IconButton
                          color="primary"
                          aria-label=""
                          onClick={() => {
                            setSelectedRowForEdit(allocFee);
                            setShowEditModal(true);
                          }}
                        >
                          <Edit />
                        </IconButton>
                      )}
                      {Number(allocFee?.balance_amount) === Number(allocFee?.allocated_amount) &&
                        access?.is_delete === '1' && (
                          <IconButton
                            color="error"
                            aria-label=""
                            onClick={() => {
                              setShowDeleteModal(true);
                              setSelectedRowForDelete(allocFee);
                            }}
                          >
                            <Delete />
                          </IconButton>
                        )}
                      {(Number(allocFee?.balance_amount) !== Number(allocFee?.allocated_amount) &&
                        Number(allocFee?.balance_amount) === 0) ||
                        (access?.is_edit === '0' && access?.is_delete === '0' && '--')}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>

            {/* Table Footer */}
            <TableFooter
              sx={{ position: 'sticky', bottom: 0, backgroundColor: '#5d87ff', zIndex: 2 }}
            >
              <TableRow>
                <TableCell sx={{ p: '0.35rem 0.5rem' }} colSpan={3}>
                  {access?.is_add === '1' && (
                    <Button
                      variant="contained"
                      sx={{ backgroundColor: '#4ec9a4' }}
                      // color='error'
                      onClick={() => setFeesModal(true)}
                      disabled={selectedRows?.length === 0}
                      startIcon={<IconCoins />}
                    >
                      Selected Fee Collect
                    </Button>
                  )}
                </TableCell>
                <TableCell sx={{ p: '0.35rem 0.5rem' }} align="left">
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    Total:
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.35rem 0.5rem' }} align="left">
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    {formatCurrency(
                      fetchedAllocatedFeeData?.reduce(
                        (accu, currItem) => accu + parseFloat(currItem.allocated_amountMain),
                        0,
                      ),
                      'INR',
                    )}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.35rem 0.5rem' }} align="left">
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    {formatCurrency(
                      fetchedAllocatedFeeData?.reduce(
                        (accu, currItem) => accu + parseFloat(currItem.discountAtPayment),
                        0,
                      ),
                      'INR',
                    )}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.35rem 0.5rem' }} align="center">
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    {formatCurrency(
                      fetchedAllocatedFeeData?.reduce(
                        (accu, currItem) => accu + parseFloat(currItem.total_paid),
                        0,
                      ),
                      'INR',
                    )}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.35rem 0.5rem' }} align="center">
                  <Typography variant="body1" fontWeight={600} color="#fff">
                    {formatCurrency(
                      fetchedAllocatedFeeData?.reduce(
                        (accu, currItem) => accu + parseFloat(currItem.balance_amount),
                        0,
                      ),
                      'INR',
                    )}
                  </Typography>
                </TableCell>
                <TableCell sx={{ p: '0.35rem 0.5rem' }} align="center"></TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        )}
      </TableContainer>

      {/* Collect Fees Modal */}
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={feesModal}
        onClose={() => {
          setFeesModal(false);
          setErrors({});
        }}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 500,
          },
        }}
      >
        <Fade in={feesModal}>
          <Box sx={style}>
            <Typography mb={2} id="transition-modal-title" variant="h6" component="h2">
              Collect Fees &nbsp; &nbsp;
              {/* {
                isError?.isWrong &&
                <Typography fontWeight={600} display={'inline-block'} color='error'>
                  ( {`${isError?.feesType} payable amount is ${formatCurrency(isError?.toBePaidAmount, 'INR', 'en-IN')}, but you have entered ${formatCurrency(isError?.enteredAmount, 'INR', 'en-IN')}!`} )
                </Typography>
              } */}
            </Typography>
            <Grid container spacing={2}>
              <>
                <Grid
                  size={{
                    xs: sizeSixOrFour,
                    sm: sizeSixOrFour,
                    md: sizeSixOrFour,
                    lg: sizeSixOrFour,
                    xl: sizeSixOrFour,
                  }}
                >
                  <TextField
                    fullWidth
                    type="date"
                    inputProps={{ min: new Date().toISOString().split('T')[0] }}
                    value={selectedPaymentDate}
                    InputLabelProps={{ shrink: true }}
                    onChange={(e) => setSelectedPaymentDate(e.target.value)}
                    label="Select Date"
                    size="small"
                  />
                </Grid>
                <Grid
                  size={{
                    xs: sizeSixOrFour,
                    sm: sizeSixOrFour,
                    md: sizeSixOrFour,
                    lg: sizeSixOrFour,
                    xl: sizeSixOrFour,
                  }}
                >
                  <FormControl fullWidth>
                    <InputLabel id="paymentLabel">Select Payment Mode</InputLabel>
                    <Select
                      size="small"
                      labelId="paymentLabel"
                      label="Select Payment Mode"
                      value={selectedPaymentMode}
                      onChange={(e) => setSelectedPaymentMode(e.target.value)}
                      name="mode"
                    >
                      {fetchedPaymentMode?.map((mode) => (
                        <MenuItem key={mode.id} value={mode.id}>
                          {mode.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid
                  display={sizeSixOrFour === 6 && 'none'}
                  size={{ xs: 4, sm: 4, md: 4, lg: 4, xl: 4 }}
                >
                  <TextField
                    fullWidth
                    onChange={(e) => setRemarks(e.target.value)}
                    label="Select UTR / Transaction Details *"
                  />
                </Grid>
              </>
              {/* Table */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <TableContainer
                  component={Paper}
                  sx={{
                    maxHeight: '50vh',
                    overflowY: 'auto',
                    scrollbarWidth: 'none',
                    overflowX: 'auto',
                  }}
                >
                  <Table
                    sx={{
                      whiteSpace: { xs: 'nowrap', md: 'unset' },
                      position: 'relative',
                      minWidth: 500,
                    }}
                  >
                    {/* Table Head */}
                    <TableHead
                      sx={{ position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 2 }}
                    >
                      <TableRow>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1">Fee Type</Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1">Discount</Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1">Amount</Typography>
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    {/* Table Body */}
                    <TableBody>
                      {selectedRows?.map((ele, idx) => {
                        return (
                          <TableRow key={idx}>
                            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                              <Typography variant="body1">
                                {idx + 1}. &nbsp; {ele?.fee_type_name}
                              </Typography>
                            </TableCell>

                            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                              <TextField
                                size="small"
                                error={!!errors[ele.uniqueId]}
                                helperText={errors[ele.uniqueId]}
                                value={ele?.enteredDisc}
                                onChange={(e) => {
                                  handleInputChange(ele.uniqueId, 'enteredDisc', e.target.value);
                                }}
                                InputProps={{
                                  readOnly: access?.is_edit === '0',
                                }}
                                sx={{
                                  '& .MuiInputBase-input.Mui-disabled, & .MuiInputBase-input[readonly]':
                                    {
                                      backgroundColor: '#f5f5f5',
                                      cursor: 'not-allowed',
                                    },
                                }}
                              />
                            </TableCell>

                            <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                              <Typography variant="body1">
                                <TextField
                                  size="small"
                                  id=""
                                  error={!!errors[ele.uniqueId]}
                                  helperText={errors[ele.uniqueId]}
                                  value={ele?.enteredAmt}
                                  onChange={(e) => {
                                    handleInputChange(ele.uniqueId, 'enteredAmt', e.target.value);
                                  }}
                                  label=""
                                />
                              </Typography>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                    {/* Table Footer */}
                    <TableFooter
                      sx={{ position: 'sticky', bottom: 0, backgroundColor: 'white', zIndex: 2 }}
                    >
                      {/* Row One */}
                      <TableRow>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography textAlign={'end'} variant="h6" fontSize="14px">
                            Total:
                          </Typography>
                        </TableCell>
                        {/* Discount At Payment */}
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1">
                            {formatCurrency(
                              selectedRows?.reduce((accu, curr) => {
                                return accu + Number(curr?.enteredDisc);
                              }, 0),
                              'INR',
                              'en-IN',
                            )}
                          </Typography>
                        </TableCell>
                        {/* Amount */}
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1">
                            {formatCurrency(
                              selectedRows?.reduce((accu, curr) => {
                                return accu + Number(curr.enteredAmt);
                              }, 0),
                              'INR',
                              'en-IN',
                            )}
                          </Typography>
                        </TableCell>
                      </TableRow>
                      {/* Row Two */}
                      <TableRow>
                        <TableCell>
                          <Typography textAlign={'end'} variant="h6" fontSize="14px">
                            Payable Amount:
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1">
                            {formatCurrency(
                              selectedRows?.reduce((accu, curr) => {
                                return accu + (Number(curr?.enteredAmt) || 0);
                              }, 0) -
                                selectedRows?.reduce((accu, curr) => {
                                  return accu + (Number(curr?.enteredDisc) || 0);
                                }, 0),
                              'INR',
                              'en-IN',
                            )}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Button
                            disabled={
                              isSubmitDisabled ||
                              disableCollectPaymentButton ||
                              (sizeSixOrFour !== 6 && remarks === '')
                            } // Disable if there's any error
                            onClick={handleCollectFees}
                            startIcon={<List />}
                            fullWidth
                          >
                            Collect Payment
                          </Button>
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </TableContainer>
              </Grid>
            </Grid>
          </Box>
        </Fade>
      </Modal>

      {/* Edit Fees Modal */}
      <Modal
        open={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedRowForEdit(null);
        }}
        aria-labelledby="parent-modal-title"
        aria-describedby="parent-modal-description"
      >
        <Box sx={styleForEditModal}>
          <Typography variant="h4" id="parent-modal-title" mb={2} className="modal-title">
            {' '}
            Edit Fess Modal{' '}
          </Typography>

          <form onSubmit={handleUpdateFees}>
            <Grid container spacing={3}>
              <input type="hidden" name="gst" value={'0'} />
              <input type="hidden" name="studentId" value={sid} />
              <input type="hidden" name="branch" value={studentData?.branch_id} />
              <input type="hidden" name="session" value={studentData?.section_id} />
              <input type="hidden" name="uniqueId" value={selectedRowForEdit?.uniqueId} />
              <input type="hidden" name="feeTypeId" value={selectedRowForEdit?.fee_type_id} />
              <input type="hidden" name="allocationId" value={selectedRowForEdit?.allocation_id} />
              {/* feeType */}
              <Grid item size={{ sx: 6, md: 6, lg: 6, xl: 6 }}>
                <TextField
                  select
                  fullWidth
                  name="feesType"
                  label="Fees Head *"
                  defaultValue={selectedRowForEdit?.fee_type_id}
                >
                  {fetchedFeeTypelist?.map((ele, idx) => {
                    return (
                      <MenuItem key={idx} value={ele?.value}>
                        {ele?.label}
                      </MenuItem>
                    );
                  })}
                </TextField>
              </Grid>
              {/* Account */}
              <Grid item size={{ sx: 6, md: 6, lg: 6, xl: 6 }}>
                <TextField
                  select
                  fullWidth
                  name="account_id"
                  label="Fees Account *"
                  value={selectedRowForEdit?.account_id}
                  onChange={(e) =>
                    setSelectedRowForEdit((prev) => ({
                      ...prev,
                      account_id: e.target.value,
                    }))
                  }
                >
                  {fetchedAccDetailslist?.map((ele, idx) => {
                    return (
                      <MenuItem key={idx} value={ele.id}>
                        {ele.name}
                      </MenuItem>
                    );
                  })}
                </TextField>
              </Grid>
              {/* Amount */}
              <Grid item size={{ sx: 6, md: 6, lg: 6, xl: 6 }}>
                <TextField
                  fullWidth
                  name="amount"
                  label="Amount *"
                  type="number"
                  inputMode="numeric"
                  value={selectedRowForEdit?.allocated_amount}
                  onChange={(e) =>
                    setSelectedRowForEdit((prev) => ({
                      ...prev,
                      allocated_amount: e.target.value,
                    }))
                  }
                />
              </Grid>
              {/* Discount */}
              <Grid item size={{ sx: 6, md: 6, lg: 6, xl: 6 }}>
                <TextField
                  fullWidth
                  name="discount"
                  label="Discount *"
                  type="number"
                  inputMode="numeric"
                  onChange={(e) =>
                    setSelectedRowForEdit((prev) => ({
                      ...prev,
                      discountAtPayment: e.target.value,
                    }))
                  }
                  value={selectedRowForEdit?.discountAtPayment}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              {/* Due Date */}
              <Grid item size={{ sx: 6, md: 6, lg: 6, xl: 6 }}>
                <TextField
                  fullWidth
                  name="dueDate"
                  label="Due Date *"
                  type="date"
                  value={selectedRowForEdit?.due_date}
                  onChange={(e) =>
                    setSelectedRowForEdit((prev) => ({
                      ...prev,
                      due_date: e.target.value,
                    }))
                  }
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              {/* Submit Button */}
              <Grid item size={{ sx: 6, md: 6, lg: 6, xl: 6 }}>
                <Button
                  disabled={isEditDisabled}
                  type="submit"
                  fullWidth
                  sx={{ height: '100%' }}
                  startIcon={isEditDisabled ? <CircularProgress size={16} /> : <Edit />}
                >
                  {isEditDisabled ? 'Updating...' : 'Update Fees'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>

      {/* Delete Fees Modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => {
          setRemarksForDelete('');
          setShowDeleteModal(false);
          setSelectedRowForDelete(null);
        }}
        aria-labelledby="parent-modal-title"
        aria-describedby="parent-modal-description"
      >
        <Box sx={styleForDeleteModal}>
          <Typography variant="h4" color="error" className="modal-title">
            Confirm Delete!
          </Typography>
          <Typography variant="body1" color="error">
            Are you sure that you want to delete this record?
          </Typography>
          <Typography variant="body2" color="error">
            Records once deleted cannot be retrived.
          </Typography>
          <form onSubmit={handleDeleteFees}>
            <TextField
              value={remarksForDelete}
              onChange={(e) => setRemarksForDelete(e.target.value)}
              margin="normal"
              name="message"
              label="Message"
              fullWidth
            />
            <input type="hidden" name="uniqueId" value={selectedRowForDelete?.uniqueId} />
            <input type="hidden" name="feeTypeId" value={selectedRowForDelete?.fee_type_id} />
            <input type="hidden" name="allocationId" value={selectedRowForDelete?.allocation_id} />
            <input type="hidden" name="session" value={studentData?.session_id} />
            <input type="hidden" name="branch" value={studentData?.branch_id} />
            <input type="hidden" name="studentId" value={sid} />
            <Stack justifyContent={'end'} spacing={2} mt={2} direction={'row'}>
              <Button
                disabled={isDeleteDisabled}
                onClick={() => {
                  setRemarksForDelete('');
                  setShowDeleteModal(false);
                  setSelectedRowForDelete(null);
                }}
                startIcon={<Close />}
                color="primary"
              >
                Close
              </Button>
              <Button
                disabled={remarksForDelete === '' || isDeleteDisabled}
                type="submit"
                startIcon={isDeleteDisabled ? <CircularProgress /> : <Delete />}
                color="error"
              >
                {isDeleteDisabled ? 'Deleting...' : 'Delete'}
              </Button>
            </Stack>
          </form>
        </Box>
      </Modal>
    </>
  );
}

export default Invoice;
