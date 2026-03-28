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
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import accessDenied from 'src/assets/access-denied.png';
import CapitalizeWords from '../../../../../../utils/CapitalizeWords';

const mId = 16;
const sId = 2;

function DayWiseReports() {
  const branches = JSON.parse(localStorage.getItem('currentBranchId'));
  const [fetchedClass, setFetchedClass] = useState([]);
  const [fetchedSection, setFetchedSection] = useState([]);
  const [fetchedDateReport, setFetchedDateReport] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedStartDate, setSelectedStartDate] = useState(
    new Date().toISOString().split('T')[0],
  );
  const [selectedEndDate, setSelectedEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [isNoRecord, setIsNoRecord] = useState(false);
  const [isDlPdf, setIsDlPdf] = useState(false);
  const [isDlXlsx, setIsDlXlsx] = useState(false);

  const [access, setAccess] = useState({});
  // console.log(fetchedDateReport);
  useEffect(() => {
    async function getAccessDetails() {
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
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
    const title = 'Attendance Report';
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

    yPosition = printFilters(
      doc,
      'Class & Section:',
      [
        `${fetchedClass?.find((ele) => ele.key === selectedClass)?.label} (${
          selectedSection === 'all'
            ? fetchedSection?.map((ele) => ele.label).join(', ')
            : fetchedSection?.find((ele) => ele.key === selectedSection)?.label
          // fetchedSection?.find((ele) => ele.key === selectedSection)?.label
        })`,
      ],
      14,
      yPosition,
      6,
    );
    yPosition = printFilters(
      doc,
      'Date:',
      [`${selectedStartDate} to ${selectedStartDate}`],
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

    // autoTable(doc, {
    //   head: [tableHeaders],
    //   body: tableRows,
    //   startY: yPosition + 5,
    //   styles: {
    //     fontSize: 8,
    //     cellPadding: 2,
    //   },
    //   headStyles: {
    //     fillColor: [93, 135, 255], // #5d87ff in RGB
    //     textColor: [255, 255, 255], // white
    //     fontStyle: 'bold',
    //   },
    //   footStyles: {
    //     fillColor: [93, 135, 255], // Same as head
    //     textColor: [255, 255, 255], // white
    //     fontStyle: 'bold',
    //   },
    //   bodyStyles: {
    //     fillColor: [255, 255, 255], // white background
    //     fontStyle: 'bold',
    //   },
    //   alternateRowStyles: {
    //     fillColor: [236, 242, 255], // #ecf2ff
    //   },
    //   margin: { top: 20 },
    // });

    autoTable(doc, {
      head: [tableHeaders],
      body: tableRows,
      startY: yPosition + 5,
      styles: {
        fontSize: 6.5,
        cellPadding: 1.5,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [93, 135, 255],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontStyle: 'normal',
        textColor: [0, 0, 0],
      },
      alternateRowStyles: {
        fillColor: [236, 242, 255],
      },
      columnStyles: {
        0: { cellWidth: 10 }, // Index
        1: { cellWidth: 30 }, // Student Name
        2: { cellWidth: 30 }, // Father Name
        3: { cellWidth: 20 }, // Class
        // You can loop and assign fixed width to attendance columns dynamically if needed
      },
      margin: { top: yPosition },
      pageBreak: 'auto',
    });

    doc.save('DayWiseReport.pdf');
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

    // **Create the Excel Sheet**
    const worksheet = XLSX.utils.aoa_to_sheet([tableHeaders, ...tableRows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Day Wise Report');

    // **Download the Excel file**
    XLSX.writeFile(workbook, 'DayWiseReport.xlsx');
    setIsDlXlsx(false);
  };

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

  async function FetchDayWiseReport(classId, sectionId, sdate, edate) {
    setFetchedDateReport([]);
    setLoadingData(true);
    const fd = new FormData();
    fd.append('classId', classId);
    fd.append('section', sectionId);
    fd.append('fromDate', sdate);
    fd.append('toDate', edate);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('reports/attedance', 'studentAttendanceByDay', fd);
    console.log(res);

    if (res.success) {
      setFetchedDateReport(res.data);
      setLoadingData(false);
      setIsNoRecord(false);
      if (res.data.length === 0) {
        setIsNoRecord(true);
      }
    } else {
      setFetchedDateReport([]);
      setLoadingData(false);
      setIsNoRecord(true);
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
        <Grid container spacing={3}>
          {
            // fetchedFeeReport.length === 0 &&
            <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <Breadcrumb
                title="Day Wise Report"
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
  <Grid item size={{ xs: 12, sm: 6, md: 2, lg: 2, xl: 2 }}>
    <FormControl fullWidth>
      <InputLabel id="classLabel">Select Class</InputLabel>
      <Select
        fullWidth
        label="Select Class *"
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
  <Grid item size={{ xs: 12, sm: 6, md: 2, lg: 2, xl: 2 }}>
    <FormControl fullWidth>
      <InputLabel id="SectionLabel">Select Section</InputLabel>
      <Select
        fullWidth
        label="Select Section *"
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
  <Grid item size={{ xs: 12, sm: 6, md: 2, lg: 2, xl: 2 }}>
    <Button
      onClick={() =>
        FetchDayWiseReport(
          selectedClass,
          selectedSection,
          selectedStartDate,
          selectedEndDate
        )
      }
      disabled={!isOkay}
      sx={{ height: '100%', width: '100%' }}
      startIcon={<FilterAlt />}
    >
      Filter
    </Button>
  </Grid>
</>


          {fetchedDateReport.length > 0 && (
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
                            Mother Name
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ width: '200px', textAlign: 'left' }}>
                          <Typography variant="body1" fontWeight={'600'} color="#fff">
                            Mobile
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
                        {Object.keys(fetchedDateReport[0].attendance).map((ele) => (
                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            <Typography variant="body1" fontWeight={'600'} color="#fff">
                              {ele.split('-').reverse().join('/')}
                            </Typography>
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {fetchedDateReport?.map((ele, index) => (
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
                            {CapitalizeWords(ele?.motherName)}
                          </TableCell>
                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            {ele?.mobileNo}
                          </TableCell>
                          <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                            {ele?.className} ( {ele?.sectionName} )
                          </TableCell>
                          <TableCell align="center" sx={{ width: '12.5%', textAlign: 'center' }}>
                            {ele?.isHostel === '0' ? 'No' : 'Yes'}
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

          {fetchedDateReport.length > 0 && (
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
        </Grid>
      )}
    </>
  );
}

export default DayWiseReports;
