import React, { lazy } from 'react';
import { Navigate, createBrowserRouter } from 'react-router';

import Loadable from '../layouts/full/shared/loadable/Loadable';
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
import CreateAdmissionView from '../views/CreateAdmissionView';
import MultipleImportView from '../views/MultipleImportView';
import BranchView from '../views/BranchViews/BranchView';
import BranchListView from '../views/BranchViews/BranchListView';
import BranchCreateView from '../views/BranchViews/BranchCreateView';
import BranchEditView from '../views/BranchViews/BranchEditView';
import CertificatesView from '../views/certificate-views/CertificatesView';
import StudyCertificateView from '../views/certificate-views/StudyCertificateView';
import TransferCertificateView from '../views/certificate-views/TransferCertificateView';
import StudentAccountingView from '../views/student-accounting-views/StudentAccountingView';
import FeesTypeView from '../views/student-accounting-views/FeesTypeView';
import StudentsListView from '../views/StudentsListView';
import StudentProfileView from '../views/student-profile-views/StudentProfileView';
import CategoryView from '../views/CategoryView';
import MotherTongueView from '../views/MotherTongueView';
import StudentFeesView from '../views/student-profile-views/StudentFeesView';
import StudentPromotionHistoryView from '../views/student-profile-views/StudentPromotionHistoryView';
import StudentBookIssueView from '../views/student-profile-views/StudentBookIssueView';
import StudentExamResultsView from '../views/student-profile-views/StudentExamResultsView';
import StudentParentInformationView from '../views/student-profile-views/StudentParentInformationView';
import StudentDocumentsView from '../views/student-profile-views/StudentDocumentsView';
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
import Academic from '../views/Academic';
import CS from '../views/apps/academic/CS';
import Sec from '../views/apps/academic/Sec';
import Sub from '../views/apps/academic/Sub';
import AssignSub from '../views/apps/academic/AssignSub';
import AddTransferCertificateView from '../views/certificate-views/AddTransferCertificateView';
import AddStudyCertificateView from '../views/certificate-views/AddStudyCertificateView';
import EventView from '../views/EventViews/EventView';
import EventListView from '../views/EventViews/EventListView';
import EventCreateView from '../views/EventViews/EventCreateView';
import EventEditView from '../views/EventViews/EventEditView';
import EventTypeView from '../views/EventViews/EventTypeView';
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
import Exams from '../components/apps/userprofile/exams/Exams';
import ExamL from '../views/apps/exam/ExamL';
import AddExam from '../components/apps/userprofile/exams/AddExam';
import EnterMarks from '../components/apps/userprofile/exams/EnterMarks';
import TCDownload from '../components/apps/userprofile/certificates/tc-certificate/TCDownload';
import BranchAndSessionView from '../views/authentication/BranchAndSessionView';
import ProtectedRoute from '../ProtectedRoute';
import GlobalSearchView from '../views/global-search-view/GlobalSearchView';
import ReportsView from '../views/reports-views/ReportsView';
import FeesReportsView from '../views/reports-views/FeesReportsView';
import FeesReportsReportView from '../views/reports-views/FeesReportsReportView';
import ReceitReportView from '../views/reports-views/ReceitReportView';
import DueReportView from '../views/reports-views/DueReportView';
import CharacterView from '../components/apps/userprofile/certificates/Character/CharacterView';
import BonaView from '../components/apps/userprofile/certificates/bonafide/BonaView';
import Character from '../components/apps/userprofile/certificates/Character/Character';
import AddChar from '../components/apps/userprofile/certificates/Character/AddChar';
import Bonafide from '../components/apps/userprofile/certificates/bonafide/Bonafide';
import AddBona from '../components/apps/userprofile/certificates/bonafide/AddBona';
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
import ReceitDownload from '../components/apps/userprofile/admission/student-profile/student-fees/collect-fees/collect-fees-components/ReceitDownload';
import UserBasedPermissionView from '../views/UserBasedPermissionView';
import GapReportView from '../views/reports-views/GapReportView';
import MarksCardPage from '../components/apps/userprofile/marks-card/MarksCardPage';
import ImportedStudentsList from '../components/apps/userprofile/marks-card/ImportedStudentsList';
import PrintSingleMarksCard from '../components/apps/userprofile/marks-card/PrintSingleMarksCard';
import MultipleMarksSheetDownload from '../components/apps/userprofile/marks-card/MultipleMarksSheetDownload';
import StudyCertificateDownload from '../components/apps/userprofile/certificates/study-certificate/StudyCertificateDownload';
import EditTransferCertificateView from '../views/certificate-views/EditTransferCertificateView';
import EditStudyCertificateView from '../views/certificate-views/EditStudyCertificateView';
import EditChar from '../components/apps/userprofile/certificates/Character/EditChar';
import EditBona from '../components/apps/userprofile/certificates/bonafide/EditBona';

/* ***Layouts**** */
const FullLayout = Loadable(lazy(() => import('../layouts/full/FullLayout')));
const BlankLayout = Loadable(lazy(() => import('../layouts/blank/BlankLayout')));

