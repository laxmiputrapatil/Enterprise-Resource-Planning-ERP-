import React, { useEffect, useState } from 'react';
import {
  Button,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
  IconButton,
  Table,
  Box,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import { Add, Close, Download, UploadFile } from '@mui/icons-material';
import { getBranchData } from '../../../../../api/branchData';
import { hitApi } from '../../../../../api/apiCall';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router';
import accessDenied from 'src/assets/access-denied.png';

const mId = 6;
const sId = 3;

function MultipleImportPage() {
  const navigate = useNavigate();
  const [dataBranch, setDataBranch] = useState([]);
  const [dataClass, setDataClass] = useState([]);
  const [dataSection, setDataSection] = useState([]);
  const [branch, setBranch] = useState('');
  const [className, setClassName] = useState('');
  const [section, setSection] = useState('');
  const [file, setFile] = useState(null);
  const [errorsArray, setErrorsArray] = useState([]);
  const [isDisabled, setIsDisabled] = useState(false);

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

  const handleFileChange = (event) => {
    if (file && file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      alert('Please upload a valid CSV file.');
      return;
    } else {
      setFile(event.target.files[0]);
    }
  };

  // Fetch Branch
  useEffect(() => {
    const fetchBranchList = async () => {
      const fd2 = new FormData();
      fd2.append('programType', 'getBranchDetailsAll');
      fd2.append('authToken', localStorage.getItem('authToken') || '');

      try {
        const res = await getBranchData(fd2);
        // console.log("API Response:", res); // Debugging step
        // Ensure we correctly extract the array from the response
        const branches = Array.isArray(res?.data) ? res.data : [];
        setDataBranch(branches);
      } catch (error) {
        console.error('Error fetching branches:', error);
        setDataBranch([]); // Ensure we always set an array to prevent map errors
      }
    };

    fetchBranchList();
  }, []);

  // Fetch Classes
  async function fetchClasses(bid) {
    const fd = new FormData();
    fd.append('branch[]', bid);
    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getMultipleClassDetailsOnChangeOfBranch',
      fd,
    );
    //
    if (res.success) {
      setDataClass(res.data);
    } else {
      setDataClass([]);
      console.log(res.message);
    }
  }

  // Fetch Sections
  async function fetchSections(bid, cid) {
    const fd = new FormData();
    fd.append('branch[]', bid);
    fd.append('class[]', cid);
    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    //
    if (res.success) {
      setDataSection(res.data);
    } else {
      setDataSection([]);
      console.log(res.message);
    }
  }

  async function handleImportMultiple(e) {
    setIsDisabled(true);
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((value, key) => {
    //     console.log(key, value);
    // });
    const res = await hitApi('admission/createAdmission', 'importStudents', fd);
    //
    if (res.success) {
      setIsDisabled(false);
      toast.success(res.message);
      navigate(-1);
    } else {
      setIsDisabled(false);
      if (res.messages) {
        res.messages.forEach((message) => {
          toast.error(message);
        });
      } else {
        // res.data.forEach((ele) => toast.error(ele));
        setErrorsArray(res.data);
        toast.error(res.message);
      }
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
        <Grid container spacing={0}>
          {errorsArray?.length !== 0 && (
            <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
              <TableContainer
                sx={{
                  position: 'relative',
                  maxHeight: 200,
                  overflowY: 'auto',
                  scrollbarWidth: 'none',
                  my: 2,
                }}
              >
                {/* Sticky Delete Button */}
                <Box
                  sx={{
                    position: 'sticky',
                    top: 0,
                    right: 0,
                    zIndex: 2,
                    display: 'flex',
                    justifyContent: 'flex-end',
                    //   backgroundColor: 'white', // prevent overlap with table rows
                    p: 1, // optional padding
                  }}
                >
                  <Tooltip title="Clear List">
                    <IconButton
                      onClick={() => {
                        setErrorsArray([]);
                      }}
                      color="error"
                    >
                      <Close />
                    </IconButton>
                  </Tooltip>
                </Box>

                {/* Table and Rows */}
                <Table>
                  <TableBody>
                    {errorsArray?.map((ele, idx) => (
                      <TableRow sx={{ bgcolor: idx % 2 !== 0 ? '#FDEDE8' : '#fff' }} key={idx}>
                        <TableCell sx={{ borderBottom: 'none' }}>
                          <Typography variant="body1" color="red">
                            {idx + 1}. {ele}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          )}
          <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
            <Paper elevation={3} sx={{ mx: 'auto', outline: 'none', boxShadow: 'none' }}>
              <Typography variant="h6" gutterBottom>
                Multiple Import
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                1. Download the sample file.
                <br />
                2. Fill in the details carefully.
                <br />
                3. Ensure date format is YYYY-MM-DD.
                <br />
                4. Do not import duplicate roll numbers.
                <br />
                5. Use "Male" or "Female" for gender.
                <br />
                6. Leave login details blank if auto-generated.
                <br />
                7. Use Category ID from Category page.
                <br />
                8. Use GuardianUsername for existing parents.
                <br />
                <span style={{ color: 'red' }}>9. Please Note: All fields are manditory.</span>
                <br />
              </Typography>

              <form onSubmit={handleImportMultiple}>
                <Stack spacing={2}>
                  <a
                    href={'/sample-file.csv'}
                    download="sample-import.csv"
                    style={{ textDecoration: 'none' }}
                  >
                    <Button
                      fullWidth
                      variant="contained"
                      color="secondary"
                      startIcon={<Download />}
                    >
                      Download sample import file
                    </Button>
                  </a>
                <FormControl size="small" sx={{ width: '100%' }}>
  <InputLabel id="branchLabel">Select Branch</InputLabel>
  <Select
    name="branch"
    labelId="branchLabel"
    label="Select Branch"
    value={branch}
    onChange={(e) => {
      setBranch(e.target.value);
      fetchClasses(e.target.value);
    }}
    displayEmpty
    renderValue={(selected) => {
      if (!selected) return 'Select Branch';
      const selectedObj = dataBranch.find((b) => b.id === selected);
      const name = selectedObj?.name || '';
      return (
        <Box
          title={name} // full name on hover
          sx={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: 'block',
            width: '100%',
          }}
        >
          {name}
        </Box>
      );
    }}
    MenuProps={{
      PaperProps: {
        sx: {
          maxHeight: 300,
          width: 'auto',
        },
      },
    }}
    sx={{
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: 'black',
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: 'black',
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: 'black',
      },
    }}
  >
    <MenuItem value="" disabled>
      Select Branch
    </MenuItem>
    {dataBranch.map((item, index) => (
      <MenuItem
        key={index}
        value={item.id}
        title={item.name}
        sx={{
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '100%',
        }}
      >
        {item.name}
      </MenuItem>
    ))}
  </Select>
</FormControl>


                  <FormControl>
                    <InputLabel id="classLabel">Select Class</InputLabel>
                    <Select
                      name="class"
                      labelId="classLabel"
                      label="Select Class"
                      value={className}
                      onChange={(e) => {
                        setClassName(e.target.value);
                        fetchSections(branch, e.target.value);
                      }}
                      displayEmpty
                      disabled={!branch}
                    >
                      {dataClass.map((item, index) => (
                        <MenuItem key={index} value={item.key}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl>
                    <InputLabel id="sectoinLabel">Select Section</InputLabel>
                    <Select
                      name="section"
                      labelId="sectionLabel"
                      label="Select Section"
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      displayEmpty
                    >
                      {dataSection.map((item, index) => (
                        <MenuItem key={index} value={item.key}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    variant="contained"
                    color="success"
                    component="label"
                    startIcon={<UploadFile />}
                  >
                    Upload CSV
                    <input
                      name="file"
                      type="file"
                      hidden
                      accept=".csv"
                      onChange={handleFileChange}
                    />
                  </Button>
                  {file && <Typography variant="body2">Selected File: {file.name}</Typography>}

                  <Button
                    type="submit"
                    disabled={!file || isDisabled}
                    variant="contained"
                    color="primary"
                    startIcon={isDisabled ? <CircularProgress size={18} /> : <Add />}
                  >
                    {isDisabled ? 'Please Wait...' : 'Import'}
                  </Button>
                </Stack>
              </form>
            </Paper>
          </Grid>
        </Grid>
      )}
    </>
  );
}

export default MultipleImportPage;
