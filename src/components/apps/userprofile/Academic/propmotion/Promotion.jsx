import React from 'react'
import { Grid2 as Grid, Typography } from '@mui/material'

function Promotion() {
    return (
        <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Typography mt={10} textAlign={'center'} variant="h1" color="initial">
                    Comming Soon...
                </Typography>
            </Grid>
        </Grid>)
}

export default Promotion