/* ****Pages***** */
const ModernDash = Loadable(lazy(() => import('../views/dashboard/Modern')));

const EcommerceDash = Loadable(lazy(() => import('../views/dashboard/Ecommerce')));

/* ****Apps***** */
const Chats = Loadable(lazy(() => import('../views/apps/chat/Chat')));
const Notes = Loadable(lazy(() => import('../views/apps/notes/Notes')));
const Calendar = Loadable(lazy(() => import('../views/apps/calendar/BigCalendar')));
const Email = Loadable(lazy(() => import('../views/apps/email/Email')));
// const Blog = Loadable(lazy(() => import('../views/apps/blog/Blog')));
// const BlogDetail = Loadable(lazy(() => import('../views/apps/blog/BlogPost')));
const Tickets = Loadable(lazy(() => import('../views/apps/tickets/Tickets')));
const Contacts = Loadable(lazy(() => import('../views/apps/contacts/Contacts')));
const Ecommerce = Loadable(lazy(() => import('../views/apps/eCommerce/Ecommerce')));
const EcommerceDetail = Loadable(lazy(() => import('../views/apps/eCommerce/EcommerceDetail')));
const EcommerceAddProduct = Loadable(
  lazy(() => import('../views/apps/eCommerce/EcommerceAddProduct')),
);
const EcommerceEditProduct = Loadable(
  lazy(() => import('../views/apps/eCommerce/EcommerceEditProduct')),
);
const EcomProductList = Loadable(lazy(() => import('../views/apps/eCommerce/EcomProductList')));
const EcomProductCheckout = Loadable(
  lazy(() => import('../views/apps/eCommerce/EcommerceCheckout')),
);
const UserProfile = Loadable(lazy(() => import('../views/apps/user-profile/UserProfile')));
const Followers = Loadable(lazy(() => import('../views/apps/user-profile/Followers')));
const Friends = Loadable(lazy(() => import('../views/apps/user-profile/Friends')));
const Gallery = Loadable(lazy(() => import('../views/apps/user-profile/Gallery')));
const InvoiceList = Loadable(lazy(() => import('../views/apps/invoice/List')));
const InvoiceCreate = Loadable(lazy(() => import('../views/apps/invoice/Create')));
const InvoiceDetail = Loadable(lazy(() => import('../views/apps/invoice/Detail')));
const InvoiceEdit = Loadable(lazy(() => import('../views/apps/invoice/Edit')));
const Kanban = Loadable(lazy(() => import('../views/apps/kanban/Kanban')));

// Pages
const RollbaseCASL = Loadable(lazy(() => import('../views/pages/rollbaseCASL/RollbaseCASL')));

const Pricing = Loadable(lazy(() => import('../views/pages/pricing/Pricing')));
const AccountSetting = Loadable(
  lazy(() => import('../views/pages/account-setting/AccountSetting')),
);
const Faq = Loadable(lazy(() => import('../views/pages/faq/Faq')));

// widget
const WidgetCards = Loadable(lazy(() => import('../views/widgets/cards/WidgetCards')));
const WidgetBanners = Loadable(lazy(() => import('../views/widgets/banners/WidgetBanners')));
const WidgetCharts = Loadable(lazy(() => import('../views/widgets/charts/WidgetCharts')));

// form elements
const MuiAutoComplete = Loadable(
  lazy(() => import('../views/forms/form-elements/MuiAutoComplete')),
);
const MuiButton = Loadable(lazy(() => import('../views/forms/form-elements/MuiButton')));
const MuiCheckbox = Loadable(lazy(() => import('../views/forms/form-elements/MuiCheckbox')));
const MuiRadio = Loadable(lazy(() => import('../views/forms/form-elements/MuiRadio')));
const MuiSlider = Loadable(lazy(() => import('../views/forms/form-elements/MuiSlider')));
const MuiDateTime = Loadable(lazy(() => import('../views/forms/form-elements/MuiDateTime')));
const MuiSwitch = Loadable(lazy(() => import('../views/forms/form-elements/MuiSwitch')));

// form layout
const FormLayouts = Loadable(lazy(() => import('../views/forms/FormLayouts')));
const FormCustom = Loadable(lazy(() => import('../views/forms/FormCustom')));
const FormWizard = Loadable(lazy(() => import('../views/forms/FormWizard')));
const FormValidation = Loadable(lazy(() => import('../views/forms/FormValidation')));
const TiptapEditor = Loadable(lazy(() => import('../views/forms/from-tiptap/TiptapEditor')));
const FormHorizontal = Loadable(lazy(() => import('../views/forms/FormHorizontal')));
const FormVertical = Loadable(lazy(() => import('../views/forms/FormVertical')));

