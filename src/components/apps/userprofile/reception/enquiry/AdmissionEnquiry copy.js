import React, { useEffect, useRef, useState } from 'react';
import BlankCard from '/src/components/shared/BlankCard';
import {
  CardContent,
  Box,
  Stack,
  Avatar,
  Button,
  Typography,
  Skeleton,
  TextField,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import { IconMapPin } from '@tabler/icons';
import CustomTextField from '/src/components/forms/theme-elements/CustomTextField';
import { axiosInstance } from '/src/views/authentication/authForms/ApiInstance';
import { useNavigate } from 'react-router';
import { Add } from '@mui/icons-material';
import { hitApi } from '/src/api/apiCall';

const AdmissionEnquiry = () => {
  const navigate = useNavigate();
  const [authToken] = useState(localStorage.getItem('authToken'));
  const [token] = useState(localStorage.getItem('token'));
  const [students, setStudents] = useState([]);
  const currentPage = useRef(1); // 🔥 Use `useRef` instead of `useState`
  const [totalRows, setTotalRows] = useState(0);
  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [searchTerm, setSearchTerm] = useState(''); // 🔥 Added loading state
  const itemsPerPage = 1;
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  async function fetchStudents(page, query) {
    setLoading(true);
    const fd = new FormData();
    fd.append('token', token);
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      const response = await hitApi('reception/admissionEnquiryCurl', 'getEnquiryDetails', fd);
      console.log('API Response:', response);

      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        setStudents((prevStudents) => [...prevStudents, ...response.data]);
        setHasMore(response.data.length === itemsPerPage); // ✅ Only `true` if full page loaded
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
  }, [page, searchTerm]); // ✅ Depend on `page`

  const loadMore = () => {
    if (!hasMore || loading) return;
    setPage((prevPage) => prevPage + 1); // ✅ Triggers re-render
  };

  return (
    <>
      <Grid container spacing={3}>
        <TextField
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search"
          aria-label="Favorites"
        />
        <Box ml="auto">
          <Button
            startIcon={<Add />}
            variant="text"
            color="primary"
            onClick={() => navigate('/add-student')}
          >
            Add
          </Button>
        </Box>

        {/* 🔥 Show Skeleton Loader when loading */}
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
                    <Box ml="auto">
                      <Skeleton variant="text" width={100} height={20} />
                    </Box>
                  </Stack>
                </CardContent>
              </BlankCard>
            </Grid>
          ))}

        {/* 🔥 Show Actual Data */}
        {students.map((student) => (
          <Grid key={student.id} size={{ xs: 12, md: 12, lg: 12 }}>
            <Box
              sx={{
                '&:hover': {
                  backgroundColor: '#f0f0f0',
                  cursor: 'pointer',
                  transform: 'scale(1.02)',
                  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                },
                transition: 'all 0.2s ease',
              }}
              onClick={() => navigate(`/admission-details/${student.id}`)}
              style={{ cursor: 'pointer' }}
            >
              <BlankCard>
                <CardContent>
                  <Stack direction="row" gap={2} alignItems="center">
                    <Avatar alt={student.name} />
                    <Box>
                      <Typography variant="h6" textOverflow="ellipsis" noWrap>
                        {student.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        noWrap
                        textOverflow="ellipsis"
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        {/* <IconMapPin size="14" /> */}
                        {student.className}
                      </Typography>
                    </Box>
                    <Box ml="auto">{student.mobile_no}</Box>
                  </Stack>
                </CardContent>
              </BlankCard>
            </Box>
          </Grid>
        ))}
      </Grid>

      {hasMore && (
        <Box display="flex" justifyContent="center" mt={3}>
          <Button variant="contained" color="primary" onClick={loadMore} disabled={loading}>
            {loading ? 'Loading...' : 'Load More'}
          </Button>
        </Box>
      )}
    </>
  );
};

export default AdmissionEnquiry;
