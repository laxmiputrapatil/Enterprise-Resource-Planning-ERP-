import React, { useState } from "react";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Select, MenuItem, FormControl, InputLabel } from "@mui/material";

const FeeTable = ({ fetchedFeeTypelist, fetchedAccDetailslist }) => {
    console.log(fetchedFeeTypelist, fetchedAccDetailslist);
    
    const [feeData, setFeeData] = useState(
        fetchedFeeTypelist?.map(ele => ({
            feesType: ele.value,
            account: "",
            amount: "",
            gst: "",
            dueDate: "",
            total: 0,
        })) || []
    );

    // Handle input changes
    const handleChange = (idx, field, value) => {
        const updatedData = [...feeData];
        updatedData[idx][field] = value;

        // Calculate total dynamically
        if (field === "amount" || field === "gst") {
            const amount = parseFloat(updatedData[idx].amount) || 0;
            const gst = parseFloat(updatedData[idx].gst) || 0;
            updatedData[idx].total = (amount + (amount * gst / 100)).toFixed(2);
        }

        setFeeData(updatedData);
    };

    return (
        <TableContainer>
            <Table stickyHeader>
                {/* Table Head */}
                <TableHead>
                    <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                        <TableCell align='left' sx={{ fontWeight: "bold" }}>Sl No.</TableCell>
                        <TableCell align='left' sx={{ fontWeight: "bold" }}>Fees Type</TableCell>
                        <TableCell align='left' sx={{ fontWeight: "bold" }}>Account</TableCell>
                        <TableCell align='left' sx={{ fontWeight: "bold" }}>Amount</TableCell>
                        <TableCell align='left' sx={{ fontWeight: "bold" }}>GST</TableCell>
                        <TableCell align='left' sx={{ fontWeight: "bold" }}>Due Date</TableCell>
                        <TableCell align='left' sx={{ fontWeight: "bold" }}>Total</TableCell>
                    </TableRow>
                </TableHead>

                {/* Table Body */}
                <TableBody>
                    {feeData.map((row, idx) => (
                        <TableRow key={idx}>
                            <TableCell align='right'>{idx + 1}</TableCell>
                            <TableCell align='left'>{row.feesType}</TableCell>

                            {/* Account Dropdown */}
                            <TableCell>
                                <FormControl sx={{ width: "25ch" }}>
                                    <InputLabel>Select Branch *</InputLabel>
                                    <Select
                                        fullWidth
                                        value={row.account}
                                        onChange={(e) => handleChange(idx, "account", e.target.value)}
                                    >
                                        {fetchedAccDetailslist?.map(acc => (
                                            <MenuItem key={acc.id} value={acc.id}>
                                                {acc.name}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </TableCell>

                            {/* Amount Input */}
                            <TableCell align='right'>
                                <TextField
                                    fullWidth
                                    type="number"
                                    value={row.amount}
                                    onChange={(e) => handleChange(idx, "amount", e.target.value)}
                                    variant="outlined"
                                />
                            </TableCell>

                            {/* GST Input */}
                            <TableCell align='right'>
                                <TextField
                                    fullWidth
                                    type="number"
                                    value={row.gst}
                                    onChange={(e) => handleChange(idx, "gst", e.target.value)}
                                    variant="outlined"
                                />
                            </TableCell>

                            {/* Due Date Input */}
                            <TableCell align='right'>
                                <TextField
                                    fullWidth
                                    type='date'
                                    value={row.dueDate}
                                    onChange={(e) => handleChange(idx, "dueDate", e.target.value)}
                                    variant="outlined"
                                />
                            </TableCell>

                            {/* Total (Read-only) */}
                            <TableCell align='right'>
                                <TextField
                                    fullWidth
                                    value={row.total}
                                    variant="outlined"
                                    disabled
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default FeeTable;
