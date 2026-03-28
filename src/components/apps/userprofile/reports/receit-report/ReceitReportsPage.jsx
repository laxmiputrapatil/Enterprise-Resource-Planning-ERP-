import React, { useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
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
  TableFooter,
  TableHead,
  TableRow,
  Typography,
  TextField,
  CircularProgress,
} from '@mui/material';
import { getBranchData } from '../../../../../api/branchData';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { hitApi } from '../../../../../api/apiCall';
import { FilterAlt, Print } from '@mui/icons-material';
import Breadcrumb from '../../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import NoData from 'src/assets/NoData.jpg';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import CapitalizeWords from 'src/utils/CapitalizeWords.js';
import accessDenied from 'src/assets/access-denied.png';
import { axiosInstance } from '../../../../../api/apiInstance';

const mId = 14;
const sId = 2;

const paymentMode = [
  {
    id: '0',
    name: 'All',
  },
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

function ReceitReportsPage() {
  const [fetchedBranch, setFetchedBranch] = useState([]);
  const [fetchedFeeType, setFetchedFeeType] = useState([]);
  const [fetchedFeeReport, setFetchedFeeReport] = useState([]);
  const [selectedFeeType, setSelectedFeeType] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState([]);
  const [selectedPayMode, setSelectedPayMode] = useState(0);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [noData, setNoData] = useState(false);
  const [isDlPdf, setIsDlPdf] = useState(false);
  const [isDlXlsx, setIsDlXlsx] = useState(false);

  const [access, setAccess] = useState({});

  const [dateRangeAccess, setDateRangeAccess] = useState("yes");
  const [quickDate, setQuickDate] = useState("today");

  const ALL_FEES_OPTION = { label: "All", value: "ALL" };

  async function fetchProfile() {
    try {
      const fd = new FormData();
      fd.append("programType", "getDetailsForUpdate");
      fd.append("authToken", localStorage.getItem("authToken") || "");
      fd.append("token", localStorage.getItem("token") || "");
      fd.append("id", localStorage.getItem("staffId") || "");

      const response = await axiosInstance.post("employee/employeeCurl", fd);

      const profile = response?.data?.data?.[0];

      const dr = profile?.dateRange || "yes";
      setDateRangeAccess(dr);

    } catch (error) {
      console.error(error);
    }
  }
  useEffect(() => {
    fetchProfile();
  }, []);

  const setQuickDates = (type) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const todayStr = today.toISOString().split("T")[0];
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    if (type === "today") {
      setStartDate(todayStr);
      setEndDate(todayStr);
    }

    if (type === "yesterday") {
      setStartDate(yesterdayStr);
      setEndDate(todayStr);
    }

    setQuickDate(type);
  };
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

  const downloadReceipt = () => {
    setIsDlPdf(true);
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth(); // Get PDF page width
    doc.setFontSize(18);

    // Center the "Fee Receipt" heading
    // Center the "Fee Receipt" heading and add extra space below it
    const title = 'Collection Wise Report';
    const textWidth = doc.getTextWidth(title);
    const centerX = (pageWidth - textWidth) / 2; // Calculate center position
    doc.text(title, centerX, 15); // Moved down from 10 to 15 for more space

    // Function to print multiple lines for branches, but comma-separated for others

    const printFilters = (doc, label, values, x, y, lineHeight, isMultiline = false) => {
      doc.text(label, x, y); // Print the label first
      y += lineHeight;

      if (values.length === 0) {
        doc.text('N/A', x + 10, y);
        y += lineHeight;
      } else {
        if (isMultiline) {
          // Print each value on a new line (for Branches)
          values.forEach((value) => {
            doc.text(value, x + 10, y);
            y += lineHeight;
          });
        } else {
          // Print values in a single line, comma-separated
          const text = values?.join(', ');
          const splitText = doc.splitTextToSize(text, pageWidth - 28);
          splitText.forEach((line) => {
            doc.text(line, x + 10, y);
            y += lineHeight;
          });
        }
      }

      return y + 2; // Extra space after each section
    };

    doc.setFontSize(10);
    let yPosition = 25; // More space below the title

    // Define filters: Branches are multiline, others are comma-separated
    yPosition = printFilters(
      doc,
      'Branch(s):',
      selectedBranch?.map((ele) => ele.name) || [],
      14,
      yPosition,
      6,
      true,
    );
    yPosition = printFilters(
      doc,
      'Date Range:',
      [
        `${startDate?.split('-').reverse().join('-')} to ${endDate
          ?.split('-')
          .reverse()
          .join('-')}`,
      ],
      14,
      yPosition,
      6,
    );

    const tableElement = document.querySelector('#receipt-table table');
    if (!tableElement) {
      console.error('❌ Table element not found!');
      toast.error('❌ Table element not found!');
      setIsDlPdf(false);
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
      setIsDlPdf(false);
      return;
    }

    // // **Calculate Footer Totals**
    const totalAllocated = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr.paid_amount || 0),
      0,
    );
    const totalPaid = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr?.paymentType === 'Cash' ? curr?.paid_amount : 0),
      0,
    );
    const totalDiscount = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr?.paymentType !== 'Cash' ? curr?.paid_amount : 0),
      0,
    );

    // **Footer Row Data**
    const footerRow = ['', '', '', '', 'Total', totalAllocated, totalPaid, totalDiscount];

    if (footerRow.some((cell) => cell !== '')) {
      tableRows.push(footerRow);
    }

    // **Generate the PDF Table with Footer**
    // autoTable(doc, {
    //     head: [tableHeaders],
    //     body: tableRows,
    //     startY: yPosition + 5, // Position table below Stack data
    //     styles: { fontSize: 8, cellPadding: 2 },
    //     margin: { top: 20 },
    // });

    autoTable(doc, {
      head: [tableHeaders],
      body: tableRows,
      startY: yPosition + 5,
      styles: {
        fontSize: 8,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [93, 135, 255], // #5d87ff in RGB
        textColor: [255, 255, 255], // white
        fontStyle: 'bold',
      },
      footStyles: {
        fillColor: [93, 135, 255], // Same as head
        textColor: [255, 255, 255], // white
        fontStyle: 'bold',
      },
      bodyStyles: {
        fillColor: [255, 255, 255], // white background
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [236, 242, 255], // #ecf2ff
      },
      margin: { top: 20 },
      showFoot: 'lastPage',
    });

    doc.save('CollectionWiseReceiptReport.pdf');
    setIsDlPdf(false);
  };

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

    // ⭐⭐ Insert the Footer Row (Totals) here ⭐⭐
    const totalAllocated = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr.paid_amount || 0),
      0,
    );
    const totalPaid = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr?.paymentType === 'Cash' ? curr?.paid_amount : 0),
      0,
    );
    const totalDiscount = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr?.paymentType !== 'Cash' ? curr?.paid_amount : 0),
      0,
    );

    // const footerRow = ['', '', '', '', 'Total', totalAllocated, totalPaid, totalDiscount];

    // **Format Currency**
    const formatCurrency = (amount) => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
      }).format(amount);
    };

    // **Footer Row Data**
    const footerRow = [
      '',
      '',
      '',
      '',
      'Total',
      Number(totalAllocated),
      Number(totalPaid),
      Number(totalDiscount),
      // formatCurrency(totalDue),
    ];

    if (footerRow.some((cell) => cell !== '')) {
      tableRows.push(footerRow);
    }

    // **Create the Excel Sheet**
    const worksheet = XLSX.utils.aoa_to_sheet([tableHeaders, ...tableRows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Collection Wise Receipt Report');

    // **Download the Excel file**
    XLSX.writeFile(workbook, 'CollectionWiseReceiptReport.xlsx');
    setIsDlXlsx(false);
  };

  useEffect(() => {
    async function fetchBranch() {
      const fd = new FormData();
      fd.append("programType", "getBranchDetailsAll");

      const res1 = await getBranchData(fd);

      if (res1.success) {
        setFetchedBranch(res1.data);

        // ⭐ Get branch from localStorage
        const currentBranchId = localStorage.getItem("currentBranchId");

        if (currentBranchId) {
          const branch = res1.data.find(
            (b) => String(b.id) === String(currentBranchId)
          );

          if (branch) {
            setSelectedBranch([branch]); // Autocomplete expects array
            fetchFeesType([branch]);     // Load fee types automatically
          }
        }
      } else {
        setFetchedBranch([]);
      }
    }

    fetchBranch();
  }, []);

  async function fetchFeesType(branches) {
    const fd = new FormData();
    branches.forEach((ele) => {
      fd.append('branch[]', ele.id);
    });
    fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi(
      'studentAccounting/feesType',
      'getFeesTypeOnChangeOfMultipleBranch',
      fd,
    );

    if (res.success) {
      setFetchedFeeType(res.data);
    } else {
      setFetchedFeeType([]);
    }
  }

  async function fetchFeeReport(branches, feeHead, payMode, sdate, edate) {
    const fd = new FormData();
    fd.append('fromDate', sdate);
    fd.append('toDate', edate);
    branches.forEach((ele) => fd.append('branch[]', ele.id));
    feeHead.forEach((ele) => fd.append('feesHead[]', ele.value));
    fd.append('payVia', payMode);

    fd.forEach((v, k) => console.log(k, v))
    const res = await hitApi('reports/feeReports', 'receiptReports', fd);
    console.log('Receipt Report API response', res);
    if (res.success) {
      if (res.data?.length === 0) {
        setNoData(true);
      } else {
        setNoData(false);
      }
      setFetchedFeeReport(res.data);
    } else {
      res.messages?.map((err) => toast.error(err));
      setFetchedFeeReport([]);
    }
  }

  const isOkay = selectedBranch.length > 0 && fetchedBranch.length > 0 && !!startDate && !!endDate;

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
          {fetchedFeeReport.length === 0 && (
            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <Breadcrumb
                title="Collection Wise Report"
                subtitle={localStorage.getItem('currentBranchName') || ''}
              >
                <Box>
                  <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
                </Box>
              </Breadcrumb>
            </Grid>
          )}
          {
            // fetchedFeeReport.length === 0 &&
            <>
              {/* Branch Autocomplete - Full Width */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Autocomplete
                  multiple
                  fullWidth
                  options={fetchedBranch}
                  getOptionLabel={(option) => option.name}
                  value={selectedBranch}
                  onChange={(e, newValue) => {
                    setSelectedBranch(newValue);
                    fetchFeesType(newValue);
                    // fetchClass(newValue)
                    // setSelectedClass([]); // Reset section selection
                  }}
                  filterSelectedOptions
                  renderInput={(params) => (
                    <CustomTextField {...params} placeholder="Select Branch" aria-label="classes" />
                  )}
                />
              </Grid>

              {/* Date Range - Full Width with internal grid */}
              {/* Date Range */}
              <Grid item size={{ xs: 12, sm: 12, lg: 12, xl: 12 }}>

                {(dateRangeAccess === "yes" || dateRangeAccess === "") ? (

                  <Grid container spacing={3}>
                    <Grid item size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        label="Start Date"
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>

                    <Grid item size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        label="End Date"
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                  </Grid>

                ) : (

                  <Stack direction="row" spacing={3} alignItems="center">

                    <Typography variant="body1">
                      Select Day
                    </Typography>

                    <Button
                      variant={quickDate === "yesterday" ? "contained" : "outlined"}
                      onClick={() => setQuickDates("yesterday")}
                    >
                      Yesterday
                    </Button>

                    <Button
                      variant={quickDate === "today" ? "contained" : "outlined"}
                      onClick={() => setQuickDates("today")}
                    >
                      Today
                    </Button>

                  </Stack>

                )}

              </Grid>

              {/* Fees Type - Full Width */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Autocomplete
                  multiple
                  disableCloseOnSelect
                  fullWidth
                  options={[ALL_FEES_OPTION, ...fetchedFeeType]}
                  getOptionLabel={(option) => option.label}
                  value={selectedFeeType}
                  onChange={(e, newValue) => {

                    // If "All" selected
                    if (newValue.find((v) => v.value === "ALL")) {
                      setSelectedFeeType(fetchedFeeType);
                      return;
                    }

                    setSelectedFeeType(newValue);
                  }}
                  filterSelectedOptions
                  renderInput={(params) => (
                    <CustomTextField
                      {...params}
                      placeholder="Select Fees Type"
                      aria-label="students"
                    />
                  )}
                />
              </Grid>

              {/* Payment Mode and Filter Button - Full Width with internal grid */}
              <Grid size={{ xs: 12, sm: 12, lg: 12, xl: 12 }}>
                <Grid container spacing={3}>
                  {/* Payment Mode */}
                  <Grid item size={{ xs: 12, sm: 6, lg: 6, xl: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel id={'paymentLabel'}>Select Payment Mode</InputLabel>
                      <Select
                        fullWidth
                        label="Select Payment Mode *"
                        labelId={'paymentLabel'}
                        defaultValue={selectedPayMode}
                        onChange={(e) => {
                          setSelectedPayMode(e.target.value);
                        }}
                        name="payVia"
                      >
                        {paymentMode?.map((paymode) => (
                          <MenuItem key={paymode.id} value={paymode.id}>
                            {paymode.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  {/* Submit Button */}
                  <Grid item size={{ xs: 12, sm: 6, lg: 6, xl: 6 }}>
                    <Button
                      onClick={() => {
                        fetchFeeReport(
                          selectedBranch,
                          selectedFeeType,
                          selectedPayMode,
                          startDate,
                          endDate,
                        );
                      }}
                      disabled={!isOkay}
                      startIcon={<FilterAlt />}
                      sx={{ height: '56px', width: '100%' }}
                    >
                      Filter
                    </Button>
                  </Grid>
                </Grid>
              </Grid>
            </>
          }
          {/* Table */}
          {fetchedFeeReport.length > 0 && (
            <Grid item size={{ xs: 12 }}>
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
                    maxHeight: '75vh',
                    overflowY: 'auto',
                    overflowX: 'auto',
                    scrollbarWidth: 'none', // Firefox
                    '&::-webkit-scrollbar': { display: 'none' }, // Chrome/Safari
                  }}
                >
                  <Table sx={{ minWidth: '100%', whiteSpace: 'nowrap' }}>
                    <TableHead sx={{ backgroundColor: '#fff', zIndex: 2 }}>
                      <>
                        <TableRow sx={{ width: '100%' }}>
                          <TableCell sx={{ borderBottom: 'none', py: '6px' }} colSpan={9}>
                            <Typography variant="body1" color="initial">
                              Branch(s): {selectedBranch?.map((ele) => ele.name).join(' , ')}
                            </Typography>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ borderBottom: 'none', py: '6px' }} colSpan={9}>
                            <Typography variant="body1" color="initial">
                              Date : {startDate?.split('-').reverse().join('-')} to{' '}
                              {endDate?.split('-').reverse().join('-')}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </>
                      <TableRow
                        sx={{ position: 'sticky', top: 0, background: '#5d87ff', color: '#ffffff' }}
                      >
                        <TableCell sx={{ width: '1%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            #
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '6%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            Student Name
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '6%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            Father Name
                          </Typography>
                        </TableCell>
                        {/* <TableCell sx={{ width: "6%", textAlign: "left",p: '0.35rem 0.5rem' }}><Typography variant="body1" color='#fff' fontWeight={600} >Mother Name</Typography></TableCell> */}
                        <TableCell sx={{ width: '6%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            Class
                          </Typography>
                        </TableCell>
                        {/* <TableCell sx={{ width: "6%", textAlign: "left",p: '0.35rem 0.5rem' }}><Typography variant="body1" color='#fff' fontWeight={600} >Mobile No</Typography></TableCell> */}
                        <TableCell sx={{ width: '6%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            Fees Type
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '4%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            Amount
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '2%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            Cash
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '3%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            Online
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '3%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            Date
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '6%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            UTR No
                          </Typography>
                        </TableCell>
                        {/* <TableCell sx={{ width: "6%", textAlign: "left",p: '0.35rem 0.5rem' }}><Typography variant="body1" color='#fff' fontWeight={600} >Pay Via.,</Typography></TableCell> */}
                        <TableCell sx={{ width: '9%', textAlign: 'left', p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" color="#fff" fontWeight={600}>
                            Receipt No.
                          </Typography>
                        </TableCell>
                        {/* <TableCell sx={{ width: "6%", textAlign: "left",p: '0.35rem 0.5rem' }}><Typography variant="body1" color='#fff' fontWeight={600} >Date</Typography></TableCell> */}
                        {/* <TableCell sx={{ width: "7%", textAlign: "left",p: '0.35rem 0.5rem' }}><Typography variant="body1" color='#fff' fontWeight={600} >Collected By</Typography></TableCell> */}
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {fetchedFeeReport?.map((ele, index) => (
                        <TableRow
                          sx={{ backgroundColor: index % 2 !== 0 ? '#ecf2ff' : 'white' }}
                          key={index}
                        >
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {index + 1}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {CapitalizeWords(ele?.student_name)}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {CapitalizeWords(ele?.father_name)}
                              {/* {ele?.father_name} */}
                            </Typography>
                          </TableCell>
                          {/* <TableCell sx={{p: '0.35rem 0.5rem'}} >{ele?.mother_name}</TableCell> */}
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {ele?.class_name.split(' ').slice(0, 2).join(' ')} -{' '}
                              {ele?.section_name}
                            </Typography>
                          </TableCell>
                          {/* <TableCell sx={{p: '0.35rem 0.5rem'}} >{ele?.class_name} &nbsp;&nbsp; ( {ele?.section_name} )</TableCell> */}
                          {/* <TableCell sx={{p: '0.35rem 0.5rem'}} >{ele?.student_mobile}</TableCell> */}
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {ele?.fee_type_name}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {Number(ele?.paid_amount.split('.')[0])}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {Number(
                                ele?.paymentType === 'Cash' ? ele?.paid_amount.split('.')[0] : '',
                              )}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {Number(
                                ele?.paymentType !== 'Cash' ? ele?.paid_amount.split('.')[0] : '',
                              )}
                            </Typography>
                          </TableCell>
                          {/* <TableCell sx={{p: '0.35rem 0.5rem'}} >{ele?.utrNo}</TableCell> */}
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {ele?.date?.split('-').reverse().join('-')}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {ele?.utrNo}
                            </Typography>
                          </TableCell>
                          {/* <TableCell sx={{p: '0.35rem 0.5rem'}} >{ele?.paymentType}</TableCell> */}
                          <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                            <Typography variant="body1" fontWeight={600}>
                              {ele?.receiptNumber}
                            </Typography>
                          </TableCell>
                          {/* <TableCell sx={{p: '0.35rem 0.5rem'}} >{ele?.date?.split('-')?.reverse()?.join('-')}</TableCell> */}
                          {/* <TableCell sx={{p: '0.35rem 0.5rem'}} >{ele?.collectedBy}</TableCell> */}
                        </TableRow>
                      ))}
                    </TableBody>

                    <TableFooter sx={{ position: 'sticky', bottom: 0, background: '#5d87ff' }}>
                      <TableRow>
                        <TableCell sx={{ p: '0.35rem 0.5rem' }} colSpan={4}></TableCell>
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography
                            variant="body1"
                            textAlign={'right'}
                            fontWeight={600}
                            color="#fff"
                          >
                            Total
                          </Typography>
                        </TableCell>
                        {/* Amount */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#fff">
                            {fetchedFeeReport?.reduce((accu, curr) => {
                              return accu + Number(curr.paid_amount);
                            }, 0)}
                          </Typography>
                        </TableCell>
                        {/* Cash */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#fff">
                            {fetchedFeeReport?.reduce((accu, curr) => {
                              return (
                                accu + Number(curr?.paymentType === 'Cash' ? curr?.paid_amount : 0)
                              );
                            }, 0)}
                          </Typography>
                        </TableCell>
                        {/* Online */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#fff">
                            {fetchedFeeReport?.reduce((accu, curr) => {
                              return (
                                accu + Number(curr?.paymentType !== 'Cash' ? curr?.paid_amount : 0)
                              );
                            }, 0)}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.35rem 0.5rem' }} colSpan={2}></TableCell>
                        <TableCell sx={{ p: '0.35rem 0.5rem' }} colSpan={4}></TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </TableContainer>
              </Box>
            </Grid>
          )}
          {/* No Data Message */}
          {noData && (
            <Grid width={'100%'} item xs={12} sm={12} lg={12} xl={12}>
              <Stack width={'100%'} alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h3" color="initial">
                  No Record!
                </Typography>
              </Stack>
            </Grid>
          )}
          {fetchedFeeReport.length > 0 && (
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
                <Button
                  disabled={isDlPdf}
                  onClick={downloadReceipt}
                  startIcon={isDlPdf ? <CircularProgress size={15} /> : <Print />}
                >
                  {isDlPdf ? 'Processing...' : 'pdf'}
                </Button>
              </Stack>
            </Grid>
          )}
        </Grid>
      )}
    </>
  );
}

export default ReceitReportsPage;