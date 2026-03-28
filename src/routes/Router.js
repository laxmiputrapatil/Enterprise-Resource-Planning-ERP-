import React, { lazy } from 'react';
import { Navigate, createBrowserRouter } from 'react-router';
import Loadable from '../layouts/full/shared/loadable/Loadable';
import ProtectedRoute from '../ProtectedRoute';
import Testing from '../components/apps/userprofile/testing/Testing';
import Overview from '../views/Overview';
import OverviewTopcardCards from '../components/dashboards/modern/OverviewTopcard';
import OverAll from '../views/apps/overview/OverAll';

import Classwise from '../views/apps/overview/Classwise';
import Branchwise from '../views/apps/overview/Branchwise';
import StudentWise from '../views/apps/overview/StudentWise';


// Normal imports (replacing Loadable + lazy)
import Reception from '../views/Reception';
import RefConfig from '../views/apps/enquiry/RefConfig';
import AdmnEnquiry from '../views/apps/enquiry/AdmnEnquiry';
import RespConfig from '../views/apps/enquiry/RespConfig';
import AddStud from '../views/apps/enquiry/AddStud';

import PostalRecordView from '../views/apps/enquiry/postal-record-views/PostalRecordView';
import EditPostalRecordView from '../views/apps/enquiry/postal-record-views/EditPostalRecordView';
import AddPostalRecordView from '../views/apps/enquiry/postal-record-views/AddPostalRecordView';


import EmployeeView from '../views/EmployeeView';
import DepartmentView from '../views/DepartmentView';
import DesignationView from '../views/DesignationView';

import EditEmployeeView from '../views/apps/employee/EditEmployeeView';
import AddEmployeeView from '../views/apps/employee/AddEmployeeView';

import Settings from '../views/Settings';
import RoleAndPermissionsView from '../views/RoleAndPermissionsView';
import SessionSettingsView from '../views/SessionSettingsView';

import Admission from '../views/Admission';
import ChangeRollNoView from '../views/ChangeRollNoView';
import CreateAdmissionView from '../views/CreateAdmissionView';
import MultipleImportView from '../views/MultipleImportView';

import BranchView from '../views/BranchViews/BranchView';
import BranchListView from '../views/BranchViews/BranchListView';
import BranchCreateView from '../views/BranchViews/BranchCreateView';
import BranchEditView from '../views/BranchViews/BranchEditView';

import CertificatesView from '../views/certificate-views/CertificatesView';

// Converted (no more Loadable + lazy)
import StudyCertificateView from '../views/certificate-views/StudyCertificateView';
import TransferCertificateView from '../views/certificate-views/TransferCertificateView';

import StudentAccountingView from '../views/student-accounting-views/StudentAccountingView';
import FeesTypeView from '../views/student-accounting-views/FeesTypeView';

import StudentsListView from '../views/StudentsListView';
import DeactivatedStudentsListView from '../views/DeactivatedStudentsListView';

import StudentProfileView from '../views/student-profile-views/StudentProfileView';
import StudentBranchTransferView from '../views/student-profile-views/StudentBranchTransferView';

import CategoryView from '../views/CategoryView';
import MotherTongueView from '../views/MotherTongueView';

import StudentFeesView from '../views/student-profile-views/StudentFeesView';
import StudentPromotionHistoryView from '../views/student-profile-views/StudentPromotionHistoryView';
import StudentBookIssueView from '../views/student-profile-views/StudentBookIssueView';
import StudentExamResultsView from '../views/student-profile-views/StudentExamResultsView';
import StudentParentInformationView from '../views/student-profile-views/StudentParentInformationView';
import StudentDocumentsView from '../views/student-profile-views/StudentDocumentsView';

// Enquiry Copy
import AdmnDetails from '../views/apps/enquiry copy/AdmnDetails';
import CallLg from '../views/apps/enquiry copy/CallLg';
import CallLgConfig from '../views/apps/enquiry copy/CallLgConfig';
import AddCalllg from '../views/apps/enquiry copy/AddCalllg';
import VisLog from '../views/apps/enquiry copy/VisLog';
import VisLogConfig from '../views/apps/enquiry copy/VisLogConfig';
import AddVis from '../views/apps/enquiry copy/AddVis';
import Comp from '../views/apps/enquiry copy/Comp';
import CompConfig from '../views/apps/enquiry copy/CompConfig';
import AddComp from '../views/apps/enquiry copy/AddComp';

