import {
  Box,
  Button,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { hitApi } from '../../../../../api/apiCall';
import { Add, ArrowBack, Delete, Edit, Upload } from '@mui/icons-material';
import { Link, useNavigate, useParams } from 'react-router';
import { getBranchData } from '../../../../../api/branchData';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';

const mId = 12;
const sId = 3;

const paymentMode = [
  {
    id: '1',
    name: 'Cash',
  },
  {
    id: '2',
    name: 'Cheque',
  },
  {
    id: '3',
    name: 'Bank Transfer',
  },
  {
    id: '4',
    name: 'UPI or Online',
  },
];

function EditNewExpensePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fetchedBranchLsit, setFetchedBranchLsit] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [rowData, setRowData] = useState(null);
  const [fetchedAccountLsit, setFetchedAccountLsit] = useState([]);
  const [fetchedVoucherHeadLsit, setFetchedVoucherHeadLsit] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileType, setFileType] = useState('');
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

  // for base4
  const [base64File, setBase64File] = useState(null);
  const [base64FileType, setBase64FileType] = useState('');

  useEffect(() => {
    // Simulating receiving a base64 file from rowData
    const rowDataFile = {
      fileType: 'image/png', // or "application/pdf"
      fileData: rowData?.attachments, // Replace with actual Base64 data
    };

    if (rowDataFile?.fileData) {
      setBase64File(rowDataFile.fileData);
      setBase64FileType(rowDataFile.fileType);
    }
  }, [rowData]); // Fetch Base64 data when component mounts

  useEffect(() => {
    async function getRowData(id) {
      const fd = new FormData();
      fd.append('id', id);
      const res = await hitApi('officeAccounting/deposit', 'getDetailsForUpdate', fd);
      //
      if (res.success) {
        setRowData(res.data[0]);
      } else {
        setRowData({});
      }
    }
    id && getRowData(id);
  }, [id]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const fileURL = URL.createObjectURL(file);
      setSelectedFile(fileURL);
      setFileType(file.type); // Detect file type
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileType('');
  };

  async function fetchBranchesList(page = 1, searchQuery = '') {
    const fd = new FormData();
    fd.append('programType', 'getBranchDetailsAll');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page.toString());
    fd.append('searchTerm', searchQuery);
    const result = await getBranchData(fd);
    // console.log(result)
    setFetchedBranchLsit(result.data);
  }

  async function getAccAndVoucherHeadList(id) {
    const fd = new FormData();
    fd.append('branch', id);
    const res1 = await hitApi(
      'officeAccounting/accounts',
      'getAccountsDetailsOnChangeOfBranch',
      fd,
    );
    const res2 = await hitApi('officeAccounting/voucherHead', 'getVoucherHeadOnChangeOfBranch', fd);
    // console.log(res1);
    if (res1.success) {
      setFetchedAccountLsit(res1.data);
    } else {
      setFetchedAccountLsit([]);
    }
    // console.log(res2);
    if (res2.success) {
      setFetchedVoucherHeadLsit(res2.data);
    } else {
      setFetchedVoucherHeadLsit([]);
    }
  }

  useEffect(() => {
    fetchBranchesList();
    getAccAndVoucherHeadList(rowData?.branch_id);
  }, [rowData?.branch_id]);

  async function handleEditDeposit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('officeAccounting/expense', 'updateExpense', fd);

    if (res.success) {
      toast.success(res.message);
      navigate(-1);
    } else {
      if (res.message) {
        toast.error(res.message);
      } else {
        res.messages?.forEach((ele) => toast.error(ele));
      }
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
      {access?.is_edit === '0' && (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={accessDenied} alt="" />
            <Typography variant="h1" color="error">
              Access Denied
            </Typography>
          </Stack>
        </Grid>
      )}
      {access?.is_edit === '1' && (
        <form onSubmit={handleEditDeposit}>
          {rowData && fetchedAccountLsit.length > 0 && fetchedVoucherHeadLsit.length > 0 && (
            <Grid container spacing={3}>
              <input type="hidden" name="id" value={rowData?.id} />

              {/* Branch */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <FormControl
                  // error={!!errors.branch}
                  fullWidth
                >
                  <InputLabel id="branchLabel">Branch</InputLabel>
                  <Select
                    onChange={(e) => getAccAndVoucherHeadList(e.target.value)}
                    label="Branch"
                    defaultValue={rowData?.branch_id || ''}
                    labelId="branchLabel"
                    name="branch"
                  >
                    {fetchedBranchLsit?.map((branch) => (
                      <MenuItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {/* {errors.branch && <FormHelperText>{errors.branch}</FormHelperText>} */}
                </FormControl>
              </Grid>

              {/* Account */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <FormControl
                  // error={!!errors.branch}
                  fullWidth
                >
                  <InputLabel id="branchLabel">Account</InputLabel>
                  <Select
                    defaultValue={rowData?.account_id || ''}
                    onChange={(e) => console.log(e.target.value)}
                    label="Account"
                    labelId="branchLabel"
                    name="account"
                  >
                    {fetchedAccountLsit?.map((branch) => (
                      <MenuItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {/* {errors.branch && <FormHelperText>{errors.branch}</FormHelperText>} */}
                </FormControl>
              </Grid>

              {/* Voucher Head */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <FormControl
                  // error={!!errors.branch}
                  fullWidth
                >
                  <InputLabel id="vhLabel">Voucher Head</InputLabel>
                  <Select
                    defaultValue={rowData?.voucher_head_id || ''}
                    // onChange={e => console.log(e.target.value)}
                    label="Voucher Head"
                    labelId="vhLabel"
                    name="voucherHead"
                  >
                    {fetchedVoucherHeadLsit?.map((vh) => (
                      <MenuItem key={vh.id} value={vh.id}>
                        {vh.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {/* {errors.branch && <FormHelperText>{errors.branch}</FormHelperText>} */}
                </FormControl>
              </Grid>

              {/* Ref */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <TextField
                  fullWidth
                  defaultValue={rowData?.ref || ''}
                  InputLabelProps={{ shrink: !!rowData?.ref }}
                  name="ref"
                  id=""
                  label="Ref"
                />
              </Grid>

              {/* Amount */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <TextField
                  fullWidth
                  defaultValue={rowData?.amount || ''}
                  InputLabelProps={{ shrink: !!rowData?.amount }}
                  name="amount"
                  id=""
                  label="Amount"
                />
              </Grid>

              {/* Date */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <TextField
                  fullWidth
                  type="date"
                  name="date"
                  value={rowData?.date || ''}
                  InputLabelProps={{ shrink: !!rowData?.date }}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  id=""
                  label="Date"
                />
              </Grid>

              {/* Pay via., */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <FormControl
                  // error={!!errors.branch}
                  fullWidth
                >
                  <InputLabel id="branchLabel">Pay via.,</InputLabel>
                  <Select
                    // onChange={(e) => getAccAndVoucherHeadList(e.target.value)}
                    label="Pay via.,"
                    defaultValue={rowData?.pay_via || ''}
                    InputLabelProps={{ shrink: !!rowData?.pay_via }}
                    labelId="branchLabel"
                    name="payVia"
                  >
                    {fetchedPaymentMode?.map((branch) => (
                      <MenuItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {/* {errors.branch && <FormHelperText>{errors.branch}</FormHelperText>} */}
                </FormControl>
              </Grid>

              {/* Description */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                <TextField
                  fullWidth
                  multiline
                  defaultValue={rowData?.description || ''}
                  InputLabelProps={{ shrink: !!rowData?.description }}
                  rows={2}
                  name="description"
                  id=""
                  label="Description"
                />
              </Grid>

              {/* Attachment */}
              <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
                {/* <input type="hidden" name="file" value={selectedFile} /> */}
                <Stack spacing={1}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    {/* Upload Box */}
                    <Box
                      width={100}
                      height={100}
                      display="flex"
                      justifyContent="center"
                      alignItems="center"
                      borderRadius={2}
                      sx={{ cursor: 'pointer', border: !selectedFile ? '1px dashed gray' : 'none' }}
                      component="label"
                    >
                      {selectedFile || base64File ? (
                        (fileType || base64FileType).includes('image') ? (
                          <img
                            src={selectedFile || base64File}
                            alt="Uploaded Img"
                            width="100%"
                            height="100%"
                            style={{ objectFit: 'contain', borderRadius: 8 }}
                          />
                        ) : (fileType || base64FileType) === 'application/pdf' ? (
                          <iframe
                            src={selectedFile || base64File}
                            width="100%"
                            height="100%"
                            title="PDF Preview"
                            style={{ borderRadius: 8 }}
                          ></iframe>
                        ) : null
                      ) : (
                        <Upload fontSize="large" color="disabled" />
                      )}
                      {/* <input
                        type="file"
                        hidden
                        onChange={handleFileChange}
                        accept="image/png, image/jpeg, image/svg+xml, application/pdf"
                      /> */}
                    </Box>

                    {/* Buttons */}
                    <label htmlFor="upload-prnt-button">
                      <input
                        id="upload-prnt-button"
                        type="file"
                        name="file"
                        hidden
                        onChange={handleFileChange}
                        accept="image/png, image/jpeg, image/svg+xml, application/pdf"
                      />
                      <Button variant="outlined" component="span">
                        Attachment
                      </Button>
                    </label>

                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<Delete />}
                      onClick={handleRemoveFile}
                      disabled={!selectedFile}
                    >
                      Remove
                    </Button>
                  </Stack>

                  {/* Image Upload Info */}
                  <Typography variant="body2" color="gray">
                    Upload size 4MB, Format JPG, PNG, SVG
                  </Typography>
                </Stack>
              </Grid>

              {/* Submit Button  */}
              <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Stack
                  direction="row"
                  spacing={2}
                  sx={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    backgroundColor: 'white',
                    p: 2,
                    zIndex: 1000,
                    justifyContent: {
                      xs: 'space-between', // mobile: buttons spread out (full width)
                      md: 'flex-end', // desktop: both buttons pushed right together
                    },
                  }}
                >
                  <Button
                    onClick={() => {
                      navigate(-1);
                    }}
                    startIcon={<ArrowBack />}
                    variant="contained"
                    color="error"
                  >
                    Go Back
                  </Button>

                  <Button type="submit" startIcon={<Edit />}>
                    Update
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          )}
        </form>
      )}
    </>
  );
}

export default EditNewExpensePage;
