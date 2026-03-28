import React from 'react'
import { TabContext, TabPanel } from '@mui/lab'
import { Box, Grid2 as Grid, Tab, Tabs } from '@mui/material'
import { IconList, IconRefresh, IconReceipt } from '@tabler/icons';
// Components
import Invoice from './collect-fees-components/Invoice';
import RevertPayment from './collect-fees-components/RevertPayment';
import ReceiptHistory from './collect-fees-components/ReceiptHistory';

const COLLECT_FEES_TAB = [
    { value: "1", icon: <IconReceipt width={20} height={20} />, label: "Invoice", component: <Invoice /> },
    { value: "2", icon: <IconRefresh width={20} height={20} />, label: "Revert Payment", component: <RevertPayment /> },
    { value: "3", icon: <IconList width={20} height={20} />, label: "Receipt History", component: <ReceiptHistory /> },
];

function CollectFeesPage() {

    const [value, setValue] = React.useState('1');

    const handleChange = (_event, newValue) => {
        setValue(newValue);
    };
    return (
        <TabContext value={value}>
            <Box width="100%" gap={2} display="flex" flexGrow={1}>
                <Tabs
                    value={value}
                    orientation="vertical"
                    onChange={handleChange}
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
                <Box backgroundColor="grey.100" width="100%">
                    {COLLECT_FEES_TAB.map((panel, index) => (
                        <TabPanel key={panel.value} value={panel.value}>
                            {panel.component}
                        </TabPanel>
                    ))}
                </Box>
            </Box>
        </TabContext>
    )
}

export default CollectFeesPage