// Academic Views
import Academic from '../views/Academic';
import CS from '../views/apps/academic/CS';
import Sec from '../views/apps/academic/Sec';
import Sub from '../views/apps/academic/Sub';
import AssignSub from '../views/apps/academic/AssignSub';

// Certificate add forms
import AddTransferCertificateView from '../views/certificate-views/AddTransferCertificateView';
import AddStudyCertificateView from '../views/certificate-views/AddStudyCertificateView';


// Events
import EventView from '../views/EventViews/EventView';
import EventListView from '../views/EventViews/EventListView';
import EventCreateView from '../views/EventViews/EventCreateView';
import EventEditView from '../views/EventViews/EventEditView';
import EventTypeView from '../views/EventViews/EventTypeView';

// Attendance
import AttendanceView from '../views/AttendanceViews/AttendanceView';
import StudentAttendanceView from '../views/AttendanceViews/StudentAttendanceView';
import TeacherAttendanceView from '../views/AttendanceViews/TeacherAttendanceView';

import FeesGroupView from '../views/student-accounting-views/FeesGroupView';
import AddFeesGroupView from '../views/student-accounting-views/AddFeesGroupView';
import EditFeesGroupView from '../views/student-accounting-views/EditFeesGroupView';
import EditFeesTypeView from '../views/student-accounting-views/EditFeesTypeView';
import FeesAllocationView from '../views/student-accounting-views/FeesAllocationView';
import CustomFeesAllocationView from '../views/student-accounting-views/CustomFeesAllocationView';
import CollectFeesListView from '../views/student-accounting-views/CollectFeesListView';
import CollectFeesPageView from '../views/student-accounting-views/CollectFeesPageView';

// Office Accounting
import OfficeAccountingView from '../views/office-accounting-view/OfficeAccountingView';
import AccountView from '../views/office-accounting-view/AccountView';
import NewDepositView from '../views/office-accounting-view/NewDepositView';
import NewExpenseView from '../views/office-accounting-view/NewExpenseView';
import AllTransactionView from '../views/office-accounting-view/AllTransactionView';
import VoucherHeadView from '../views/office-accounting-view/VoucherHeadView';
import AddNewDepositView from '../views/office-accounting-view/AddNewDepositView';
import EditNewDepositView from '../views/office-accounting-view/EditNewDepositView';
import AddNewExpenseView from '../views/office-accounting-view/AddNewExpenseView';
import EditNewExpenseView from '../views/office-accounting-view/EditNewExpenseView';
// EXAMS
import Exams from '../components/apps/userprofile/exams/Exams';
import DetailedExamListView from '../components/apps/userprofile/exams/DetailedExamListView';
import ExamL from '../views/apps/exam/ExamL';
import AddExam from '../components/apps/userprofile/exams/AddExam';
import EnterMarks from '../components/apps/userprofile/exams/EnterMarks';
// Certificates Download
import TCDownload from '../components/apps/userprofile/certificates/tc-certificate/TCDownload';

// Session selector
import BranchAndSessionView from '../views/authentication/BranchAndSessionView';
// const ProtectedRoute = Loadable(lazy(() => import('../ProtectedRoute')));


// Global Search & Reports
import GlobalSearchView from '../views/global-search-view/GlobalSearchView';
import ReportsView from '../views/reports-views/ReportsView';
import FeesReportsView from '../views/reports-views/FeesReportsView';
import FeesReportsReportView from '../views/reports-views/FeesReportsReportView';
import ReceitReportView from '../views/reports-views/ReceitReportView';
import FeesRevertedReportsView from '../views/reports-views/FeesRevertedReportsView';
import DueReportView from '../views/reports-views/DueReportView';

// Certificate Sections
import CharacterView from '../components/apps/userprofile/certificates/Character/CharacterView';
import BonaView from '../components/apps/userprofile/certificates/bonafide/BonaView';
import Character from '../components/apps/userprofile/certificates/Character/Character';
import AddChar from '../components/apps/userprofile/certificates/Character/AddChar';
import Bonafide from '../components/apps/userprofile/certificates/bonafide/Bonafide';
import AddBona from '../components/apps/userprofile/certificates/bonafide/AddBona';

