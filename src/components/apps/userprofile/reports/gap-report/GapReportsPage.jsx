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
  TextField,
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
import NoData from 'src/assets/NoData.jpg';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import accessDenied from 'src/assets/access-denied.png';
import CapitalizeWords from '../../../../../utils/CapitalizeWords';

const mId = 14;
const sId = 4;

function GapReportsPage() {
  const [fetchedBranch, setFetchedBranch] = useState([]);
  const [fetchedClass, setFetchedClass] = useState([]);
  const [fetchedSection, setFetchedSection] = useState([]);
  const [fetchedFeeType, setFetchedFeeType] = useState([]);
  const [fetchedSession, setFetchedSession] = useState([]);
  const [fetchedDueReport, setFetchedDueReport] = useState([]);
  const [selectedFeeType, setSelectedFeeType] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState([]);
  const [selectedClass, setSelectedClass] = useState([]);
  const [selectedSection, setSelectedSection] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [EnteredGap, setEnteredGap] = useState(null);
  const [noData, setNoData] = useState(false);
  const [isDlPdf, setIsDlPdf] = useState(false);
  const [isDlXlsx, setIsDlXlsx] = useState(false);

  const [access, setAccess] = useState({});
  const ALL_OPTION = { label: "All", value: "ALL" };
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
    const title = 'Fee Gap Report';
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
    const totalAllocated = fetchedDueReport?.reduce(
      (acc, curr) => acc + Number(curr.total_allocated_amount || 0),
      0,
    );
    const totalPaid = fetchedDueReport?.reduce(
      (acc, curr) => acc + Number(curr.total_paid_amount || 0),
      0,
    );
    const totalDiscount = fetchedDueReport?.reduce(
      (acc, curr) => acc + Number(curr.lastPaidAmount || 0),
      0,
    );
    const totalDiscountAtPayment = fetchedDueReport?.reduce(
      (acc, curr) => acc + Number(curr.total_discount_at_payment || 0),
      0,
    );
    const totalDue = totalAllocated - totalPaid;

    // **Footer Row Data**
    const footerRow = [
      '',
      '',
      '',
      '',
      'Total',
      totalAllocated,
      totalPaid,
      totalDiscount,
      '',
      '',
      totalDiscountAtPayment,
      totalDue,
    ];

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
        fillColor: [92, 135, 255], //#5d87ff in RGB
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

    doc.save('FeesGapReport.pdf');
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
    const totalAllocated = fetchedDueReport?.reduce(
      (acc, curr) => acc + Number(curr.total_allocated_amount || 0),
      0,
    );
    const totalPaid = fetchedDueReport?.reduce(
      (acc, curr) => acc + Number(curr.total_paid_amount || 0),
      0,
    );
    const totalDiscount = fetchedDueReport?.reduce(
      (acc, curr) => acc + Number(curr.total_discount_at_payment || 0),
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
      'Total:',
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
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Fees Gap Report');

    // **Download the Excel file**
    XLSX.writeFile(workbook, 'FeesGapReport.xlsx');
    setIsDlXlsx(false);
  };

  useEffect(() => {
    async function fetchBranch() {

      const fd = new FormData();
      fd.append("programType", "getBranchDetailsAll");

      const res1 = await getBranchData(fd);

      if (res1.success) {

        setFetchedBranch(res1.data);

        const currentBranchId = localStorage.getItem("currentBranchId");

        if (currentBranchId) {

          const branch = res1.data.find(
            (b) => String(b.id) === String(currentBranchId)
          );

          if (branch) {
            setSelectedBranch([branch]);
            fetchClass([branch]);
          }
        }

      } else {
        setFetchedBranch([]);
      }

      const res2 = await getSettingsData(
        "settings/sessionSettingsCurl",
        "getSessionDetailsForSelect",
        new FormData()
      );

      if (res2.success) {

        setFetchedSession(res2.data);

        const sessionId = localStorage.getItem("sessionId");

        if (sessionId) {

          const session = res2.data.find(
            (s) => String(s.id) === String(sessionId)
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
    //
    if (res.success) {
      setFetchedFeeType(res.data);
    } else {
      setFetchedFeeType([]);
    }
  }

  async function fetchFeeReport(branches, classes, sections, session, feeHead, gap) {
    const fd = new FormData();
    fd.append('selectedSession', session);
    fd.append('month', gap);
    branches.forEach((ele) => fd.append('branch[]', ele.id));
    classes.forEach((ele) => fd.append('classId[]', ele.key));
    sections.forEach((ele) => fd.append('section[]', ele.key));
    feeHead.forEach((ele) => fd.append('feesHead[]', ele.value));
    // fd.forEach((v, k) => console.log(k, v))
    const res = await hitApi('reports/feeReports', 'getStudentGapPaymentDetails', fd);
    console.log('Gap Report API response', res);

    if (res.success) {
      if (res.data?.length === 0) {
        setNoData(true);
      } else {
        setNoData(false);
      }
      setFetchedDueReport(res.data);
    } else {
      res.messages?.map((err) => toast.error(err));
      setFetchedDueReport([]);
    }
  }

  const isOkay =
    selectedBranch.length > 0 &&
    selectedClass.length > 0 &&
    selectedSection.length > 0 &&
    // selectedFeeType.length > 0 &&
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
          {fetchedDueReport.length === 0 && (
            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <Breadcrumb
                title="Gap Report"
                subtitle={localStorage.getItem('currentBranchName') || ''}
              >
                <Box>
                  <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
                </Box>
              </Breadcrumb>
            </Grid>
          )}
          {
            // fetchedDueReport.length === 0 &&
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
                  options={[ALL_OPTION, ...fetchedClass]}
                  getOptionLabel={(option) => option.label}
                  value={selectedClass}
                  onChange={(e, newValue) => {

                    if (newValue.find(v => v.value === "ALL")) {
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
                  options={[ALL_OPTION, ...fetchedSection]}
                  groupBy={(option) => option.className}
                  getOptionLabel={(option) => option.label}
                  value={selectedSection}
                  onChange={(e, newValue) => {

                    if (newValue.find(v => v.value === "ALL")) {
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
                  options={[ALL_OPTION, ...fetchedFeeType]}
                  getOptionLabel={(option) => option.label}
                  value={selectedFeeType}
                  onChange={(e, newValue) => {

                    if (newValue.find(v => v.value === "ALL")) {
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
                    label="Select Session"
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
              {/* Gap Month */}
              <Grid item size={{ xs: 3, sm: 3, lg: 3, xl: 3 }}>
                <TextField
                  id=""
                  fullWidth
                  type="number"
                  value={EnteredGap}
                  inputMode="numeric"
                  onChange={(e) => setEnteredGap(e.target.value)}
                  label="Enter Month"
                />
              </Grid>
              {/* Submit Button */}
              <Grid item size={{ xs: 3, sm: 3, lg: 3, xl: 3 }}>
                <Stack sx={{ height: '100%' }}>
                  <Button
                    onClick={() => {
                      fetchFeeReport(
                        selectedBranch,
                        selectedClass,
                        selectedSection,
                        selectedSession,
                        selectedFeeType,
                        EnteredGap,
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
          {fetchedDueReport.length > 0 && (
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
                              Class(s): {selectedClass?.map((ele) => ele.label).join(' , ')}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell sx={{ borderBottom: 'none', py: '6px' }} colSpan={9}>
                            <Typography variant="body1" color="initial">
                              Section(s): {selectedSection?.map((ele) => ele.label).join(' , ')}
                            </Typography>
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell sx={{ borderBottom: 'none', py: '6px' }} colSpan={9}>
                            <Typography variant="body1" color="initial">
                              Fees Head(s): {selectedFeeType?.map((ele) => ele.label).join(' , ')}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      </>
                      <TableRow sx={{ position: 'sticky', top: 0, background: '#5d87ff' }}>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            #
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Student Name
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Father Name
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Class
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Mobile No
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Amount
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Paid Amount
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Last Paid Amount
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Last Paid Date
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Gap In Payment
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Discount
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ p: '0.25rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            Balance
                          </Typography>
                        </TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {fetchedDueReport?.map((ele, index) => (
                        <TableRow
                          sx={{
                            backgroundColor: index % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                          }}
                          key={index}
                        >
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {index + 1}
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {CapitalizeWords(ele?.student_name)}
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {CapitalizeWords(ele?.father_name)}
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {ele?.class_name} &nbsp;&nbsp; ( {ele?.section_name} )
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {ele?.student_mobile}
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {ele?.total_allocated_amount.split('.')[0]}
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {ele?.total_paid_amount.split('.')[0]}
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {ele?.lastPaidAmount.split('.')[0]}
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {ele?.lastPaidDate?.split('-').reverse().join('-')}
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {ele?.gap_in_months} months
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {ele?.total_discount_at_payment.split('.')[0]}
                          </TableCell>
                          <TableCell
                            sx={{ width: '12.5%', textAlign: 'left', p: '0.35rem 0.5rem' }}
                          >
                            {ele?.total_balance_amount.split('.')[0]}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>

                    <TableFooter sx={{ position: 'sticky', bottom: 0, background: '#5d87ff' }}>
                      <TableRow>
                        <TableCell colSpan={5}></TableCell>
                        {/* Amount */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            {formatCurrency(
                              fetchedDueReport?.reduce((accu, curr) => {
                                return accu + Number(curr.total_allocated_amount);
                              }, 0),
                              'INR',
                            )}
                          </Typography>
                        </TableCell>
                        {/* Paid */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            {formatCurrency(
                              fetchedDueReport?.reduce((accu, curr) => {
                                return accu + Number(curr.total_paid_amount);
                              }, 0),
                              'INR',
                            )}
                          </Typography>
                        </TableCell>
                        {/* Last Paid */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            {formatCurrency(
                              fetchedDueReport?.reduce((accu, curr) => {
                                return accu + Number(curr.lastPaidAmount);
                              }, 0),
                              'INR',
                            )}
                          </Typography>
                        </TableCell>
                        <TableCell colSpan={2}></TableCell>
                        {/* Discount */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            {' '}
                            {formatCurrency(
                              fetchedDueReport?.reduce((accu, curr) => {
                                return accu + Number(curr.total_discount_at_payment);
                              }, 0),
                              'INR',
                            )}
                          </Typography>
                        </TableCell>
                        {/* Due */}
                        <TableCell sx={{ p: '0.35rem 0.5rem' }}>
                          <Typography variant="body1" fontWeight={600} color="#ffffff">
                            {' '}
                            {formatCurrency(
                              fetchedDueReport?.reduce((previousValue, currentValue) => {
                                return previousValue + Number(currentValue?.total_balance_amount);
                              }, 0),
                              'INR',
                            )}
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
          {fetchedDueReport.length > 0 && (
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

export default GapReportsPage;
