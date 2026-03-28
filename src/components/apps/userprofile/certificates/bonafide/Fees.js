import React, { useRef, useState, useEffect } from "react";
import { Box, Typography, Grid2 as Grid, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from "@mui/material";
import jsPDF from "jspdf";

const Fees = () => {
  const pdfRef = useRef();
  const [feeData, setFeeData] = useState(null);

  useEffect(() => {
    // Dummy data instead of API call
    const dummyData = {
      success: true,
      message: "Success",
      data: [
        {
          id: "4783",
          studentId: "2362",
          roll_no: "123456222",
          receiptNumber: "2362-12-1741600120",
          collect_by: "6",
          amount: "400.00",
          discount: "0.00",
          fine: "0.00",
          pay_via: "1",
          remarks: "1",
          date: "2025-03-10",
          created_at: "2025-03-10 15:18:40",
          updated_at: "2025-03-10 15:18:40",
          feesType: "Fee Type 1",
          paymentType: "Cash",
          collectedByName: "Arvind Kumar",
          studentName: "ABHINAV",
          fatherName: "BASAWARAJ HIREMATH",
          motherName: "SHIVALEELA",
        },
      ],
    };

    setFeeData(dummyData.data[0]);
  }, []);

  const generatePDF = () => {
    const input = pdfRef.current;
    const pdf = new jsPDF("p", "mm", "a4");

    pdf.html(input, {
      callback: function (doc) {
        doc.save(`${feeData?.studentName || "Student"}_Fee_Receipt.pdf`);
      },
      x: 10,
      y: 10,
      width: 190,
      windowWidth: 800,
    });
  };

  if (!feeData) return <Typography>Loading...</Typography>;

  return (
    <Box>
      {/* Buttons (Hidden in Print & PDF) */}
      <Box textAlign="center" sx={{ "@media print": { display: "none" } }}>
        <Button onClick={generatePDF} variant="contained" sx={{ mx: 1 }}>
          Download PDF
        </Button>
      </Box>

      {/* Fee Receipt Container */}
      <Box ref={pdfRef} sx={{ width: "210mm", margin: "auto", padding: 3 }}>
        {/* Generate two copies of the receipt */}
        {[1, 2].map((copy) => (
          <Box
            key={copy}
            sx={{
              border: "2px solid black",
              padding: 2,
              borderRadius: 0,
              marginBottom: 3,
              "@media print": { border: "none" },
            }}
          >
            {/* Header */}
            <Grid container justifyContent="space-between" alignItems="center" mb={2}>
              <Grid item>
                <img src="/school-logo.png" alt="School Logo" style={{ width: 80, height: 80 }} />
              </Grid>
              <Grid item xs textAlign="center">
                <Typography variant="h5" fontWeight="bold">
                Onezo ERP
                </Typography>
                <Typography variant="body2">Kalaburagi</Typography>
              </Grid>
              <Grid item textAlign="right">
                <Typography variant="h6" fontWeight="bold" color="red">
                  FEE RECEIPT
                </Typography>
                <Typography variant="caption">
                  {copy === 1 ? "(Institution Copy)" : "(Student Copy)"}
                </Typography>
              </Grid>
            </Grid>

            <Box borderBottom="3px solid red" my={1} />

            {/* Student & Receipt Details */}
            <Grid container justifyContent="space-between">
              <Grid item xs={6}>
                <Typography variant="body2">
                  <strong>Student Name:</strong> {feeData.studentName}
                </Typography>
                <Typography variant="body2">
                  <strong>Father Name:</strong> {feeData.fatherName}
                </Typography>
                <Typography variant="body2">
                  <strong>Mother Name:</strong> {feeData.motherName}
                </Typography>
                <Typography variant="body2">
                  <strong>Roll No.:</strong> {feeData.roll_no}
                </Typography>
              </Grid>

              <Grid item xs={6} textAlign="right">
                <Typography variant="body2">
                  <strong>Receipt No:</strong> {feeData.receiptNumber}
                </Typography>
                <Typography variant="body2">
                  <strong>Receipt Date:</strong> {feeData.date}
                </Typography>
                <Typography variant="body2">
                  <strong>Payment Mode:</strong> {feeData.paymentType}
                </Typography>
                <Typography variant="body2">
                  <strong>Class:</strong> 10th Standard
                </Typography>
              </Grid>
            </Grid>

            {/* Fee Table */}
            <TableContainer component={Paper} sx={{ mt: 2 }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableCell sx={{ fontWeight: "bold" }}>SR. No.</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Particulars</TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>1</TableCell>
                    <TableCell>SCHOOL FEES</TableCell>
                    <TableCell>₹{feeData.amount}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>2</TableCell>
                    <TableCell>TEXT BOOK FEES</TableCell>
                    <TableCell>₹710.00</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={2} sx={{ fontWeight: "bold", backgroundColor: "#f5f5f5" }}>
                      Total Amount (₹{parseFloat(feeData.amount) + 710}.00)
                    </TableCell>
                    <TableCell sx={{ fontWeight: "bold" }}>₹{parseFloat(feeData.amount) + 710}.00</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            {/* Footer */}
            <Typography variant="body2" mt={2}>
              <strong>Note:</strong> Fee once paid will not be refunded or transferred. Cheques subject to realization.
            </Typography>

            <Grid container justifyContent="space-between" alignItems="center" mt={3}>
              <Grid item>
                <Typography variant="body2">
                  <strong>Signature of Cashier / Manager</strong>
                </Typography>
              </Grid>
              <Grid item textAlign="right">
                <Typography variant="body2">
                  <strong>Collected by:</strong> {feeData.collectedByName}
                </Typography>
                <Typography variant="body2">
                  <strong>Time:</strong> {feeData.created_at}
                </Typography>
              </Grid>
            </Grid>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default Fees;