// Authentication Tabs
import AllTabs from '../views/authentication/auth1/AllTabs';

import AttendanceReportsView from '../views/reports-views/attendance-reports/AttendanceReportsView';
import DayWiseAttendanceView from '../views/reports-views/attendance-reports/DayWiseAttendanceView';
import StudentPrevSchoolDetailsView from '../views/student-profile-views/StudentPrevSchoolDetailsView';

import ClassScheduleView from '../views/apps/academic/ClassScheduleView';
import TeacherScheduleView from '../views/apps/academic/TeacherScheduleView';
import PromotionView from '../views/apps/academic/PromotionView';
import StudentTransportDetailsView from '../views/student-profile-views/StudentTransportDetailsView';
import StudentHostelDetailsView from '../views/student-profile-views/StudentHostelDetailsView';

import OverallAttendanceView from '../views/reports-views/attendance-reports/OverallAttendanceView';

import MonthAdnDayWiseView from '../views/reports-views/attendance-reports/MonthAdnDayWiseView';
import VisitorLogView from '../views/reports-views/attendance-reports/VisitorLogView';
import EmployeeAttendanceReportView from '../views/reports-views/attendance-reports/EmployeeAttendanceReportView';

import ReceitDownload from '../components/apps/userprofile/admission/student-profile/student-fees/collect-fees/collect-fees-components/ReceitDownload';

// User Permission
import UserBasedPermissionView from '../views/UserBasedPermissionView';
import GapReportView from '../views/reports-views/GapReportView';

// Marks Card
import MarksCardPage from '../components/apps/userprofile/marks-card/MarksCardPage';
import ImportedStudentsList from '../components/apps/userprofile/marks-card/ImportedStudentsList';
import PrintSingleMarksCard from '../components/apps/userprofile/marks-card/PrintSingleMarksCard';
import MultipleMarksSheetDownload from '../components/apps/userprofile/marks-card/MultipleMarksSheetDownload';
import StudyCertificateDownload from '../components/apps/userprofile/certificates/study-certificate/StudyCertificateDownload';


// Transfer & Study Certificate Editing
import EditTransferCertificateView from '../views/certificate-views/EditTransferCertificateView';
import EditStudyCertificateView from '../views/certificate-views/EditStudyCertificateView';


import EditChar from '../components/apps/userprofile/certificates/Character/EditChar';
import EditBona from '../components/apps/userprofile/certificates/bonafide/EditBona';

// Library
import LibraryView from '../views/library-view/LibraryView';
import BookCategoryView from '../views/library-view/BookCategoryView';
import BooksView from '../views/library-view/BooksView';
import BookIssueView from '../views/library-view/BookIssueView';


// Homework
import HomeworkView from '../views/homework-view/HomeworkView';

// Payroll
import PayrollView from '../views/PayrollView';
import PayrollPageView from '../views/PayrollPageView';
import PaySlipPageView from '../views/PaySlipPageView';

// Layouts
import FullLayout from '../layouts/full/FullLayout';
import BlankLayout from '../layouts/blank/BlankLayout';

// Dashboards
import ModernDash from '../views/dashboard/Modern';
import EcommerceDash from '../views/dashboard/Ecommerce';



// Authentication
import Login from '../views/authentication/auth1/Login';
import Login2 from '../views/authentication/auth2/Login2';
import Register from '../views/authentication/auth1/Register';
import Register2 from '../views/authentication/auth2/Register2';
import ForgotPassword from '../views/authentication/auth1/ForgotPassword';
import ForgotPassword2 from '../views/authentication/auth2/ForgotPassword2';
import TwoSteps from '../views/authentication/auth1/TwoSteps';
import TwoSteps2 from '../views/authentication/auth2/TwoSteps2';
import Error from '../views/authentication/Error';
import SomeThingWentWrongError from '../views/authentication/SomeThingWentWrongError';
import Maintenance from '../views/authentication/Maintenance';

// Landing Page
import Landingpage from '../views/pages/landingpage/Landingpage';

