import React, { useEffect, useState } from 'react'
import PageContainer from '../../components/container/PageContainer'
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb'
import {
    Box,
    Grid,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TableContainer,
    Paper,
    Typography,
    Skeleton
} from '@mui/material'

import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png'
import NoData from "src/assets/NoData.jpg"
import { axiosInstance } from '../../api/apiInstance'
import { useNavigate } from 'react-router'

const PromotionHistory = () => {

    const navigate = useNavigate()


    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(false)

    async function fetchHistory() {

        const fd = new FormData()

        fd.append('programType', 'getStudentPromotionHistory')
        fd.append('branch[]', localStorage.getItem('currentBranchId') || '')
        fd.append('authToken', localStorage.getItem('authToken') || '')
        fd.append('token', localStorage.getItem('token') || '')

        try {

            setLoading(true)

            const response = await axiosInstance.post(
                'admission/transfer',
                fd
            )

            // console.log("history", response)

            if (response?.data?.success) {
                setHistory(response.data.data || [])
            }

        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchHistory()
    }, [])

    return (

        <PageContainer title="Promotion History">

            <Breadcrumb
                title="Promotion History"
                subtitle={localStorage.getItem('currentBranchName') || ''}
            >
                <Box>
                    <img src={breadcrumbImg} width="165px" alt="breadcrumb" />
                </Box>
            </Breadcrumb>

            <Box mt={3}>

                <Grid container spacing={3}>

                    <Grid item xs={12}>

                        {loading ? (

                            <Skeleton variant="rectangular" height={200} />

                        ) : history.length === 0 ? (

                            <Box textAlign="center" mt={4}>
                                <img src={NoData} width={300} alt="No Data" />
                                <Typography>No Promotion History Found</Typography>
                            </Box>

                        ) : (

                            <TableContainer component={Paper}>

                                <Table
                                    sx={{
                                        "& .MuiTableCell-root": {
                                            fontSize: "15px",
                                            padding: "14px 18px"
                                        }
                                    }}
                                >

                                    <TableHead>

                                        <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                                                <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Student Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Roll Number</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Father Name</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>From Class</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>From Section</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>To Class</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>To Section</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Promoted Date</TableCell>
                                        </TableRow>

                                    </TableHead>

                                    <TableBody>

                                        {history.map((row, index) => (

                                            <TableRow key={index} hover>

                                                   <TableCell>{index + 1}</TableCell>

                                                <TableCell
                                                    onClick={() =>
                                                        navigate(`/admission/student-profile/basic-details/${row.id}/${row.enrollId}`)
                                                    }
                                                >
                                                    <Typography
                                                        sx={{
                                                            fontWeight: 600,
                                                            color: "primary.main",
                                                            fontSize: "15px",
                                                            cursor: "pointer",
                                                            "&:hover": {
                                                                textDecoration: "underline"
                                                            }
                                                        }}
                                                    >
                                                        {row.first_name}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>{row.roll}</TableCell>
                                                <TableCell>{row.father_name}</TableCell>
                                                <TableCell>{row.old_class}</TableCell>
                                                <TableCell>{row.old_section}</TableCell>
                                                <TableCell>{row.new_class}</TableCell>
                                                <TableCell>{row.new_section}</TableCell>
                                                <TableCell>{row.promoted_at}</TableCell>

                                            </TableRow>

                                        ))}

                                    </TableBody>

                                </Table>

                            </TableContainer>
                        )}

                    </Grid>

                </Grid>

            </Box>

        </PageContainer>

    )
}

export default PromotionHistory