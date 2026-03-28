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
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import accessDenied from 'src/assets/access-denied.png';

const mId = 16;
const sId = 4;

function VisitorLogReportPage() {
  const [purposeData, setPurposeData] = useState([]); // State to store student data
  const [selectedStartDate, setSelectedStartDate] = useState(
    new Date().toISOString().split('T')[0],
  );
  const [selectedEndDate, setSelectedEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPurpose, setSelectedPurpose] = useState(null);
  const [fetchedVisitorReport, setFetchedVisitorReport] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [isNoRecord, setIsNoRecord] = useState(false);
  const [isDlPdf, setIsDlPdf] = useState(false);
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
    const title = 'Visitor Log Report';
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
    // yPosition = printFilters(doc, "Branch(s):", selectedBranch?.map((ele) => ele.name) || [], 14, yPosition, 6, true);
    // yPosition = printFilters(doc, "Class(s):", selectedClass?.map((ele) => ele.label) || [], 14, yPosition, 6);
    // yPosition = printFilters(doc, "Section(s):", selectedSection?.map((ele) => ele.label) || [], 14, yPosition, 6);
    // yPosition = printFilters(doc, "Fees Head(s):", selectedFeeType?.map((ele) => ele.label) || [], 14, yPosition, 6);

    const tableElement = document.querySelector('#visitor-report-table table');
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

    doc.save('VisitorLogReport.pdf');
    setIsDlPdf(false);
  };

  const downloadReceiptExcel = () => {
    setIsDlXlsx(true);
    // Ensure the table exists
    const tableElement = document.querySelector('#visitor-report-table table');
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
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Fee Receipt');

    // **Download the Excel file**
    XLSX.writeFile(workbook, 'VisitorLogReport.xlsx');
    setIsDlXlsx(false);
  };

  async function fetchVisitingPurpose() {
    const fd = new FormData();
    const res = await hitApi(
      'reception/configReception_visitingCurl',
      'getVisitingPurposeForAll',
      fd,
    );

    if (res.success) {
      if (res.data.length === 0) {
        setPurposeData([{ id: '', name: 'No Record in This Branch' }]);
      } else {
        setPurposeData(res.data);
      }
    } else {
      setPurposeData([{ id: '', name: 'No Record in This Branch' }]);
    }
  }
  useEffect(() => {
    fetchVisitingPurpose();
  }, []);

  async function fetchVisitorLog(sDate, eDate, pId) {
    setIsNoRecord(false);
    setFetchedVisitorReport([]);
    setLoadingData(true);
    const fd = new FormData();
    fd.append('fromDate', sDate);
    fd.append('toDate', eDate);
    fd.append('purpose', pId);

    const res = await hitApi('reports/visitorLogReport', 'getVisitorLogDetails', fd);

    if (res.success) {
      setFetchedVisitorReport(res.data);
      setLoadingData(false);
      setIsNoRecord(false);
      if (res.data.length === 0) {
        setIsNoRecord(true);
      }
    } else {
      setFetchedVisitorReport([]);
      setLoadingData(false);
      setIsNoRecord(true);
    }
  }

  const isOkay = selectedStartDate && selectedEndDate && selectedPurpose;

  function convertToAmPm(time24) {
    // Split the time string into hours, minutes, and seconds.
    const [hours, minutes, seconds] = time24.split(':').map(Number);

    // Determine if it's AM or PM.
    const ampm = hours >= 12 ? 'PM' : 'AM';

    // Convert the hours to 12-hour format.
    const hours12 = hours % 12 || 12; // 0 becomes 12, and handles the 12's edge case.

    // Format the time string.
    const time12 = `${hours12}:${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')} ${ampm}`;

    return time12;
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
        <Grid container spacing={3}>
          {fetchedVisitorReport.length === 0 && (
            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <Breadcrumb
                title="Visitor Report"
                subtitle={localStorage.getItem('currentBranchName') || ''}
              >
                <Box>
                  <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
                </Box>
              </Breadcrumb>
            </Grid>
          )}

         <>
  {/* Purpose */}
  <Grid item size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 3 }}>
    <FormControl fullWidth>
      <InputLabel id="purposeLabel">Select Purpose</InputLabel>
      <Select
        fullWidth
        label="Select Purpose *"
        labelId="purposeLabel"
        defaultValue={selectedPurpose}
        onChange={(e) => {
          setSelectedPurpose(e.target.value);
        }}
        name="purposeId"
      >
        {purposeData?.map((option) => (
          <MenuItem key={option.id} value={option.id}>
            {option.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>

  {/* From Date */}
  <Grid item size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 3 }}>
    <TextField
      fullWidth
      label="From Date"
      name="fromDate"
      type="date"
      defaultValue={selectedStartDate}
      onChange={(e) => {
        setSelectedStartDate(e.target.value);
      }}
      InputLabelProps={{
        shrink: true,
      }}
    />
  </Grid>

  {/* To Date */}
  <Grid item size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 3 }}>
    <TextField
      fullWidth
      label="To Date"
      name="toDate"
      type="date"
      defaultValue={selectedEndDate}
      onChange={(e) => {
        setSelectedEndDate(e.target.value);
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
        fetchVisitorLog(selectedStartDate, selectedEndDate, selectedPurpose)
      }
      disabled={!isOkay}
      sx={{ height: '100%', width: '100%' }}
      startIcon={<FilterAlt />}
    >
      Filter
    </Button>
  </Grid>
</>


          {fetchedVisitorReport.length > 0 && (
            <Grid item xs={12} sm={12} lg={12} xl={12}>
              <Box
                sx={{
                  width: '100%',
                  overflowX: 'auto',
                }}
              >
                <TableContainer
                  id="visitor-report-table"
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
                    <TableHead sx={{ backgroundColor: '#fff', zIndex: 2 }}>
                      <TableRow sx={{ position: 'sticky', top: 0, background: '#5d87ff' }}>
                        <TableCell sx={{ width: '5%', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            #
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Visitor Name
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Date
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Purpose
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ width: '200px', textAlign: 'center' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            No of Visitors
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ width: '200px', textAlign: 'center' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Entry Time
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ width: '200px', textAlign: 'center' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Exit Time
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ width: '200px', textAlign: 'center' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Token/Pass
                          </Typography>
                        </TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {fetchedVisitorReport?.map((ele, index) => (
                        <TableRow
                          sx={{
                            // backgroundColor: index % 2 !== 0 ? 'rgba(0, 0, 0, 0.04)' : 'white', // Light gray for even rows
                            backgroundColor: index % 2 !== 0 ? '#ecf2ff' : 'white', // Light gray for even rows
                          }}
                          key={index}
                        >
                          <TableCell sx={{}}>{index + 1}</TableCell>

                          <TableCell sx={{}}>
                            <Typography variant="body1" fontWeight={'600'}>
                              {ele?.name} {ele?.number ? `( ${ele?.number})` : ''}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{}}>
                            {ele?.date.split('-').reverse().join('-')}
                            {/* {ele?.date} */}
                          </TableCell>

                          <TableCell sx={{}}>{ele?.purposeName}</TableCell>

                          <TableCell sx={{}}>
                            <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                              {ele?.number_of_visitor}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{}}>
                            <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                              {convertToAmPm(ele?.entry_time)}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{}}>
                            <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                              {convertToAmPm(ele?.exit_time)}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{}}>
                            <Typography textAlign={'center'} variant="body1" fontWeight={'600'}>
                              {ele?.token_pass}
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

          {fetchedVisitorReport.length > 0 && (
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

export default VisitorLogReportPage;