// tables
const BasicTable = Loadable(lazy(() => import('../views/tables/BasicTable')));
const CollapsibleTable = Loadable(lazy(() => import('../views/tables/CollapsibleTable')));
const EnhancedTable = Loadable(lazy(() => import('../views/tables/EnhancedTable')));
const FixedHeaderTable = Loadable(lazy(() => import('../views/tables/FixedHeaderTable')));
const PaginationTable = Loadable(lazy(() => import('../views/tables/PaginationTable')));
const SearchTable = Loadable(lazy(() => import('../views/tables/SearchTable')));

//react tables
const ReactBasicTable = Loadable(lazy(() => import('../views/react-tables/basic/page')));
const ReactColumnVisibilityTable = Loadable(
  lazy(() => import('../views/react-tables/columnvisibility/page')),
);
const ReactDenseTable = Loadable(lazy(() => import('../views/react-tables/dense/page')));
const ReactDragDropTable = Loadable(lazy(() => import('../views/react-tables/drag-drop/page')));
const ReactEditableTable = Loadable(lazy(() => import('../views/react-tables/editable/page')));
const ReactEmptyTable = Loadable(lazy(() => import('../views/react-tables/empty/page')));
const ReactExpandingTable = Loadable(lazy(() => import('../views/react-tables/expanding/page')));
const ReactFilterTable = Loadable(lazy(() => import('../views/react-tables/filtering/page')));
const ReactPaginationTable = Loadable(lazy(() => import('../views/react-tables/pagination/page')));
const ReactRowSelectionTable = Loadable(
  lazy(() => import('../views/react-tables/row-selection/page')),
);
const ReactSortingTable = Loadable(lazy(() => import('../views/react-tables/sorting/page')));
const ReactStickyTable = Loadable(lazy(() => import('../views/react-tables/sticky/page')));

// chart
const LineChart = Loadable(lazy(() => import('../views/charts/LineChart')));
const GredientChart = Loadable(lazy(() => import('../views/charts/GredientChart')));
const DoughnutChart = Loadable(lazy(() => import('../views/charts/DoughnutChart')));
const AreaChart = Loadable(lazy(() => import('../views/charts/AreaChart')));
const ColumnChart = Loadable(lazy(() => import('../views/charts/ColumnChart')));
const CandlestickChart = Loadable(lazy(() => import('../views/charts/CandlestickChart')));
const RadialbarChart = Loadable(lazy(() => import('../views/charts/RadialbarChart')));

// ui
const MuiAlert = Loadable(lazy(() => import('../views/ui-components/MuiAlert')));
const MuiAccordion = Loadable(lazy(() => import('../views/ui-components/MuiAccordion')));
const MuiAvatar = Loadable(lazy(() => import('../views/ui-components/MuiAvatar')));
const MuiChip = Loadable(lazy(() => import('../views/ui-components/MuiChip')));
const MuiDialog = Loadable(lazy(() => import('../views/ui-components/MuiDialog')));
const MuiList = Loadable(lazy(() => import('../views/ui-components/MuiList')));
const MuiPopover = Loadable(lazy(() => import('../views/ui-components/MuiPopover')));
const MuiRating = Loadable(lazy(() => import('../views/ui-components/MuiRating')));
const MuiTabs = Loadable(lazy(() => import('../views/ui-components/MuiTabs')));
const MuiTooltip = Loadable(lazy(() => import('../views/ui-components/MuiTooltip')));
const MuiTransferList = Loadable(lazy(() => import('../views/ui-components/MuiTransferList')));
const MuiTypography = Loadable(lazy(() => import('../views/ui-components/MuiTypography')));

// authentication
const Login = Loadable(lazy(() => import('../views/authentication/auth1/Login')));
const Login2 = Loadable(lazy(() => import('../views/authentication/auth2/Login2')));
const Register = Loadable(lazy(() => import('../views/authentication/auth1/Register')));
const Register2 = Loadable(lazy(() => import('../views/authentication/auth2/Register2')));
const ForgotPassword = Loadable(lazy(() => import('../views/authentication/auth1/ForgotPassword')));
const ForgotPassword2 = Loadable(
  lazy(() => import('../views/authentication/auth2/ForgotPassword2')),
);
const TwoSteps = Loadable(lazy(() => import('../views/authentication/auth1/TwoSteps')));
const TwoSteps2 = Loadable(lazy(() => import('../views/authentication/auth2/TwoSteps2')));
const Error = Loadable(lazy(() => import('../views/authentication/Error')));
const Maintenance = Loadable(lazy(() => import('../views/authentication/Maintenance')));

// landingpage
const Landingpage = Loadable(lazy(() => import('../views/pages/landingpage/Landingpage')));

// front end pages
const Homepage = Loadable(lazy(() => import('../views/pages/frontend-pages/Homepage')));
const About = Loadable(lazy(() => import('../views/pages/frontend-pages/About')));
const Contact = Loadable(lazy(() => import('../views/pages/frontend-pages/Contact')));
const Portfolio = Loadable(lazy(() => import('../views/pages/frontend-pages/Portfolio')));
const PagePricing = Loadable(lazy(() => import('../views/pages/frontend-pages/Pricing')));
const BlogPage = Loadable(lazy(() => import('../views/pages/frontend-pages/Blog')));
const BlogPost = Loadable(lazy(() => import('../views/pages/frontend-pages/BlogPost')));

