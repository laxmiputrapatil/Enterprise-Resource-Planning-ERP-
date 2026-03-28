import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  Grid2 as Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  Modal,
  Fade,
  FormHelperText,
  CardContent,
} from '@mui/material';
import { hitApi } from '../../../../../api/apiCall';
import { Add, Delete, Edit } from '@mui/icons-material';
import { getBranchData } from '../../../../../api/branchData';
import toast from 'react-hot-toast';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../../../../utils/buttonStyle';
import BlankCard from '../../../../shared/BlankCard';

const mId = 12;
const sId = 1;

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '400px',
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  px: 2,
  py: 3,
};

function AccountPage() {
  const [fetchedAccLsit, setFetchedAccLsit] = useState([]);
  const [fetchedBranchLsit, setFetchedBranchLsit] = useState([]);
  const [showEditAccModal, setShowEditAccModal] = useState(false);
  const [showDeleteAccModal, setShowDeleteAccModal] = useState(false);
  const [showAddAccModal, setShowAddAccModal] = useState(false);
  const [detailsForUpate, setDetailsForUpate] = useState({});
  const [errors, setErrors] = useState({});
  const [reload, setReload] = useState(false);
  const [rowToDelete, setRowToDelete] = useState(null);

  const [loading, setLoading] = useState(false); // 🔥 Added loading state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const observer = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasMore, setHasMore] = useState(true); // Track if more data is available

  async function fetchSubjects(page, query) {
    if (loading || !hasMore) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('programType', 'getBranchDetails');
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.append('page', page);
    fd.append('limit', itemsPerPage);
    fd.append('searchTerm', query);

    try {
      // const response = await getBranchData(fd);
      const response = await hitApi('officeAccounting/accounts', 'getAccountsDetails', fd);
      console.log(response);

      if (response.data && Array.isArray(response.data)) {
        setFetchedAccLsit((prev) => (page === 1 ? response.data : [...prev, ...response.data]));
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

  useEffect(() => {
    fetchSubjects(currentPage, searchQuery);
  }, [currentPage, searchQuery, hasMore]);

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

  const [access, setAccess] = useState({});
  // console.log(access);
  useEffect(() => {
    getBranchList();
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

  async function getBranchList() {
    const fd2 = new FormData();
    const res = await hitApi('branch/branchCurl', 'getBranchDetailsAll', fd2);
    setFetchedBranchLsit(res.data);
  }

  // async function fetchBranchesList(page = 1, searchQuery = '') {
  //   const fd = new FormData();
  //   fd.append('programType', 'getBranchDetailsAll');
  //   fd.append('authToken', localStorage.getItem('authToken') || '');
  //   fd.append('page', page.toString());
  //   fd.append('searchTerm', searchQuery);

  //   const result = await getBranchData(fd);

  //   setFetchedBranchLsit(result.data);
  // }

  // useEffect(() => {
  //   fetchBranchesList();
  //   async function getAccList() {
  //     const fd = new FormData();
  //     const res = await hitApi('officeAccounting/accounts', 'getAccountsDetails', fd);
  //     //
  //     if (res.success) {
  //       setFetchedAccLsit(res.data);
  //     } else {
  //       setFetchedAccLsit([]);
  //     }
  //   }
  //   getAccList();
  // }, [reload]);

  // Create Account

  async function handleAddAccount(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
    const data = Object.fromEntries(fd);

    let newErrors = {};
    if (!data.branch) newErrors.branch = 'Branch is required';
    if (!data.name) newErrors.name = 'Account Name is required';
    if (!data.accountNumber) newErrors.accountNumber = 'Account Number is required';
    if (!data.description) newErrors.description = 'Description is required';
    if (!data.openingBalance) newErrors.openingBalance = 'Opening Balance is required';

    // If errors exist, update state and stop submission
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({}); // Clear errors if all fields are valid

    // console.log("Form Submitted:", data);

    // Uncomment when API integration is needed
    const res = await hitApi('officeAccounting/accounts', 'addAccount', fd);

    if (res.success) {
      toast.success(res.message);
      setShowAddAccModal(false);
      setFetchedAccLsit([]);
      setCurrentPage(1);
      setHasMore(true);
      setReload((prev) => !prev);
    } else {
      toast.error(res.message);
      setShowAddAccModal(false);
      setReload((prev) => !prev);
    }
  }

  // Edit Account
  async function handleEditAccount(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
    const data = Object.fromEntries(fd);

    let newErrors = {};
    if (!data.branch) newErrors.branch = 'Branch is required';
    if (!data.name) newErrors.name = 'Account Name is required';
    if (!data.accountNumber) newErrors.accountNumber = 'Account Number is required';
    if (!data.description) newErrors.description = 'Description is required';
    if (!data.openingBalance) newErrors.openingBalance = 'Opening Balance is required';

    // If errors exist, update state and stop submission
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({}); // Clear errors if all fields are valid

    // console.log("Form Submitted:", data);

    // Uncomment when API integration is needed
    const res = await hitApi('officeAccounting/accounts', 'updateAccount', fd);
    //
    if (res.success) {
      toast.success(res.message);
      setFetchedAccLsit([]);
      setCurrentPage(1);
      setHasMore(true);
      setShowEditAccModal(false);
      setReload((prev) => !prev);
    } else {
      toast.error(res.message);
      setShowEditAccModal(false);
      setReload((prev) => !prev);
    }
  }

  // Delete
  async function handleDeleteAccount(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    // fd.forEach((v, k) => console.log(k, v));
    const res = await hitApi('officeAccounting/accounts', 'deleteAccount', fd);
    //
    if (res.success) {
      toast.success(res.message);
      setFetchedAccLsit([]);
      setCurrentPage(1);
      setHasMore(true);
      setShowDeleteAccModal(false);
      setReload((prev) => !prev);
    } else {
      toast.error(res.message);
      setShowDeleteAccModal(false);
      setReload((prev) => !prev);
    }
  }

  async function getDetailsForUpdate(id) {
    const fd = new FormData();
    fd.append('id', id);
    const res = await hitApi('officeAccounting/accounts', 'getDetailsForUpdate', fd);
    //
    if (res.success) {
      setDetailsForUpate(res.data[0]);
      setShowEditAccModal(true);
    } else {
      setDetailsForUpate({});
      toast.error(res.message);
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
          <Grid size={{ xs: 12, md: 12, lg: 12 }}>
            <Stack justifyContent="end" alignItems="end">
              {access?.is_add === '1' && (
                <Button
                  type="button"
                  variant="contained"
                  onClick={() => setShowAddAccModal(true)}
                  startIcon={<Add />}
                >
                  Add Account
                </Button>
              )}
            </Stack>
          </Grid>

          {/* List */}
          {fetchedAccLsit?.map((ele, idx) => {
            return (
              <Grid
                ref={idx === fetchedAccLsit.length - 1 ? lastSubjectRef : null}
                key={idx}
                size={{ xs: 12, md: 12, lg: 12 }}
                sx={{
                  '&:hover': {
                    backgroundColor: '#f0f0f0', // Example: Light gray background on hover
                    cursor: 'pointer', // Example: Change cursor to pointer
                    transform: 'scale(1.01)', // Example: Slight scale effect
                    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)', // Example: Subtle shadow
                  },
                  transition: 'all 0.2s ease', // Smooth transitions
                }}
              >
                <Box>
                  <BlankCard>
                    <CardContent
                      sx={{
                        pt: { xs: '0px', sm: '5px', lg: '5px' },
                        pr: { xs: '5px', sm: '5px', lg: '5px' },
                        pb: { xs: '0px !important', sm: '5px', lg: '5px !important' },
                        pl: { xs: '5px', sm: '5px', lg: '5px' },
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        gap={2}
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        justifyContent={'space-between'}
                        sx={{ padding: '0px' }}
                      >
                        <Stack alignItems={'center'} spacing={2} direction={'row'}>
                          <Box
                            borderRadius={'0.5rem'}
                            // border={'1px solid black'}
                            // boxShadow={'0px 0px 5px rgba(0, 0, 0, 0.1)'} // Corrected boxShadow
                            width={'8rem'}
                            height={'8rem'}
                            display={'flex'}
                            justifyContent={'center'}
                            alignItems={'center'}
                          >
                            <img
                              src={ele?.systemLogo}
                              alt="System Logo"
                              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                              onError={(e) => {
                                e.target.onerror = null; // Prevent infinite loop
                                e.target.src = defaultImg;
                              }}
                            />
                          </Box>
                          <Stack spacing={0.5}>
                            <Typography variant="h6" color="initial">
                              {ele?.branchName}
                            </Typography>
                            <Typography variant="body1" color="initial">
                              {ele?.name} {ele?.number && `( ${ele?.number} )`}
                            </Typography>
                            <Typography variant="body1" color="initial">
                              {ele?.description}
                            </Typography>
                          </Stack>
                        </Stack>

                        <Box
                          sx={{
                            width: '100%',
                            height: '1px',
                            backgroundColor: 'rgba(0, 0, 0, 0.12)',
                            display: { xs: 'block', sm: 'none' }, // only on mobile
                            mb: -1, // small margin below line, so buttons aren’t too close
                          }}
                        />
                        <Stack
                          direction={{ xs: 'row', sm: 'row' }}
                          spacing={2}
                          alignItems={{ xs: 'stretch', sm: 'center' }}
                          width={{ xs: '100%', sm: 'auto' }}
                        >
                          {access?.is_edit === '1' && (
                            <Box
                              sx={{
                                width: { xs: '50%', sm: 'auto' },
                                display: 'flex',
                                justifyContent: { xs: 'center', sm: 'flex-end' },
                                marginBottom: '-5px',
                              }}
                            >
                              <Button
                                sx={buttonStyle}
                                fullWidth
                                startIcon={<Edit />}
                                color="primary"
                                aria-label="edit-button"
                                onClick={() => {
                                  getDetailsForUpdate(ele?.id);
                                }}
                              >
                                Edit
                              </Button>
                            </Box>
                          )}
                          {access?.is_edit === '1' && access?.is_delete === '1' && (
                            <Box
                              sx={{
                                width: '1px',
                                height: '24px',
                                bgcolor: 'rgba(0, 0, 0, 0.12)',
                                alignSelf: 'center',
                                mx: { xs: 0, sm: 1 },
                              }}
                            />
                          )}
                          {access?.is_delete === '1' && (
                            <Box
                              sx={{
                                width: { xs: '50%', sm: 'auto' },
                                display: 'flex',
                                justifyContent: { xs: 'center', sm: 'flex-end' },
                              }}
                            >
                              <Button
                                fullWidth
                                sx={buttonStyle}
                                startIcon={<Delete />}
                                color="error"
                                aria-label="edit-button"
                                onClick={() => {
                                  setRowToDelete(ele?.id);
                                  setShowDeleteAccModal(true);
                                }}
                              >
                                Delete
                              </Button>
                            </Box>
                          )}
                        </Stack>
                      </Stack>
                    </CardContent>
                  </BlankCard>
                </Box>
              </Grid>
            );
          })}

          {/* No Data Message */}
          {fetchedAccLsit.length === 0 && !loading && (
            <Grid size={{ xs: 12, md: 12, lg: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}

          {/* Delete Account Modal */}
          {rowToDelete && (
            <Modal
              open={showDeleteAccModal}
              onClose={() => {
                setShowDeleteAccModal(false);
                setRowToDelete(null);
              }}
              closeAfterTransition
            >
              <Fade in={showDeleteAccModal}>
                <form onSubmit={handleDeleteAccount}>
                  <input type="hidden" name="id" value={rowToDelete} />
                  <Box sx={style}>
                    <Typography color="error" id="spring-modal-title" mb={2} variant="h1">
                      Delete Account!
                    </Typography>
                    <Typography color="error" id="spring-modal-title" mb={3} variant="h4">
                      Are you sure that you want to delete this data?
                    </Typography>
                    <Grid container spacing={3}>
                      {/* Create Button */}
                      <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }} textAlign="end">
                        <Button color="error" type="submit" startIcon={<Delete />} variant="text">
                          Delete
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </form>
              </Fade>
            </Modal>
          )}
          {/* Add Account Modal */}
          <Modal
            open={showAddAccModal}
            onClose={() => {
              setShowAddAccModal(false);
              setErrors({});
            }}
            closeAfterTransition
          >
            <Fade in={showAddAccModal}>
              <form onSubmit={handleAddAccount}>
                <Box
                  sx={{
                    ...style,
                    width: { xs: '90%', sm: '85%', md: 600 }, // Responsive width
                    p: { xs: 2, sm: 3, md: 4 }, // Smaller padding for mobile
                    maxHeight: { xs: '90vh', md: 'auto' },
                    overflowY: 'auto',
                  }}
                >
                  <Typography
                    id="spring-modal-title"
                    mb={2}
                    variant="h5"
                    textAlign={{ xs: 'center', md: 'left' }}
                  >
                    Add Account
                  </Typography>

                  <Grid container spacing={{ xs: 2, md: 3 }}>
                    {/* Branch */}
                    <Grid item size={{ xs: 12 }}>
                      <FormControl fullWidth size="small" error={!!errors.branch}>
                        <InputLabel id="branchLabel">Branch</InputLabel>
                        <Select
                          label="Branch"
                          labelId="branchLabel"
                          name="branch"
                          displayEmpty
                          renderValue={(selected) => {
                            if (!selected) return 'Select Branch';
                            const selectedObj = fetchedBranchLsit?.find(
                              (b) => b.id === selected
                            );
                            const name = selectedObj?.name || '';
                            return (
                              <Box
                                title={name}
                                sx={{
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  display: 'block',
                                  width: '100%',
                                }}
                              >
                                {name}
                              </Box>
                            );
                          }}
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                maxHeight: 300,
                                width: 'auto',
                              },
                            },
                          }}
                          sx={{
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: errors.branch ? 'red' : 'black',
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: errors.branch ? 'red' : 'black',
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: errors.branch ? 'red' : 'black',
                            },
                          }}
                        >
                          <MenuItem value="" disabled>
                            Select Branch
                          </MenuItem>
                          {fetchedBranchLsit?.map((branch) => (
                            <MenuItem
                              key={branch.id}
                              value={branch.id}
                              title={branch.name}
                              sx={{
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                maxWidth: '100%',
                              }}
                            >
                              {branch.name}
                            </MenuItem>
                          ))}
                        </Select>
                        {errors.branch && (
                          <FormHelperText>{errors.branch}</FormHelperText>
                        )}
                      </FormControl>
                    </Grid>

                    {/* Account Name */}
                    <Grid item size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        name="name"
                        label="Account Name"
                        variant="outlined"
                        error={!!errors.name}
                        helperText={errors.name}
                        size="small"
                      />
                    </Grid>

                    {/* Account Number */}
                    <Grid item size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        inputMode="numeric"
                        name="accountNumber"
                        label="Account Number"
                        variant="outlined"
                        error={!!errors.accountNumber}
                        helperText={errors.accountNumber}
                        size="small"
                      />
                    </Grid>

                    {/* Description */}
                    <Grid item size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        name="description"
                        label="Description"
                        variant="outlined"
                        error={!!errors.description}
                        helperText={errors.description}
                        size="small"
                      />
                    </Grid>

                    {/* Opening Balance */}
                    <Grid item size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        inputMode="decimal"
                        name="openingBalance"
                        label="Opening Balance"
                        variant="outlined"
                        error={!!errors.openingBalance}
                        helperText={errors.openingBalance}
                        size="small"
                      />
                    </Grid>

                    {/* Create Button */}
                    <Grid item size={{ xs: 12 }} textAlign={{ xs: 'center', md: 'end' }}>
                      <Button
                        type="submit"
                        startIcon={<Add />}
                        variant="contained"
                        sx={{
                          mt: 1,
                          width: { xs: '100%', sm: 'auto' },
                        }}
                      >
                        Create Account
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              </form>
            </Fade>
          </Modal>


          {/* Edit Account Modal */}
          {Object.keys(detailsForUpate).length > 0 && (
            <Modal
              open={showEditAccModal}
              onClose={() => {
                setDetailsForUpate({});
                setShowEditAccModal(false);
                setErrors({});
              }}
              closeAfterTransition
            >
              <Fade in={showEditAccModal}>
                <form onSubmit={handleEditAccount}>
                  <input type="hidden" name="id" value={detailsForUpate?.id} />
                  <Box sx={style}>
                    <Typography id="spring-modal-title" mb={2} variant="h4">
                      Edit Account
                    </Typography>
                    <Grid container spacing={3}>
                      {/* Branch */}
                      <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                        <FormControl fullWidth error={!!errors.branch}>
                          <InputLabel labelId="editBranchLabel">Branch</InputLabel>
                          <Select
                            label="Branch"
                            defaultValue={detailsForUpate?.branch_id}
                            name="branch"
                          >
                            {fetchedBranchLsit?.map((branch) => (
                              <MenuItem key={branch.id} value={branch.id}>
                                {branch.name}
                              </MenuItem>
                            ))}
                          </Select>
                          {errors.branch && <FormHelperText>{errors.branch}</FormHelperText>}
                        </FormControl>
                      </Grid>
                      {/* Account Name */}
                      <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                        <TextField
                          fullWidth
                          name="name"
                          label="Account Name"
                          variant="outlined"
                          error={!!errors.name}
                          helperText={errors.name}
                          defaultValue={detailsForUpate?.name}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid>
                      {/* Account Number */}
                      <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                        <TextField
                          fullWidth
                          inputMode="numeric"
                          name="accountNumber"
                          label="Account Number"
                          variant="outlined"
                          defaultValue={detailsForUpate?.number}
                          error={!!errors.accountNumber}
                          helperText={errors.accountNumber}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid>
                      {/* Description */}
                      <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                        <TextField
                          fullWidth
                          multiline
                          rows={1}
                          name="description"
                          label="Description"
                          variant="outlined"
                          error={!!errors.description}
                          helperText={errors.description}
                          defaultValue={detailsForUpate?.description}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid>
                      {/* Opening Balance */}
                      <input type="hidden" name="openingBalance" value={detailsForUpate?.balance} />
                      {/* <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
                        <TextField
                          fullWidth
                          inputMode="decimal"
                          name="openingBalance"
                          label="Opening Balance"
                          variant="outlined"
                          error={!!errors.openingBalance}
                          helperText={errors.openingBalance}
                          defaultValue={detailsForUpate?.balance}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid> */}
                      {/* Create Button */}
                      <Grid item size={{ xs: 12, md: 12, lg: 12, xl: 12 }} textAlign="end">
                        <Button type="submit" startIcon={<Edit />} variant="contained">
                          Update
                        </Button>
                      </Grid>
                    </Grid>
                  </Box>
                </form>
              </Fade>
            </Modal>
          )}
        </Grid>
      )}
    </>
  );
}

export default AccountPage;
