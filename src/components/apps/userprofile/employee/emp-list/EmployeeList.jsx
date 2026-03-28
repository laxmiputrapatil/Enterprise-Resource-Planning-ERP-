import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  CardContent,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Modal,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
  TextField,
} from '@mui/material';
import { useNavigate } from 'react-router';
import { axiosInstance } from '../../../../../views/authentication/authForms/ApiInstance';
import { IconTrash } from '@tabler/icons';
import toast from 'react-hot-toast';
import { getReceptionData } from '../../../../../api/reception';
import { Edit, Delete, Add, AccessibilityNew } from '@mui/icons-material';
import userImg from 'src/assets/images/profile/user-1.jpg';
import { getSettingsData } from '../../../../../api/settings';
import user7 from '../../../../../assets/images/profile/user-7.jpg';
import NoData from 'src/assets/NoData.jpg';
import { hitApi } from '../../../../../api/apiCall';
import BlankCard from '../../../../shared/BlankCard';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';

const mId = 4;
const sId = 1;

function EmployeeList() {
  const navigate = useNavigate(); // Initialize navigation hook
  const [detailsModal, setDetailsModal] = useState(false);
  const [deleteEmpModal, setDeleteEmpModal] = useState(false);
  const [reloadData, setReloadData] = useState(false);
  const [roleData, setRoleData] = useState([]);
  const [fetchedEmpList, setFetchedEmpLists] = useState([]); // State to store student data
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedRole, setSelectedRole] = useState(3); //Teacher
  const [dateRange, setDateRange] = useState('no');

  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

  const [access, setAccess] = useState({});

  const [credentialsModal, setCredentialsModal] = useState(false);

  const [loginType, setLoginType] = useState('otp');
  const [hideCashReport, setHideCashReport] = useState('0');
  const [zeroBalanceHide, setZeroBalanceHide] = useState('no');

  const [allowedIps, setAllowedIps] = useState([]);
  const [ipInput, setIpInput] = useState('');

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

  useEffect(() => {
    fetchRoleData();
  }, []);
  // Initial Role Data
  const fetchRoleData = async () => {
    const formData = new FormData();
    const result = await getSettingsData('settings/roleCurl', 'getRolesDetails', formData);
    console.log(result);

    if (result.success) {
      setRoleData(result.data);
    } else {
      setRoleData(null);
    }
  };

  async function handleDeletEmployee(e) {
    const loadingId = toast.loading('Deleting...');
    console.log(e);

    const fd = new FormData();
    fd.append('id', e);
    const res = await getReceptionData('employee/employeeCurl', 'deleteEmployee', fd);
    if (res.success) {
      toast.dismiss(loadingId);
      setDeleteEmpModal(false);
      toast.success(res.message);
      setReloadData((prev) => !prev);
      setshowCallLogDeleteModal(!showCallLogDeleteModal);
    } else {
      toast.dismiss(loadingId);
      toast.error(res.message);
    }
  }

  const lastSubjectRef = useCallback(
    (node) => {
      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          // console.log("Intersected");
          setCurrentPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  async function fetchStudentsList(role, page, query) {
    console.log('here');
    if (!hasMore) return;
    console.log('here2 ');
    setLoading(true);
    const fd = new FormData();
    fd.append('role', role);
    fd.append('programType', 'getEmployeeDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    console.log("role:", role);

    try {
      const response = await hitApi('employee/employeeCurl', 'getEmployeeDetails', fd);
      console.log(response);
      if (response.data && Array.isArray(response.data)) {
        setFetchedEmpLists((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
        setHasMore(response.data.length === itemsPerPage);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }

  const openCredentialsModal = (emp) => {
    setSelectedRow(emp);

    setLoginType(emp?.login_type || 'otp');
    setHideCashReport(emp?.hide_cash_report || '0');
    setZeroBalanceHide(emp?.zero_balance_hide || 'no');

    setDateRange(emp?.date_range || 'no'); // ✅ add this

    try {
      const parsedIps = emp?.allowed_ips
        ? JSON.parse(emp.allowed_ips)
        : [];
      setAllowedIps(parsedIps);
    } catch (err) {
      setAllowedIps([]);
    }

    setCredentialsModal(true);
  };

  async function handleUpdateCredentials() {
    const fd = new FormData();

    fd.append('programType', 'updateEmployeeCredentials');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('staff_id', selectedRow?.id);
    fd.append('login_type', loginType);
    fd.append('hide_cash_report', hideCashReport);
    fd.append('dateRange', dateRange);
    fd.append('zero_balance_hide', zeroBalanceHide);

    allowedIps.forEach((ip) => {
      fd.append('allowed_ips[]', ip);
    });

    fd.entries().forEach(([key, value]) => {
      console.log(`${key}: ${value}`);
    });

    try {
      const response = await hitApi(
        'employee/employeeCurl',
        'updateEmployeeCredentials',
        fd
      );

      console.log(response);

      if (response.success) {
        toast.success(response.message);
        setCredentialsModal(false);
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  }

  useEffect(() => {
    selectedRole && fetchStudentsList(selectedRole, currentPage, searchQuery);
  }, [selectedRole, currentPage, searchQuery, hasMore]);

  const handleAddIp = (e) => {
    if (e.key === 'Enter' && ipInput.trim() !== '') {
      e.preventDefault();
      setAllowedIps((prev) => [...prev, ipInput.trim()]);
      setIpInput('');
    }
  };

  const handleDeleteIp = (ipToDelete) => {
    setAllowedIps((prev) => prev.filter((ip) => ip !== ipToDelete));
  };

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
        <Grid container spacing={1}>
          <Grid size={{ xs: 12, md: 12, lg: 5 }}>
            <TextField
              fullWidth
              size="small"
              label="Search..."
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => {
                setCurrentPage(1);
                setHasMore(true);
                setSearchQuery(e.target.value);
              }}
            />
          </Grid>
          {/* Role Select */}
          <Grid size={{ xs: 12, md: 12, lg: 5 }}>
            <FormControl size="small" fullWidth>
              <InputLabel id="genderLabel">Role</InputLabel>
              <Select
                size="small"
                fullWidth
                labelId="genderLabel"
                label="Gender"
                name="gender"
                value={selectedRole}
                onChange={(e) => {
                  const role = e.target.value;

                  setSelectedRole(role);
                  setFetchedEmpLists([]);   // clear previous role data
                  setCurrentPage(1);        // reset pagination
                  setHasMore(true);         // allow new fetch
                }}
              >
                {roleData?.map((role) => {
                  return (
                    <MenuItem key={role.id} value={role.id}>
                      {role.name} ( {role?.countOfRole} )
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 12, lg: 2 }}>
            {access?.is_add === '1' && (
              <Button
                fullWidth
                startIcon={<Add />}
                variant="text"
                color="primary"
                onClick={() => navigate('/add-employee')}
              >
                Add
              </Button>
            )}
          </Grid>

          {/* <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid>
          <Grid size={{ xs: 12, md: 12, lg: 12 }}></Grid> */}

          {fetchedEmpList.map((emp, idx) => (
            <Grid
              onClick={() => {
                setSelectedRow(emp);
                setDetailsModal(true);
              }}
              key={emp.id}
              ref={idx === fetchedEmpList.length - 1 ? lastSubjectRef : null}
              size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
              sx={{
                '&:hover': {
                  backgroundColor: '#f0f0f0',
                  cursor: 'pointer',
                  transform: 'scale(1.02)',
                  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                },
                transition: 'all 0.2s ease',
                padding: '5px',
              }}
            >
              <Box>
                <BlankCard>
                  <Box
                    sx={{
                      backgroundColor: idx % 2 === 0 ? 'white' : '#ECF2FF',
                    }}
                  />
                  <CardContent
                    sx={{
                      pt: { xs: '20px', sm: '24px', lg: '24px' }, // 10px padding-top only on xs
                      pr: { xs: '20px', sm: '24px', lg: '24px' }, // same for right
                      pb: { xs: '12px !important', sm: '24px', lg: '24px !important' }, // override padding-bottom on xs only
                      pl: { xs: '20px', sm: '24px', lg: '24px' }, // same for left
                    }}
                  >
                    <Stack
                      direction={{ xs: 'column', md: 'row' }}
                      spacing={2}
                      alignItems={{ xs: 'stretch', md: 'center' }}
                      justifyContent="space-between"
                    >
                      {/* Image + Info */}
                      <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        alignItems="center"
                        spacing={2}
                        width="100%"
                      >
                        <Box
                          src={emp?.photo || user7}
                          component="img"
                          width={100}
                          sx={{ borderRadius: 1 }}
                        />
                        <Stack
                          spacing={0.5}
                          alignItems={{ xs: 'center', md: 'flex-start' }}
                          textAlign={{ xs: 'center', md: 'left' }}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="center"
                            spacing={1}
                            flexWrap="wrap"
                          >
                            <Typography fontWeight={600} fontSize="1rem">
                              {emp.name}
                            </Typography>
                            <Typography fontWeight={600} fontSize="1rem">
                              {emp.staff_id}
                            </Typography>
                          </Stack>
                          <Typography variant="body2">{emp.branchName}</Typography>
                        </Stack>
                      </Stack>

                      {/* Action Buttons */}
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'column', md: 'row' },
                          alignItems: { xs: 'stretch', md: 'center' },
                          justifyContent: 'center',
                          width: { xs: '100%', md: 'auto' },
                          mt: { xs: 2, md: 0 },
                          gap: { xs: 1.5, md: 0 },
                        }}
                      >
                        {/* Divider - Mobile */}
                        <Box
                          sx={{
                            display: { xs: 'block', md: 'none' },
                            width: '100%',
                            height: '1px',
                            backgroundColor: 'rgba(0, 0, 0, 0.12)',
                            mb: -1,
                          }}
                        />

                        {/* Edit & Delete Buttons */}
                        {(access?.is_edit === '1' || access?.is_delete === '1') && (
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="center"
                            width="100%"
                            spacing={0}
                          >
                            {access?.is_edit === '1' && (
                              <Box sx={{ flex: 1 }}>
                                <Button
                                  startIcon={<Edit />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/edit-employee/${emp?.id}`);
                                  }}
                                  fullWidth
                                  sx={{
                                    ...buttonStyle,
                                    width: { md: 'auto' },
                                    marginBottom: '-5px',
                                  }}
                                >
                                  Edit
                                </Button>
                              </Box>
                            )}

                            {/* Vertical Divider between Edit/Delete */}
                            {access?.is_edit === '1' && access?.is_delete === '1' && (
                              <Box
                                sx={{
                                  display: 'flex',
                                  width: '1px',
                                  height: { xs: 'auto', md: '24px' },
                                  backgroundColor: 'rgba(0,0,0,0.2)',
                                  mx: { xs: 0.5, md: 1 },
                                  alignSelf: { xs: 'stretch', md: 'center' },
                                  marginBottom: '-6px',
                                }}
                              />
                            )}

                            {access?.is_edit === '1' && (
                              <Box sx={{ flex: 1 }}>
                                <Button
                                  startIcon={<Edit />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openCredentialsModal(emp);
                                  }}
                                  fullWidth
                                  sx={{
                                    ...buttonStyle,
                                    width: { md: 'auto' },
                                    marginBottom: '-5px',
                                  }}
                                >
                                  Credentials
                                </Button>
                              </Box>
                            )}
                            {/* Vertical Divider between Edit/Delete */}
                            {access?.is_edit === '1' && access?.is_delete === '1' && (
                              <Box
                                sx={{
                                  display: 'flex',
                                  width: '1px',
                                  height: { xs: 'auto', md: '24px' },
                                  backgroundColor: 'rgba(0,0,0,0.2)',
                                  mx: { xs: 0.5, md: 1 },
                                  alignSelf: { xs: 'stretch', md: 'center' },
                                  marginBottom: '-6px',
                                }}
                              />
                            )}

                            {access?.is_delete === '1' && (
                              <Box sx={{ flex: 1 }}>
                                <Button
                                  startIcon={<Delete />}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDetailsModal(false);
                                    setSelectedRow(emp);
                                    setDeleteEmpModal(true);
                                  }}
                                  fullWidth
                                  sx={{
                                    ...buttonStyle,
                                    width: { md: 'auto' },
                                    marginBottom: '-5px',
                                  }}
                                >
                                  Delete
                                </Button>
                              </Box>
                            )}
                          </Stack>
                        )}

                        {/* Divider before Permissions - Desktop */}
                        {(access?.is_edit === '1' || access?.is_delete === '1') && (
                          <Box
                            sx={{
                              display: { xs: 'none', md: 'block' },
                              width: '1px',
                              height: '24px',
                              backgroundColor: 'rgba(0,0,0,0.2)',
                              mx: 1.5,
                            }}
                          />
                        )}

                        {/* Permissions Button - Desktop */}
                        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate('/employee-list/user-based-permission/' + emp?.id);
                            }}
                            startIcon={<AccessibilityNew />}
                            sx={{
                              ...buttonStyle,
                            }}
                          >
                            Permissions
                          </Button>
                        </Box>

                        {/* Divider before Permissions - Mobile */}
                        <Box
                          sx={{
                            display: { xs: 'block', md: 'none' },
                            width: '100%',
                            height: '1px',
                            backgroundColor: 'rgba(0, 0, 0, 0.12)',
                            marginBottom: '-7px',
                          }}
                        />

                        {/* Permissions - Mobile */}
                        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate('/employee-list/user-based-permission/' + emp?.id);
                            }}
                            startIcon={<AccessibilityNew />}
                            fullWidth
                            sx={{
                              ...buttonStyle,
                            }}
                          >
                            Permissions
                          </Button>
                        </Box>
                      </Box>
                    </Stack>
                  </CardContent>
                </BlankCard>
              </Box>
            </Grid>
          ))}

          {/* No Data Message */}
          {!loading && fetchedEmpList.length === 0 && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}


          {/* Details Modal */}
          <Modal
            open={detailsModal}
            onClose={() => {
              setDetailsModal(false);
            }}
            aria-labelledby="employee-details-modal"
            aria-describedby="employee-details-modal-description"
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
                borderRadius: 2,
                maxWidth: 600,
                margin: 'auto',
                mt: 5,
              }}
            >
              <Typography variant="h6" component="h2" gutterBottom>
                Employee Details
              </Typography>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      {selectedRow?.photo === 'defualt.png' ? (
                        <img src={userImg} alt="" width={80} />
                      ) : (
                        <img src={selectedRow?.photo} alt="" width={80} />
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="h6">
                        {selectedRow?.name} &nbsp;&nbsp;{' '}
                        <small sx={{ fontWeight: 'lighter' }}>{selectedRow?.staff_id}</small>
                      </Typography>
                      <Typography variant="body2" gutterBottom>
                        Department: {selectedRow?.departmentName}
                      </Typography>
                      <Typography variant="body2">
                        Designation: {selectedRow?.designation}
                      </Typography>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Joining Date</TableCell>
                    <TableCell>
                      {/* <CalendarToday fontSize="small" /> */}
                      {selectedRow?.joining_date?.split('-').reverse().join('-')}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Number</TableCell>
                    <TableCell>
                      {/* <Phone fontSize="small" /> */}
                      {selectedRow?.mobileno}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Email</TableCell>
                    <TableCell>
                      {/* <Email fontSize="small" /> */}
                      {selectedRow?.email}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Branch Name</TableCell>
                    <TableCell>
                      {/* <Business fontSize="small" /> */}
                      {selectedRow?.branchName}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <Box sx={{ mt: 2, textAlign: 'right' }}>
                <Button
                  variant="text"
                  color="primary"
                  startIcon={<Edit />}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/edit-employee/${selectedRow?.id}`);
                  }}
                  sx={{ mr: 2 }}
                >
                  Edit
                </Button>
                <Button
                  variant="text"
                  color="error"
                  startIcon={<Delete />}
                  onClick={() => {
                    setDetailsModal(false);
                    setDeleteEmpModal(true);
                  }}
                >
                  Delete
                </Button>
              </Box>
            </Box>
          </Modal>
          {/* Delete Modal */}
          <Modal
            open={deleteEmpModal}
            onClose={() => {
              setDeleteEmpModal(false);
            }}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 400,
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 4,
                borderRadius: 2,
                border: 'none',
                outline: 'none',
              }}
            >
              <Typography id="modal-modal-title" variant="h6" component="h2">
                Delete Record
              </Typography>
              <Typography id="modal-modal-description" sx={{ mt: 2 }}>
                Are you sure you want to delete this record? This action cannot be reverted.
              </Typography>
              <Stack mt={3} direction={'row'} gap={2} justifyContent={'end'}>
                <Button
                  onClick={() => {
                    setDeleteEmpModal(false);
                    setSelectedRow(null);
                  }}
                  variant="text"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleDeletEmployee(selectedRow?.id)}
                  startIcon={<IconTrash width={18} />}
                  variant="text"
                  color="error"
                >
                  Delete
                </Button>
              </Stack>
            </Box>
          </Modal>
        </Grid>
      )}

      <Modal
        open={credentialsModal}
        onClose={() => setCredentialsModal(false)}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', md: 500 },
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
          }}
        >
          <Typography variant="h6" mb={2}>
            Update Credentials
          </Typography>

          <Stack spacing={2}>

            {/* Login Type */}
            <FormControl fullWidth size="small">
              <InputLabel>Login Type</InputLabel>
              <Select
                value={loginType}
                label="Login Type"
                onChange={(e) => setLoginType(e.target.value)}
              >
                <MenuItem value="otp">OTP</MenuItem>
                <MenuItem value="password">Password</MenuItem>
              </Select>
            </FormControl>

            {/* Hide Cash Report */}
            <Box>
              <Typography variant="body2">Hide Cash Report</Typography>
              <Stack direction="row" spacing={2}>
                <Button
                  variant={hideCashReport === '1' ? 'contained' : 'outlined'}
                  onClick={() => setHideCashReport('1')}
                >
                  Yes
                </Button>
                <Button
                  variant={hideCashReport === '0' ? 'contained' : 'outlined'}
                  onClick={() => setHideCashReport('0')}
                >
                  No
                </Button>
              </Stack>
            </Box>

            {/* Date Range */}
            <Box>
              <Typography variant="body2">Date Range</Typography>
              <Stack direction="row" spacing={2}>
                <Button
                  variant={dateRange === 'yes' ? 'contained' : 'outlined'}
                  onClick={() => setDateRange('yes')}
                >
                  Yes
                </Button>
                <Button
                  variant={dateRange === 'no' ? 'contained' : 'outlined'}
                  onClick={() => setDateRange('no')}
                >
                  No
                </Button>
              </Stack>
            </Box>

            {/* Zero Balance Hide */}
            {/* Zero Balance Hide */}
            <FormControl fullWidth size="small">
              <InputLabel>Zero Balance Hide</InputLabel>
              <Select
                value={zeroBalanceHide}
                label="Zero Balance Hide"
                onChange={(e) => setZeroBalanceHide(e.target.value)}
              >
                <MenuItem value="no">No</MenuItem>
                <MenuItem value="yes">Yes</MenuItem>

              </Select>
            </FormControl>

            {/* Allowed IPs */}
            <Box>
              <Typography variant="body2" mb={1}>
                Allowed IPs
              </Typography>

              <TextField
                fullWidth
                size="small"
                placeholder="Enter IP and press Enter"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                onKeyDown={handleAddIp}
              />

              <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
                {allowedIps.map((ip, index) => (
                  <Button
                    key={index}
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() => handleDeleteIp(ip)}
                  >
                    {ip} ✕
                  </Button>
                ))}
              </Stack>
            </Box>

            {/* Save Button */}
            <Stack direction="row" justifyContent="end" spacing={2}>
              <Button onClick={() => setCredentialsModal(false)}>
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleUpdateCredentials}
              >
                Save
              </Button>
            </Stack>

          </Stack>
        </Box>
      </Modal>
    </>
  );
}

export default EmployeeList;
