import React, { useEffect, useRef, useState, useCallback } from 'react';
import BlankCard from '/src/components/shared/BlankCard';
import {
  CardContent,
  Box,
  Stack,
  Avatar,
  Typography,
  Skeleton,
  TextField,
  Button,
} from '@mui/material';
import Grid from '@mui/material/Grid2'; // ✅ Keeping Grid2 import
import { Add } from '@mui/icons-material';
import { useNavigate } from 'react-router';
import { hitApi } from '/src/api/apiCall';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';

const mId = 2;
const sId = 1;

const AdmissionEnquiry = () => {
  const navigate = useNavigate();
  const [token] = useState(localStorage.getItem('token'));
  const [students, setStudents] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const observer = useRef(null); // Ref for infinite scroll observer
  const itemsPerPage = 10;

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

  async function fetchStudents(page, query) {
    setLoading(true);
    const fd = new FormData();
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);
    try {
      const response = await hitApi('reception/admissionEnquiryCurl', 'getEnquiryDetails', fd);
      // console.log('API Response:', response);
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        setStudents((prevStudents) => [...prevStudents, ...response.data]);
        setHasMore(response.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudents(page, searchTerm);
  }, [page, searchTerm]);

  // Infinite Scroll Observer
  const lastStudentRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  return (
    <>
      {/* No permission */}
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
        <Grid container spacing={1}>
          <TextField
            size="small"
            onChange={(e) => {
              setStudents([]);
              setHasMore(true);
              setPage(1);
              setSearchTerm(e.target.value);
            }}
            placeholder="Search"
          />
          <Box ml="auto">
            {access?.is_add === '1' && (
              <Button Button startIcon={<Add />} onClick={() => navigate('/add-student')}>
                Add
              </Button>
            )}
          </Box>

          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          {loading &&
            students.length === 0 &&
            Array.from(new Array(5)).map((_, index) => (
              <Grid key={index} size={{ xs: 12, md: 12, lg: 12 }}>
                <BlankCard>
                  <CardContent>
                    <Stack direction="row" gap={2} alignItems="center">
                      <Skeleton variant="circular" width={40} height={40} />
                      <Box>
                        <Skeleton variant="text" width={120} height={24} />
                        <Skeleton variant="text" width={80} height={16} />
                      </Box>
                    </Stack>
                  </CardContent>
                </BlankCard>
              </Grid>
            ))}

          {students.map((student, index) => (
            <Grid
              key={student.id}
              sx={{
                '&:hover': {
                  backgroundColor: '#f0f0f0', // Example: Light gray background on hover
                  cursor: 'pointer', // Example: Change cursor to pointer
                  transform: 'scale(1.02)', // Example: Slight scale effect
                  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)', // Example: Subtle shadow
                },
                transition: 'all 0.2s ease', // Smooth transitions
              }}
              size={{ xs: 12, md: 12, lg: 12 }}
              ref={index === students.length - 1 ? lastStudentRef : null}
            >
              <Box
                onClick={() => navigate(`/admission-details/${student.id}`)}
                sx={{ cursor: 'pointer' }}
              >
                <BlankCard>
                  <CardContent>
                    <Stack direction="row" gap={2} alignItems="center">
                      <Avatar alt={student.name} />
                      <Box>
                        <Typography variant="h6">{student.name}</Typography>
                        <Typography variant="caption">{student.className}</Typography>
                      </Box>
                      <Box ml="auto">{student.mobile_no}</Box>
                    </Stack>
                  </CardContent>
                </BlankCard>
              </Box>
            </Grid>
          ))}

          {/* No Data Message */}
          {students.length === 0 && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}

        {loading && (
                   <Grid mt={2} size={{ xs: 12, md: 12, lg: 12 }}>
                     <Typography align="center">Loading...</Typography>
                   </Grid>
                 )}
        </Grid>
      )}
    </>
  );
};

export default AdmissionEnquiry;
