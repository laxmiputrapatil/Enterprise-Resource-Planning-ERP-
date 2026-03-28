import React, { useEffect, useState } from 'react';
import Grid from '@mui/material/Grid2';
import { Box, Button, MenuItem, Modal, Typography } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';
import { getBranchData } from '../../api/branchData';

const BranchAndSessionView = () => {
    const [data, setData] = useState([]);
    const [open, setOpen] = useState(false);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    useEffect(() => {
        const fetchBranchList = async () => {
            const fd2 = new FormData();
            fd2.append("programType", "getBranchDetailsAll");
            fd2.append("authToken", localStorage.getItem("authToken") || "");

            try {
                const res = await getBranchData(fd2);
                // console.log("API Response:", res); // Debugging step

                // Ensure we correctly extract the array from the response
                const branches = Array.isArray(res?.data) ? res.data : [];
                setData(branches);
            } catch (error) {
                console.error("Error fetching branches:", error);
                setData([]); // Ensure we always set an array to prevent map errors
            }
        };

        fetchBranchList();
    }, []);

    return (
        <PageContainer title="Branch And Session" description="this is Branch And Session page">
            <Breadcrumb title="Please Select Branch And Session" subtitle={localStorage.getItem('currentBranchName') || ''}>
                <Box>
                    <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
                </Box>
            </Breadcrumb>
            <Grid container spacing={3}>
                <Grid size={12}>
                    {/* <CustomFormLabel htmlFor="branch-select">Select Branch</CustomFormLabel>
                    <CustomSelect
                        id="branch-select"
                        label='Select Branch'
                        name="branch"
                        fullWidth
                        variant="outlined"
                    >
                        {data.map((branch) => (
                            <MenuItem key={branch.id} value={branch.id}>
                                {branch.name}
                            </MenuItem>
                        ))}
                    </CustomSelect> */}

                    <Button onClick={handleOpen} variant="contained">Open Modal</Button>
                    <Modal
                        open={open}
                        onClose={(event, reason) => {
                            if (reason !== "backdropClick") {
                                handleClose();
                            }
                        }}
                        aria-labelledby="modal-title"
                        aria-describedby="modal-description"
                    >
                        <Box sx={{ width: 400, bgcolor: "white", p: 3, m: "auto", mt: 10, borderRadius: 2 }}>
                            <Typography id="modal-title" variant="h6">Custom Modal</Typography>
                            <Typography id="modal-description">Click outside won't close this modal.</Typography>
                            <Button onClick={handleClose} variant="contained" sx={{ mt: 2 }}>Close</Button>
                        </Box>
                    </Modal>


                </Grid>
            </Grid>
        </PageContainer>
    );
};

export default BranchAndSessionView;
