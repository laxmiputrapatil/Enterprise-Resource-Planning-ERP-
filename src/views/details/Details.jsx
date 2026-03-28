import React, { useEffect, useState } from "react";
import {
    Box,
    TextField,
    Button,
    Typography,
    Paper,
    Stack,
    CircularProgress
} from "@mui/material";
import { axiosInstance } from "../../api/apiInstance";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import Grid from "@mui/material/Grid2";

const Details = () => {

    const navigate = useNavigate();

    const [companyName, setCompanyName] = useState("");
    const [logo, setLogo] = useState(null);
    const [preview, setPreview] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);

    const [logo2, setLogo2] = useState(null);
    const [favicon, setFavicon] = useState(null);

    const [preview2, setPreview2] = useState(null);
    const [faviconPreview, setFaviconPreview] = useState(null);

    useEffect(() => {

        const token = localStorage.getItem("authToken");

        if (!token) {
            navigate("/");
            return;
        }

        fetchData();

    }, []);

    const handleLogo2Change = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogo2(file);
            setPreview2(URL.createObjectURL(file));
        }
    };

    const handleFaviconChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFavicon(file);
            setFaviconPreview(URL.createObjectURL(file));
        }
    };

    const handleLogoChange = (e) => {

        const file = e.target.files[0];

        if (file) {
            setLogo(file);
            setPreview(URL.createObjectURL(file));
        }
    };

   async function fetchData() {

    const fd = new FormData();
    fd.append("programType", "getCompanyDetails");

    try {

        const response = await axiosInstance.post(
            "settings/setting",
            fd
        );

        console.log("Company details response", response);

        if (response?.data?.success) {

            const data = response.data.data || {};

            const name = data.company_name || "";
            const logo = data.logo_url ? data.logo_url : "";
            const logo2 = data.logo2_url ? data.logo2_url : "";
            const favicon = data.favicon_url ? data.favicon_url : "";

            // set states
            setCompanyName(name);

            if (logo) setPreview(logo);
            if (logo2) setPreview2(logo2);
            if (favicon) setFaviconPreview(favicon);

            // ⭐ store in localStorage (same as Login page)
            localStorage.setItem("companyName", name);
            localStorage.setItem("companyLogo", logo);
            localStorage.setItem("companyLogo2", logo2);
            localStorage.setItem("companyFavicon", favicon);

            // ⭐ update page title
            document.title = name || "ERP";

            // ⭐ update favicon dynamically
            const faviconLink = document.querySelector("link[rel='icon']");
            if (faviconLink && favicon) {
                faviconLink.href = favicon;
            }
        }

    } catch (error) {
        console.error("Error fetching company details:", error);
    } finally {
        setLoading(false);
    }
}

    async function handleSubmit() {

        setSubmitLoading(true);

        const fd = new FormData();

        fd.append("programType", "updateCompany");
        fd.append("company_name", companyName);

        if (logo) {
            fd.append("logo", logo);
        }

        if (logo2) {
            fd.append("logo2", logo2);
        }

        if (favicon) {
            fd.append("favicon", favicon);
        }


        try {

            const response = await axiosInstance.post(
                "settings/setting",
                fd
            );

            console.log(response);

            if (response?.data?.success) {

                const data = response.data.data || {};

                const name = companyName;
                const logoUrl = data.logo_url
                    ? data.logo_url
                    : preview;

                // save to localStorage (same as login)
                localStorage.setItem("companyName", name);
                localStorage.setItem("companyLogo", logoUrl);

                // update page title
                document.title = name || "ERP";

                // update favicon
                const favicon = document.querySelector("link[rel='icon']");
                if (favicon && logoUrl) {
                    favicon.href = logoUrl;
                }

                toast.success(response?.data?.message || "Company details updated successfully");
            } else {
                toast.error(response?.data?.message || "Failed to update company details");
            }

        } catch (error) {
            console.error("Error updating company:", error);
        } finally {
            setSubmitLoading(false);
        }
    }

    if (loading) {
        return (
            <Box
                sx={{
                    height: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    return (

        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "#f5f5f5",
                p: 2
            }}
        >

            <Paper sx={{ p: 4, width: 720 }}>

                <Stack spacing={3}>

                    <Typography variant="h5" textAlign="center">
                        Details
                    </Typography>

                    <TextField
                        fullWidth
                        label="Company Name"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                    />

                    <Grid container spacing={2}>

                        {/* Logo */}
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography mb={1}>Upload Logo</Typography>

                            <Button variant="outlined" component="label" fullWidth>
                                Upload Logo
                                <input hidden type="file" accept="image/*" onChange={handleLogoChange} />
                            </Button>

                           {preview ? (
    <Box textAlign="center" mt={1}>
      <img
  src={preview}
  alt="logo preview"
   style={{
                                            width: 120,
                                            height: 120,
                                            objectFit: "contain",
                                            border: "1px solid #ddd",
                                            padding: 5
                                        }}
 
  onError={(e) => {
    console.error("Image failed to load:", preview);
  }}
/>
    </Box>
) : (
    <Typography variant="caption">No image available</Typography>
)}
                        </Grid>

                        {/* Secondary Logo */}
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography mb={1}>Upload Secondary Logo</Typography>

                            <Button variant="outlined" component="label" fullWidth>
                                Upload Secondary Logo
                                <input hidden type="file" accept="image/*" onChange={handleLogo2Change} />
                            </Button>

                            {preview2 && (
                                <Box textAlign="center" mt={1}>
                                    <img
                                        src={preview2}
                                        alt="logo2 preview"
                                        style={{
                                            width: 120,
                                            height: 120,
                                            objectFit: "contain",
                                            border: "1px solid #ddd",
                                            padding: 5
                                        }}
                                    />
                                </Box>
                            )}
                        </Grid>

                        {/* Favicon */}
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography mb={1}>Upload Favicon</Typography>

                            <Button variant="outlined" component="label" fullWidth>
                                Upload Favicon
                                <input hidden type="file" accept="image/*" onChange={handleFaviconChange} />
                            </Button>

                            {faviconPreview && (
                                <Box textAlign="center" mt={1}>
                                    <img
                                        src={faviconPreview}
                                        alt="favicon preview"
                                        style={{
                                            width: 60,
                                            height: 60,
                                            objectFit: "contain",
                                            border: "1px solid #ddd",
                                            padding: 5
                                        }}
                                    />
                                </Box>
                            )}
                        </Grid>

                    </Grid>
                    <Stack direction="row" spacing={2}>

                        <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => navigate(-1)}
                        >
                            Back
                        </Button>

                        <Button
                            fullWidth
                            variant="contained"
                            onClick={handleSubmit}
                            disabled={submitLoading}
                        >
                            {submitLoading ? (
                                <CircularProgress size={22} color="inherit" />
                            ) : (
                                "Submit"
                            )}
                        </Button>

                    </Stack>

                </Stack>

            </Paper>

        </Box>

    );
};

export default Details;