//mui charts
const BarCharts = Loadable(lazy(() => import('../views/muicharts/barcharts/page')));
const GaugeCharts = Loadable(lazy(() => import('../views/muicharts/gaugecharts/page')));
const AreaCharts = Loadable(lazy(() => import('../views/muicharts/linecharts/area/page')));
const LineCharts = Loadable(lazy(() => import('../views/muicharts/linecharts/line/page')));
const PieCharts = Loadable(lazy(() => import('../views/muicharts/piecharts/page')));
const ScatterCharts = Loadable(lazy(() => import('../views/muicharts/scattercharts/page')));
const SparklineCharts = Loadable(lazy(() => import('../views/muicharts/sparklinecharts/page')));

//mui tree
const SimpletreeCustomization = Loadable(
  lazy(() => import('../views/mui-trees/simpletree/simpletree-customization/page')),
);
const SimpletreeExpansion = Loadable(
  lazy(() => import('../views/mui-trees/simpletree/simpletree-expansion/page')),
);
const SimpletreeFocus = Loadable(
  lazy(() => import('../views/mui-trees/simpletree/simpletree-focus/page')),
);
const SimpletreeItems = Loadable(
  lazy(() => import('../views/mui-trees/simpletree/simpletree-items/page')),
);
const SimpletreeSelection = Loadable(
  lazy(() => import('../views/mui-trees/simpletree/simpletree-selection/page')),
);

