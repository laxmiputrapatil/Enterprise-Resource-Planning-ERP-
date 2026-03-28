import React, { useState, useEffect } from 'react';
import { Menu, MenuItem, IconButton, Typography, Stack } from '@mui/material';
import branchIcon from 'src/assets/images/svgs/icon-tasks.svg';
import { getBranchData } from '../../../../api/branchData';

const Branch = () => {
    const [data, setData] = useState([]);
    const [currentBranch, setCurrentBranch] = useState(null);
    const [selectedBranch, setSelectedBranch] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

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


    useEffect(() => {
        if (currentBranch !== null) {
            localStorage.setItem('currentBranchId', String(currentBranch));
            localStorage.setItem('currentBranchName', String(selectedBranch));
        }
    }, [currentBranch]);

    const handleBranchChange = (branch) => {
        setSelectedBranch(branch.name);
        setCurrentBranch(branch.id);
        setAnchorEl(null);
        window.location.reload();
    };

    return (
        <>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                <img src={branchIcon} alt="branch icon" />
            </IconButton>
            <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)}>
                {Array.isArray(data) && data.length > 0 ? (
                    data.map((branch) => (
                        <MenuItem key={branch.id} onClick={() => handleBranchChange(branch)}>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Typography>{branch.name}</Typography>
                            </Stack>
                        </MenuItem>
                    ))
                ) : (
                    <MenuItem disabled>No branches available</MenuItem>
                )}
            </Menu>
        </>
    );
};

export default Branch;
