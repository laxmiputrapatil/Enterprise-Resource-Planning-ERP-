import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Grid2 as Grid,
  Stack,
  TextField,
  Typography,
  Avatar,
  IconButton,
  CircularProgress,
  CardContent,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router';
import { hitApi } from '../../../../api/apiCall';
import BlankCard from '../../../shared/BlankCard';
import NoData from 'src/assets/NoData.jpg';
import userImg from 'src/assets/images/profile/user-1.jpg';

function GlobalSearchPage() {
  const { seek } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef(null);
  const itemsPerPage = 20; // Adjust based on API response
  const [localSearchTerm, setlocalSearchTerm] = useState('');
  const [refreshKey, setRefreshKey] = useState(true);

  // console.log(data);
  async function fetchSearchResult(query, pageNum) {
    console.log('Has More 3 ', hasMore);

    if (!hasMore) return; // Prevent duplicate requests
    // setData([]);
    setLoading(true);
    const fd = new FormData();
    fd.append('searchTerm', query);
    fd.append('page', pageNum);
    fd.append('limit', itemsPerPage);
    fd.append('branch', localStorage.getItem('currentBranchId'));
    // fd.forEach((v, k) => {
    //   console.log(k, v);
    // });
    console.log('Has More 4 ', hasMore);

    try {
      const res = await hitApi('admission/createAddmissionMain', 'globalSearch', fd);
      //
      if (res.success) {
        setData((prevData) => (pageNum === 1 ? res.data : [...prevData, ...res.data])); // Append new data
        setHasMore(res.data.length === itemsPerPage); // If results are less than limit, no more pages
      } else {
        //etHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setData([]);
    setPage(1);
    setHasMore(true);
    setRefreshKey((prev) => !prev); // trigger actual change
  }, [seek]);

  useEffect(() => {
    fetchSearchResult(seek, 1);
  }, [refreshKey]);

  // Intersection Observer to detect when last item is visible
  const lastStudentRef = useCallback(
    (node) => {
      if (loading || !hasMore) return; // Don't trigger while loading or if no more data
      if (observer.current) observer.current.disconnect(); // Disconnect old observer
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          setPage((prevPage) => prevPage + 1); // Load next page
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 12, lg: 12 }}>
        <Stack direction={'row'} justifyContent="space-between" alignItems="center">
          <TextField onChange={(e) => setlocalSearchTerm(e.target.value)} label="Search..." />
          <Button
            variant="contained"
            color="secondary"
            onClick={() => navigate(-1)}
            startIcon={<ArrowBack />}
          >
            Go Back
          </Button>
        </Stack>
      </Grid>

      {data?.length === 0 && !loading ? (
        <Grid size={{ xs: 12, md: 12, lg: 12 }}>
          <Stack alignItems={'center'} justifyContent={'center'}>
            <img src={NoData} alt="" width={350} />
            <Typography variant="h1" color="initial">
              No Record Found.
            </Typography>
          </Stack>
        </Grid>
      ) : (
        data
          .filter((student) => {
            return ['first_name', 'last_name', 'father_name', 'mobileno', 'roll'].some((key) =>
              student[key]?.toString().toLowerCase().includes(localSearchTerm.toLowerCase()),
            );
          })
          .map((student, index) => (
            <Grid
              onClick={() => {
                localStorage.setItem('studentId', student.studentId);
                localStorage.setItem('enrollId', student.enrollId);
                navigate(
                  '/admission/student-profile/basic-details/' + student.studentId + '/' + student.enrollId,
                );
              }}
              sx={{
                '&:hover': {
                  backgroundColor: '#f0f0f0', // Example: Light gray background on hover
                  cursor: 'pointer', // Example: Change cursor to pointer
                  transform: 'scale(1.01)', // Example: Slight scale effect
                  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)', // Example: Subtle shadow
                },
                transition: 'all 0.2s ease', // Smooth transitions
              }}
              ref={index === data.length - 1 ? lastStudentRef : null}
              key={index}
              size={{ xs: 12, md: 6, lg: 6 }}
            >
              <BlankCard>
                <CardContent>
                  <Stack
                    direction={'row'}
                    gap={1}
                    alignItems="center"
                    justifyContent={'space-between'}
                  >
                    <Stack direction={'row'} gap={3} alignItems={'center'}>
                      {/* Pic */}
                      <Stack
                        direction={'row'}
                        alignItems={'center'}
                        gap={1}
                        fontWeight={'600'}
                        fontSize={'1rem'}
                      >
                        {!student?.photo ? (
                          <img src={userImg} alt="" width={80} />
                        ) : (
                          <img src={student?.photo} alt="" width={80} />
                        )}
                      </Stack>
                      <Stack
                        // direction={'row'}
                        alignItems={'left'}
                        justifyContent={'start'}
                        // gap={1}
                        fontWeight={'600'}
                        fontSize={'1rem'}
                      >
                        <Typography variant="h6">
                          {student?.first_name} &nbsp;
                          {student?.last_name && student?.last_name !== '.'
                            ? student?.last_name
                            : ''}
                        </Typography>
                        <Typography fontWeight={600} variant="body1">
                          {student?.gender === 'Male' ? `S/O` : `D/O`} &nbsp;
                          {student?.father_name}
                        </Typography>
                        <Typography fontWeight={600} variant="body2">
                          Class: {student?.className} &nbsp; {student?.sectionName}
                          &nbsp;&nbsp; &nbsp; &nbsp;
                        </Typography>
                        <Typography fontWeight={600} variant="body2">
                          Roll No: {student?.roll}
                        </Typography>
                        <Typography fontWeight={600} variant="body2">
                          Mobile No: {student?.mobileno}{' '}
                          {student?.isHostel === '1' && (
                            <span
                              style={{
                                color: '#fff',
                                fontWeight: 'bold',
                                backgroundColor: '#5d87ff',
                                padding: '2px 4px',
                                borderRadius: '4px',
                              }}
                            >
                              <i>{student?.isHostel === '1' ? 'Hostel' : ''}</i>
                            </span>
                          )}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                </CardContent>
              </BlankCard>
            </Grid>
          ))
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" width="100%">
          <CircularProgress />
        </Box>
      ) : (
        <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
          <Typography align="center">No more data...</Typography>
        </Grid>
      )}
    </Grid>
  );
}

export default GlobalSearchPage;
