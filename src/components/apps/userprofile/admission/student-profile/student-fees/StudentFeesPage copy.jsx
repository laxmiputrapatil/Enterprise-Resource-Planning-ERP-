import React, { useEffect, useState } from 'react'
import { TabContext, TabPanel } from '@mui/lab'
import { Box, CardContent, Grid2 as Grid, Paper, Stack, Tab, Tabs, Typography } from '@mui/material'
import { IconList, IconRefresh, IconReceipt } from '@tabler/icons';
// Components
import Invoice from './collect-fees/collect-fees-components/Invoice';
import RevertPayment from './collect-fees/collect-fees-components/RevertPayment';
import ReceiptHistory from './collect-fees/collect-fees-components/ReceiptHistory';
import { useParams } from 'react-router';
import { hitApi } from '../../../../../../api/apiCall';
import BlankCard from '../../../../../shared/BlankCard';

const COLLECT_FEES_TAB = [
    { value: "1", icon: <IconReceipt width={20} height={20} />, label: "Invoice", component: <Invoice /> },
    { value: "2", icon: <IconRefresh width={20} height={20} />, label: "Revert Payment", component: <RevertPayment /> },
    { value: "3", icon: <IconList width={20} height={20} />, label: "Receipt History", component: <ReceiptHistory /> },
];

const user = {
    "register_no": "1452637",
    "satNo": "11513543135",
    "admission_date": "2000-01-01",
    "first_name": "dcafcqa",
    "last_name": "wdwqdqdqd",
    "gender": "1",
    "mobileno": "09972270048",
    "father_name": "efwf",
    "mother_name": "fefefewqf",
    "branchName": "BeingMash Services",
    "branchEmail": "beingmash@email.com",
    "branchMobile": "9685743210",
    "branchAddress": "Asian Plaza (Asian Business Center)",
    "branchCity": "Gulbarga",
    "branchState": "Karnataka",
    "className": "FrontEnd",
    "sectionName": "ReactJs",
    "session_id": "7",
    "branch_id": "12"
}

function StudentFeesPage() {
    const { sid, eid } = useParams();
    const [value, setValue] = useState('1');
    const [fetchedBasicData, setFetchedBasicData] = useState({});

    // Getting Basic Details
    useEffect(() => {
        async function fetchBasicDetails(stdId, enrId) {
            const fd = new FormData();
            fd.append('studentId', stdId);
            fd.append('enrollId', enrId);
            const res = await hitApi('admission/createAddmissionMain', 'getStudentDetailsAllInfo', fd);
            

            if (res.success) {
                setFetchedBasicData(res.data[0]);
            } else {
                setFetchedBasicData(res.data[0]);
            }
        }
        sid && eid && fetchBasicDetails(sid, eid);
    }, [sid, eid]);

    return (
        <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Paper>
                    <BlankCard>
                        <CardContent>
                            <Stack spacing={2}>
                                <Stack spacing={0}>
                                    <Stack>
                                        <Typography fontWeight={1000} variant="h5" color="initial">
                                            {fetchedBasicData?.first_name}
                                            &nbsp;
                                            &nbsp;
                                            {fetchedBasicData?.last_name && fetchedBasicData?.last_name !== '.' && fetchedBasicData?.last_name}
                                            &nbsp;
                                            &nbsp;
                                            {fetchedBasicData?.gender === '1' ? 's/o' : 'd/o'}
                                            &nbsp;
                                            &nbsp;
                                            {fetchedBasicData?.father_name}
                                            &nbsp;
                                            &nbsp;
                                            ( {fetchedBasicData?.mobileno} )
                                        </Typography>
                                    </Stack>
                                    <Stack>
                                        <Typography variant="p" color="initial">
                                            {fetchedBasicData?.className}
                                            &nbsp;
                                            &nbsp;
                                            ( {fetchedBasicData?.sectionName} )
                                            &nbsp;
                                            &nbsp;
                                            Reg No :{fetchedBasicData?.register_no}
                                        </Typography>
                                    </Stack>
                                </Stack>
                                <Stack>
                                    <Typography variant="h6" color="initial">
                                        {fetchedBasicData?.branchName} ( {fetchedBasicData?.branchCity} ) - <span style={{ fontWeight: 'lighter' }}>{fetchedBasicData?.branchAddress}</span>
                                    </Typography>
                                    <Typography variant="p" color="initial">
                                        {fetchedBasicData?.branchEmail}
                                    </Typography>
                                    <Typography variant="p" color="initial">
                                        {fetchedBasicData?.branchMobile}
                                    </Typography>
                                </Stack>
                            </Stack>
                        </CardContent>
                    </BlankCard>
                </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <TabContext value={value}>
                    <Box width="100%" gap={2} display="flex" flexGrow={1}>
                        <Tabs
                            value={value}
                            orientation="vertical"
                            onChange={(_event, newValue) => { setValue(newValue); }}
                            variant="scrollable"
                            scrollButtons="auto"
                        >
                            {COLLECT_FEES_TAB.map((tab, index) => (
                                <Tab
                                    key={tab.value}
                                    icon={tab.icon}
                                    label={tab.label}
                                    iconPosition="top"
                                    value={tab.value}
                                    disabled={tab.disabled}
                                />
                            ))}
                        </Tabs>
                        <Box width="100%">
                            {COLLECT_FEES_TAB.map((panel, index) => (
                                <TabPanel key={panel.value} value={panel.value}>
                                    {panel.component}
                                </TabPanel>
                            ))}
                        </Box>
                    </Box>
                </TabContext>
            </Grid>
        </Grid>
    );
}

export default StudentFeesPage;
