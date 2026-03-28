import React, { useCallback, useEffect, useRef, useState } from 'react';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import {
    Box,
    Stack,
    Avatar,
    Button,
    Typography,
    Modal,
    TextField,
    Skeleton,
    MenuItem,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import BlankCard from '../../components/shared/BlankCard';
import { axiosInstance } from '../../api/apiInstance';
import CustomFormLabel from '../../components/forms/theme-elements/CustomFormLabel';
import CustomSelect from '../../components/forms/theme-elements/CustomSelect';
import toast from 'react-hot-toast';
import { Add, Delete, Edit, Visibility } from '@mui/icons-material';
import NoData from 'src/assets/NoData.jpg';
import accessDenied from 'src/assets/access-denied.png';
import { buttonStyle } from '../../utils/buttonStyle';
import { CardContent } from '@mui/material';
import { hitApi } from '../../api/apiCall';



const DocumentsList = () => {
    const [authToken] = useState(localStorage.getItem('authToken'));
    const [token] = useState(localStorage.getItem('token'));
    const [documents, setDocuments] = useState([]);
    const [open, setOpen] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [access, setAccess] = useState({});
    const [branches, setBranches] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [newDocument, setNewDocument] = useState({
        id: null,
        branchName: '',
        document_name: '',
        document_type: '',
        expiry_date: '',
        file_name: '',
    });

    const [viewModal, setViewModal] = useState(false);
    const [viewFileUrl, setViewFileUrl] = useState('');
    const [viewFileType, setViewFileType] = useState('');
    // Form states
    const [selectedBranch, setSelectedBranch] = useState('');
    const [documentName, setDocumentName] = useState('');
    const [documentType, setDocumentType] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [uploadDate, setUploadDate] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [submitLoading, setSubmitLoading] = useState(false);

    const itemsPerPage = 10;
    const observer = useRef(null);

    // Fetch access permissions

    const mId = 21;
    const sId = 1;

    useEffect(() => {
        async function getAccessDetails() {
            const fd = new FormData();
            fd.append('subMenu', sId);
            fd.append('menuId', mId);

            const res = await hitApi('permission/permission', 'getAccessDetails', fd);
            // console.log("access details", res);

            if (res.success && res.data.length > 0) {
                setAccess(res.data[0]);
            } else {
                setAccess({});
            }
        }
        getAccessDetails();
    }, []);

    // Fetch documents
    useEffect(() => {
        fetchDocuments(currentPage, searchQuery);
    }, [currentPage, searchQuery]);

    async function fetchDocuments(page, query) {
        if (!hasMore && page > 1) return;
        setLoading(true);

        const fd = new FormData();
        fd.append('programType', 'getSchoolDocuments');
        fd.append('authToken', authToken);
        fd.append('token', token);
        fd.append('page', page);
        fd.append('limit', itemsPerPage);
        fd.append('searchTerm', query);
        fd.append('session', localStorage.getItem('sessionId') || '');
        fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

        try {
            const response = await axiosInstance.post('officeAccounting/documents', fd);
            // console.log("list", response)
            if (response.data.success && Array.isArray(response.data.data)) {
                setDocuments((prev) => (page === 1 ? response.data.data : [...prev, ...response.data.data]));
                setHasMore(response.data.data.length === itemsPerPage);
            } else {
                setHasMore(false);
            }
        } catch (error) {
            console.error('Error fetching documents:', error);
            toast.error('Failed to fetch documents');
        } finally {
            setLoading(false);
        }
    }

    // Infinite scroll observer
    const lastDocumentRef = useCallback(
        (node) => {
            if (loading || !hasMore) return;
            if (observer.current) observer.current.disconnect();
            observer.current = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    setCurrentPage((prevPage) => prevPage + 1);
                }
            });
            if (node) observer.current.observe(node);
        },
        [loading, hasMore],
    );

    // Fetch branches for dropdown
    async function fetchBranches() {
        const fd = new FormData()
        fd.append('programType', 'getBranchDetailsAll')
        fd.append('authToken', authToken)
        fd.append('token', token)
        fd.append('centerBranch', localStorage.getItem('currentBranchId') || '')
        fd.append('session', localStorage.getItem('sessionId') || '')

        try {
            const response = await axiosInstance.post('branch/branchCurl', fd)
            setBranches(response?.data?.data || [])
        } catch (error) {
            console.error('Error fetching branches:', error)
        }
    }

    useEffect(() => {
        fetchBranches();
    }, []);

    // Handle file selection
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedFile(file);
            // Create preview URL for images
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setPreviewUrl(reader.result);
                };
                reader.readAsDataURL(file);
            } else {
                setPreviewUrl('');
            }
        }
    };

    // Handle form submit
    async function handleSubmit(event) {
        event.preventDefault();

        setSubmitLoading(true); // START loader

        const fd = new FormData();
        const isEditing = !!editingId;

        fd.append('programType', isEditing ? 'updateSchoolDocument' : 'addSchoolDocument');
        fd.append('authToken', authToken);
        fd.append('token', token);
        fd.append('branch', selectedBranch);
        fd.append('document_name', documentName);
        fd.append('upload_date', uploadDate);
        fd.append('expiry_date', expiryDate);

        if (selectedFile) {
            fd.append('document_file', selectedFile);
        }

        if (isEditing) {
            fd.append('id', editingId);
        }

        try {
            const response = await axiosInstance.post('officeAccounting/documents', fd);

            if (response.data.success) {
                toast.success(response.data.message);
                resetForm();
                setCurrentPage(1);
                setHasMore(true);
                setDocuments([]);
                fetchDocuments(1, '');
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to submit form');
        } finally {
            setSubmitLoading(false); // STOP loader
        }
    }

    // Reset form
    const resetForm = () => {
        setSelectedBranch('');
        setDocumentName('');
        setDocumentType('');
        setExpiryDate('');
        setUploadDate('')
        setSelectedFile(null);
        setPreviewUrl('');
        setEditingId(null);
        setOpen(false);
    };

    // Handle edit
    async function handleEditDocument(documentId) {
        const fd = new FormData();
        fd.append('programType', 'getDocumentForUpdate');
        fd.append('authToken', authToken);
        fd.append('token', token);
        fd.append('id', documentId);


        try {
            const response = await axiosInstance.post('officeAccounting/documents', fd);
            if (response.data.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
                const docData = response.data.data[0];
                setEditingId(documentId);
                setSelectedBranch(docData.branch_id);
                setDocumentName(docData.document_name);

                setExpiryDate(docData.expiry_date);
                setUploadDate(docData.upload_date);
                setPreviewUrl(docData.file_path ? `${axiosInstance.defaults.baseURL}${docData.file_path}` : '');
                setOpen(true);
            }
        } catch (error) {
            console.error('Error fetching document details:', error);
        }
    }

    // Handle delete
    async function handleDeleteDocument(documentId) {
        const fd = new FormData();
        fd.append('programType', 'deleteSchoolDocument');
        fd.append('authToken', authToken);
        fd.append('token', token);
        fd.append('id', documentId);


        try {
            const response = await axiosInstance.post('officeAccounting/documents', fd);

            if (response.data.success) {
                toast.success(response.data.message);
                setHasMore(true);
                setCurrentPage(1);
                setDocuments([]);
                fetchDocuments(1, searchQuery);
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error deleting document:', error);
            toast.error('Failed to delete document');
        }
    }

    // Handle view document
    const handleViewDocument = (filePath, documentType) => {
        if (!filePath) return;

        const fullUrl = `${axiosInstance.defaults.baseURL}${filePath}`;

        setViewFileUrl(fullUrl);
        setViewFileType(documentType?.toLowerCase());
        setViewModal(true);
    };

    // Get file icon based on type
    const getFileIcon = (documentType) => {
        switch (documentType?.toLowerCase()) {
            case 'pdf':
                return '📄';
            case 'jpeg':
            case 'jpg':
            case 'png':
                return '🖼️';
            case 'doc':
            case 'docx':
                return '📝';
            default:
                return '📁';
        }
    };



    return (
        <PageContainer title="Documents" description="This is Documents page">
            <Breadcrumb title="Documents" subtitle={localStorage.getItem('currentBranchName') || ''}>
                <Box>
                    <img src={breadcrumbImg} alt="breadcrumb" width={'165px'} />
                </Box>
            </Breadcrumb>

            {/* Access Denied */}
            {access?.is_view === '0' && (
                <Grid container justifyContent="center" alignItems="center" sx={{ mt: 6 }}>
                    <Stack alignItems="center" justifyContent="center">
                        <img src={accessDenied} alt="Access Denied" width={200} />
                        <Typography variant="h4" color="error">
                            Access Denied
                        </Typography>
                    </Stack>
                </Grid>
            )}

            {access?.is_view === '1' && (

                <>
                    <Grid container spacing={2} mt={4}>
                        {/* Search and Add Button */}
                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField
                                fullWidth
                                placeholder="Search documents..."
                                size="small"
                                onChange={(e) => {
                                    setDocuments([]);
                                    setHasMore(true);
                                    setCurrentPage(1);
                                    setSearchQuery(e.target.value);
                                }}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Box display="flex" justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                                {access?.is_add === '1' && (
                                    <Button
                                        variant="contained"
                                        startIcon={<Add />}
                                        color="primary"
                                        onClick={() => {
                                            resetForm();
                                            setOpen(true);
                                        }}
                                    >
                                        Add Document
                                    </Button>
                                )}

                            </Box>
                        </Grid>

                        {/* Loading Skeletons */}
                        {loading && documents.length === 0 && (
                            <Grid size={{ xs: 12 }}>
                                {Array.from(new Array(3)).map((_, index) => (
                                    <Box key={index} mb={2}>
                                        <BlankCard>
                                            <CardContent>
                                                <Stack direction="row" gap={2} alignItems="center">
                                                    <Skeleton variant="circular" width={50} height={50} />
                                                    <Box flex={1}>
                                                        <Skeleton variant="text" width="60%" height={24} />
                                                        <Skeleton variant="text" width="40%" height={20} />
                                                    </Box>
                                                    <Box>
                                                        <Skeleton variant="text" width={100} height={36} />
                                                    </Box>
                                                </Stack>
                                            </CardContent>
                                        </BlankCard>
                                    </Box>
                                ))}
                            </Grid>
                        )}

                        {/* Documents List */}
                        {documents.map((doc, index) => (
                            <Grid
                                ref={index === documents.length - 1 ? lastDocumentRef : null}
                                key={doc.id}
                                size={{ xs: 12 }}
                                sx={{
                                    '&:hover': {
                                        backgroundColor: '#f0f0f0',
                                        cursor: 'pointer',
                                        transform: 'scale(1.01)',
                                        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                                    },
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                <BlankCard>
                                    <Box sx={{ backgroundColor: index % 2 === 0 ? 'white' : '#ECF2FF' }}>
                                        <CardContent>
                                            <Stack
                                                direction={{ xs: 'column', sm: 'row' }}
                                                gap={2}
                                                alignItems={{ xs: 'flex-start', sm: 'center' }}
                                                flexWrap="wrap"
                                            >
                                                {/* Avatar + Info */}
                                                <Box display="flex" alignItems="center" gap={2} minWidth={0} flex={1}>
                                                    <Avatar
                                                        src={
                                                            doc.file_path
                                                                ? `${axiosInstance.defaults.baseURL}${doc.file_path}`
                                                                : undefined
                                                        }
                                                        variant="rounded"
                                                        sx={{
                                                            width: 50,
                                                            height: 50,
                                                            bgcolor: 'primary.light',
                                                            color: 'primary.main',
                                                            fontSize: '1.5rem',
                                                            border: '1px solid #e0e0e0',

                                                        }}
                                                        imgProps={{
                                                            onError: (e) => {
                                                                e.target.style.display = "none";
                                                            }
                                                        }}
                                                    >
                                                        {!doc.file_path && getFileIcon(doc.document_type)}
                                                    </Avatar>

                                                    <Box minWidth={0}>
                                                        <Typography variant="h6" noWrap>
                                                            {doc.document_name}
                                                        </Typography>
                                                        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">

                                                            <Typography variant="caption" color="text.secondary">
                                                                Branch: {doc.branchName}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                Uploaded: {doc.upload_date}
                                                            </Typography>
                                                            {doc.expiry_date && (() => {
                                                                const today = new Date();
                                                                today.setHours(0, 0, 0, 0);

                                                                const expiry = new Date(doc.expiry_date);
                                                                expiry.setHours(0, 0, 0, 0);

                                                                const isExpired = expiry < today;

                                                                return (
                                                                    <Typography
                                                                        variant="caption"
                                                                        color={isExpired ? 'error.main' : 'success.main'}
                                                                        fontWeight={500}
                                                                    >
                                                                        {isExpired
                                                                            ? `Expired on ${doc.expiry_date}`
                                                                            : `Expires on ${doc.expiry_date}`}
                                                                    </Typography>
                                                                );
                                                            })()}
                                                        </Stack>
                                                    </Box>
                                                </Box>

                                                {/* Mobile divider */}
                                                <Box
                                                    sx={{
                                                        width: '100%',
                                                        height: '1px',
                                                        backgroundColor: 'rgba(0, 0, 0, 0.12)',
                                                        display: { xs: 'block', sm: 'none' },
                                                    }}
                                                />

                                                {/* Action Buttons */}
                                                <Stack
                                                    direction="row"
                                                    gap={1}
                                                    alignItems="center"
                                                    justifyContent={{ xs: 'space-between', sm: 'flex-end' }}
                                                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                                                >
                                                    <Button
                                                        variant="text"
                                                        size="small"
                                                        startIcon={<Visibility />}
                                                        onClick={() => handleViewDocument(doc.file_path, doc.document_type)}
                                                        sx={buttonStyle}
                                                    >
                                                        View
                                                    </Button>


                                                    <>
                                                        <Box sx={{ width: '1px', height: '24px', bgcolor: 'rgba(0, 0, 0, 0.12)' }} />
                                                        {access?.is_edit === '1' && (

                                                            <Button
                                                                variant="text"
                                                                size="small"
                                                                startIcon={<Edit />}
                                                                onClick={() => handleEditDocument(doc.id)}
                                                                sx={buttonStyle}
                                                            >
                                                                Edit
                                                            </Button>
                                                        )}
                                                    </>



                                                    <>
                                                        <Box sx={{ width: '1px', height: '24px', bgcolor: 'rgba(0, 0, 0, 0.12)' }} />
                                                        {access?.is_delete === '1' && (

                                                            <Button
                                                                variant="text"
                                                                size="small"
                                                                startIcon={<Delete />}
                                                                onClick={() => {
                                                                    setSelectedRow(doc);
                                                                    setDeleteModal(true);
                                                                }}
                                                                sx={buttonStyle}
                                                                color="error"
                                                            >
                                                                Delete
                                                            </Button>
                                                        )}
                                                    </>

                                                </Stack>
                                            </Stack>
                                        </CardContent>
                                    </Box>
                                </BlankCard>
                            </Grid>
                        ))}

                        {/* No Data Message */}
                        {!loading && documents.length === 0 && (
                            <Grid size={{ xs: 12 }}>
                                <Stack alignItems="center" justifyContent="center" py={4}>
                                    <img src={NoData} alt="No Data" width={250} />
                                    <Typography variant="h5" color="text.secondary" mt={2}>
                                        No Documents Found
                                    </Typography>
                                </Stack>
                            </Grid>
                        )}

                        {/* Loading More Indicator */}
                        {loading && documents.length > 0 && (
                            <Grid size={{ xs: 12 }}>
                                <Typography align="center" py={2}>
                                    Loading more...
                                </Typography>
                            </Grid>
                        )}
                    </Grid>

                    {/* Add/Edit Document Modal */}
                    <Modal open={open} onClose={() => setOpen(false)}>
                        <Box
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                width: { xs: '90%', sm: 500 },
                                bgcolor: 'background.paper',
                                boxShadow: 24,
                                p: { xs: 2, sm: 4 },
                                borderRadius: 2,
                                maxHeight: '90vh',
                                overflowY: 'auto',
                            }}
                        >
                            <Typography variant="h6" mb={2}>
                                {editingId ? 'Edit Document' : 'Add New Document'}
                            </Typography>

                            <form onSubmit={handleSubmit}>
                                <CustomFormLabel htmlFor="branch-select">Select Branch *</CustomFormLabel>
                                <CustomSelect
                                    fullWidth
                                    value={selectedBranch}
                                    onChange={(e) => setSelectedBranch(e.target.value)}
                                    displayEmpty
                                    required
                                >
                                    <MenuItem value="" disabled>
                                        Select a Branch
                                    </MenuItem>
                                    {branches.map((branch) => (
                                        <MenuItem key={branch.id} value={branch.id}>
                                            {branch.name}
                                        </MenuItem>
                                    ))}
                                </CustomSelect>

                                <CustomFormLabel htmlFor="document-name">Document Name *</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="document-name"
                                    value={documentName}
                                    onChange={(e) => setDocumentName(e.target.value)}
                                    required
                                    size="small"
                                />



                                <CustomFormLabel htmlFor="upload-date">Upload Date</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="upload-date"
                                    type="date"
                                    value={uploadDate}
                                    onChange={(e) => setUploadDate(e.target.value)}
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                />

                                <CustomFormLabel htmlFor="expiry-date">Expiry Date</CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="expiry-date"
                                    type="date"
                                    value={expiryDate}
                                    onChange={(e) => setExpiryDate(e.target.value)}
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                />

                                <CustomFormLabel htmlFor="document-file">
                                    {editingId ? 'Update Document (Optional)' : 'Upload Document *'}
                                </CustomFormLabel>
                                <TextField
                                    fullWidth
                                    id="document-file"
                                    type="file"
                                    onChange={handleFileChange}
                                    size="small"
                                    inputProps={{ accept: '.pdf,.jpg,.jpeg,.png,.doc,.docx' }}
                                    {...(!editingId && { required: true })}
                                />

                                {previewUrl && (
                                    <Box mt={2} display="flex" alignItems="center" gap={2}>

                                        <Box
                                            sx={{
                                                width: 80,
                                                height: 80,
                                                borderRadius: 2,
                                                overflow: 'hidden',
                                                border: '1px solid #ddd',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                bgcolor: '#f5f5f5'
                                            }}
                                        >
                                            <img
                                                src={previewUrl}
                                                alt="Preview"
                                                style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover'
                                                }}
                                            />
                                        </Box>

                                        <Typography variant="body2" color="text.secondary">
                                            Image preview
                                        </Typography>

                                    </Box>
                                )}

                                <Box mt={3} display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
                                    <Button fullWidth variant="outlined" onClick={resetForm}>
                                        Cancel
                                    </Button>
                                    <Button
                                        fullWidth
                                        type="submit"
                                        variant="contained"
                                        disabled={submitLoading}
                                        startIcon={
                                            submitLoading ? (
                                                <Skeleton variant="circular" width={16} height={16} />
                                            ) : editingId ? (
                                                <Edit />
                                            ) : (
                                                <Add />
                                            )
                                        }
                                    >
                                        {submitLoading
                                            ? editingId
                                                ? "Updating..."
                                                : "Uploading..."
                                            : editingId
                                                ? "Update Document"
                                                : "Upload Document"}
                                    </Button>
                                </Box>
                            </form>
                        </Box>
                    </Modal>

                    {/* View Document Modal */}
                    <Modal open={viewModal} onClose={() => setViewModal(false)}>
                        <Box
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                width: '90%',
                                height: '90%',
                                bgcolor: 'background.paper',
                                boxShadow: 24,
                                borderRadius: 2,
                                p: 2,
                                display: 'flex',
                                flexDirection: 'column',
                            }}
                        >
                            <Stack direction="row" justifyContent="space-between" mb={1}>
                                <Typography variant="h6">View Document</Typography>

                                <Button onClick={() => setViewModal(false)}>
                                    Close
                                </Button>
                            </Stack>

                            <Box sx={{ flex: 1, overflow: 'auto' }}>

                                {/* Image */}
                                {['jpg', 'jpeg', 'png'].includes(viewFileType) && (
                                    <img
                                        src={viewFileUrl}
                                        alt="Document"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                        }}
                                    />
                                )}

                                {/* PDF */}
                                {viewFileType === 'pdf' && (
                                    <iframe
                                        src={viewFileUrl}
                                        title="PDF Viewer"
                                        width="100%"
                                        height="100%"
                                        style={{ border: 'none' }}
                                    />
                                )}

                                {/* Other files */}
                                {!['jpg', 'jpeg', 'png', 'pdf'].includes(viewFileType) && (
                                    <iframe
                                        src={viewFileUrl}
                                        title="Document Viewer"
                                        width="100%"
                                        height="100%"
                                        style={{ border: 'none' }}
                                    />
                                )}

                            </Box>
                        </Box>
                    </Modal>

                    {/* Delete Confirmation Modal */}
                    <Modal open={deleteModal} onClose={() => setDeleteModal(false)}>
                        <Box
                            sx={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                width: { xs: '85%', sm: 400 },
                                bgcolor: 'background.paper',
                                boxShadow: 24,
                                p: { xs: 2, sm: 4 },
                                borderRadius: 2,
                                outline: 'none',
                            }}
                        >
                            <Typography variant="h6" component="h2" gutterBottom>
                                Delete Document
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                Are you sure you want to delete "{selectedRow?.document_name}"?
                                This action cannot be undone.
                            </Typography>

                            <Stack mt={3} direction={{ xs: 'column', sm: 'row' }} gap={2} justifyContent="flex-end">
                                <Button
                                    onClick={() => {
                                        setDeleteModal(false);
                                        setSelectedRow(null);
                                    }}
                                    variant="outlined"
                                    fullWidth={false}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={() => {
                                        if (selectedRow) {
                                            handleDeleteDocument(selectedRow.id);
                                            setDeleteModal(false);
                                            setSelectedRow(null);
                                        }
                                    }}
                                    variant="contained"
                                    color="error"
                                    startIcon={<Delete />}
                                >
                                    Delete
                                </Button>
                            </Stack>
                        </Box>
                    </Modal>
                </>
            )}

        </PageContainer>
    );
};

export default DocumentsList;