// Frontend Pages
import Homepage from '../views/pages/frontend-pages/Homepage';
import About from '../views/pages/frontend-pages/About';
import Contact from '../views/pages/frontend-pages/Contact';
import Portfolio from '../views/pages/frontend-pages/Portfolio';
import PagePricing from '../views/pages/frontend-pages/Pricing';
import BlogPage from '../views/pages/frontend-pages/Blog';
import BlogPost from '../views/pages/frontend-pages/BlogPost';
import AttendanceDashboard from '../views/AttendanceViews/AttendanceDashboard';
import StudentHealthDetails from '../views/student-profile-views/StudentHealthDetails';
import DocumentsList from '../views/documents/DocumentsList';
import Vehicle from '../views/vehicle/Vehicle';
import Driver from '../views/driver/Driver';
import Fuel from '../views/fuel/Fuel';
import AverageStats from '../views/stats/AverageStats';
import Transport from '../views/Transport';
import GatePass from '../views/gate-pass/GatePass';
import Assign from '../views/hostel/Assign';
import Beds from '../views/hostel/Beds';
import Rooms from '../views/hostel/Rooms';
import Hostel from '../views/hostel/Hostel';
import AssignHostel from '../components/apps/userprofile/admission/student-profile/student-hostel-details/AssignHostel';
import AssignReport from '../views/hostel/AssignReport';
import TimeTableView from '../views/time-table/TimeTableView';
import TimeTable from '../views/time-table/TimeTable';
import Periods from '../views/time-table/Periods';
import StudentPromotion from '../views/promotion/StudentPromotion';
import PromotionHistory from '../views/promotion/PromotionHistory';
import Profile from '../views/profile/Profile';
import Details from '../views/details/Details';
import SectionChange from '../views/sectionChange/SectionChange';

