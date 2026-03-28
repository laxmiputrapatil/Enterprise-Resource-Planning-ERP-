import {
  Box,
  Button,
  Checkbox,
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
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Add, ArrowBack } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import toast from 'react-hot-toast';

function AddFeesTypePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rowData, setRowData] = useState({});
  const [selectedBranch1, setSelectedBranch1] = useState(
    localStorage.getItem('currentBranchId') || '',
  );
  const [selectedBranch2, setSelectedBranch2] = useState(
    localStorage.getItem('currentBranchId') || '',
  );

  const [description1, setDescription1] = useState('');
  const [description2, setDescription2] = useState('');

  const [groupName1, setGroupName1] = useState('');
  const [groupName2, setGroupName2] = useState('');

  const [fetchedFeeTypelist, setFetchedFeeTypelist] = useState([]);
  const [fetchedAccDetailslist, setFetchedAccDetailslist] = useState([]);

  const [feeData1, setFeeData1] = useState([]);
  const [feeData2, setFeeData2] = useState([]);

  const [fetchedBranches, setFetchedBranches] = useState(null);
  const [selectAll, setSelectAll] = useState(false);
  const [fetchedResponseErrorsList, setFetchedResponseErrorsList] = useState([]);

  useEffect(() => {
    fetchBranches();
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

      setFeeData1(
        res1.data.map((fee) => ({
          feesType: fee.value,
          accountId: '',
          amount: '',
          gst: '0',
          discount: '0',
          total: '',
          selected: false,
        })),
      );
    }
    rowData?.branch_id && getFeesTypeAndAccount(rowData?.branch_id);
  }, [rowData?.branch_id]);

  // Fetch initial row data
  useEffect(() => {
    async function getRowData(id) {
      const fd = new FormData();
      fd.append('id', id);
      const res = await hitApi('studentAccounting/feesGroup', 'getDetailsForUpdate', fd);
      //
      if (res.success) {
        setRowData(res);
        setSelectedBranch2(res.branch_id);
        setGroupName2(res.groupName);
        setDescription2(res.description);
        setFeeData2(
          res.data.map((fee) => ({
            id: fee.id,
            feesType: fee.fee_type_id,
            accountId: fee.account_id,
            amount: fee.amount,
            gst: fee.gst || '',
            total: fee.withGst || fee.amount,
            feesTypeName: fee.feesTypeName,
            accountName: fee.accountName,
          })),
        );
      }
    }
    id && getRowData(id);
  }, [id]);

  async function fetchBranches() {
    try {
      const fd = new FormData();
      const res = await hitApi('branch/branchCurl', 'getBranchDetailsAll', fd);
      //

      setFetchedBranches(res?.data || []);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  }

  const handleInputChange = (index, field, value) => {
    isCreateDisabled();
    setFeeData((prevFeeData) => {
      const updatedFeeData = [...prevFeeData];
      updatedFeeData[index] = { ...updatedFeeData[index], [field]: value };

      if (field === 'amount' || field === 'gst') {
        const amount = parseFloat(updatedFeeData[index].amount) || 0;
        const gst = parseFloat(updatedFeeData[index].gst) || 0;
        updatedFeeData[index].total = (amount + (amount * gst) / 100).toFixed(2);
      }

      return updatedFeeData;
    });
  };

  const handleCheckboxChange = (index) => {
    setFeeData((prevFeeData) => {
      const updatedFeeData = [...prevFeeData];
      updatedFeeData[index].selected = !updatedFeeData[index].selected;

      // If all rows are selected, set selectAll to true
      const allChecked = updatedFeeData.every((fee) => fee.selected);
      setSelectAll(allChecked);

      return updatedFeeData;
    });
  };

  const handleSelectAllChange = () => {
    setSelectAll(!selectAll);
    setFeeData((prevFeeData) => prevFeeData.map((fee) => ({ ...fee, selected: !selectAll })));
  };

  async function handleAddFeeType(e) {
    e.preventDefault();
    const selectedFees = feeData.filter((fee) => fee.selected);
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    fd.append('name', groupName);
    fd.append('description', description);
    selectedFees.forEach((fee) => {
      fd.append(`feesType[]`, fee.feesType);
      fd.append(`account_id[]`, fee.accountId);
      fd.append(`amount[]`, fee.amount);
      fd.append(`gst[]`, fee.gst);
      fd.append(`dueDate[]`, fee.gst);
      fd.append(`total[]`, fee.total);
    });

    // fd.forEach((v, k) => console.log(k, v));

    // Submit fd using API
    const res = await hitApi('studentAccounting/feesGroup', 'addFeesGroup', fd);

    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      setFetchedResponseErrorsList(res.errors);
      res.messages?.map((ele) => toast.error(ele));
    }
  }

  const getUniqueFeeData = (data1, data2) => {
    const mergedData = [...data1, ...data2];

    const uniqueData = mergedData.reduce((acc, item) => {
      const exists = acc.find(
        (fee) => fee.fee_type_id === item.fee_type_id && fee.account_id === item.account_id,
      );
      if (!exists) {
        acc.push(item);
      }
      return acc;
    }, []);

    return uniqueData;
  };

  const uniqueFeeData = getUniqueFeeData(feeData1, feeData2);

  return (
    <Grid container spacing={3}>
      <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
        <Stack>
          <Box ml="auto">
            <Button
              startIcon={<ArrowBack />}
              variant="contained"
              color="primary"
              onClick={() => navigate(-1)}
            >
              Go Back
            </Button>
          </Box>
        </Stack>
      </Grid>
      <Grid gap={1} size={{ xs: 12, md: 12, lg: 12 }}>
        <div
          style={{
            maxHeight: '23.5rem',
            overflowY: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          {fetchedResponseErrorsList?.length > 0
            ? fetchedResponseErrorsList?.map((ele) => {
                return (
                  <Alert sx={{ marginBottom: '0.5rem' }} severity="error">
                    <AlertTitle>Error</AlertTitle>
                    <strong>{ele}</strong>
                  </Alert>
                );
              })
            : ''}
        </div>
      </Grid>
      <form onSubmit={handleAddFeeType}>
        <TableContainer
          sx={{
            maxHeight: '20rem',
            overflowY: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                  <Checkbox checked={selectAll} onChange={handleSelectAllChange} />
                  {/* Select All */}
                </TableCell>
                <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                  Fees Type
                </TableCell>
                <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                  Account
                </TableCell>
                <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                  Amount
                </TableCell>
                <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                  Discount
                </TableCell>
                <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                  Due Date
                </TableCell>
                <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                  Total
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {uniqueFeeData?.map((ele, idx) => (
                <TableRow key={idx}>
                  {/* Check Box */}
                  <TableCell>
                    <Checkbox checked={ele.selected} onChange={() => handleCheckboxChange(idx)} />
                  </TableCell>
                  {/* FeeType */}
                  <TableCell align="left">
                    <input type="hidden" name="feesType[]" value={ele.feesType} />
                    {fetchedFeeTypelist.find((f) => f.value === ele.feesType)?.label || 'Unknown'}
                  </TableCell>
                  {/* Account Name */}
                  <TableCell>
                    <FormControl sx={{ width: '25ch' }}>
                      <InputLabel id={`accountLabel-${idx}`}>Select Account *</InputLabel>
                      <Select
                        fullWidth
                        labelId={`accountLabel-${idx}`}
                        value={ele.accountId}
                        onChange={(e) => handleInputChange(idx, 'accountId', e.target.value)}
                        name="account_id[]"
                      >
                        {fetchedAccDetailslist.map((account) => (
                          <MenuItem key={account.id} value={account.id}>
                            {account.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                  {/* Amount */}
                  <TableCell align="right">
                    <TextField
                      fullWidth
                      inputMode="numeric"
                      name="amount[]"
                      label="Enter Amount"
                      InputLabelProps={{ shrink: true }}
                      variant="outlined"
                      value={ele.amount}
                      onChange={(e) => handleInputChange(idx, 'amount', e.target.value)}
                    />
                  </TableCell>
                  {/* Discount */}
                  <TableCell align="right">
                    <TextField
                      fullWidth
                      inputMode="numeric"
                      name="discount[]"
                      label="Enter Disacount"
                      InputLabelProps={{ shrink: true }}
                      variant="outlined"
                      value={ele.discount}
                      onChange={(e) => handleInputChange(idx, 'discount', e.target.value)}
                    />
                  </TableCell>
                  {/* dueDate */}
                  <TableCell align="right">
                    <TextField
                      fullWidth
                      type="date"
                      name="dueDate[]"
                      InputLabelProps={{ shrink: true }}
                      variant="outlined"
                    />
                  </TableCell>
                  {/* Total */}
                  <TableCell align="right">
                    <TextField
                      fullWidth
                      name="total[]"
                      label="Total"
                      InputLabelProps={{ shrink: true }}
                      variant="outlined"
                      value={ele.total}
                      disabled
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Grid marginTop={2} item xs={12}>
          <Stack alignItems={'end'} justifyContent={'end'}>
            <Button startIcon={<Add />} type="submit">
              Create Fees Type
            </Button>
          </Stack>
        </Grid>
      </form>
    </Grid>
  );
}

export default AddFeesTypePage;
