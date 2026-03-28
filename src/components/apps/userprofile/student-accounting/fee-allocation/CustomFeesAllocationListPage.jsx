import { useEffect, useState } from 'react';
import {
  Button,
  Grid2 as Grid,
  TextField,
  MenuItem,
  Typography,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  Autocomplete,
  Tooltip,
  Stack,
  Box,
} from '@mui/material';
import { OutlinedInput } from '@mui/material';
import { Add, ArrowBack, Delete } from '@mui/icons-material';
import { hitApi } from 'src/api/apiCall';
import { getBranchData } from 'src/api/branchData';
import CustomTextField from 'src/components/forms/theme-elements/CustomTextField';
import { getAcadamicData } from 'src/api/acadamic';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router';
import accessDenied from 'src/assets/access-denied.png';
import { hitApi2 } from '../../../../../api/apiCall2';
import { axiosInstance } from '../../../../../api/apiInstance';

const mId = 11;
const sId = 4;

// Utility Function
// const getFutureDate = (days) => {
//   const date = new Date();
//   date.setDate(date.getDate() + days); // Add 'days' to today's date
//   return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
// };
// Utility Function: Get last day of Feb next year
const getLastDayOfFebNextYear = () => {
  const nextYear = new Date().getFullYear() + 1;
  const lastFebDate = new Date(nextYear, 2, 0);
  lastFebDate.setHours(12); // Set to noon to avoid timezone shifting the date
  return lastFebDate.toISOString().split('T')[0];
};
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

