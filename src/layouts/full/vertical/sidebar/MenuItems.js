import { chain, uniqueId } from 'lodash';

import {
  IconMoneybag,
  IconAward,
  IconBoxMultiple,
  IconPoint,
  IconAlertCircle,
  IconNotes,
  IconCalendar,
  IconMail,
  IconTicket,
  IconEdit,
  IconCurrencyDollar,
  IconApps,
  IconFileDescription,
  IconFileDots,
  IconFiles,
  IconBan,
  IconStar,
  IconMoodSmile,
  IconBorderAll,
  IconBorderHorizontal,
  IconBorderInner,
  IconBorderVertical,
  IconBorderTop,
  IconUserCircle,
  IconPackage,
  IconMessage2,
  IconBasket,
  IconChartLine,
  IconChartArcs,
  IconChartCandle,
  IconChartArea,
  IconChartDots,
  IconChartDonut3,
  IconChartRadar,
  IconLogin,
  IconUserPlus,
  IconRotate,
  IconBox,
  IconShoppingCart,
  IconAperture,
  IconLayout,
  IconSettings,
  IconHelp,
  IconZoomCode,
  IconBoxAlignBottom,
  IconBoxAlignLeft,
  IconBorderStyle2,
  IconAppWindow,
  IconNotebook,
  IconFileCheck,
  IconChartHistogram,
  IconChartPie2,
  IconChartScatter,
  IconChartPpf,
  IconChartArcs3,
  IconListTree,
  IconUserShield,
  IconSettings2,
  IconCertificate,
  IconCalendarEvent,
  IconReceipt,
  IconUniverse
} from '@tabler/icons-react';
import { IconCalculator, IconSettingsAutomation } from '@tabler/icons';
import { hitApi } from '../../../../api/apiCall';

const Menuitems = [
  {
    navlabel: true,
    subheader: ' ',
  },
  // Dashboard
  {
    id: uniqueId(),
    title: 'Dashboard',
    icon: IconSettingsAutomation,
    href: '/all-tabs',
  },
  // Reception
  {
    id: uniqueId(),
    title: 'Reception',
    icon: IconAperture,
    href: '/reception',
  },
  //Academic
  {
    id: uniqueId(),
    title: 'Academic',
    icon: IconNotebook,
    href: '/Academic',
  },
  // Employee
  {
    id: uniqueId(),
    title: 'Employee',
    icon: IconUserShield,
    href: '/employee-list',
  },
  // Exams
  {
    id: uniqueId(),
    title: 'Exams',
    icon: IconCalculator,
    href: '/exams',
  },
  // Students
  {
    id: uniqueId(),
    title: 'Students',
    icon: IconUniverse,
    href: '/admission',
  },
  // Settings
  {
    id: uniqueId(),
    title: 'Settings',
    icon: IconSettings2,
    href: '/settings',
  },
  // Branch
  {
    id: uniqueId(),
    title: 'Branch',
    icon: IconAlertCircle,
    href: '/branch',
  },
  // Certificates
  {
    id: uniqueId(),
    title: 'Certificates',
    icon: IconCertificate,
    href: '/certificates',
  },
  // Events
  {
    id: uniqueId(),
    title: 'Events',
    icon: IconCalendarEvent,
    href: '/events',
  },
  // Student Accounting
  {
    id: uniqueId(),
    title: 'Fees',
    icon: IconMoneybag,
    href: '/student-accounting',
  },
  // Office Accounting
  {
    id: uniqueId(),
    title: 'Office Accounting',
    icon: IconMoneybag,
    href: '/office-accounting',
  },
  // Attendance
  {
    id: uniqueId(),
    title: 'Attendance',
    icon: IconUserPlus,
    href: '/attendance',
  },
  // Reports
  {
    id: uniqueId(),
    title: 'Reports',
    icon: IconReceipt,
    href: '/reports',
  },

];

export default Menuitems;