const Router = [
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <FullLayout />
      </ProtectedRoute>
    ),

    errorElement: <SomeThingWentWrongError />,
    children: [
      { path: '/', element: <Navigate to="/all-tabs" /> },
      {
        path: '/all-tabs',
        element: <AllTabs />,
      },
      { path: '/dashboards/modern', exact: true, element: <ModernDash /> },
      {
        path: '/enquiry',
        exact: true,
        element: <AdmnEnquiry />,
      },
      {
        path: '/search/:seek',
        exact: true,
        element: <GlobalSearchView key={location.pathname} />,
      },
      {
        path: '/reception',
        exact: true,
        element: <Reception />,
      },

        {
        path: '/section-change',
        exact: true,
        element: <SectionChange />,
      },
      {
        path: '/add-student',
        exact: true,
        element: <AddStud />,
      },
      {
        path: '/admission-details/:id',
        exact: true,
        element: <AdmnDetails />,
      },
      {
        path: '/call-log',
        exact: true,
        element: <CallLg />,
      },
      {
        path: '/call-log/config',
        exact: true,
        element: <CallLgConfig />,
      },

       {
        path: '/hostel',
        exact: true,
        element: <Hostel />,
      },

       {
        path: '/student-hostel-assign/:sid/:eid',
        exact: true,
        element: <AssignHostel />,
      },

       {
        path: '/rooms/:id',
        exact: true,
        element: <Rooms />,
      },
       {
        path: '/beds/:id',
        exact: true,
        element: <Beds />,
      },
       {
        path: '/assign',
        exact: true,
        element: <Assign />,
      },
      {
        path: '/add-call-log',
        exact: true,
        element: <AddCalllg />,
      },

       {
        path: '/gate-pass',
        exact: true,
        element: <GatePass />,
      },
      {
        path: '/add-call-log/:id',
        exact: true,
        element: <AddCalllg />,
      },
      {
        path: '/visitor-log',
        exact: true,
        element: <VisLog />,
      },
      {
        path: '/visitor-log/config',
        exact: true,
        element: <VisLogConfig />,
      },
      {
        path: '/add-visitor',
        exact: true,
        element: <AddVis />,
      },
      {
        path: '/add-visitor/:id',
        exact: true,
        element: <AddVis />,
      },

      {
        path: '/complaint',
        exact: true,
        element: <Comp />,
      },
      {
        path: '/complaint-config',
        exact: true,
        element: <CompConfig />,
      },
      {
        path: '/add-complaint',
        exact: true,
        element: <AddComp />,
      },
      {
        path: '/add-complaint/:id',
        exact: true,
        element: <AddComp />,
      },

      {
        path: '/academic',
        exact: true,
        element: <Academic />,
      },

        {
        path: '/periods',
        exact: true,
        element: <Periods />,
      },

        {
        path: '/time-table-view/:id',
        exact: true,
        element: <TimeTableView />,
      },
        {
        path: '/time-table',
        exact: true,
        element: <TimeTable />,
      },
      {
        path: '/class-section',
        exact: true,
        element: <CS />,
      },
      {
        path: '/section',
        exact: true,
        element: <Sec />,
      },

      {
        path: '/subject',
        exact: true,
        element: <Sub />,
      },
      {
        path: '/assign-subject',
        exact: true,
        element: <AssignSub />,
      },
      {
        path: '/acadamic/class-schedule',
        exact: true,
        element: <ClassScheduleView />,
      },
      {
        path: '/profile',
        exact: true,
        element: <Profile />,
      },
      {
        path: '/acadamic/teachers-schedule',
        exact: true,
        element: <TeacherScheduleView />,
      },

              {
        path: '/promotion-history',
        exact: true,
        element: <PromotionHistory />,
      },
    

      //certificate view
      {
        path: '/certificate/:id?',
        exact: true,
        element: <TCDownload />,
      },
      {
        path: '/char/:id',
        exact: true,
        element: <CharacterView />,
      },
      {
        path: '/bona/:id',
        exact: true,
        element: <BonaView />,
      },

      // Testing
      {
        path: '/testing/',
        exact: true,
        element: <Testing />,
      },

      // Postal Record
      {
        path: '/select-branch-session',
        exact: true,
        element: <BranchAndSessionView />,
      },
      {
        path: '/postal-record',
        exact: true,
        element: <PostalRecordView />,
      },
      {
        path: '/postal-record-edit/:id',
        exact: true,
        element: <EditPostalRecordView />,
      },
      {
        path: '/postal-record-add',
        exact: true,
        element: <AddPostalRecordView />,
      },

      //exams
      {
        path: '/exams',
        exact: true,
        element: <Exams />,
      },
       {
        path: '/transport',
        exact: true,
        element: <Transport />,
      },
      {
        path: '/add-exam',
        exact: true,
        element: <AddExam />,
      },
      {
        path: '/add-exam/:id',
        exact: true,
        element: <AddExam />,
      },
      {
        path: '/detailed-exam-list/:id',
        exact: true,
        element: <DetailedExamListView />,
      },
      {
        path: '/marks-entry/:id',
        exact: true,
        element: <EnterMarks />,
      },
      {
        path: '/exam-list',
        exact: true,
        element: <ExamL />,
      },

      // Marks Card
      {
        path: '/marks-card',
        exact: true,
        element: <MarksCardPage />,
      },

       
      {
        path: '/marks-card/imported-student-list/:id',
        exact: true,
        element: <ImportedStudentsList />,
      },
      {
        path: '/marks-card/multiple-marks-sheet-download/:id',
        exact: true,
        element: <MultipleMarksSheetDownload />,
      },
      {
        path: '/marks-card/imported-student-list/print-marks-sheet/:id',
        exact: true,
        element: <PrintSingleMarksCard />,
      },

      // Employee
      {
        path: '/employee-list',
        exact: true,
        element: <EmployeeView />,
      },
      {
        path: '/employee-list/user-based-permission/:id',
        exact: true,
        element: <UserBasedPermissionView />,
      },
      {
        path: '/add-employee',
        exact: true,
        element: <AddEmployeeView />,
      },
      {
        path: '/edit-employee/:id',
        exact: true,
        element: <EditEmployeeView />,
      },

      // Department
      {
        path: '/department',
        exact: true,
        element: <DepartmentView />,
      },

      // Designation
      {
        path: '/designation',
        exact: true,
        element: <DesignationView />,
      },

      // Settings
      {
        path: '/settings',
        exact: true,
        element: <Settings />,
      },
      {
        path: '/settings/roles-and-permissions',
        exact: true,
        element: <RoleAndPermissionsView />,
      },
      {
        path: '/settings/session-settings',
        exact: true,
        element: <SessionSettingsView />,
      },

      // Admission
      {
        path: '/admission',
        exact: true,
        element: <Admission />,
      },
      // Change Roll No
      {
        path: '/admission/change-roll-no',
        exact: true,
        element: <ChangeRollNoView />,
      },
      {
        path: '/admission/students-list',
        exact: true,
        element: <StudentsListView />,
      },
      {
        path: '/admission/deactivated-students-list',
        exact: true,
        element: <DeactivatedStudentsListView />,
      },

      {
        path: '/admission/student-profile/basic-details/:sid?/:eid?',
        exact: true,
        element: <StudentProfileView />,
      },

       {
        path: '/assign-report',
        exact: true,
        element: <AssignReport />,
      },

       {
        path: '/admission/student-profile/health-details/:sid?/:eid?',
        exact: true,
        element: <StudentHealthDetails />,
      },
      {
        path: '/admission/student-profile/basic-details/student-branch-transfer/:sid?/:eid?',
        exact: true,
        element: <StudentBranchTransferView />,
      },
      {
        path: '/admission/student-profile/fees/:sid?/:eid?',
        exact: true,
        element: <StudentFeesView />,
      },
      {
        path: '/admission/student-profile/promotion-history/:sid?/:eid?',
        exact: true,
        element: <StudentPromotionHistoryView />,
      },
      {
        path: '/acadamic/promotion',
        exact: true,
        element: <StudentPromotion />,
      },
      {
        path: '/admission/student-profile/book-issue/:sid?/:eid?',
        exact: true,
        element: <StudentBookIssueView />,
      },
      {
        path: '/admission/student-profile/exam-results/:sid?/:eid?',
        exact: true,
        element: <StudentExamResultsView />,
      },
      {
        path: '/admission/student-profile/parent-information/:sid?/:eid?',
        exact: true,
        element: <StudentParentInformationView />,
      },
      {
        path: '/admission/student-profile/documents/:sid?/:eid?',
        exact: true,
        element: <StudentDocumentsView />,
      },
      {
        path: '/admission/student-profile/hostel-details/:sid?/:eid?',
        exact: true,
        element: <StudentHostelDetailsView />,
      },
      {
        path: '/admission/student-profile/transport-details/:sid?/:eid?',
        exact: true,
        element: <StudentTransportDetailsView />,
      },
      {
        path: '/admission/student-profile/prev-school/:sid?/:eid?',
        exact: true,
        element: <StudentPrevSchoolDetailsView />,
      },

      // Download Receit
      {
        path: '/admission/student-profile/download-receit/:sid/:pid',
        exact: true,
        element: <ReceitDownload />,
      },

      {
        path: '/admission/create-admission',
        exact: true,
        element: <CreateAdmissionView />,
      },

      {
        path: '/admission/multiple-import',
        exact: true,
        element: <MultipleImportView />,
      },

      {
        path: '/admission/category',
        exact: true,
        element: <CategoryView />,
      },
      {
        path: '/admission/language',
        exact: true,
        element: <MotherTongueView />,
      },

      // Branch
      {
        path: '/branch',
        exact: true,
        element: <BranchView />,
      },
      {
        path: '/branch/branch-list',
        exact: true,
        element: <BranchListView />,
      },
      {
        path: '/branch/create-branch',
        exact: true,
        element: <BranchCreateView />,
      },
      {
        path: '/branch/edit-branch/:id',
        exact: true,
        element: <BranchEditView />,
      },

      // Student Accounting
      {
        path: '/student-accounting',
        exact: true,
        element: <StudentAccountingView />,
      },
      {
        path: '/student-accounting/fees-allocation',
        exact: true,
        element: <FeesAllocationView />,
      },
      {
        path: '/student-accounting/custom-fees-allocation',
        exact: true,
        element: <CustomFeesAllocationView />,
      },
      {
        path: '/student-accounting/allocated-fees-list',
        exact: true,
        element: <CollectFeesListView />,
      },
      {
        path: '/student-accounting/collect-fees/:id',
        exact: true,
        element: <CollectFeesPageView />,
      },
      {
        path: '/student-accounting/fees-group',
        exact: true,
        element: <FeesGroupView />,
      },
      {
        path: '/student-accounting/add-fees-group',
        exact: true,
        element: <AddFeesGroupView />,
      },
      {
        path: '/student-accounting/edit-fees-group/:id',
        exact: true,
        element: <EditFeesGroupView />,
      },
      {
        path: '/student-accounting/edit-fees-type/add-fees-type/:id',
        exact: true,
        element: <EditFeesTypeView />,
      },
      {
        path: '/student-accounting/fees-type',
        exact: true,
        element: <FeesTypeView />,
      },

      // Office Accounting
      {
        path: '/office-accounting',
        exact: true,
        element: <OfficeAccountingView />,
      },
      {
        path: '/office-accounting/account',
        exact: true,
        element: <AccountView />,
      },

      {
        path: '/office-accounting/new-deposit',
        exact: true,
        element: <NewDepositView />,
      },
      {
        path: '/office-accounting/add-new-deposit',
        exact: true,
        element: <AddNewDepositView />,
      },
      {
        path: '/office-accounting/edit-new-deposit/:id',
        exact: true,
        element: <EditNewDepositView />,
      },

      {
        path: '/office-accounting/new-expense',
        exact: true,
        element: <NewExpenseView />,
      },
      {
        path: '/office-accounting/add-new-expense',
        exact: true,
        element: <AddNewExpenseView />,
      },
      {
        path: '/office-accounting/edit-new-expense/:id',
        exact: true,
        element: <EditNewExpenseView />,
      },

      {
        path: '/office-accounting/all-transaction',
        exact: true,
        element: <AllTransactionView />,
      },
      {
        path: '/office-accounting/voucher-head',
        exact: true,
        element: <VoucherHeadView />,
      },

      // Certificates

      {
        path: '/certificates',
        exact: true,
        element: <CertificatesView />,
      },
      {
        path: '/certificates/study-certificate',
        exact: true,
        element: <StudyCertificateView />,
      },
      {
        path: '/certificates/add-study-certificate',
        exact: true,
        element: <AddStudyCertificateView />,
      },
      {
        path: '/certificates/edit-study-certificate/:id',
        exact: true,
        element: <EditStudyCertificateView />,
      },

      {
        path: '/certificates/transfer-certificate',
        exact: true,
        element: <TransferCertificateView />,
      },
      {
        path: '/certificates/edit-transfer-certificate/:id',
        exact: true,
        element: <EditTransferCertificateView />,
      },
      {
        path: '/certificates/add-transfer-certificate',
        exact: true,
        element: <AddTransferCertificateView />,
      },

      {
        path: '/certificates/character-certificate',
        exact: true,
        element: <Character />,
      },
      {
        path: '/certificate/add-char',
        exact: true,
        element: <AddChar />,
      },
      {
        path: '/certificate/edit-char/:id',
        exact: true,
        element: <EditChar />,
      },

      {
        path: '/certificates/bonafide-certificate',
        exact: true,
        element: <Bonafide />,
      },
      {
        path: '/certificate/add-bona',
        exact: true,
        element: <AddBona />,
      },
      {
        path: '/certificate/edit-bona/:id',
        exact: true,
        element: <EditBona />,
      },

      // Events
      {
        path: '/events',
        exact: true,
        element: <EventView />,
      },
      {
        path: '/events/events-type',
        exact: true,
        element: <EventTypeView />,
      },
      {
        path: '/events/events-list',
        exact: true,
        element: <EventListView />,
      },
      {
        path: '/events/events-create',
        exact: true,
        element: <EventCreateView />,
      },
      {
        path: '/events/events-edit/:id',
        exact: true,
        element: <EventEditView />,
      },

      // Events
      {
        path: '/attendance',
        exact: true,
        element: <AttendanceView />,
      },

        {
        path: '/attendance-dashboard',
        exact: true,
        element: <AttendanceDashboard />,
      },
        {
        path: '/documents',
        exact: true,
        element: <DocumentsList />,
      },
       {
        path: '/vehicle',
        exact: true,
        element: <Vehicle />,
      },
       {
        path: '/driver',
        exact: true,
        element: <Driver />,
      },

             {
        path: '/fuel',
        exact: true,
        element: <Fuel />,
      },

        {
        path: '/average-stats',
        exact: true,
        element: <AverageStats />,
      },
      {
        path: '/attendance/student-attendance',
        exact: true,
        element: <StudentAttendanceView />,
      },
      {
        path: '/attendance/teacher-attendance',
        exact: true,
        element: <TeacherAttendanceView />,
      },

      {
        path: '/apps/reference-config',
        exact: true,
        element: <RefConfig />,
      },
      {
        path: '/apps/response-config',
        exact: true,
        element: <RespConfig />,
      },
      {
        path: '/dashboards/ecommerce',
        exact: true,
        element: <EcommerceDash />,
      },

      // Repoprts
      {
        path: '/reports',
        exact: true,
        element: <ReportsView />,
      },
      // Fees Reports
      {
        path: '/reports/fees-reports',
        exact: true,
        element: <FeesReportsView />,
      },
      {
        path: '/reports/fees-reports/fee-report',
        exact: true,
        element: <FeesReportsReportView />,
      },
      {
        path: '/reports/fees-reports/receit-report',
        exact: true,
        element: <ReceitReportView />,
      },
      {
        path: '/reports/fees-reports/fees-reverted-report',
        exact: true,
        element: <FeesRevertedReportsView />,
      },
      {
        path: '/reports/fees-reports/due-report',
        exact: true,
        element: <DueReportView />,
      },
      {
        path: '/reports/fees-reports/gap-report',
        exact: true,
        element: <GapReportView />,
      },

      // Attendance Reports
      {
        path: '/reports/attendance-reports',
        exact: true,
        element: <AttendanceReportsView />,
      },
      {
        path: '/reports/attendance-reports/overall-report',
        exact: true,
        element: <OverallAttendanceView />,
      },
      {
        path: '/reports/attendance-reports/day-wise-report',
        exact: true,
        element: <DayWiseAttendanceView />,
      },
      {
        path: '/reports/attendance-reports/month-and-day-wise-rep',
        exact: true,
        element: <MonthAdnDayWiseView />,
      },
      {
        path: '/reports/attendance-reports/visitor-log-report',
        exact: true,
        element: <VisitorLogView />,
      },
      {
        path: '/reports/attendance-reports/employee-attendance-re',
        exact: true,
        element: <EmployeeAttendanceReportView />,
      },
      {
        path: '/library',
        exact: true,
        element: <LibraryView />,
      },
      {
        path: '/library/book-category',
        exact: true,
        element: <BookCategoryView />,
      },
      {
        path: '/library/books',
        exact: true,
        element: <BooksView />,
      },
      {
        path: '/library/issue-book',
        exact: true,
        element: <BookIssueView />,
      },
      // Homework
      {
        path: '/home-work',
        exact: true,
        element: <HomeworkView />,
      },

      // Payroll
      {
        path: '/payroll',
        exact: true,
        element: <PayrollView />,
      },
      {
        path: '/payroll/payrolls',
        exact: true,
        element: <PayrollPageView />,
      },
      // Payslip
      {
        path: '/payroll/payslips',
        exact: true,
        element: <PaySlipPageView />,
      },



      
      // Payroll
      {
        path: '/overview',
        exact: true,
        element: <Overview />,
      },
      {
        path: 'topcardoverview',
        exact: true,
        element: <OverviewTopcardCards />,
      },
       {
        path: '/overall',
        exact: true,
        element: <OverAll/>,
      },
       {
        path: '/classwise',
        exact: true,
        element: <Classwise/>,
      },
        {
        path: '/branchwise',
        exact: true,
        element: <Branchwise/>,
      },
         {
        path: '/studentwise',
        exact: true,
        element: <StudentWise/>,
      },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
  {
    path: '/',
    element: <BlankLayout />,
    children: [
      { path: '/auth/404', element: <Error /> },
      { path: '/auth/login', element: <Login /> },
       {
        path: '/details',
      
        element: <Details />,
      },
      { path: '/auth/login2', element: <Login2 /> },
      { path: '/auth/register', element: <Register /> },
      { path: '/auth/register2', element: <Register2 /> },
      { path: '/auth/forgot-password', element: <ForgotPassword /> },
      { path: '/auth/forgot-password2', element: <ForgotPassword2 /> },
      { path: '/auth/two-steps', element: <TwoSteps /> },
      { path: '/auth/two-steps2', element: <TwoSteps2 /> },
      { path: '/auth/maintenance', element: <Maintenance /> },
      { path: '/landingpage', element: <Landingpage /> },
      { path: '/frontend-pages/homepage', element: <Homepage /> },
      { path: '/frontend-pages/about', element: <About /> },
      { path: '/frontend-pages/contact', element: <Contact /> },
      { path: '/frontend-pages/portfolio', element: <Portfolio /> },
      { path: '/frontend-pages/pricing', element: <PagePricing /> },
      { path: '/frontend-pages/blog', element: <BlogPage /> },
      { path: '/frontend-pages/blog/detail/:id', element: <BlogPost /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
];

const router = createBrowserRouter(Router);

export default router;
