import {
  Box,
  Button,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  IconButton,
  Modal,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Add, ArrowBack, Check, Delete, Update } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import toast from 'react-hot-toast';
import { IconTrash } from '@tabler/icons';
import { ArrowDropDownIcon } from '@mui/x-date-pickers';

function EditFeesGroupPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [showFeesTypeModal, setShowFeesTypeModal] = useState(false);
  const [showDeleteFeesTypeModal, setShowDeleteFeesTypeModal] = useState(false);
  const [showGoBackModal, setShowGoBackModal] = useState(false);
  const [groupId, setGroupId] = useState(null);
  const [feeTypeId, setFeeTypeId] = useState(null);
  const [reload, setReload] = useState(false);
  // State variables
  const [rowData, setRowData] = useState({});
  const [selectedBranch, setSelectedBranch] = useState('');
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [feeData, setFeeData] = useState([]);
  const [feeDataForAddFeeType, setFeeDataForAddFeeType] = useState([]);
  const [feeDataForAddFeeTypeUnique, setFeeDataForAddFeeTypeUnique] = useState([]);
  const [fetchedFeeTypelist, setFetchedFeeTypelist] = useState([]);
  const [fetchedAccDetailslist, setFetchedAccDetailslist] = useState([]);

  // console.log(groupId, feeTypeId);
  // console.log(feeData);

  // Fetch initial row data
  useEffect(() => {
    async function getRowData(id) {
      const fd = new FormData();
      fd.append('id', id);
      const res = await hitApi('studentAccounting/feesGroup', 'getDetailsForUpdate', fd);
      //

      if (res.success) {
        setRowData(res);
        setSelectedBranch(res.branch_id);
        setGroupName(res.groupName);
        setDescription(res.description);
        setFeeData(
          res.data.map((fee) => ({
            rowId: fee.id,
            feesType: fee.fee_type_id,
            account_id: fee.account_id,
            amount: fee.amount,
            // gst: fee.gst || 0,
            gst: '',
            discount: fee.discount || 0,
            dueDate: fee.due_date || '',
            total: fee.withGst || fee.amount,
            feesTypeName: fee.feesTypeName,
            accountName: fee.accountName,
          })),
        );
      } else {
        setShowGoBackModal(true);
      }
    }
    id && getRowData(id);
  }, [id, reload]);

  useEffect(() => {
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

      setFeeDataForAddFeeType(
        res1.data.map((fee) => ({
          feesType: fee.value,
          accountId: '',
          amount: '',
          gst: '',
          total: '',
          selected: false,
        })),
      );
    }
    selectedBranch && getFeesTypeAndAccount(selectedBranch);
  }, [selectedBranch]);

  useEffect(() => {
    if (feeData.length > 0 && feeDataForAddFeeType.length > 0) {
      const differenceArray = (arr1, arr2) => {
        const feesTypeSet1 = new Set(arr1.map((item) => item.feesType));
        const feesTypeSet2 = new Set(arr2.map((item) => item.feesType));

        return [
          ...arr1.filter((item) => !feesTypeSet2.has(item.feesType)),
          ...arr2.filter((item) => !feesTypeSet1.has(item.feesType)),
        ];
      };

      const result = differenceArray(feeData, feeDataForAddFeeType);
      setFeeDataForAddFeeTypeUnique(
        result.map((fee) => ({
          feesType: fee.feesType,
          account_id: '',
          amount: '',
          gst: '0',
          discount: '',
          dueDate: '',
          total: '',
        })),
      );
    }
  }, [feeData, feeDataForAddFeeType]);

  // console.log(feeData, feeDataForAddFeeType);

  const handleInputChange = (index, field, value) => {
    setFeeData((prevFeeData) => {
      const updatedFeeData = [...prevFeeData];
      updatedFeeData[index] = { ...updatedFeeData[index], [field]: value };

      if (field === 'amount' || field === 'discount') {
        const amount = parseFloat(updatedFeeData[index].amount) || 0;
        const discount = parseFloat(updatedFeeData[index].discount) || 0;
        updatedFeeData[index].total = (amount - discount).toFixed(2);
      }

      return updatedFeeData;
    });
  };

  const handleInputChange2 = (index, field, value) => {
    setFeeDataForAddFeeTypeUnique((prevFeeData) => {
      const updatedFeeData = [...prevFeeData];
      updatedFeeData[index] = { ...updatedFeeData[index], [field]: value };

      if (field === 'amount' || field === 'discount') {
        const amount = parseFloat(updatedFeeData[index].amount) || 0;
        const discount = parseFloat(updatedFeeData[index].discount) || 0;
        updatedFeeData[index].total = (amount - discount).toFixed(2);
      }

      return updatedFeeData;
    });
  };

  const handleDeleteRow = async (feesGroupId, rowID) => {
    console.log(feesGroupId, rowID);
    const fd = new FormData();
    fd.append('feesGroupId', feesGroupId);
    fd.append('detailId', rowID);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('studentAccounting/feesGroup', 'deleteFeesTypeInFeesGroup', fd);

    if (res.success) {
      toast.success(res.message);
      setReload((prev) => !prev);
      setShowDeleteFeesTypeModal(false);
    } else {
      toast.error(res.message);
      setReload((prev) => !prev);
      setShowDeleteFeesTypeModal(false);
    }
  };

  async function handleEditFeeGroup(ele) {
    const fd = new FormData();
    fd.append('groupId', id);
    Object.entries(ele).forEach(([key, value]) => {
      fd.append(`${key}[]`, value);
    });
    // fd.forEach((v, k) => {
    //   console.log(k, v);
    // });
    const res = await hitApi('studentAccounting/feesGroup', 'updateSingleRowOfFeesGroup', fd);
    //
    // if (res.success) {
    //     toast.success(res.message);
    //     navigate(-1);
    // }
    if (res.success) {
      setReload((prev) => !prev);
      toast.success(res.message);
      navigate(-1);
    } else {
      res.messages?.forEach((msg) => toast.error(msg));
    }
  }

  async function handleAddFeetypeRow(ele) {
    const fd = new FormData();
    fd.append('groupId', id);
    Object.entries(ele).forEach(([key, value]) => {
      fd.append(`${key}[]`, value);
    });
    // fd.forEach((v, k) => {
    //   console.log(k, v);
    // });
    const res = await hitApi('studentAccounting/feesGroup', 'addMoreFeesTypeInExistingGroup', fd);
    //
    if (res.success) {
      toast.success(res.message);
      setReload((prev) => !prev);
    } else {
      toast.error(res.message);
      setReload((prev) => !prev);
    }
  }

  async function handleEditNameAndDesc(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi(
      'studentAccounting/feesGroup',
      'updateNameAndDescriptionOfFeesGroup',
      fd,
    );
    //
    if (res.success) {
      toast.success(res.message);
      setReload((prev) => !prev);
    } else {
      toast.error(res.message);
      setReload((prev) => !prev);
    }
  }

  return (
    <Grid container spacing={3}>
      <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
        <Stack direction={'row'} justifyContent={'space-between'}>
          {/* Branch (Disabled) */}
          <FormControl disabled>
            <InputLabel id="branchLabel">Branch</InputLabel>
            <Select
              sx={{ width: 'fit-content' }}
              label="Branch"
              labelId="branchLabel"
              value={selectedBranch || ''}
            >
              <MenuItem value={selectedBranch}>{rowData.branchName}</MenuItem>
            </Select>
          </FormControl>
          <Button
            startIcon={<ArrowBack />}
            variant="contained"
            color="primary"
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
        </Stack>
      </Grid>

      <form onSubmit={handleEditNameAndDesc} style={{ width: '100%' }}>
        <Grid container spacing={3}>
          <input type="hidden" name="groupId" value={id} />
          {/* Group Name */}
          <Grid item size={{ xs: 5, md: 5, lg: 5, xl: 5 }}>
            <TextField
              fullWidth
              name="name"
              label="Group Name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              variant="outlined"
            />
          </Grid>

          {/* Description */}
          <Grid item size={{ xs: 5, md: 5, lg: 5, xl: 5 }}>
            <TextField
              fullWidth
              // multiline
              // rows={2}
              name="description"
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              variant="outlined"
            />
          </Grid>

          <Grid item size={{ xs: 2, md: 2, lg: 2, xl: 2 }}>
            <Button sx={{ height: '100%' }} fullWidth startIcon={<Update />} type="submit">
              Update
            </Button>
          </Grid>
        </Grid>
      </form>

      {/* Fees Table */}
      <TableContainer
        sx={{
          maxHeight: '50vh',
          overflowY: 'auto',
          border: 'none',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Fees Type</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Account</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Amount</TableCell>
              {/* <TableCell sx={{ fontWeight: 'bold' }}>GST (%)</TableCell> */}
              {/* <TableCell sx={{ fontWeight: 'bold' }}>Discount</TableCell> */}
              <TableCell sx={{ fontWeight: 'bold' }}>Due Date</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Total</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {feeData.map((ele, idx) => {
              return (
                <TableRow key={idx}>
                  <TableCell>{ele.feesTypeName}</TableCell>
                  <TableCell>
                    <FormControl fullWidth>
                      <input type="hidden" name="rowId[]" value={ele.rowId} />
                      <Select
                        value={ele.account_id || ''}
                        onChange={(e) => handleInputChange(idx, 'account_id', e.target.value)}
                      >
                        {fetchedAccDetailslist.map((account) => (
                          <MenuItem key={account.id} value={account.id}>
                            {account.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    <TextField
                      fullWidth
                      inputMode="numeric"
                      value={ele.amount}
                      onChange={(e) => handleInputChange(idx, 'amount', e.target.value)}
                    />
                  </TableCell>
                  {/* <TableCell>
                    <TextField
                      fullWidth
                      inputMode="numeric"
                      value={ele.gst}
                      onChange={(e) => handleInputChange(idx, 'gst', e.target.value)}
                    /> */}
                  {/* Discount */}
                  {/* <TableCell align="right">
                    <TextField
                      fullWidth
                      inputMode="numeric"
                      name="discount[]"
                      label="Enter Discount"
                      InputLabelProps={{ shrink: true }}
                      variant="outlined"
                      value={ele.discount}
                      onChange={(e) => handleInputChange(idx, 'discount', e.target.value)}
                    />
                  </TableCell> */}
                  <TableCell align="right">
                    <TextField
                      fullWidth
                      type="date"
                      value={ele.dueDate}
                      name="dueDate[]"
                      onChange={(e) => handleInputChange(idx, 'gst', e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{ele.total}</TableCell>
                  <TableCell align="left">
                    <Stack alignItems={'center'} justifyContent={'center'} direction={'row'}>
                      {/* Delete */}
                      <IconButton
                        color="error"
                        onClick={() => {
                          setGroupId(id);
                          setFeeTypeId(ele?.rowId);
                          setShowDeleteFeesTypeModal(true);
                        }}
                      >
                        <Delete />
                      </IconButton>
                      {/* Update */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleEditFeeGroup(ele);
                        }}
                        style={{ width: '100%' }}
                      >
                        <IconButton
                          type="submit"
                          color="primary"
                          onClick={() => {
                            setGroupId(id);
                            setFeeTypeId(ele?.id);
                          }}
                        >
                          <Update />
                        </IconButton>
                      </form>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Fee Type */}
      <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
        <Accordion>
          <AccordionSummary
            expandIcon={<ArrowDropDownIcon color="primary" />}
            aria-controls="panel2-content"
            id="panel2-header"
          >
            <Typography fontWeight={'bold'} color="primary" component="span">
              Add Fee Type
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            {/* Fees Type Table */}
            <TableContainer
              sx={{
                height: '50vh',
                width: '100%',
                overflowY: 'auto',
                border: 'none',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                '&::-webkit-scrollbar': {
                  display: 'none',
                },
              }}
            >
              <Table sx={{ width: '100%' }}>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5', width: '100%' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>Fees Type</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Account</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Amount</TableCell>
                    {/* <TableCell sx={{ fontWeight: 'bold' }}>Discount</TableCell> */}
                    <TableCell sx={{ fontWeight: 'bold' }}>Due Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Total</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                {feeDataForAddFeeTypeUnique.map((ele, idx) => {
                  return (
                    <TableRow key={idx}>
                      <TableCell>
                        {fetchedFeeTypelist?.find((ft) => ft.value === ele.feesType).label}
                      </TableCell>

                      <TableCell width={200}>
                        <FormControl fullWidth>
                          <InputLabel id={`accountLabel-${idx}`}>Select Account *</InputLabel>
                          <Select
                            labelId={`accountLabel-${idx}`}
                            label="Sellect Account *"
                            value={ele.account_id || ''}
                            onChange={(e) => handleInputChange2(idx, 'account_id', e.target.value)}
                          >
                            {fetchedAccDetailslist.map((account) => (
                              <MenuItem key={account.id} value={account.id}>
                                {account.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>

                      <TableCell>
                        <TextField
                          fullWidth
                          name="amount[]"
                          inputMode="numeric"
                          value={ele.amount}
                          onChange={(e) => handleInputChange2(idx, 'amount', e.target.value)}
                        />
                      </TableCell>

                      {/* <TableCell>
                        <TextField
                          fullWidth
                          inputMode="numeric"
                          value={ele.gst}
                          onChange={(e) => handleInputChange2(idx, 'gst', e.target.value)}
                        /> */}
                      {/* <TableCell align="right">
                        <TextField
                          fullWidth
                          inputMode="numeric"
                          name="discount[]"
                          label="Enter Discount"
                          InputLabelProps={{ shrink: true }}
                          variant="outlined"
                          value={ele.discount}
                          onChange={(e) => handleInputChange2(idx, 'discount', e.target.value)}
                        />
                      </TableCell> */}
                      <TableCell align="right">
                        <TextField
                          fullWidth
                          type="date"
                          name="dueDate[]"
                          InputLabelProps={{ shrink: true }}
                          onChange={(e) => handleInputChange2(idx, 'dueDate', e.target.value)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{ele.total}</TableCell>
                      <TableCell>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault(); // Prevent page refresh
                            handleAddFeetypeRow(ele); // Pass the current row data
                          }}
                        >
                          <IconButton color="primary" type="submit">
                            <Add />
                          </IconButton>
                        </form>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </Table>
            </TableContainer>
          </AccordionDetails>
        </Accordion>
      </Grid>

      {/* <Button onClick={() => { navigate('/student-accounting/edit-fees-type/add-fees-type/' + id) }} startIcon={<Add />} color='success' type="submit">Add Fees Type</Button> */}

      <Stack direction={'row'} justifyContent={'end'} gap={1} alignItems="end" mt={0}></Stack>

      {/* Add Fee Type Modal */}
      <Modal
        open={showFeesTypeModal}
        onClose={() => {
          setShowFeesTypeModal(false);
        }}
        aria-labelledby="fees-type-modal-title"
        aria-describedby="fees-type-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            maxWidth: 600,
            margin: 'auto',
            mt: 5,
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Delete Record
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2 }}>
            Are you sure you want to delete this record? This action cannot be reverted.
          </Typography>
          <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
            <Button color="inherit">Cancel</Button>
            <Button startIcon={<Add />} variant="text" color="primary">
              Add Fees Type
            </Button>
          </Stack>
        </Box>
      </Modal>

      {/* Delete Fee Type Modal */}
      <Modal
        open={showDeleteFeesTypeModal}
        onClose={() => {
          setShowDeleteFeesTypeModal(false);
        }}
        aria-labelledby="fees-type-modal-title"
        aria-describedby="fees-type-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            maxWidth: 600,
            margin: 'auto',
            mt: 5,
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Delete Record
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2 }}>
            Are you sure you want to delete this record?
            <br />
            This action cannot be reverted.
          </Typography>
          <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
            <Button
              onClick={() => {
                setShowDeleteFeesTypeModal(false);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleDeleteRow(groupId, feeTypeId)}
              startIcon={<Delete />}
              variant="text"
              color="error"
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Modal>

      {/* Go Back Modal */}
      <Modal
        open={showGoBackModal}
        onClose={() => {
          setShowGoBackModal(false);
        }}
        aria-labelledby="fees-type-modal-title"
        aria-describedby="fees-type-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            maxWidth: 600,
            margin: 'auto',
            mt: 5,
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Typography id="modal-modal-title" variant="h6" component="h2">
            Already Assigned!
          </Typography>
          <Typography id="modal-modal-description" sx={{ mt: 2 }}>
            This group is already assigned,
            <br />
            so it cannot be edited.
          </Typography>
          <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
            <Button onClick={() => navigate(-1)} startIcon={<Check />} variant="text">
              Okay
            </Button>
          </Stack>
        </Box>
      </Modal>
    </Grid>
  );
}

export default EditFeesGroupPage;
