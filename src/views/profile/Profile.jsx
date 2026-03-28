import React, { useEffect, useState } from "react";
import {
    Box,
    Card,
    CardContent,
    Typography,
    Avatar,
    Grid,
    Button,
    CircularProgress,
    Divider,
    Dialog,
    DialogTitle,
    DialogContent,
    TextField,
    DialogActions,
    Alert,
} from "@mui/material";
import { axiosInstance } from "../../api/apiInstance";
import toast from "react-hot-toast";

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [step, setStep] = useState(1); // 1 = OTP, 2 = New Password
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetchProfile();
    }, []);

    async function fetchProfile() {
        try {
            const fd = new FormData();
            fd.append("programType", "getDetailsForUpdate");
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");
            fd.append("id", localStorage.getItem("staffId") || "");

            const response = await axiosInstance.post(
                "employee/employeeCurl",
                fd
            );
            console.log(response);

            if (response?.data?.success) {
                setProfile(response.data.data[0]);
            }
        } catch (error) {
            console.error(error);
        }
    }

    async function getOtp() {
        try {
            setLoading(true);

            const fd = new FormData();
            fd.append("programType", "sendForgotOTP");
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");

            const response = await axiosInstance.post(
                "employee/employeeCurl",
                fd
            );

            console.log(response);

            if (response?.data?.success) {
                setOpenDialog(true);
                setStep(1);
                toast.success(response.data.message || "OTP sent successfully");
            }

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    async function verifyOtp() {
        try {
            setLoading(true);

            const fd = new FormData();
            fd.append("programType", "verifyForgotOTP");
            fd.append("otp", otp);
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");

            const response = await axiosInstance.post(
                "employee/employeeCurl",
                fd
            );

            if (response?.data?.success) {
                setStep(2);
                setMessage("OTP Verified Successfully");
            } else {
                setMessage("Invalid OTP");
            }

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    async function handleUpdatePassword() {
        if (newPassword !== confirmPassword) {
            setMessage("Passwords do not match");
            return;
        }

        try {
            setLoading(true);

            const fd = new FormData();
            fd.append("programType", "changeForgotPassword");
            fd.append("password", newPassword);
            fd.append("confirm_password", confirmPassword);
            fd.append("authToken", localStorage.getItem("authToken") || "");
            fd.append("token", localStorage.getItem("token") || "");

            const response = await axiosInstance.post(
                "employee/employeeCurl",
                fd
            );

            console.log(response);

            if (response?.data?.success) {
                toast.success(response.data.message || "Password updated successfully");
                setOpenDialog(false);
                setStep(1);
                setOtp("");
                setNewPassword("");
                setConfirmPassword("");
            }

        } catch (error) {
            console.error(error);
            toast.error("Failed to update password");
        } finally {
            setLoading(false);
        }
    }

    if (!profile)
        return (
            <Box
                sx={{
                    height: "80vh",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                <CircularProgress />
            </Box>
        );

    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "center",
                px: { xs: 1, sm: 2 },
                py: { xs: 2, sm: 4 },
            }}
        >
            <Card
                sx={{
                    width: "100%",
                    maxWidth: 800,
                    borderRadius: 3,
                    boxShadow: 4,
                }}
            >
                <CardContent
                    sx={{
                        textAlign: "center",
                        p: { xs: 2, sm: 4 }, // smaller padding on mobile
                    }}
                >
                    {/* Avatar */}
                    <Avatar
                        sx={{
                            width: { xs: 70, sm: 80 },
                            height: { xs: 70, sm: 80 },
                            bgcolor: "primary.main",
                            fontSize: { xs: 26, sm: 32 },
                            margin: "0 auto 16px",
                        }}
                    >
                        {profile.name?.charAt(0).toUpperCase()}
                    </Avatar>

                    <Typography
                        variant="h5"
                        fontWeight="bold"
                        sx={{ fontSize: { xs: "18px", sm: "22px" } }}
                    >
                        {profile.name}
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        mb={3}
                    >

                    </Typography>

                    <Divider sx={{ mb: 3 }} />

                    {/* Responsive Info Section */}
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6} md={4}>
                            <Typography variant="body2" color="text.secondary">
                                Email
                            </Typography>
                            <Typography fontWeight="medium" sx={{ wordBreak: "break-word" }}>
                                {profile.email}
                            </Typography>
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <Typography variant="body2" color="text.secondary">
                                Mobile
                            </Typography>
                            <Typography fontWeight="medium">
                                {profile.mobileno}
                            </Typography>
                        </Grid>

                        <Grid item xs={12} sm={6} md={4}>
                            <Typography variant="body2" color="text.secondary">
                                Joining Date
                            </Typography>
                            <Typography fontWeight="medium">
                                {profile.joining_date}
                            </Typography>
                        </Grid>
                    </Grid>

                    <Button
                        variant="contained"
                        fullWidth
                        sx={{
                            mt: 4,
                            borderRadius: 2,
                            py: 1.2,
                        }}
                        onClick={getOtp}
                    >
                        Update Password
                    </Button>
                </CardContent>
            </Card>

            {/* Dialog */}
            <Dialog
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>
                    {step === 1 ? "Enter OTP" : "Set New Password"}
                </DialogTitle>

                <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
                    {message && (
                        <Alert severity="info" sx={{ mb: 2 }}>
                            {message}
                        </Alert>
                    )}

                    {step === 1 && (
                        <TextField
                            fullWidth
                            label="Enter OTP"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            margin="normal"
                        />
                    )}

                    {step === 2 && (
                        <>
                            <TextField
                                fullWidth
                                label="New Password"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                margin="normal"
                            />

                            <TextField
                                fullWidth
                                label="Confirm Password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                margin="normal"
                            />
                        </>
                    )}
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    {step === 1 ? (
                        <Button
                            variant="contained"
                            fullWidth
                            onClick={verifyOtp}
                            disabled={loading}
                        >
                            Verify OTP
                        </Button>
                    ) : (
                        <Button
                            variant="contained"
                            fullWidth
                            onClick={handleUpdatePassword}
                            disabled={loading}
                        >
                            Update Password
                        </Button>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Profile;