import {
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Grid2,
  Avatar,
} from '@mui/material';
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { hitApi } from '../../../../api/apiCall';
import { ArrowBack, Download } from '@mui/icons-material';
import * as XLSX from 'xlsx';

function DetailedExamList() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [fetchedExamDetails, setFetchedExamDetails] = useState([]);
  const avatarColors = [
    '#F44336',
    '#E91E63',
    '#9C27B0',
    '#3F51B5',
    '#03A9F4',
    '#009688',
    '#8BC34A',
    '#FF9800',
    '#795548',
  ];

  // const avatarColors = [
  //   '#FFCDD2', // light red
  //   '#F8BBD0', // light pink
  //   '#E1BEE7', // light purple
  //   '#D1C4E9', // lavender
  //   '#BBDEFB', // soft blue
  //   '#B2EBF2', // soft cyan
  //   '#C8E6C9', // light green
  //   '#FFF9C4', // pale yellow
  //   '#FFE0B2', // peach
  //   '#D7CCC8', // light brown/greige
  // ];

  useEffect(() => {
    async function fetchData(id) {
      const fd = new FormData();
      fd.append('examId', id);
      const res = await hitApi('exam/examCurl', 'getStudentExamDetailsForList', fd);
      console.log(res);

      if (res.success) {
        setFetchedExamDetails(res.data);
      }
    }
    fetchData(id);
  }, [id]);

  const processedExamDetails = useMemo(() => {
    return fetchedExamDetails.map((row) => {
      try {
        return { ...row, parsedSubAndMarks: JSON.parse(row.sub_and_marks) };
      } catch (error) {
        console.error('Error parsing sub_and_marks:', error);
        return { ...row, parsedSubAndMarks: [] };
      }
    });
  }, [fetchedExamDetails]);

  const allSubjectKeys = useMemo(() => {
    const keySet = new Set();
    processedExamDetails.forEach((row) => {
      row.parsedSubAndMarks.forEach((subject) => {
        keySet.add(`${subject.subjectName} (${subject.minMarks} | ${subject.marks})`);
      });
    });
    return Array.from(keySet).sort(); // consistent order
  }, [processedExamDetails]);

  const handleDownload = () => {
    const exportData = [];

    processedExamDetails.forEach((row) => {
      const baseData = {
        Name: `${row.first_name} ${row.last_name}`,
        'Class & Section': `${row.className} (${row.sectionName})`,
      };

      // Add dynamic subject data
      allSubjectKeys.forEach((key) => {
        const subject = row.parsedSubAndMarks.find(
          (s) => `${s.subjectName} (${s.minMarks} | ${s.marks})` === key,
        );
        baseData[key] = subject?.obtainedMarks ?? '';
      });
      // Add Total column
      const totalMarks = row.parsedSubAndMarks.reduce(
        (acc, curr) => acc + Number(curr.obtainedMarks || 0),
        0,
      );
      baseData['Total'] = totalMarks;

      // baseData['Grade'] = row.grade;
      baseData['Percentage'] = Number(row.percentage)?.toFixed(2);
      // baseData['Exam Status'] = row.examStatus;
      // baseData['Exam Name'] = row.name;
      // baseData['Start Date'] = row.startDate;
      // baseData['End Date'] = row.endDate;

      exportData.push(baseData);
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Exam Results');
    XLSX.writeFile(workbook, 'ExamDetails.xlsx');
  };

  return (
    <Grid2 container spacing={2}>
      <Grid2 size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
        <Stack direction="row" justifyContent="space-between">
          <Button onClick={() => navigate(-1)} startIcon={<ArrowBack />}>
            Go Back
          </Button>
          <Button startIcon={<Download />} onClick={handleDownload}>
            Download
          </Button>
        </Stack>
      </Grid2>
      <Grid2 size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 650 }} aria-label="exam table">
            <TableHead>
              <TableRow sx={{ background: '#5d87ff' }}>
                <TableCell>
                  <Typography fontWeight="bold" color="#fff">
                    #
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography fontWeight="bold" color="#fff">
                    Name
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography fontWeight="bold" color="#fff">
                    Roll No.
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography fontWeight="bold" color="#fff">
                    Class & Section
                  </Typography>
                </TableCell>
                {allSubjectKeys.map((key, idx) => (
                  <TableCell align="center" key={idx}>
                    <Typography fontWeight="bold" color="#fff">
                      {key.split(' (')[0]}
                      <br />
                      <small>({key.split(' (')[1]}</small>
                    </Typography>
                  </TableCell>
                ))}
                <TableCell align="center">
                  <Typography fontWeight="bold" color="#fff">
                    Total Obtained
                  </Typography>
                </TableCell>
                {/* <TableCell align="center">
                  <Typography fontWeight="bold" color="#fff">
                    Grade
                  </Typography>
                </TableCell> */}
                <TableCell>
                  <Typography fontWeight="bold" color="#fff">
                    Percentage
                  </Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            {/* Body */}
            <TableBody>
              {processedExamDetails.map((row, idx) => (
                <TableRow
                  key={row.id}
                  sx={{ backgroundColor: idx % 2 !== 0 ? '#ecf2ff' : 'white' }}
                >
                  <TableCell>
                    <Typography variant="body1" color="#000">
                      {idx + 1}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Stack direction={'row'} alignItems={'center'} spacing={1}>
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: avatarColors[idx % avatarColors.length],
                        }}
                        alt={row.first_name}
                        src="/broken-image.jpg"
                      />
                      <Typography variant="body1" color="#000">
                        {row.first_name} {row.last_name}
                      </Typography>
                    </Stack>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body1" color="#000">
                      {row.rollNo}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body1" color="#000">
                      {row.className} ({row.sectionName})
                    </Typography>
                  </TableCell>

                  {allSubjectKeys.map((key, index) => {
                    const subject = row.parsedSubAndMarks.find(
                      (s) => `${s.subjectName} (${s.minMarks} | ${s.marks})` === key,
                    );
                    return (
                      <TableCell align="center" key={index}>
                        <Typography variant="body1" color="#000">
                          {subject?.obtainedMarks ?? ''}
                        </Typography>
                      </TableCell>
                    );
                  })}

                  <TableCell align="center">
                    <Typography variant="body1" color="#000">
                      {/* {row.parsedSubAndMarks.reduce(
                        (acc, curr) => acc + Number(curr.obtainedMarks || 0),
                        0,
                      )} */}
                      {row.obtainedMarks}
                    </Typography>
                  </TableCell>

                  {/* <TableCell align="center">
                    <Typography variant="body1" color="#000">
                      {row.grade}
                    </Typography>
                  </TableCell> */}

                  <TableCell>
                    <Typography variant="body1" color="#000">
                      {Number(row.percentage)?.toFixed(2)} %
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid2>
    </Grid2>
  );
}

export default DetailedExamList;