const Router = [
  {
    path: '/',
    element: <FullLayout />,
    children: [
      { path: '/', element: <Navigate to="/all-tabs" /> },
      { path: '/all-tabs', element: <ProtectedRoute><AllTabs /> </ProtectedRoute> },
      { path: '/dashboards/modern', exact: true, element: <ModernDash /> },
      { path: '/enquiry', exact: true, element: <ProtectedRoute><AdmnEnquiry /></ProtectedRoute> },
      { path: '/search/:seek', exact: true, element: <ProtectedRoute><GlobalSearchView /></ProtectedRoute> },
      { path: '/reception', exact: true, element: <ProtectedRoute><Reception /></ProtectedRoute> },
      { path: '/add-student', exact: true, element: <ProtectedRoute><AddStud /></ProtectedRoute> },
      { path: '/admission-details/:id', exact: true, element: <ProtectedRoute><AdmnDetails /></ProtectedRoute> },
      { path: '/call-log', exact: true, element: <ProtectedRoute><CallLg /></ProtectedRoute> },
      { path: '/call-log/config', exact: true, element: <ProtectedRoute><CallLgConfig /></ProtectedRoute> },
      { path: '/add-call-log', exact: true, element: <ProtectedRoute><AddCalllg /></ProtectedRoute> },
      { path: '/add-call-log/:id', exact: true, element: <ProtectedRoute><AddCalllg /></ProtectedRoute> },
      { path: '/visitor-log', exact: true, element: <ProtectedRoute><VisLog /></ProtectedRoute> },
      { path: '/visitor-log/config', exact: true, element: <ProtectedRoute><VisLogConfig /></ProtectedRoute> },
      { path: '/add-visitor', exact: true, element: <ProtectedRoute><AddVis /></ProtectedRoute> },
      { path: '/add-visitor/:id', exact: true, element: <ProtectedRoute><AddVis /></ProtectedRoute> },


      { path: '/complaint', exact: true, element: <ProtectedRoute><Comp /></ProtectedRoute> },
      { path: '/complaint-config', exact: true, element: <ProtectedRoute><CompConfig /></ProtectedRoute> },
      { path: '/add-complaint', exact: true, element: <ProtectedRoute><AddComp /></ProtectedRoute> },
      { path: '/add-complaint/:id', exact: true, element: <ProtectedRoute><AddComp /></ProtectedRoute> },

      { path: '/academic', exact: true, element: <ProtectedRoute><Academic /></ProtectedRoute> },
      { path: '/class-section', exact: true, element: <ProtectedRoute><CS /></ProtectedRoute> },
      { path: '/section', exact: true, element: <ProtectedRoute><Sec /></ProtectedRoute> },

      { path: '/subject', exact: true, element: <ProtectedRoute><Sub /></ProtectedRoute> },
      { path: '/assign-subject', exact: true, element: <ProtectedRoute><AssignSub /></ProtectedRoute> },
      { path: '/acadamic/class-schedule', exact: true, element: <ProtectedRoute><ClassScheduleView /></ProtectedRoute> },
      { path: '/acadamic/teachers-schedule', exact: true, element: <ProtectedRoute><TeacherScheduleView /></ProtectedRoute> },
      { path: '/acadamic/promotion', exact: true, element: <ProtectedRoute><PromotionView /></ProtectedRoute> },

      //certificate view
      { path: '/certificate/:id?', exact: true, element: <ProtectedRoute><TCDownload /></ProtectedRoute> },
      { path: '/char/:id', exact: true, element: <ProtectedRoute><CharacterView /> </ProtectedRoute> },
      { path: '/bona/:id', exact: true, element: <ProtectedRoute> <BonaView /></ProtectedRoute> },

      // Testing
      { path: '/testing/', exact: true, element: <ProtectedRoute><StudyCertificateDownload /></ProtectedRoute> },

      // Postal Record
      { path: '/select-branch-session', exact: true, element: <ProtectedRoute><BranchAndSessionView /></ProtectedRoute> },
      { path: '/postal-record', exact: true, element: <ProtectedRoute><PostalRecordView /></ProtectedRoute> },
      { path: '/postal-record-edit/:id', exact: true, element: <ProtectedRoute><EditPostalRecordView /></ProtectedRoute> },
      { path: '/postal-record-add', exact: true, element: <ProtectedRoute><AddPostalRecordView /></ProtectedRoute> },

      //exams
      { path: '/exams', exact: true, element: <ProtectedRoute><Exams /></ProtectedRoute> },
      { path: '/add-exam', exact: true, element: <ProtectedRoute><AddExam /></ProtectedRoute> },
      { path: '/add-exam/:id', exact: true, element: <ProtectedRoute><AddExam /></ProtectedRoute> },
      { path: '/marks-entry/:id', exact: true, element: <ProtectedRoute><EnterMarks /></ProtectedRoute> },
      { path: '/exam-list', exact: true, element: <ProtectedRoute><ExamL /></ProtectedRoute> },

      // Marks Card 
      { path: '/marks-card', exact: true, element: <ProtectedRoute><MarksCardPage /></ProtectedRoute> },
      { path: '/marks-card/imported-student-list/:id', exact: true, element: <ProtectedRoute><ImportedStudentsList /></ProtectedRoute> },
      { path: '/marks-card/multiple-marks-sheet-download/:id', exact: true, element: <ProtectedRoute><MultipleMarksSheetDownload /></ProtectedRoute> },
      { path: '/marks-card/imported-student-list/print-marks-sheet/:id', exact: true, element: <ProtectedRoute><PrintSingleMarksCard /></ProtectedRoute> },

      // Employee
      { path: '/employee-list', exact: true, element: <ProtectedRoute><EmployeeView /></ProtectedRoute> },
      { path: '/employee-list/user-based-permission', exact: true, element: <ProtectedRoute><UserBasedPermissionView /></ProtectedRoute> },
      { path: '/add-employee', exact: true, element: <ProtectedRoute><AddEmployeeView /></ProtectedRoute> },
      { path: '/edit-employee/:id', exact: true, element: <ProtectedRoute><EditEmployeeView /></ProtectedRoute> },

      // Department
      { path: '/department', exact: true, element: <ProtectedRoute><DepartmentView /></ProtectedRoute> },

      // Designation
      { path: '/designation', exact: true, element: <ProtectedRoute><DesignationView /></ProtectedRoute> },

      // Settings
      { path: '/settings', exact: true, element: <ProtectedRoute><Settings /></ProtectedRoute> },
      { path: '/settings/roles-and-permissions', exact: true, element: <ProtectedRoute><RoleAndPermissionsView /></ProtectedRoute> },
      { path: '/settings/session-settings', exact: true, element: <ProtectedRoute><SessionSettingsView /></ProtectedRoute> },

      // Admission
      { path: '/admission', exact: true, element: <ProtectedRoute><Admission /></ProtectedRoute> },
      { path: '/admission/students-list', exact: true, element: <ProtectedRoute><StudentsListView /></ProtectedRoute> },

      { path: '/admission/student-profile/basic-details/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentProfileView /></ProtectedRoute> },
      { path: '/admission/student-profile/fees/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentFeesView /></ProtectedRoute> },
      { path: '/admission/student-profile/promotion-history/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentPromotionHistoryView /></ProtectedRoute> },
      { path: '/admission/student-profile/book-issue/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentBookIssueView /></ProtectedRoute> },
      { path: '/admission/student-profile/exam-results/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentExamResultsView /></ProtectedRoute> },
      { path: '/admission/student-profile/parent-information/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentParentInformationView /></ProtectedRoute> },
      { path: '/admission/student-profile/documents/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentDocumentsView /></ProtectedRoute> },
      { path: '/admission/student-profile/hostel-details/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentHostelDetailsView /></ProtectedRoute> },
      { path: '/admission/student-profile/transport-details/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentTransportDetailsView /></ProtectedRoute> },
      { path: '/admission/student-profile/prev-school/:sid?/:eid?', exact: true, element: <ProtectedRoute><StudentPrevSchoolDetailsView /></ProtectedRoute> },

      // Download Receit
      { path: '/admission/student-profile/download-receit/:sid/:pid', exact: true, element: <ProtectedRoute><ReceitDownload /></ProtectedRoute> },

      { path: '/admission/create-admission', exact: true, element: <ProtectedRoute><CreateAdmissionView /></ProtectedRoute> },

      { path: '/admission/multiple-import', exact: true, element: <ProtectedRoute><MultipleImportView /></ProtectedRoute> },

      { path: '/admission/category', exact: true, element: <ProtectedRoute><CategoryView /></ProtectedRoute> },
      { path: '/admission/language', exact: true, element: <ProtectedRoute><MotherTongueView /></ProtectedRoute> },

      // Branch
      { path: '/branch', exact: true, element: <ProtectedRoute><BranchView /></ProtectedRoute> },
      { path: '/branch/branch-list', exact: true, element: <ProtectedRoute><BranchListView /></ProtectedRoute> },
      { path: '/branch/create-branch', exact: true, element: <ProtectedRoute><BranchCreateView /></ProtectedRoute> },
      { path: '/branch/edit-branch/:id', exact: true, element: <ProtectedRoute><BranchEditView /></ProtectedRoute> },

      // Student Accounting
      { path: '/student-accounting', exact: true, element: <ProtectedRoute><StudentAccountingView /></ProtectedRoute> },
      { path: '/student-accounting/fees-allocation', exact: true, element: <ProtectedRoute><FeesAllocationView /></ProtectedRoute> },
      { path: '/student-accounting/custom-fees-allocation', exact: true, element: <ProtectedRoute><CustomFeesAllocationView /></ProtectedRoute> },
      { path: '/student-accounting/allocated-fees-list', exact: true, element: <ProtectedRoute><CollectFeesListView /></ProtectedRoute> },
      { path: '/student-accounting/collect-fees/:id', exact: true, element: <ProtectedRoute><CollectFeesPageView /></ProtectedRoute> },
      { path: '/student-accounting/fees-group', exact: true, element: <ProtectedRoute><FeesGroupView /></ProtectedRoute> },
      { path: '/student-accounting/add-fees-group', exact: true, element: <ProtectedRoute><AddFeesGroupView /></ProtectedRoute> },
      { path: '/student-accounting/edit-fees-group/:id', exact: true, element: <ProtectedRoute><EditFeesGroupView /></ProtectedRoute> },
      { path: '/student-accounting/edit-fees-type/add-fees-type/:id', exact: true, element: <ProtectedRoute><EditFeesTypeView /></ProtectedRoute> },
      { path: '/student-accounting/fees-type', exact: true, element: <ProtectedRoute><FeesTypeView /></ProtectedRoute> },


      // Office Accounting
      { path: '/office-accounting', exact: true, element: <ProtectedRoute><OfficeAccountingView /></ProtectedRoute> },
      { path: '/office-accounting/account', exact: true, element: <ProtectedRoute><AccountView /></ProtectedRoute> },

      { path: '/office-accounting/new-deposit', exact: true, element: <ProtectedRoute><NewDepositView /></ProtectedRoute> },
      { path: '/office-accounting/add-new-deposit', exact: true, element: <ProtectedRoute><AddNewDepositView /></ProtectedRoute> },
      { path: '/office-accounting/edit-new-deposit/:id', exact: true, element: <ProtectedRoute><EditNewDepositView /></ProtectedRoute> },

      { path: '/office-accounting/new-expense', exact: true, element: <ProtectedRoute><NewExpenseView /></ProtectedRoute> },
      { path: '/office-accounting/add-new-expense', exact: true, element: <ProtectedRoute><AddNewExpenseView /></ProtectedRoute> },
      { path: '/office-accounting/edit-new-expense/:id', exact: true, element: <ProtectedRoute><EditNewExpenseView /></ProtectedRoute> },

      { path: '/office-accounting/all-transaction', exact: true, element: <ProtectedRoute><AllTransactionView /></ProtectedRoute> },
      { path: '/office-accounting/voucher-head', exact: true, element: <ProtectedRoute><VoucherHeadView /></ProtectedRoute> },


      // Certificates

      { path: '/certificates', exact: true, element: <ProtectedRoute> <CertificatesView /></ProtectedRoute> },
      { path: '/certificates/study-certificate', exact: true, element: <ProtectedRoute><StudyCertificateView /></ProtectedRoute> },
      { path: '/certificates/add-study-certificate', exact: true, element: <ProtectedRoute><AddStudyCertificateView /></ProtectedRoute>, },
      { path: '/certificates/edit-study-certificate/:id', exact: true, element: <ProtectedRoute><EditStudyCertificateView /></ProtectedRoute>, },

      { path: '/certificates/transfer-certificate', exact: true, element: <ProtectedRoute><TransferCertificateView /></ProtectedRoute>, },
      { path: '/certificates/edit-transfer-certificate/:id', exact: true, element: <ProtectedRoute><EditTransferCertificateView /></ProtectedRoute>, },
      { path: '/certificates/add-transfer-certificate', exact: true, element: <ProtectedRoute><AddTransferCertificateView /></ProtectedRoute>, },

      { path: '/certificates/character-certificate', exact: true, element: <Character /> },
      { path: '/certificate/add-char', exact: true, element: <AddChar /> },
      { path: '/certificate/edit-char/:id', exact: true, element: <EditChar /> },

      { path: '/certificates/bonafide-certificate', exact: true, element: <Bonafide /> },
      { path: '/certificate/add-bona', exact: true, element: <AddBona /> },
      { path: '/certificate/edit-bona/:id', exact: true, element: <EditBona /> },

      // Events
      { path: '/events', exact: true, element: <ProtectedRoute><EventView /></ProtectedRoute> },
      { path: '/events/events-type', exact: true, element: <ProtectedRoute><EventTypeView /></ProtectedRoute> },
      { path: '/events/events-list', exact: true, element: <ProtectedRoute><EventListView /></ProtectedRoute> },
      { path: '/events/events-create', exact: true, element: <ProtectedRoute><EventCreateView /></ProtectedRoute> },
      { path: '/events/events-edit/:id', exact: true, element: <ProtectedRoute><EventEditView /></ProtectedRoute> },

      // Events
      { path: '/attendance', exact: true, element: <ProtectedRoute><AttendanceView /></ProtectedRoute> },
      { path: '/attendance/student-attendance', exact: true, element: <ProtectedRoute><StudentAttendanceView /></ProtectedRoute> },
      { path: '/attendance/teacher-attendance', exact: true, element: <ProtectedRoute><TeacherAttendanceView /></ProtectedRoute> },

      { path: '/apps/reference-config', exact: true, element: <ProtectedRoute><RefConfig /></ProtectedRoute> },
      { path: '/apps/response-config', exact: true, element: <ProtectedRoute><RespConfig /></ProtectedRoute> },
      { path: '/dashboards/ecommerce', exact: true, element: <ProtectedRoute><EcommerceDash /></ProtectedRoute> },

      // Repoprts
      { path: '/reports', exact: true, element: <ReportsView /> },
      // Fees Reports
      { path: '/reports/fees-reports', exact: true, element: <FeesReportsView /> },
      { path: '/reports/fees-reports/fee-report', exact: true, element: <FeesReportsReportView /> },
      { path: '/reports/fees-reports/receit-report', exact: true, element: <ReceitReportView /> },
      { path: '/reports/fees-reports/due-report', exact: true, element: <DueReportView /> },
      { path: '/reports/fees-reports/gap-report', exact: true, element: <GapReportView /> },

      // Attendance Reports
      { path: '/reports/attendance-reports', exact: true, element: <AttendanceReportsView /> },
      { path: '/reports/attendance-reports/overall-report', exact: true, element: <OverallAttendanceView /> },
      { path: '/reports/attendance-reports/day-wise-report', exact: true, element: <DayWiseAttendanceView /> },
      { path: '/reports/attendance-reports/month-and-day-wise-report', exact: true, element: <MonthAdnDayWiseView /> },
      { path: '/reports/attendance-reports/visitor-log-report', exact: true, element: <VisitorLogView /> },


      { path: '/apps/chats', element: <Chats /> },
      { path: '/apps/notes', element: <Notes /> },
      { path: '/apps/calendar', element: <Calendar /> },
      { path: '/apps/email', element: <Email /> },
      { path: '/apps/tickets', element: <Tickets /> },
      { path: '/apps/contacts', element: <Contacts /> },
      { path: '/apps/ecommerce/shop', element: <Ecommerce /> },
      { path: '/apps/ecommerce/eco-product-list', element: <EcomProductList /> },
      { path: '/apps/ecommerce/eco-checkout', element: <EcomProductCheckout /> },
      { path: '/apps/ecommerce/add-product', element: <EcommerceAddProduct /> },
      { path: '/apps/ecommerce/edit-product', element: <EcommerceEditProduct /> },
      { path: '/apps/ecommerce/detail/:id', element: <EcommerceDetail /> },
      { path: '/apps/kanban', element: <Kanban /> },
      { path: '/apps/invoice/list', element: <InvoiceList /> },
      { path: '/apps/invoice/create', element: <InvoiceCreate /> },
      { path: '/apps/invoice/detail/:id', element: <InvoiceDetail /> },
      { path: '/apps/invoice/edit/:id', element: <InvoiceEdit /> },
      { path: '/apps/followers', element: <Followers /> },
      { path: '/apps/friends', element: <Friends /> },
      { path: '/apps/gallery', element: <Gallery /> },
      { path: '/user-profile', element: <UserProfile /> },
      { path: '/pages/casl', element: <RollbaseCASL /> },

      { path: '/pages/pricing', element: <Pricing /> },
      { path: '/pages/account-settings', element: <AccountSetting /> },
      { path: '/pages/faq', element: <Faq /> },
      { path: '/forms/form-elements/autocomplete', element: <MuiAutoComplete /> },
      { path: '/forms/form-elements/button', element: <MuiButton /> },
      { path: '/forms/form-elements/checkbox', element: <MuiCheckbox /> },
      { path: '/forms/form-elements/radio', element: <MuiRadio /> },
      { path: '/forms/form-elements/slider', element: <MuiSlider /> },
      { path: '/forms/form-elements/date-time', element: <MuiDateTime /> },
      { path: '/forms/form-elements/date-range', element: <MuiDateTime /> },
      { path: '/forms/form-elements/switch', element: <MuiSwitch /> },
      { path: '/forms/form-elements/switch', element: <MuiSwitch /> },
      { path: '/forms/form-tiptap', element: <TiptapEditor /> },
      { path: '/forms/form-layouts', element: <FormLayouts /> },
      { path: '/forms/form-horizontal', element: <FormHorizontal /> },
      { path: '/forms/form-vertical', element: <FormVertical /> },
      { path: '/forms/form-custom', element: <FormCustom /> },
      { path: '/forms/form-wizard', element: <FormWizard /> },
      { path: '/forms/form-validation', element: <FormValidation /> },
      { path: '/tables/basic', element: <BasicTable /> },
      { path: '/tables/collapsible', element: <CollapsibleTable /> },
      { path: '/tables/enhanced', element: <EnhancedTable /> },
      { path: '/tables/fixed-header', element: <FixedHeaderTable /> },
      { path: '/tables/pagination', element: <PaginationTable /> },
      { path: '/tables/search', element: <SearchTable /> },
      { path: '/charts/line-chart', element: <LineChart /> },
      { path: '/charts/gredient-chart', element: <GredientChart /> },
      { path: '/charts/doughnut-pie-chart', element: <DoughnutChart /> },
      { path: '/charts/area-chart', element: <AreaChart /> },
      { path: '/charts/column-chart', element: <ColumnChart /> },
      { path: '/charts/candlestick-chart', element: <CandlestickChart /> },
      { path: '/charts/radialbar-chart', element: <RadialbarChart /> },
      { path: '/ui-components/alert', element: <MuiAlert /> },
      { path: '/ui-components/accordion', element: <MuiAccordion /> },
      { path: '/ui-components/avatar', element: <MuiAvatar /> },
      { path: '/ui-components/chip', element: <MuiChip /> },
      { path: '/ui-components/dialog', element: <MuiDialog /> },
      { path: '/ui-components/list', element: <MuiList /> },
      { path: '/ui-components/popover', element: <MuiPopover /> },
      { path: '/ui-components/rating', element: <MuiRating /> },
      { path: '/ui-components/tabs', element: <MuiTabs /> },
      { path: '/ui-components/tooltip', element: <MuiTooltip /> },
      { path: '/ui-components/transfer-list', element: <MuiTransferList /> },
      { path: '/ui-components/typography', element: <MuiTypography /> },
      { path: '/widgets/cards', element: <WidgetCards /> },
      { path: '/widgets/banners', element: <WidgetBanners /> },
      { path: '/widgets/charts', element: <WidgetCharts /> },
      { path: '/react-tables/basic', element: <ReactBasicTable /> },
      { path: '/react-tables/column-visiblity', element: <ReactColumnVisibilityTable /> },
      { path: '/react-tables/drag-drop', element: <ReactDragDropTable /> },
      { path: '/react-tables/dense', element: <ReactDenseTable /> },
      { path: '/react-tables/editable', element: <ReactEditableTable /> },
      { path: '/react-tables/empty', element: <ReactEmptyTable /> },
      { path: '/react-tables/expanding', element: <ReactExpandingTable /> },
      { path: '/react-tables/filter', element: <ReactFilterTable /> },
      { path: '/react-tables/pagination', element: <ReactPaginationTable /> },
      { path: '/react-tables/row-selection', element: <ReactRowSelectionTable /> },
      { path: '/react-tables/sorting', element: <ReactSortingTable /> },
      { path: '/react-tables/sticky', element: <ReactStickyTable /> },

      { path: '/muicharts/barcharts', element: <BarCharts /> },
      { path: '/muicharts/gaugecharts', element: <GaugeCharts /> },
      { path: '/muicharts/linecharts/area', element: <AreaCharts /> },
      { path: '/muicharts/linecharts/line', element: <LineCharts /> },
      { path: '/muicharts/piecharts', element: <PieCharts /> },
      { path: '/muicharts/scattercharts', element: <ScatterCharts /> },
      { path: '/muicharts/sparklinecharts', element: <SparklineCharts /> },

      {
        path: '/mui-trees/simpletree/simpletree-customization',
        element: <SimpletreeCustomization />,
      },
      { path: '/mui-trees/simpletree/simpletree-expansion', element: <SimpletreeExpansion /> },
      { path: '/mui-trees/simpletree/simpletree-focus', element: <SimpletreeFocus /> },
      { path: '/mui-trees/simpletree/simpletree-items', element: <SimpletreeItems /> },
      { path: '/mui-trees/simpletree/simpletree-selection', element: <SimpletreeSelection /> },

      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
  {
    path: '/',
    element: <BlankLayout />,
    children: [
      { path: '/auth/404', element: <Error /> },
      { path: '/auth/login', element: <Login /> },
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
