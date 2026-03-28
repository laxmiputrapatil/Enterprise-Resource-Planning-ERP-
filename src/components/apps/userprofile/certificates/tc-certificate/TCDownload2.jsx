import React from 'react';
import {
  Box,
  Container,
  Grid2 as Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Avatar
} from '@mui/material';

const TCDownload = (
  {
    certificateType,
    tcNumber,
    tcYear,
    collageName,
    admissionNo,
    studentName,
    birthPlace,
    birthTaluk,
    birthDistrict,
    birthState,
    gender,
    nationality,
    religion,
    caste,
    subCaste,
    fatherName,
    motherName,
    standard,
    promotion,
    dob,
    scSt,
    subjects,
    medium,
    feesPaid,
    feeConcessions,
    scholarship,
    lastAttendance,
    collegeDays,
    daysAttended,
    tcApplicationDate,
    tcIssuedDate,
    conduct,
    photo,
    branchHead
  }
) => {
  return (
    <Container sx={{ mt: '220px' }}>
      <Grid container spacing={2}>
        <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
          <Box textAlign="center" mb={2}>
            <Typography variant="h6" textTransform="uppercase">
              {certificateType}
            </Typography>
            <Typography variant="h6">
              TC No: {tcYear}-{tcNumber}
            </Typography>
          </Box>

          <TableContainer>
            <Table sx={{ border: '1px solid black' }} size="small">
              <TableBody>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    1. Name of the College
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {collageName}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    2. Admission No. and Date
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {admissionNo}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    3. Name of the student in full
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {studentName}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    4. Place of Birth
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {birthPlace}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>5. Birth Taluka
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }}>{birthTaluk}
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>6. Birth District
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }}>{birthDistrict}

                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>7. Birth State
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }}>{birthState}
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>8. Gender
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }}>{gender}

                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>9. Nationality
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }}>{nationality}
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>10. Religion
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }}>{religion}

                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>11. Caste
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }}>{caste}
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>12. Sub Caste
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }}>{subCaste}

                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    13. Name of the Father
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {fatherName}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    14. Name of the Mother
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {motherName}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    15. Standard at time of leaving
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {standard}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    16. Promotion to next standard
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {promotion}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    17. Date of Birth
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {dob}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>

                    18. SC/ST
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>

                    {scSt}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    19. Subjects Studied
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {subjects}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    20. Medium of Instruction
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {medium}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    21. Fees Paid
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {feesPaid}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    22. Fee Concessions
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {feeConcessions}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    23. Scholarship
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {scholarship}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    24. Last Attendance
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {lastAttendance}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    25. College Days
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {collegeDays}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    26. Days Attended
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {daysAttended}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    27. TC Application Date
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {tcApplicationDate}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    28. TC Issue Date
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {tcIssuedDate}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }} colSpan={2}>
                    29. Conduct
                  </TableCell>
                  <TableCell sx={{ border: '1px solid black', textTransform: 'uppercase' }} colSpan={2}>
                    {conduct}
                  </TableCell>
                </TableRow>

              </TableBody>
            </Table>
          </TableContainer>

          <Grid container justifyContent="space-between" alignItems="center" mt={4}>
            <Grid item>
              <Avatar
                src={photo?.includes('default')
                  ? `https://admin.sarvajna.co.in/uploads/app_image/${photo}`
                  : `https://admin.sarvajna.co.in/uploads/images/student/${photo}`}
                alt="passport photo"
                sx={{ height: 80, width: 60 }}
                variant="square"
              />
            </Grid>

            <Grid item sx={{ mt: 10, textAlign: 'right' }}>
              <Typography variant="h6">PRINCIPAL</Typography>
              <Typography variant="body2">({branchHead})</Typography>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Container>
  );
};

export default TCDownload;
