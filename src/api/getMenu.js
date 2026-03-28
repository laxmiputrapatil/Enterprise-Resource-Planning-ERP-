import { chain, uniqueId } from 'lodash';
import { hitApi } from './apiCall';


const Menuitems = [
    {
        navlabel: true,
        subheader: ' ',
    },
    // Dashboard
    {
        id: uniqueId(),
        title: 'Dashboard',
        // icon: IconSettingsAutomation,
        href: '/all-tabs',
    },
    // Reception
    {
        id: uniqueId(),
        title: 'Reception',
        // icon: IconAperture,
        href: '/reception',
    },
    //Academic
    {
        id: uniqueId(),
        title: 'Academic',
        // icon: IconNotebook,
        href: '/Academic',
    },
    // Employee
    {
        id: uniqueId(),
        title: 'Employee',
        // icon: IconUserShield,
        href: '/employee-list',
    },
    // Exams
    {
        id: uniqueId(),
        title: 'Exams',
        // icon: IconCalculator,
        href: '/exams',
    },
    // Students
    {
        id: uniqueId(),
        title: 'Students',
        // icon: IconUniverse,
        href: '/admission',
    },
    // Settings
    {
        id: uniqueId(),
        title: 'Settings',
        // icon: IconSettings2,
        href: '/settings',
    },
    // Branch
    {
        id: uniqueId(),
        title: 'Branch',
        // icon: IconAlertCircle,
        href: '/branch',
    },
    // Certificates
    {
        id: uniqueId(),
        title: 'Certificates',
        // icon: IconCertificate,
        href: '/certificates',
    },
    // Events
    {
        id: uniqueId(),
        title: 'Events',
        // icon: IconCalendarEvent,
        href: '/events',
    },
    // Student Accounting
    {
        id: uniqueId(),
        title: 'Fees',
        // icon: IconMoneybag,
        href: '/student-accounting',
    },
    // Office Accounting
    {
        id: uniqueId(),
        title: 'Office Accounting',
        // icon: IconMoneybag,
        href: '/office-accounting',
    },
    // Attendance
    {
        id: uniqueId(),
        title: 'Attendance',
        // icon: IconUserPlus,
        href: '/attendance',
    },
    // Reports
    {
        id: uniqueId(),
        title: 'Reports',
        // icon: IconReceipt,
        href: '/reports',
    },

];

export async function getFilteredMenu() {
    const fd = new FormData();
    const res = await hitApi('permission/menu', 'getMenuDetails', fd);

    // console.log("resssssssssssssssssssssssss", res)

    if (!res?.data || !Array.isArray(res.data)) {
        console.error('Invalid response data');
        return [];
    }

    const allowedMenuNames = res.data.map(menu => menu.menuName);

    const filteredMenu = Menuitems.filter(
        item => allowedMenuNames.includes(item.title)
    );

    return filteredMenu;
}