function CustomFeesAllocationListPage() {
  const navigate = useNavigate();
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [disableSubmitButton, setDisableSubmitButton] = useState(false);
  const [FetchedBranchList, setFetchedBranchList] = useState([]);
  const [fetchedClassList, setFetchedClassList] = useState([]);
  const [fetchedSectionList, setFetchedSectionList] = useState([]);
  const [fetchedStudentsList, setFetchedStudentsList] = useState([]); // State to store student data
  const [fetchedFeeTypelist, setFetchedFeeTypelist] = useState([]);
  const [fetchedAccDetailslist, setFetchedAccDetailslist] = useState([]);
  const [isDisabled, setIsDisabled] = useState(false);

  const [fees, setFees] = useState([
    {
      id: Date.now(),
      feeType: '',
      accountId: '',
      amount: 0,
      discount: 0,
      // dueDate: getFutureDate(5),
      dueDate: getLastDayOfFebNextYear(),
      gst: 0,
    },
  ]);

  const [access, setAccess] = useState({});
  //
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

  // Add A Row
  const addFeeEntry = () => {
    setFees([
      ...fees,
      {
        id: Date.now(),
        feeType: '',
        accountId: '',
        amount: 0,
        discount: 0,
        // dueDate: getFutureDate(5),
        dueDate: getLastDayOfFebNextYear(),
        gst: 0,
      },
    ]);
  };

  // Delete A Row
  const deleteFeeEntry = (id) => {
    setFees(fees.filter((fee) => fee.id !== id));
  };

  // Handle Change In Row
  const handleChange = (id, field, value) => {
    setFees(fees.map((fee) => (fee.id === id ? { ...fee, [field]: value } : fee)));
  };

  const totalAmount = fees.reduce((sum, fee) => sum + Number(fee.amount), 0);
  const totalDiscount = fees.reduce((sum, fee) => sum + Number(fee.discount), 0);

  useEffect(() => {
    setSelectedBranch(localStorage.getItem('currentBranchId'));
    async function getBranchList() {
      const fd2 = new FormData();
      fd2.append('programType', 'getBranchDetailsAll');
      fd2.append('authToken', localStorage.getItem('authToken') || '');
      const res = await getBranchData(fd2);
      setFetchedBranchList(res.data);
    }
    getBranchList();
  }, []);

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
    }
    selectedBranch && getFeesTypeAndAccount(selectedBranch);
  }, [selectedBranch]);

  const show = fees.length > 0 ? '' : 'none';

  // Loading Class
  async function getClassList(selectedBranch) {
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    const res1 = await getAcadamicData('academic/classCurl', 'getClassDetailsOnChangeOfBranch', fd);
    // console.log(res1);
    if (res1.success) {
      setFetchedClassList(res1.data);
    } else {
      setFetchedClassList([{ value: '', label: 'No Record Found' }]);
    }
  }

  // Loading Section
  async function getSectionList(selectedBranch, classIds) {
    const fd = new FormData();
    fd.append('branch[]', selectedBranch);
    classIds.forEach((cls) => fd.append('class[]', cls.id));
    // fd.forEach((v, k) => console.log(k, v))
    const res = await getAcadamicData(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    //

    setFetchedSectionList(res.success ? res.data : [{ id: '', name: 'No Record Found' }]);
  }

  // Fetch student list based on branch, class and section
  async function fetchStudentList(branchId, classId, sectionId) {
    const fd = new FormData();
    fd.append('branch[]', branchId);
    classId.forEach((ele) => fd.append('class[]', ele.id));
    sectionId.forEach((ele) => fd.append('section[]', ele.key));
    // fd.forEach((v, k) => { console.log(k, v) })
    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getStudentDetailsFromMultipleSelectOfClassAndSection',
      fd,
    );
    //
    if (res.success) {
      setFetchedStudentsList(res.data);
    } else {
      setFetchedStudentsList(res.data);
    }
  }

  useEffect(() => {
    selectedBranch && getClassList(selectedBranch);
  }, [selectedBranch]);

  useEffect(() => {
    selectedClass && getSectionList(selectedBranch, selectedClass);
  }, [selectedBranch, selectedClass]);

  // Fetch students when class and section changes
  useEffect(() => {
    if (selectedClass.length > 0 && selectedSection.length > 0) {
      fetchStudentList(selectedBranch, selectedClass, selectedSection);
    } else {
      setFetchedSectionList([]); // Reset sections if no class is selected
    }
  }, [selectedBranch, selectedClass, selectedSection]);

  async function handleCustomAllocateFees() {
    setDisableSubmitButton(true);
    const fd = new FormData();
    fd.append('branch', selectedBranch);
    selectedClass?.forEach((ele) => fd.append('class[]', ele.id));
    selectedSection?.forEach((ele) => fd.append('section[]', ele.key));
    selectedStudents?.forEach((ele) => fd.append('students[]', ele.key));
    fees.forEach((fee) => {
      fd.append('feesType[]', fee.feeType);
      fd.append('account_id[]', fee.accountId);
      fd.append('amount[]', fee.amount);
      fd.append('discount[]', fee.discount);
      fd.append('dueDate[]', fee.dueDate);
      fd.append('gst[]', fee.gst);
      fd.append('programType', 'customFeeAllocation');
      fd.append('authToken', localStorage.getItem('authToken') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
    });
    // fd.forEach((v, k) => console.log(k, v));
    const res = await axiosInstance.post('studentAccounting/feeAllocation', fd);
    console.log(res);
    if (res.data.success) {
      setDisableSubmitButton(false);
      toast.success(res.data.message);

      setSelectedClass([]);
      setSelectedSection([]);
      setSelectedStudents([]);

     
    } else {
      setDisableSubmitButton(false);
      toast.error(res.data.message || 'Something went wrong. Please try again.');
    }
  }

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
        <Grid container spacing={2} sx={{ marginBottom: '30px' }}>
          <>
            <Grid item mb={2} size={{ xs: 12, md: 6, lg: 12 }} sx={{ marginLeft: 'auto' }}>
              {/* <Button sx={{ height: '100%', float: 'inline-end' }} startIcon={<Add />} variant="text" onClick={addFeeEntry}>
                        Add Fees Head
                    </Button> */}
              <Button
                onClick={() => {
                  navigate(-1);
                }}
                sx={{
                  height: '40px ',
                  float: 'inline-end',
                  backgroundColor: 'black',
                  color: 'white',
                  marginLeft: 'auto',
                }}
                startIcon={<ArrowBack />}
                variant="text"
              >
                Back
              </Button>
            </Grid>
          </>

          {/* Branch */}
          <Grid
            item
            xs={12}
            md={12}
            lg={12}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              width: "100%",
            }}
          >
            <FormControl
              fullWidth
              size="small"
              sx={{
                whiteSpace: "normal",
                wordBreak: "break-word",
              }}
            >
              <InputLabel
                id="branchLabel"
                sx={{
                  whiteSpace: "normal", // ✅ allows label to break to next line
                  wordBreak: "break-word",
                  lineHeight: 1.2,
                }}
              >
                Select Branch
              </InputLabel>

              <Select
                size="small"
                labelId="branchLabel"
                label="Select Branch"
                value={selectedBranch}
                onChange={(e) => {
                  console.log(e.target.value);
                  setSelectedBranch(e.target.value);
                  setSelectedClass([]);
                  setSelectedSection([]);
                  setSelectedStudents([]);
                }}
                input={<OutlinedInput label="Select Branch" />}
                fullWidth
                sx={{
                  width: "100%",
                  "& .MuiSelect-select": {
                    whiteSpace: "normal", // ✅ wraps selected text
                    wordBreak: "break-word",
                    display: "block",
                  },
                }}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      whiteSpace: "normal",
                      wordBreak: "break-word",
                    },
                  },
                }}
              >
                {FetchedBranchList?.map((branch) => (
                  <MenuItem
                    key={branch.id}
                    value={branch.id}
                    sx={{
                      whiteSpace: "normal",
                      wordBreak: "break-word",
                      maxWidth: "100%",
                    }}
                  >
                    {branch.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>


          {fees.map((fee, index) => (
            <Grid
              key={fee.id}
              container
              size={{ xs: 12, md: 12, lg: 12 }}
              spacing={2}
              sx={{
                border: "1px solid #e0e0e0",
                borderRadius: 2,
                p: 2,
                mb: 2,
                background: "#fafafa",
                borderLeft: index % 2 === 0 ? "5px solid #1976d2" : "5px solid #9c27b0",
              }}
            >

              <Grid size={{ xs: 12 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography fontWeight={600}>
                    Fees Head {index + 1}
                  </Typography>


                </Stack>
              </Grid>
              {/* feeType */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  size="small"
                  select
                  fullWidth
                  label="Fees Head *"
                  value={fee.feeType}
                  onChange={(e) => handleChange(fee.id, 'feeType', e.target.value)}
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
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  size="small"
                  select
                  fullWidth
                  label="Fees Account *"
                  value={fee.accountId}
                  onChange={(e) => handleChange(fee.id, 'accountId', e.target.value)}
                >
                  {fetchedAccDetailslist?.map((ele, idx) => {
                    return <MenuItem value={ele.id}>{ele.name}</MenuItem>;
                  })}
                </TextField>
              </Grid>
              {/* Amount */}
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <TextField
                  size="small"
                  fullWidth
                  label="Amount *"
                  type="text"
                  inputMode="numeric"
                  value={fee.amount}
                  onChange={(e) => {
                    let value = e.target.value;

                    // allow only numbers
                    value = value.replace(/[^0-9]/g, "");

                    handleChange(fee.id, "amount", value);
                  }}
                  onKeyDown={(e) => {
                    if (["-", "+", "e", "E", "."].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                />
              </Grid>
              {/* Discount */}
              <Grid item size={{ xs: 6, md: 3, lg: 6 }}>
                <TextField
                  size="small"
                  fullWidth
                  label="Discount *"
                  type="text"
                  inputMode="numeric"
                  value={fee.discount}
                  onChange={(e) => {
                    let value = e.target.value;

                    // allow only numbers
                    value = value.replace(/[^0-9]/g, "");

                    handleChange(fee.id, "discount", value);
                  }}
                  onKeyDown={(e) => {
                    if (["-", "+", "e", "E", "."].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                />
              </Grid>
              {/* Due Date */}
              <Grid item size={{ xs: 6, md: 3, lg: 6 }}>
                <TextField
                  size="small"
                  fullWidth
                  label="Due Date *"
                  type="date"
                  value={fee.dueDate}
                  InputLabelProps={{ shrink: true }}
                  onChange={(e) => handleChange(fee.id, 'dueDate', e.target.value)}
                />
              </Grid>
              <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
                <Button
                  size="small"
                  fullWidth
                  startIcon={<Delete />}
                  disabled={fees.length <= 1}
                  color="error"
                  aria-label="Delete-Row"
                  sx={{ height: '100%' }}
                  onClick={() => deleteFeeEntry(fee.id)}
                >
                  Delete Row
                </Button>
                {/* <Tooltip title="Delete">
                  <IconButton
                    disabled={fees.length <= 1}
                    color="error"
                    aria-label="Delete-Row"
                    onClick={() => deleteFeeEntry(fee.id)}
                  >
                    <Delete />
                  </IconButton>
                </Tooltip> */}
              </Grid>
            </Grid>
          ))}
          {/* Totals */}
          <>
            <Grid display={show} item size={{ xs: 6, md: 6, lg: 6 }}>
              <Button
                fullWidth
                sx={{ height: '100%', float: 'inline-end', width: { xs: '100%', sm: '100%' } }}
                startIcon={<Add />}
                variant="contained"
                onClick={addFeeEntry}
              >
                Add Fees Head
              </Button>
            </Grid>
            <Grid display={show} item size={{ sx: 3, md: 3, lg: 3, xl: 3 }}>
              <Typography variant="h6">Total Sum : {formatCurrency(totalAmount)}</Typography>
            </Grid>
            <Grid display={show} item size={{ sx: 3, md: 3, lg: 3, xl: 3 }}>
              <Typography variant="h6">Total Discount :{formatCurrency(totalDiscount)}</Typography>
            </Grid>
            <Grid display={show} item size={{ sx: 1, md: 1, lg: 1, xl: 1 }}></Grid>
          </>
          {/* Student Selection */}

          {/* Class */}
          <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
            <Autocomplete
              multiple
              fullWidth
              options={fetchedClassList}
              getOptionLabel={(option) => option.name}
              value={selectedClass}
              onChange={(e, newValue) => {
                setSelectedClass(newValue);
                setSelectedSection([]);
                setSelectedStudents([]);
              }}
              filterSelectedOptions
              renderInput={(params) => (
                <CustomTextField {...params} placeholder="Select Classes" aria-label="classes" />
              )}
            />
          </Grid>

          {/* Section */}
          <Grid item size={{ xs: 6, md: 6, lg: 6 }}>
            <Autocomplete
              multiple
              fullWidth
              options={fetchedSectionList}
              groupBy={(option) => option.className || 'Others'}
              getOptionLabel={(option) => option.label}
              value={selectedSection}
              onChange={(e, newValue) => {
                setSelectedStudents([]);
                setSelectedSection(newValue);
              }}
              filterSelectedOptions
              renderInput={(params) => (
                <CustomTextField {...params} placeholder="Select Sections" aria-label="sections" />
              )}
            />
          </Grid>

          {/* Student Autocomplete */}
          <Grid size={{ xs: 6, md: 6, lg: 6 }}>
            <Autocomplete
              multiple
              fullWidth
              options={[{ label: 'Select All', key: 'all' }, ...fetchedStudentsList]} // Add "Select All"
              getOptionLabel={(option) =>
                `${option.label} ${option.rollNo ? `( ${option.rollNo} )` : ''} `
              }
              value={selectedStudents}
              onChange={(e, newValue) => {
                if (newValue.some((student) => student.key === 'all')) {
                  // If "Select All" is chosen, select all students (excluding "Select All" itself)
                  if (selectedStudents.length !== fetchedStudentsList.length) {
                    setSelectedStudents(fetchedStudentsList);
                  } else {
                    setSelectedStudents([]); // Deselect all if already selected
                  }
                } else {
                  setSelectedStudents(newValue); // Normal selection
                }
              }}
              filterSelectedOptions
              renderInput={(params) => (
                <CustomTextField {...params} placeholder="Select Student *" aria-label="students" />
              )}
            />
          </Grid>

          {/* Submit Button */}
          <Box
            sx={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              width: '100%',
              px: 3,
              py: 2,
              zIndex: 999,
              backgroundColor: 'white',
            }}
          >
            <Stack
              direction="row"
              justifyContent={{ xs: 'center', md: 'flex-end' }}
              spacing={1}
              flexWrap="nowrap" // prevent wrapping, keep side by side
            >
              <Button
                sx={{
                  width: { xs: '100%', sm: 'auto' },
                }}
                disabled={disableSubmitButton}
                onClick={handleCustomAllocateFees}
                startIcon={<Add />}
                variant="contained"
                color="primary"
              >
                Submit
              </Button>
            </Stack>
          </Box>
        </Grid>
      )}
    </>
  );
}

export default CustomFeesAllocationListPage;
