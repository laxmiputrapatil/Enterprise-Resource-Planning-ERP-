import React, { useEffect } from 'react';
import {
  Box,
  Button,
  Grid2 as Grid,
  Modal,
  Paper,
  Stack,
  Typography,
  TextField,
} from '@mui/material';
import { useParams } from 'react-router';
import { hitApi } from '../../../../../../api/apiCall';
import { Add, Delete, Edit, Upload } from '@mui/icons-material';
import NoData from 'src/assets/NoData.jpg';
import toast from 'react-hot-toast';
import accessDenied from 'src/assets/access-denied.png';

const mId = 6;
const sId = 1;

function StudentPrevSchoolDetailsPage() {
  const { sid } = useParams();
  const [fetchedPrevData, setFetchedPrevData] = React.useState([]);
  const [isNoData, setIsNoData] = React.useState(false);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [deleteID, setDeleteID] = React.useState(null);
  const [file, setFile] = React.useState(null);
  const [preview, setPreview] = React.useState(null);
  const [access, setAccess] = React.useState({});
  const [dataForEdit, setDataForEdit] = React.useState({
    studentId: '',
    schoolName: '',
    qualification: '',
    remarks: '',
    document: '',
    status: '',
    createdBy: '',
  });

  // console.log(preview);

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
    if (showEditModal) {
      if (file) {
        // File already selected; keep showing it
        const fileURL = URL.createObjectURL(file);
        setPreview(fileURL);
      } else if (dataForEdit?.document) {
        // Only use document if no local file selected
        setPreview(
          dataForEdit.document.startsWith('http') || dataForEdit.document.startsWith('data:')
            ? dataForEdit.document
            : `${process.env.REACT_APP_IMAGE_BASE_URL}/${dataForEdit.document}`,
        );
      } else {
        setPreview(null);
      }
    }
  }, [showEditModal, dataForEdit, file]);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      const fileURL = URL.createObjectURL(selectedFile);
      setFile(selectedFile);
      setPreview(fileURL);
      setDataForEdit((prev) => ({ ...prev, document: '' }));
    }
  };

  const handleProfileImageRemove = () => {
    setFile(null);
    setPreview(null);
    setDataForEdit((prev) => ({ ...prev, document: '' }));
  };

  async function fetchPrevSchoolData(id) {
    setIsNoData(false);
    const fd = new FormData();
    fd.append('studentId', id);
    const res = await hitApi('admission/studentInfo', 'getPreviousSchoolDetailsOfStudent', fd);

    if (res.success) {
      // setFetchedPrevData(res.data);
      if (res.data.length > 0) {
        setFetchedPrevData(res.data);
        setIsNoData(false);
      } else {
        setFetchedPrevData(res.data);
        setIsNoData(true);
      }
    } else {
      setFetchedPrevData([]);
      setIsNoData(true);
    }
  }
  useEffect(() => {
    fetchPrevSchoolData(sid);
  }, [sid]);

  async function handleDelete() {
    const fd = new FormData();
    fd.append('id', deleteID);
    const res = await hitApi('admission/studentInfo', 'deletePreSchoolDetails', fd);

    if (res.success) {
      toast.success(res.message);
      setShowDeleteModal(false);
      setDeleteID(null);
      fetchPrevSchoolData(sid);
    } else {
      toast.error(res.message);
      setShowDeleteModal(false);
      setDeleteID(null);
      fetchPrevSchoolData(sid);
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('studentId', sid);

    fd.forEach((value, key) => {
      console.log(key, value);
    });
    const res = await hitApi('admission/studentInfo', 'addPreviousSchoolDetails', fd);
    //
    if (res.success) {
      toast.success(res.message);
      setShowAddModal(false);
      fetchPrevSchoolData(sid);
      setFile(null);
      setPreview(null);
    } else {
      if (res.messages?.length > 0) {
        res.messages.map((item) => {
          toast.error(item);
        });
        fetchPrevSchoolData(sid);
        setFile(null);
        setPreview(null);
      } else {
        toast.error(res.message);
      }
    }
  }

  async function handleEdit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('studentId', sid);

    if (file) {
      fd.append('file', file);
    }

    const res = await hitApi('admission/studentInfo', 'updatePreviousSchool', fd);

    if (res.success) {
      toast.success(res.message);
      setShowEditModal(false);
      fetchPrevSchoolData(sid);
      setFile(null);
      setPreview(null);
    } else {
      toast.error(res.message || 'Update failed');
      setFile(null);
      setPreview(null);
    }
  }

  return (
    <Grid container spacing={3}>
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
      {access?.is_add === '1' && access?.is_view === '1' && (
        <Grid items size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
          <Stack direction={'row'} justifyContent={'end'}>
            {/* <Button color='success' startIcon={<ArrowBack />}>Go Back</Button> */}
            <Button onClick={() => setShowAddModal(true)} startIcon={<Add />}>
              Add
            </Button>
          </Stack>
        </Grid>
      )}

      {/* Previous School Details */}
      {access?.is_view === '1' && (
        <>
          {fetchedPrevData.map((item, index) => {
            return (
              <Grid
                size={{ xs: 12, md: 12, lg: 12, xl: 12 }}
                sx={{
                  '&:hover': {
                    backgroundColor: '#f0f0f0', // Example: Light gray background on hover
                    cursor: 'pointer', // Example: Change cursor to pointer
                    transform: 'scale(1.02)', // Example: Slight scale effect
                    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)', // Example: Subtle shadow
                  },
                  transition: 'all 0.2s ease', // Smooth transitions
                }}
                key={index}
              >
                <Paper sx={{ padding: '0.5rem 1rem' }}>
                  <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                    <Stack spacing={0.5}>
                      <Typography variant="h6" color="initial">
                        {item.schoolName}
                      </Typography>
                      <Typography variant="body1" sx={{ marginTop: 0 }} color="initial">
                        Qualification: {item.qualification}
                      </Typography>
                      <Typography variant="body1" sx={{ marginTop: 0 }} color="initial">
                        Remark(s): {item.remarks}
                      </Typography>
                    </Stack>
                    <Stack direction={'row'} spacing={2}>
                      {access?.is_delete === '1' && (
                        <Button
                          onClick={() => {
                            setShowDeleteModal(true);
                            setDeleteID(item.id);
                          }}
                          startIcon={<Delete />}
                          color="error"
                        >
                          Delete
                        </Button>
                      )}
                      {access?.is_edit === '1' && (
                        <Button
                          onClick={() => {
                            setShowEditModal(true);
                            setDataForEdit(item);
                          }}
                          startIcon={<Edit />}
                          color="primary"
                        >
                          Edit
                        </Button>
                      )}
                    </Stack>
                  </Stack>
                </Paper>
              </Grid>
            );
          })}
          {isNoData && (
            <Grid items size={{ xs: 12, md: 12, lg: 12, xl: 12 }}>
              <Stack alignItems={'center'} justifyContent={'center'}>
                <img src={NoData} alt="" width={350} />
                <Typography variant="h1" color="initial">
                  No Record Found.
                </Typography>
              </Stack>
            </Grid>
          )}
        </>
      )}

      {/* Delete Modal */}
      <Modal
        open={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setDeleteID(null);
        }}
        aria-labelledby="delete-prev-school-modal-title"
        aria-describedby="delete-prev-school-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 2, sm: 3, md: 4 },
            borderRadius: 2,
            width: { xs: '92vw', sm: 520, md: 600 },
            maxWidth: '96vw',
            maxHeight: { xs: '90vh', sm: 'unset' },
            overflowY: { xs: 'auto', sm: 'visible' },
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Typography variant="h6" mb={2} color="error">
            Confirm Delete!
          </Typography>
          <Typography variant="body1" color="error">
            Are you sure you want to delete this record?
          </Typography>
          <Typography variant="body1" color="error">
            This action cannot be undone.
          </Typography>

          <Stack
            direction={{ xs: 'column-reverse', sm: 'row' }}
            justifyContent="flex-end"
            spacing={2}
            mt={2}
          >
            <Button
              onClick={() => {
                setShowDeleteModal(false);
                setDeleteID(null);
              }}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              startIcon={<Delete />}
              color="error"
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Modal>

      {/* Add Modal */}
      <Modal
        open={showAddModal}
        onClose={() => {
          setShowAddModal(false);
        }}
        aria-labelledby="delete-prev-school-modal-title"
        aria-describedby="delete-prev-school-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 2, sm: 3, md: 4 },
            borderRadius: 2,
            width: { xs: '92vw', sm: 600, md: 640 },
            maxWidth: '96vw',
            maxHeight: '90vh',
            overflowY: 'auto',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Typography variant="h6" mb={2}>
            Add Previous School Details
          </Typography>
          <form onSubmit={handleAdd}>
            <Stack spacing={2}>
              <TextField name="schoolName" label="School Name" fullWidth />
              <TextField name="qualification" label="Qualification" fullWidth />
              <TextField name="remarks" label="Remarks" fullWidth />

              <Grid container spacing={0}>
                <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                  <Grid container spacing={3}>
                    {/* Upload */}
                    <Grid
                      size={{ xs: 12, md: 12, lg: 12 }}
                      justifyContent="start"
                      alignItems="center"
                      display="flex"
                      item
                    >
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="center"
                        alignItems={{ xs: 'stretch', sm: 'center' }}
                        spacing={2}
                        sx={{ width: '100%' }}
                      >
                        {/* Upload Box */}
                        <Box
                          width={{ xs: 96, sm: 96, md: 112 }}
                          height={{ xs: 96, sm: 96, md: 112 }}
                          display="flex"
                          justifyContent="center"
                          alignItems="center"
                          border={!preview ? '1px dashed gray' : 'none'}
                          borderRadius={2}
                          sx={{ cursor: 'pointer', alignSelf: { xs: 'center', sm: 'auto' } }}
                          component="label"
                        >
                          {preview ? (
                            <img
                              src={preview}
                              alt="Uploaded"
                              width="100%"
                              height="100%"
                              style={{ objectFit: 'contain', borderRadius: 8 }}
                            />
                          ) : (
                            <Upload fontSize="large" color="disabled" />
                          )}
                        </Box>

                        <Stack spacing={2} sx={{ flex: 1 }}>
                          {/* Buttons */}
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2}
                            justifyContent="center"
                            alignItems={{ xs: 'stretch', sm: 'center' }}
                          >
                            <label htmlFor="upload-sys-logo-button">
                              <input
                                id="upload-sys-logo-button"
                                type="file"
                                name="file"
                                hidden
                                onChange={handleFileChange}
                                accept="image/png, image/jpeg, image/svg+xml"
                              />
                              <Button
                                variant="outlined"
                                component="span"
                                sx={{ width: { xs: '100%', sm: 'auto' } }}
                              >
                                Document
                              </Button>
                            </label>

                            <Button
                              variant="contained"
                              color="primary"
                              startIcon={<Delete />}
                              onClick={handleProfileImageRemove}
                              disabled={!file}
                              sx={{ width: { xs: '100%', sm: 'auto' } }}
                            >
                              Remove
                            </Button>
                          </Stack>

                          <Typography
                            variant="body2"
                            color="gray"
                            textAlign={{ xs: 'left', sm: 'center' }}
                          >
                            Upload image size 4MB, Format JPG, PNG, SVG
                          </Typography>
                        </Stack>
                      </Stack>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Stack>

            <Stack
              direction={{ xs: 'column-reverse', sm: 'row' }}
              justifyContent="flex-end"
              spacing={2}
              mt={2}
            >
              <Button
                onClick={() => {
                  setShowAddModal(false);
                }}
                color="error"
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                startIcon={<Add />}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Add
              </Button>
            </Stack>
          </form>
        </Box>
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={showEditModal}
        onClose={() => {
          setDataForEdit({
            studentId: '',
            schoolName: '',
            qualification: '',
            remarks: '',
            document: '',
            status: '',
            createdBy: '',
          });
          setShowEditModal(false);
        }}
        aria-labelledby="delete-prev-school-modal-title"
        aria-describedby="delete-prev-school-modal-description"
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 2, sm: 3, md: 4 },
            borderRadius: 2,
            width: { xs: '92vw', sm: 600, md: 640 },
            maxWidth: '96vw',
            maxHeight: '90vh',
            overflowY: 'auto',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Typography variant="h6" mb={2}>
            Edit Previous School Details
          </Typography>
          <form onSubmit={handleEdit}>
            <input type="hidden" name="id" value={dataForEdit?.id} />
            <Stack spacing={2}>
              <TextField
                name="schoolName"
                value={dataForEdit?.schoolName}
                onChange={(e) =>
                  setDataForEdit((prev) => ({ ...prev, [e.target.name]: e.target.value }))
                }
                label="School Name"
                fullWidth
              />
              <TextField
                name="qualification"
                value={dataForEdit?.qualification}
                onChange={(e) =>
                  setDataForEdit((prev) => ({ ...prev, [e.target.name]: e.target.value }))
                }
                label="Qualification"
                fullWidth
              />
              <TextField
                name="remarks"
                value={dataForEdit?.remarks}
                onChange={(e) =>
                  setDataForEdit((prev) => ({ ...prev, [e.target.name]: e.target.value }))
                }
                label="Remarks"
                fullWidth
              />

              <Grid container spacing={0}>
                <Grid item size={{ xs: 12, md: 12, lg: 12 }}>
                  <Grid container spacing={3}>
                    {/* Upload */}
                    <Grid
                      size={{ xs: 12, md: 12, lg: 12 }}
                      justifyContent="start"
                      alignItems="center"
                      display="flex"
                      item
                    >
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="center"
                        alignItems={{ xs: 'stretch', sm: 'center' }}
                        spacing={2}
                        sx={{ width: '100%' }}
                      >
                        <Box
                          width={{ xs: 96, sm: 96, md: 112 }}
                          height={{ xs: 96, sm: 96, md: 112 }}
                          display="flex"
                          justifyContent="center"
                          alignItems="center"
                          border={!dataForEdit?.document ? '1px dashed gray' : 'none'}
                          borderRadius={2}
                          sx={{ cursor: 'pointer', alignSelf: { xs: 'center', sm: 'auto' } }}
                          component="label"
                        >
                          {preview ? (
                            <img
                              src={preview}
                              alt="Uploaded"
                              width="100%"
                              height="100%"
                              style={{ objectFit: 'contain', borderRadius: 8 }}
                            />
                          ) : (
                            <Upload fontSize="large" color="disabled" />
                          )}
                        </Box>

                        <Stack spacing={2} sx={{ flex: 1 }}>
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={2}
                            justifyContent="center"
                            alignItems={{ xs: 'stretch', sm: 'center' }}
                          >
                            <label htmlFor="upload-sys-logo-button-edit">
                              <input
                                id="upload-sys-logo-button-edit"
                                type="file"
                                name="file"
                                hidden
                                onChange={handleFileChange}
                                accept="image/png, image/jpeg, image/svg+xml"
                              />
                              <Button
                                variant="outlined"
                                component="span"
                                sx={{ width: { xs: '100%', sm: 'auto' } }}
                              >
                                Document
                              </Button>
                            </label>

                            <Button
                              variant="contained"
                              color="primary"
                              startIcon={<Delete />}
                              onClick={handleProfileImageRemove}
                              disabled={!file}
                              sx={{ width: { xs: '100%', sm: 'auto' } }}
                            >
                              Remove
                            </Button>
                          </Stack>

                          <Typography
                            variant="body2"
                            color="gray"
                            textAlign={{ xs: 'left', sm: 'center' }}
                          >
                            Upload image size 4MB, Format JPG, PNG, SVG
                          </Typography>
                        </Stack>
                      </Stack>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Stack>

            <Stack
              direction={{ xs: 'column-reverse', sm: 'row' }}
              justifyContent="flex-end"
              spacing={2}
              mt={2}
            >
              <Button
                onClick={() => {
                  setDataForEdit({
                    studentId: '',
                    schoolName: '',
                    qualification: '',
                    remarks: '',
                    document: '',
                    status: '',
                    createdBy: '',
                  });
                  setShowEditModal(false);
                }}
                color="error"
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                startIcon={<Edit />}
                sx={{ width: { xs: '100%', sm: 'auto' } }}
              >
                Edit
              </Button>
            </Stack>
          </form>
        </Box>
      </Modal>

    </Grid>
  );
}

export default StudentPrevSchoolDetailsPage;
