import React, { useEffect, useState } from 'react';
import {
  Autocomplete,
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
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { getBranchData } from '../../../../../api/branchData';
import CustomTextField from '../../../../forms/theme-elements/CustomTextField';
import { hitApi } from '../../../../../api/apiCall';
import { getSettingsData } from '../../../../../api/settings';
import { FilterAlt, Print } from '@mui/icons-material';
import Breadcrumb from '../../../../../layouts/full/shared/breadcrumb/Breadcrumb';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import { formatCurrency } from '../../../../../utils/currency-formatter/currencyFormater';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import NoData from 'src/assets/NoData.jpg';
import * as XLSX from 'xlsx';
import accessDenied from 'src/assets/access-denied.png';
import CapitalizeWords from '../../../../../utils/CapitalizeWords';

const mId = 14;
const sId = 1;

function FeesReportsPage() {
  const [fetchedBranch, setFetchedBranch] = useState([]);
  const [fetchedClass, setFetchedClass] = useState([]);
  const [fetchedSection, setFetchedSection] = useState([]);
  const [fetchedFeeType, setFetchedFeeType] = useState([]);
  const [fetchedSession, setFetchedSession] = useState([]);
  const [fetchedFeeReport, setFetchedFeeReport] = useState([]);
  const [selectedFeeType, setSelectedFeeType] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState([]);
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [noData, setNoData] = useState(false);
  const [isDlPdf, setIsDlPdf] = useState(false);
  const [isDlXlsx, setIsDlXlsx] = useState(false);
  const SELECT_ALL = { label: "Select All", value: "ALL" };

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
    const title = 'Allocation Receipt';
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
          const text = values.join(', ');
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
      'Class(s):',
      selectedClass?.map((ele) => ele.label) || [],
      14,
      yPosition,
      6,
    );
    yPosition = printFilters(
      doc,
      'Section(s):',
      selectedSection?.map((ele) => ele.label) || [],
      14,
      yPosition,
      6,
    );
    // yPosition = printFilters(
    //   doc,
    //   'Fees Head(s):',
    //   selectedFeeType?.map((ele) => ele.label) || [],
    //   14,
    //   yPosition,
    //   6,
    // );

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

    // **Calculate Footer Totals**
    const totalAllocated = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr.allocated_amount || 0),
      0,
    );
    const totalPaid = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr.total_paid || 0),
      0,
    );
    const totalDiscount = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr.discountAtPayment || 0),
      0,
    );
    const totalDue = totalAllocated - totalPaid;

    // **Format Currency**
    const formatCurrency = (amount) => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
      })
        .format(amount)
        .replace(/^₹/, '₹ ');
    };

    // **Footer Row Data**
    const footerRow = ['', '', '', '', 'Total', totalAllocated, totalPaid, totalDiscount, totalDue];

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
        fillColor: [92, 135, 255], // #5d87ff in RGB
        textColor: 0,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fillColor: [255, 255, 255], // default white
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [236, 242, 255], // #ecf2ff in RGB (your alternate row)
      },
      margin: { top: 20 },
    });

    doc.save('AllocationReport.pdf');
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

    // **Calculate Footer Totals**
    const totalAllocated = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr.allocated_amount || 0),
      0,
    );
    const totalPaid = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr.total_paid || 0),
      0,
    );
    const totalDiscount = fetchedFeeReport?.reduce(
      (acc, curr) => acc + Number(curr.discountAtPayment || 0),
      0,
    );
    const totalDue = totalAllocated - totalPaid;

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
      '',
      formatCurrency(totalAllocated),
      formatCurrency(totalPaid),
      formatCurrency(totalDiscount),
      formatCurrency(totalDue),
    ];

    if (footerRow.some((cell) => cell !== '')) {
      tableRows.push(footerRow);
    }

    // **Create the Excel Sheet**
    const worksheet = XLSX.utils.aoa_to_sheet([tableHeaders, ...tableRows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Allocation Report');

    // **Download the Excel file**
    XLSX.writeFile(workbook, 'AllocationReport.xlsx');
    setIsDlXlsx(false);
  };

  useEffect(() => {
    async function fetchBranch() {
      const fd = new FormData();
      fd.append('programType', 'getBranchDetailsAll');
      const res1 = await getBranchData(fd);

      if (res1.success) {
        setFetchedBranch(res1.data);

        // ✅ Get current branch from localStorage
        const currentBranchId = localStorage.getItem("currentBranchId");

        if (currentBranchId) {
          const branch = res1.data.find((b) => String(b.id) === String(currentBranchId));
          if (branch) {
            setSelectedBranch([branch]); // Autocomplete expects array
            fetchClass([branch]); // Load classes automatically
          }
        }

      } else {
        setFetchedBranch([]);
      }

      const res2 = await getSettingsData(
        'settings/sessionSettingsCurl',
        'getSessionDetailsForSelect',
        new FormData(),
      );

      console.log('Session API response', res2);

      if (res2.success) {
        setFetchedSession(res2.data);

        // ✅ Get session from localStorage
        const currentSession = localStorage.getItem("sessionId");

        if (currentSession) {
          const session = res2.data.find(
            (s) => String(s.id) === String(currentSession)
          );

          if (session) {
            setSelectedSession(session.id);
          }
        }

      } else {
        setFetchedSession([]);
      }
    }

    fetchBranch();
  }, []);

  async function fetchClass(branches) {
    const fd = new FormData();
    branches.forEach((ele) => {
      fd.append('branch[]', ele.id);
    });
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

  async function fetchSection(classes, branches) {
    const fd = new FormData();
    classes.forEach((ele) => {
      fd.append('class[]', ele.key);
    });
    branches.forEach((ele) => {
      fd.append('branch[]', ele.id);
    });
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

  async function fetchFeesType(branches) {
    const fd = new FormData();
    branches.forEach((ele) => {
      fd.append('branch[]', ele.id);
    });
    // fd.forEach((v, k) => console.log(k, v));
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

  async function fetchFeeReport(branches, classes, sections, session, feeHead) {
    const fd = new FormData();
    fd.append('selectedSession', session);
    branches.forEach((ele) => fd.append('branch[]', ele.id));
    classes.forEach((ele) => fd.append('classId[]', ele.key));
    sections.forEach((ele) => fd.append('section[]', ele.key));
    feeHead.forEach((ele) => fd.append('feesHead[]', ele.value));
    // fd.forEach((v, k) => console.log(k, v))
    const res = await hitApi(
      'reports/feeReports',
      'totalAllocationDetailsOnSessionAndFeesHead',
      fd,
    );

    console.log('Fee Report API response', res);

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

  const isOkay =
    selectedBranch.length > 0 &&
    selectedClass.length > 0 &&
    selectedSection.length > 0 &&
    selectedFeeType.length > 0 &&
    selectedSession;

  // console.log(selectedBranch, selectedClass, selectedSection, selectedSession, selectedFeeType);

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
                title="Allocation Report"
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
              {/* Branch Autocomplete */}
              <Grid size={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <Autocomplete
                  multiple
                  fullWidth
                  options={fetchedBranch}
                  getOptionLabel={(option) => option.name}
                  value={selectedBranch}
                  onChange={(e, newValue) => {
                    setSelectedBranch(newValue);
                    fetchClass(newValue);
                    setSelectedClass([]); // Reset section selection
                  }}
                  filterSelectedOptions
                  renderInput={(params) => (
                    <CustomTextField {...params} placeholder="Select Branch" aria-label="classes" />
                  )}
                />
              </Grid>
              {/* Class Autocomplete */}
              <Grid size={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <Autocomplete
                  multiple
                  fullWidth
                  options={[SELECT_ALL, ...fetchedClass]}
                  getOptionLabel={(option) => option.label}
                  value={selectedClass}
                  onChange={(e, newValue) => {

                    if (newValue.find((v) => v.value === "ALL")) {
                      setSelectedClass(fetchedClass);
                      fetchSection(fetchedClass, selectedBranch);
                      return;
                    }

                    setSelectedClass(newValue);
                    fetchSection(newValue, selectedBranch);
                    setSelectedSection([]);
                  }}
                  renderInput={(params) => (
                    <CustomTextField {...params} placeholder="Select Class" />
                  )}
                />
              </Grid>
              {/* Section Autocomplete */}
              <Grid size={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <Autocomplete
                  multiple
                  fullWidth
                  options={[SELECT_ALL, ...fetchedSection]}
                  groupBy={(option) => option.className}
                  getOptionLabel={(option) => option.label}
                  value={selectedSection}
                  onChange={(e, newValue) => {

                    if (newValue.find((v) => v.value === "ALL")) {
                      setSelectedSection(fetchedSection);
                      fetchFeesType(selectedBranch);
                      return;
                    }

                    setSelectedSection(newValue);
                    fetchFeesType(selectedBranch);
                  }}
                  renderInput={(params) => (
                    <CustomTextField {...params} placeholder="Select Section" />
                  )}
                />
              </Grid>
              {/* Feetype Autocomplete */}
              <Grid size={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <Autocomplete
                  multiple
                  disableCloseOnSelect
                  fullWidth
                  options={[SELECT_ALL, ...fetchedFeeType]}
                  getOptionLabel={(option) => option.label}
                  value={selectedFeeType}
                  onChange={(e, newValue) => {

                    if (newValue.find((v) => v.value === "ALL")) {
                      setSelectedFeeType(fetchedFeeType);
                      return;
                    }

                    setSelectedFeeType(newValue);
                  }}
                  renderInput={(params) => (
                    <CustomTextField {...params} placeholder="Select Fees Type" />
                  )}
                />
              </Grid>
              {/* Session */}
              <Grid item size={{ xs: 6, md: 6, lg: 6, xl: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id={'sessionLabel'}>Select Session</InputLabel>
                  <Select
                    fullWidth
                    label="Select Session *"
                    labelId={'sessionLabel'}
                    value={selectedSession || ""}
                    onChange={(e) => {
                      setSelectedSession(e.target.value);
                    }}
                    name="branch"
                  >
                    {fetchedSession?.map((session) => (
                      <MenuItem key={session.id} value={session.id}>
                        {session.school_year}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              {/* Submit Button */}
              <Grid item size={{ xs: 6, sm: 6, lg: 6, xl: 6 }}>
                <Stack sx={{ height: '100%' }}>
                  <Button
                    onClick={() => {
                      fetchFeeReport(
                        selectedBranch,
                        selectedClass,
                        selectedSection,
                        selectedSession,
                        selectedFeeType,
                      );
                    }}
                    disabled={!isOkay}
                    startIcon={<FilterAlt />}
                    sx={{ height: '100%' }}
                  >
                    Filter
                  </Button>
                </Stack>
              </Grid>
            </>
          }
          {/* Table */}
          {fetchedFeeReport.length > 0 && (
            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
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
                    width: '100%',
                    overflowY: 'auto',
                    overflowX: 'auto',
                    scrollbarWidth: 'none', // Firefox
                    '&::-webkit-scrollbar': { display: 'none' }, // Chrome/Safari
                  }}
                >
                  <Stack spacing={2} mb={2}>
                    <Typography variant="body1" color="initial">
                      Branch(s): {selectedBranch?.map((ele) => ele.name).join(' , ')}
                    </Typography>
                    <Typography variant="body1" color="initial">
                      Class(s): {selectedClass?.map((ele) => ele.label).join(' , ')}
                    </Typography>
                    <Typography variant="body1" color="initial">
                      Section(s): {selectedSection?.map((ele) => ele.label).join(' , ')}
                    </Typography>
                    <Typography variant="body1" color="initial">
                      Fees Head(s): {selectedFeeType?.map((ele) => ele.label).join(' , ')}
                    </Typography>
                  </Stack>
                  <Table sx={{ minWidth: '100%', whiteSpace: 'nowrap' }}>
                    <TableHead sx={{ backgroundColor: '#fff', zIndex: 2 }}>
                      <TableRow sx={{ position: 'sticky', top: 0, background: '#5d87ff' }}>
                        <TableCell sx={{ textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            #
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Student Name
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Father Name
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Class
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Mobile No
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Amount
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Paid Amount
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Discount
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Due Amount
                          </Typography>
                        </TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {fetchedFeeReport?.map((ele, index) => (
                        <TableRow
                          sx={{
                            // backgroundColor: index % 2 !== 0 ? 'rgba(0, 0, 0, 0.04)' : 'white', // Light gray for even rows
                            backgroundColor: index % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                          }}
                          key={index}
                        >
                          <TableCell sx={{ textAlign: 'left', p: '0.35rem 0.5rem' }}>
                            {index + 1}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'left', p: '0.35rem 0.5rem' }}>
                            {CapitalizeWords(ele?.studentName)}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'left', p: '0.35rem 0.5rem' }}>
                            {CapitalizeWords(ele?.fatherName)}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'left', p: '0.35rem 0.5rem' }}>
                            {ele?.className}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'left', p: '0.35rem 0.5rem' }}>
                            {ele?.studentMobile}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'left', p: '0.35rem 0.5rem' }}>
                            {ele?.allocated_amount.split('.')[0]}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'left', p: '0.35rem 0.5rem' }}>
                            {ele?.total_paid.split('.')[0]}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'left', p: '0.35rem 0.5rem' }}>
                            {ele?.discountAtPayment.split('.')[0]}
                          </TableCell>
                          <TableCell sx={{ textAlign: 'left', p: '0.35rem 0.5rem' }}>
                            {Number(ele?.allocated_amount) - Number(ele?.total_paid)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>

                    <TableFooter sx={{ position: 'sticky', bottom: 0, background: '#5d87ff' }}>
                      <TableRow>
                        <TableCell colSpan={5}></TableCell>
                        {/* Amount */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            {formatCurrency(
                              fetchedFeeReport?.reduce((accu, curr) => {
                                return accu + Number(curr.allocated_amount);
                              }, 0),
                              'INR',
                            )}
                          </Typography>
                        </TableCell>
                        {/* Paid */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            {formatCurrency(
                              fetchedFeeReport?.reduce((accu, curr) => {
                                return accu + Number(curr.total_paid);
                              }, 0),
                              'INR',
                            )}
                          </Typography>
                        </TableCell>
                        {/* Discount */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            {formatCurrency(
                              fetchedFeeReport?.reduce((accu, curr) => {
                                return accu + Number(curr.discountAtPayment);
                              }, 0),
                              'INR',
                            )}
                          </Typography>
                        </TableCell>
                        {/* Due */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            {(() => {
                              const alloc =
                                fetchedFeeReport?.reduce((accu, curr) => {
                                  const amount = Number(curr.allocated_amount);
                                  console.log('amount', amount); //debug
                                  return accu + amount;
                                }, 0) ?? 0;
                              const paid =
                                fetchedFeeReport?.reduce((accu, curr) => {
                                  const amount = Number(curr.total_paid);
                                  console.log('amount', amount); //debug
                                  return accu + amount;
                                }, 0) ?? 0;
                              console.log('sum', alloc - paid); //debug
                              return formatCurrency(alloc - paid, 'INR');
                            })()}
                          </Typography>
                        </TableCell>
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

export default FeesReportsPage;
