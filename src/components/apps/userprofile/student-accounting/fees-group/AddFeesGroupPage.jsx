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
import { useNavigate } from 'react-router';
import { Add, ArrowBack } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import toast from 'react-hot-toast';
import { hitApi2 } from '../../../../../api/apiCall2';

function AddFeesGroupPage() {
  const navigate = useNavigate();
  const [selectedBranch, setSelectedBranch] = useState(
    localStorage.getItem('currentBranchId') || '',
  );
  const [description, setDescription] = useState('');
  const [groupName, setGroupName] = useState('');
  const [fetchedFeeTypelist, setFetchedFeeTypelist] = useState([]);
  const [fetchedAccDetailslist, setFetchedAccDetailslist] = useState([]);
  const [feeData, setFeeData] = useState([]);
  const [fetchedBranches, setFetchedBranches] = useState(null);
  const [selectAll, setSelectAll] = useState(false);
  const [fetchedResponseErrorsList, setFetchedResponseErrorsList] = useState([]);
  const [disableSubmitButton, setDisableSubmitButton] = useState(false);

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

      setFeeData(
        res1.data.map((fee) => ({
          feesType: fee.value,
          accountId: '',
          amount: '',
          gst: '0',
          discount: '',
          total: '',
          dueDate: '',
          selected: false,
        })),
      );
    }
    selectedBranch && getFeesTypeAndAccount(selectedBranch);
  }, [selectedBranch]);

  // console.log(fetchedBranches);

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

  async function handleAddFeeGroup(e) {
    e.preventDefault();
    setDisableSubmitButton(true);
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
      fd.append(`discount[]`, fee.discount);
      fd.append(`dueDate[]`, fee.dueDate);
      fd.append(`total[]`, fee.total);
    });

    // fd.forEach((v, k) => console.log(k, v));

    // Submit fd using API
    const res = await hitApi2('studentAccounting/feesGroup', 'addFeesGroup', fd);

    if (res.success) {
      toast.success(res.message);
      setDisableSubmitButton(false);
      navigate(-1);
    } else {
      setDisableSubmitButton(false);
      setFetchedResponseErrorsList(res.errors);
      res.messages?.length > 0
        ? res.messages?.map((ele) => toast.error(ele))
        : toast.error(res.message);
    }
  }

  return (
    <Grid container spacing={3}>
      <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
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
      <Grid gap={1} size={{ xs: 12, sm: 12, md: 12, lg: 12 }}>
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
      <Grid item size={{ xs: 12 }}>
        <form onSubmit={handleAddFeeGroup}>
          <Grid container spacing={2}>
            {/* Branch */}
            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="branchLabel">Select Branch *</InputLabel>
                <Select
                  fullWidth
                  label="Select Branch *"
                  labelId="branchLabel"
                  defaultValue={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  name="branch"
                  sx={{
                    '& .MuiSelect-select': {
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: 'block',
                      maxWidth: '100%',
                    },
                  }}
                >
                  {fetchedBranches?.map((account) => (
                    <MenuItem
                      key={account.id}
                      value={account.id}
                      sx={{
                        whiteSpace: 'normal', // allows multi-line wrapping
                        wordBreak: 'break-word', // breaks very long words
                      }}
                    >
                      {account.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
              <TextField
                fullWidth
                name="name"
                label="Enter Group Name *"
                onChange={(e) => setGroupName(e.target.value)}
                // InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>

            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <TextField
                fullWidth
                name="description"
                multiline
                rows={1}
                label="Enter Description"
                onChange={(e) => setDescription(e.target.value)}
                // InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>
          </Grid>
          <Grid item size={{ xs: 12 }}>
            <TableContainer
              sx={{
                width: '100%',
                maxHeight: '20rem',
                overflowY: 'auto',
                scrollbarWidth: 'none',
                '&::-webkit-scrollbar': { display: 'none' },
              }}
            >
              <Table sx={{ width: '100%' }} stickyHeader>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      <Checkbox checked={selectAll} onChange={handleSelectAllChange} />
                      {/* Select All */}
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Fees Type *
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Account *
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Amount *
                    </TableCell>
                    {/* <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                  Discount
                </TableCell> */}
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Due Date *
                    </TableCell>
                    <TableCell align="left" sx={{ fontWeight: 'bold' }}>
                      Total
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {feeData.map((ele, idx) => (
                    <TableRow key={idx}>
                      {/* CheckBox */}
                      <TableCell>
                        <Checkbox
                          checked={ele.selected}
                          onChange={() => handleCheckboxChange(idx)}
                        />
                      </TableCell>
                      {/* FeeType */}
                      <TableCell align="left">
                        <input type="hidden" name="feesType[]" value={ele.feesType} />
                        {fetchedFeeTypelist.find((f) => f.value === ele.feesType)?.label ||
                          'Unknown'}
                      </TableCell>
                      {/* Account */}
                      <TableCell>
                        <FormControl size="small" sx={{ width: '25ch' }}>
                          <InputLabel id={`accountLabel-${idx}`}>Select Account *</InputLabel>
                          <Select
                            size="small"
                            fullWidth
                            labelId={`accountLabel-${idx}`}
                            label="Select Account *"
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
                          size="small"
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
                          size="small"
                          fullWidth
                          type="date"
                          name="dueDate[]"
                          InputLabelProps={{ shrink: true }}
                          onChange={(e) => handleInputChange(idx, 'dueDate', e.target.value)}
                          variant="outlined"
                        />
                      </TableCell>
                      {/* Total */}
                      <TableCell align="right">
                        <TextField
                          fullWidth
                          size="small"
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
          </Grid>

          {/* <Grid marginTop={2} item xs={12}>
            <Stack alignItems={'end'} justifyContent={'end'}>
              <Button disabled={disableSubmitButton} startIcon={<Add />} type="submit">
                Create Fee Group
              </Button>
            </Stack>
          </Grid> */}

          {/* Action */}
          <Box
            sx={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              width: '100%',

              borderTop: '1px solid #ddd',
              py: 2,
              px: { xs: 2, md: 4 },
              zIndex: 999,
            }}
          >
            <Stack direction="row" justifyContent={{ xs: 'center', md: 'flex-end' }} spacing={2}>
              <Button
                type="submit"
                variant="contained"
                color="success"
                startIcon={<Add />}
                disabled={disableSubmitButton}
              >
                Create Fee Group
              </Button>
            </Stack>
          </Box>
        </form>
      </Grid>
    </Grid>
  );
}

export default AddFeesGroupPage;
