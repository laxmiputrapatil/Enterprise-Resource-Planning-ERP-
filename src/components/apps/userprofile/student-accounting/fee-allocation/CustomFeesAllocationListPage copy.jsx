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
} from '@mui/material';
import { Add, ArrowBack, Delete } from '@mui/icons-material';
import { hitApi } from '../../../../../api/apiCall';
import { getBranchData } from '../../../../../api/branchData';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { getAcadamicData } from '../../../../../api/acadamic';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router';
import accessDenied from 'src/assets/access-denied.png';

const mId = 11;
const sId = 4;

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
    });
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('studentAccounting/feeAllocation', 'customFeeAllocation', fd);
    //
    if (res.success) {
      setDisableSubmitButton(false);
      toast.success(res.message);
      setSelectedClass([]);
      setSelectedSection([]);
      setSelectedStudents([]);
      // navigate(-1);
    } else {
      setDisableSubmitButton(false);
      res.messages?.forEach((msg) => toast.error(msg));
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
        <Grid container spacing={2}>
          <>
            {/* Branch */}
            <Grid
              justifyContent={'space-between'}
              item
              // mb={2}
              size={{ xs: 8, md: 8, lg: 6, xl: 6 }}
            >
              <FormControl size="small" fullWidth>
                <InputLabel id="branchLabel">Select Branch</InputLabel>
                <Select
                  size="small"
                  onChange={(e) => {
                    console.log(e.target.value);
                    setSelectedBranch(e.target.value);
                    setSelectedClass([]);
                    setSelectedSection([]);
                    setSelectedStudents([]);
                  }}
                  fullWidth
                  label="Select Branch"
                  labelId="branchLabel"
                  value={selectedBranch} // Use selectedBranch.id
                >
                  {FetchedBranchList?.map((branch) => (
                    <MenuItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item mb={2} size={{ xs: 4, md: 4, lg: 6, xl: 6 }}>
              {/* <Button sx={{ height: '100%', float: 'inline-end' }} startIcon={<Add />} variant="text" onClick={addFeeEntry}>
                        Add Fees Head
                    </Button> */}
              <Button
                onClick={() => {
                  navigate(-1);
                }}
                sx={{ height: '100%', float: 'inline-end' }}
                startIcon={<ArrowBack />}
                variant="text"
              >
                Go Back
              </Button>
            </Grid>
          </>

          {fees.map((fee) => (
            // Rows
            <>
              {/* feeType */}
              <Grid item size={{ xs: 3, md: 3, lg: 3, xl: 3 }}>
                <TextField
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
              <Grid item size={{ xs: 2, md: 2, lg: 2, xl: 2 }}>
                <TextField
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
              <Grid item size={{ xs: 2, md: 2, lg: 2, xl: 2 }}>
                <TextField
                  fullWidth
                  label="Amount *"
                  type="number"
                  inputMode="numeric"
                  value={fee.amount}
                  onChange={(e) => handleChange(fee.id, 'amount', e.target.value)}
                />
              </Grid>
              {/* Discount */}
              <Grid item size={{ xs: 2, md: 2, lg: 2, xl: 2 }}>
                <TextField
                  fullWidth
                  label="Discount *"
                  type="number"
                  inputMode="numeric"
                  value={fee.discount}
                  onChange={(e) => handleChange(fee.id, 'discount', e.target.value)}
                />
              </Grid>
              {/* Due Date */}
              <Grid item size={{ xs: 2, md: 2, lg: 2, xl: 2 }}>
                <TextField
                  fullWidth
                  label="Due Date *"
                  type="date"
                  value={fee.dueDate}
                  InputLabelProps={{ shrink: true }}
                  onChange={(e) => handleChange(fee.id, 'dueDate', e.target.value)}
                />
              </Grid>
              {/* Delete Row Action */}
              <Grid item size={{ xs: 1, md: 1, lg: 1, xl: 1 }}>
                <Tooltip title="Delete">
                  <IconButton
                    disabled={fees.length <= 1}
                    color="error"
                    aria-label="Delete-Row"
                    onClick={() => deleteFeeEntry(fee.id)}
                  >
                    <Delete />
                  </IconButton>
                </Tooltip>
              </Grid>
            </>
          ))}
          {/* Totals */}
          <>
            <Grid display={show} item size={{ xs: 5, md: 5, lg: 5, xl: 5 }}>
              <Typography align="right" variant="h6">
                Total :
              </Typography>
            </Grid>
            <Grid display={show} item size={{ xs: 2, md: 2, lg: 2, xl: 2 }}>
              <Typography variant="h6"> {formatCurrency(totalAmount)}</Typography>
            </Grid>
            <Grid display={show} item size={{ xs: 2, md: 2, lg: 2, xl: 2 }}>
              <Typography variant="h6">{formatCurrency(totalDiscount)}</Typography>
            </Grid>
            <Grid display={show} item size={{ xs: 2, md: 2, lg: 2, xl: 2 }}>
              <Button
                fullWidth
                sx={{ height: '100%', float: 'inline-end' }}
                startIcon={<Add />}
                variant="text"
                onClick={addFeeEntry}
              >
                Add Fees Head
              </Button>
            </Grid>
            <Grid display={show} item size={{ xs: 1, md: 1, lg: 1, xl: 1 }}></Grid>
          </>
          {/* Student Selection */}

          {/* Class */}
          <Grid item size={{ xs: 6, md: 6, lg: 6, xl: 6 }}>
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
          <Grid item size={{ xs: 6, md: 6, lg: 6, xl: 6 }}>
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
          <Grid size={{ xs: 12, md: 12, lg: 12 }}>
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
          <Grid
            position="fixed" // Fixed at a specific position on the screen
            bottom={20} // 20px from the bottom
            right={90} // 20px from the right
            zIndex={1000} // Ensure it's above other elements
          >
            <Button
              disabled={disableSubmitButton}
              onClick={handleCustomAllocateFees}
              startIcon={<Add />}
              variant="contained"
              color="primary"
            >
              Submit
            </Button>
          </Grid>
        </Grid>
      )}
    </>
  );
}

export default CustomFeesAllocationListPage;
