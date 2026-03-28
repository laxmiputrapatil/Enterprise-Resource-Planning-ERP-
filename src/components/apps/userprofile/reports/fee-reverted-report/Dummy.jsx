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

  const downloadReceipt = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth(); // Get PDF page width
    doc.setFontSize(18);

    // Center the "Fee Receipt" heading and add extra space below it
    const title = 'Fee Receipt';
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
    yPosition = printFilters(
      doc,
      'Fees Head(s):',
      selectedFeeType?.map((ele) => ele.label) || [],
      14,
      yPosition,
      6,
    );

    const tableElement = document.querySelector('#receipt-table table');
    if (!tableElement) {
      console.error('❌ Table element not found!');
      return;
    }

    let tableHeaders = [];
    let tableRows = [];

    // **Extract Table Headers (Last Row in Thead)**
    const headerRows = tableElement.querySelectorAll('thead tr');
    if (headerRows.length > 0) {
      const lastHeaderRow = headerRows[headerRows.length - 1];
      tableHeaders = Array.from(lastHeaderRow.querySelectorAll('th, td')).map((th) =>
        th.innerText.trim(),
      );
    }

    console.log('✅ Extracted Headers:', tableHeaders);

    // **Extract Table Body Data**
    const bodyRows = tableElement.querySelectorAll('tbody tr');
    bodyRows.forEach((row) => {
      const rowData = Array.from(row.querySelectorAll('td')).map((td) => td.innerText.trim());
      if (rowData.length > 0) {
        tableRows.push(rowData);
      }
    });

    console.log('✅ Extracted Rows:', tableRows);

    // **Check if Data is Empty**
    if (tableHeaders.length === 0 || tableRows.length === 0) {
      console.error('❌ Table data is empty!');
      return;
    }

    // **Generate the PDF with autoTable**
    autoTable(doc, {
      head: [tableHeaders],
      body: tableRows,
      startY: yPosition + 10, // More space before the table
      styles: { fontSize: 8, cellPadding: 2 },
      margin: { top: 20 },
    });

    doc.save('fee_receipt.pdf');
  };

  useEffect(() => {
    async function fetchBranch() {
      const fd = new FormData();
      fd.append('programType', 'getBranchDetailsAll');
      const res1 = await getBranchData(fd);
      // console.log(res1);
      if (res1.success) {
        setFetchedBranch(res1.data);
      } else {
        setFetchedBranch([]);
      }
      const res2 = await getSettingsData(
        'settings/sessionSettingsCurl',
        'getSessionDetailsForSelect',
        new FormData(),
      );
      console.log(res2);
      if (res2.success) {
        setFetchedSession(res2.data);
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
    <Grid container spacing={3}>
      {fetchedFeeReport.length === 0 && (
        <Grid item size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <Breadcrumb title="Fee Report" subtitle={localStorage.getItem('currentBranchName') || ''}>
            <Box>
              <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
            </Box>
          </Breadcrumb>
        </Grid>
      )}
      {fetchedFeeReport.length === 0 && (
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
              options={fetchedClass}
              getOptionLabel={(option) => option.label}
              value={selectedClass}
              onChange={(e, newValue) => {
                fetchSection(newValue, selectedBranch);
                setSelectedClass(newValue);
                setSelectedSection([]); // Reset section selection
              }}
              filterSelectedOptions
              renderInput={(params) => (
                <CustomTextField {...params} placeholder="Select Class" aria-label="classes" />
              )}
            />
          </Grid>
          {/* Section Autocomplete */}
          <Grid size={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }}>
            <Autocomplete
              multiple
              fullWidth
              options={fetchedSection}
              groupBy={(option) => option.className} // 🔥 Grouping by className
              getOptionLabel={(option) => option.label} // 🔥 Use label instead of name
              value={selectedSection}
              onChange={(e, newValue) => {
                setSelectedSection(newValue);
                fetchFeesType(selectedBranch);
              }}
              filterSelectedOptions
              renderInput={(params) => (
                <CustomTextField {...params} placeholder="Select Section" aria-label="sections" />
              )}
            />
          </Grid>
          {/* Feetype Autocomplete */}
          <Grid size={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }}>
            <Autocomplete
              multiple
              fullWidth
              options={fetchedFeeType}
              getOptionLabel={(option) => option.label} // 🔥 Use label instead of name
              value={selectedFeeType}
              onChange={(e, newValue) => {
                setSelectedFeeType(newValue);
              }}
              filterSelectedOptions
              renderInput={(params) => (
                <CustomTextField {...params} placeholder="Select Fees Type" aria-label="fee-type" />
              )}
            />
          </Grid>
          {/* Session */}
          <Grid item size={{ xs: 6, md: 6, lg: 6, xl: 6 }}>
            <FormControl fullWidth>
              <InputLabel id={'sessionLabel'}>Select Session *</InputLabel>
              <Select
                fullWidth
                label="Select Session *"
                labelId={'sessionLabel'}
                defaultValue={selectedSession}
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
      )}
      {/* Table */}
      {fetchedFeeReport.length > 0 && (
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
                maxHeight: '75vh',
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
                  <TableRow sx={{ position: 'sticky', top: 0, background: '#f6f6f6' }}>
                    <TableCell>
                      <Typography variant="body1">#</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1">Student Name</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1">Father Name</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1">Class</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1">Mobile No</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1">Amount</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1">Paid Amount</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1">Discount</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1">Due Amount</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {fetchedFeeReport?.map((ele, index) => (
                    <TableRow key={index}>
                      <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>{index + 1}</TableCell>
                      <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                        {ele?.studentName}
                      </TableCell>
                      <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                        {ele?.fatherName}
                      </TableCell>
                      <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                        {ele?.className}
                      </TableCell>
                      <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                        {ele?.studentMobile}
                      </TableCell>
                      <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                        {ele?.allocated_amount}
                      </TableCell>
                      <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                        {ele?.total_paid}
                      </TableCell>
                      <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                        {ele?.discountAtPayment}
                      </TableCell>
                      <TableCell sx={{ width: '12.5%', textAlign: 'left' }}>
                        {Number(ele?.allocated_amount) - Number(ele?.total_paid)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>

                <TableFooter sx={{ position: 'sticky', bottom: 0, background: '#f6f6f6' }}>
                  <TableRow>
                    <TableCell colSpan={5}></TableCell>
                    {/* Amount */}
                    <TableCell>
                      {formatCurrency(
                        fetchedFeeReport?.reduce((accu, curr) => {
                          return accu + Number(curr.allocated_amount);
                        }, 0),
                        'INR',
                      )}
                    </TableCell>
                    {/* Paid */}
                    <TableCell>
                      {formatCurrency(
                        fetchedFeeReport?.reduce((accu, curr) => {
                          return accu + Number(curr.total_paid);
                        }, 0),
                        'INR',
                      )}
                    </TableCell>
                    {/* Discount */}
                    <TableCell>
                      {formatCurrency(
                        fetchedFeeReport?.reduce((accu, curr) => {
                          return accu + Number(curr.discountAtPayment);
                        }, 0),
                        'INR',
                      )}
                    </TableCell>
                    {/* Due */}
                    <TableCell>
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
            <Button startIcon={<Print />}>xml</Button>
            <Button onClick={downloadReceipt} startIcon={<Print />}>
              pdf
            </Button>
          </Stack>
        </Grid>
      )}
    </Grid>
  );
}

export default FeesReportsPage;
