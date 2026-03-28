import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import Breadcrumb from '../../../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { hitApi } from '../../../../../../api/apiCall';
import { FilterAlt, Print } from '@mui/icons-material';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import CapitalizeWords from '../../../../../../utils/CapitalizeWords';
import * as XLSX from 'xlsx';

const mId = 16;
const sId = 3;

const currentDate = new Date();
const year = currentDate.getFullYear();
const month = String(currentDate.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed, pad with leading 0

function MonthAndDayWiseReportPage() {
  const branches = JSON.parse(localStorage.getItem('currentBranchId'));
  const [fetchedClass, setFetchedClass] = useState([]);
  const [fetchedSection, setFetchedSection] = useState([]);
  const [fetchedOverallReport, setFetchedOverallReport] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(`${year}-${month}`);
  const [loadingData, setLoadingData] = useState(false);
  const [isNoRecord, setIsNoRecord] = useState(false);
  const [isDlXlsx, setIsDlXlsx] = useState(false);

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

  async function fetchClass(branches) {
    const fd = new FormData();
    fd.append('branch[]', branches);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getMultipleClassDetailsOnChangeOfBranch',
      fd,
    );
    //
    if (res.success) {
      setFetchedClass(res.data);
    } else {
      setFetchedClass([]);
    }
  }

  useEffect(() => {
    if (branches) {
      fetchClass(branches);
    }
  }, [branches]);

  async function fetchSection(classes, branches) {
    const fd = new FormData();
    fd.append('class[]', classes);
    fd.append('branch[]', branches);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi(
      'multiple/getMultipleDetails',
      'getMultipleSectionDetailsOnChangeOfBranch',
      fd,
    );
    //
    if (res.success) {
      setFetchedSection(res.data);
    } else {
      setFetchedSection([]);
    }
  }

  const isOkay = selectedClass && selectedSection;

  async function FetchOverallReport(classId, sectionId, month) {
    setFetchedOverallReport([]);
    setIsNoRecord(false);
    setLoadingData(true);
    const fd = new FormData();
    fd.append('classId', classId);
    fd.append('section', sectionId);
    fd.append('month', month);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('reports/attedance', 'getStudentAttendanceFromMonthAndDay', fd);
    // console.log(res);

    if (res.success) {
      setFetchedOverallReport(res.data);
      setLoadingData(false);
      setIsNoRecord(false);
      if (res.data.length === 0) {
        setIsNoRecord(true);
      }
    } else {
      setFetchedOverallReport([]);
      setLoadingData(false);
      setIsNoRecord(true);
    }
  }

  const downloadReceiptExcel = () => {
    setIsDlXlsx(true);
    // Ensure the table exists
    const tableElement = document.querySelector('#receipt-table table');
    if (!tableElement) {
      console.error('❌ Table element not found!');
      toast.error('❌ Table element not found!');
      setIsDlXlsx(false);
      return;
    }

    let tableHeaders = [];
    let tableRows = [];

    // **Extract Table Headers**
    const headerRows = tableElement.querySelectorAll('thead tr');
    if (headerRows.length > 0) {
      const lastHeaderRow = headerRows[headerRows.length - 1];
      tableHeaders = Array.from(lastHeaderRow.querySelectorAll('th, td')).map((th) =>
        th.innerText.trim(),
      );
    }

    // **Extract Table Body Data**
    const bodyRows = tableElement.querySelectorAll('tbody tr');
    bodyRows.forEach((row) => {
      const rowData = Array.from(row.querySelectorAll('td')).map((td) => td.innerText.trim());
      if (rowData.length > 0) {
        tableRows.push(rowData);
      }
    });

    if (tableHeaders.length === 0 || tableRows.length === 0) {
      console.error('❌ Table data is empty!');
      toast.error('❌ Table data is empty!');
      setIsDlXlsx(false);
      return;
    }

    // **Create the Excel Sheet**
    const worksheet = XLSX.utils.aoa_to_sheet([tableHeaders, ...tableRows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Day Wise Report');

    // **Download the Excel file**
    XLSX.writeFile(workbook, 'MonthAndDayWiseReport.xlsx');
    setIsDlXlsx(false);
  };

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
        <Grid Grid container spacing={3}>
          {
            // fetchedFeeReport.length === 0 &&
            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <Breadcrumb
                title="Month & Day"
                subtitle={localStorage.getItem('currentBranchName') || ''}
              >
                <Box>
                  <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
                </Box>
              </Breadcrumb>
            </Grid>
          }

     <>
  {/* Class */}
  <Grid item size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 3 }}>
    <FormControl fullWidth>
      <InputLabel id="classLabel">Select Class</InputLabel>
      <Select
        fullWidth
        label="Select Class"
        labelId="classLabel"
        defaultValue={selectedClass}
        onChange={(e) => {
          setSelectedClass(e.target.value);
          fetchSection(e.target.value, branches);
        }}
        name="classId"
      >
        {fetchedClass?.map((option) => (
          <MenuItem key={option.key} value={option.key}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>

  {/* Section */}
  <Grid item size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 3 }}>
    <FormControl fullWidth>
      <InputLabel id="SectionLabel">Select Section</InputLabel>
      <Select
        fullWidth
        label="Select Section"
        labelId="SectionLabel"
        defaultValue={selectedSection}
        onChange={(e) => {
          setSelectedSection(e.target.value);
        }}
        name="classId"
      >
        {fetchedSection?.length > 0 && (
          <MenuItem value="all">Select All</MenuItem>
        )}
        {fetchedSection?.map((option) => (
          <MenuItem key={option.key} value={option.key}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>

  {/* Month */}
  <Grid item size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 3 }}>
    <TextField
      fullWidth
      label="Month"
      name="date"
      type="month"
      value={selectedMonth}
      onChange={(e) => {
        setSelectedMonth(e.target.value);
      }}
      InputLabelProps={{
        shrink: true,
      }}
    />
  </Grid>

  {/* Filter Button */}
  <Grid item size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 3 }}>
    <Button
      onClick={() =>
        FetchOverallReport(selectedClass, selectedSection, selectedMonth)
      }
      disabled={!isOkay}
      sx={{ height: '100%', width: '100%' }}
      startIcon={<FilterAlt />}
    >
      Filter
    </Button>
  </Grid>
</>

          {fetchedOverallReport.length > 0 && (
            <Grid item xs={12} sm={12} lg={12} xl={12}>
              <Box
                sx={{
                  width: '100%',
                  overflowX: 'auto',
                }}
              >
                <TableContainer
                  id="receipt-table"
                  component={Paper}
                  sx={{
                    maxHeight: '55vh',
                    overflowY: 'auto',
                    overflowX: 'auto',
                    scrollbarWidth: 'none', // Firefox
                    '&::-webkit-scrollbar': { display: 'none' }, // Chrome/Safari
                  }}
                >
                  <Table sx={{ minWidth: '100%', whiteSpace: 'nowrap' }}>
                    <TableHead
                      sx={{ position: 'sticky', top: 0, backgroundColor: '#fff', zIndex: 2 }}
                    >
                      <TableRow sx={{ position: 'sticky', top: 0, background: '#5d87ff' }}>
                        <TableCell sx={{ width: '5%', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            #
                          </Typography>
                        </TableCell>
                        <TableCell
                          sx={{
                            width: '200px',
                            textAlign: 'left',
                            position: 'sticky',
                            left: 0,
                            top: 0,
                            background: '#5d87ff',
                            zIndex: 2, // one above the table body
                          }}
                        >
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Student Name
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Father Name
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Class
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Hostel
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Absent
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Present
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Half Day
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Total Days
                          </Typography>
                        </TableCell>
                        {Object.keys(fetchedOverallReport[0].attendance).map((ele) => (
                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            <Typography variant="body1" fontWeight={'600'} color="#fff">
                              {ele.split('-').reverse().join('/')}
                            </Typography>
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {fetchedOverallReport?.map((ele, index) => (
                        <TableRow
                          sx={{
                            // backgroundColor: index % 2 !== 0 ? 'rgba(0, 0, 0, 0.04)' : 'white', // Light gray for even rows
                            backgroundColor: index % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                          }}
                          key={index}
                        >
                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            {index + 1}
                          </TableCell>
                          <TableCell
                            sx={{
                              width: '200px',
                              textAlign: 'left',
                              position: 'sticky',
                              left: 0,
                              background: index % 2 !== 0 ? '#ecf2ff' : 'white', // matches row stripe
                              zIndex: 1,
                            }}
                          >
                            <Typography variant="body1" fontWeight={'600'}>
                              {CapitalizeWords(ele?.studentName)} ( {ele?.rollNo})
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            {CapitalizeWords(ele?.fatherName)}
                          </TableCell>
                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            {ele?.className} ( {ele?.sectionName} )
                          </TableCell>
                          <TableCell sx={{ width: '12.5%', textAlign: 'center' }}>
                            {ele?.isHostel === '0' ? 'No' : 'Yes'}
                          </TableCell>

                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                              {ele?.totalAbsent}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                              {ele?.totalPresent}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                              {ele?.totalHalfDay}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                              {ele?.totalDays}
                            </Typography>
                          </TableCell>

                          {Object.values(ele.attendance).map((eachKey) => (
                            <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                              <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                                {eachKey}
                              </Typography>
                            </TableCell>
                          ))}

                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                              {ele?.present_count}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Grid>
          )}

          {fetchedOverallReport.length > 0 && (
            <Grid item size={{ xs: 12, sm: 12, lg: 12, xl: 12 }}>
              <Stack
                display={'flex'}
                justifyContent={'end'}
                alignItems={'end'}
                spacing={2}
                direction={'row'}
              >
                <Button
                  onClick={downloadReceiptExcel}
                  disabled={isDlXlsx}
                  startIcon={isDlXlsx ? <CircularProgress size={15} /> : <Print />}
                >
                  {isDlXlsx ? 'Processing...' : 'xlsx'}
                </Button>
                {/* <Button
                  disabled={isDlPdf}
                  onClick={downloadReceipt}
                  startIcon={isDlPdf ? <CircularProgress size={15} /> : <Print />}
                >
                  {isDlPdf ? 'Processing...' : 'pdf'}
                </Button> */}
              </Stack>
            </Grid>
          )}

          {loadingData && (
            <Grid
              item
              size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
              display={'flex'}
              justifyContent={'center'}
              alignItems={'center'}
            >
              <CircularProgress />
            </Grid>
          )}

          {isNoRecord && (
            <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}
        </Grid>
      )}
    </>
  );
}

export default MonthAndDayWiseReportPage;
