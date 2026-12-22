
import { Routes, Route, Link } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import RoleBasedRoute from "./components/auth/RoleBasedRoute";

import AdminDashboard from "./pages/dashboards/AdminDashboard";
import AdminOverview from "./pages/dashboards/AdminOverview";
import ServiceManagement from "./pages/dashboards/ServiceManagement";
import SettingsPage from "./pages/dashboards/SettingsPage";
import ReportAnalysis from "./pages/dashboards/ReportAnalysis";
import StudentDashboard from "./pages/dashboards/StudentDashboard";
import FacultyDashboard from "./pages/dashboards/FacultyDashboard";
import ParentDashboard from "./pages/dashboards/ParentDashboard";
import ApplicationReview from "./pages/dashboards/ApplicationReview";

const studentResources = [
  {
    label: "Profiles",
    endpoint: "/students/profiles/",
    columns: [
      { key: "admission_number", label: "Admission" },
      { key: "auth_user_id", label: "Auth User" },
      { key: "phone", label: "Phone" },
      { key: "gender", label: "Gender" },
      { key: "city", label: "City" },
    ],
  },
  {
    label: "Enrollments",
    endpoint: "/students/enrollments/",
    columns: [
      { key: "academic_year", label: "Academic Year" },
      { key: "semester", label: "Semester" },
      { key: "enrollment_date", label: "Enrollment Date" },
      { key: "status", label: "Status" },
    ],
  },
  {
    label: "Academic Records",
    endpoint: "/students/academic-records/",
    columns: [
      { key: "course_code", label: "Course" },
      { key: "course_name", label: "Course Name" },
      { key: "grade", label: "Grade" },
      { key: "grade_points", label: "Grade Points" },
    ],
  },
  {
    label: "Documents",
    endpoint: "/students/documents/",
    columns: [
      { key: "title", label: "Title" },
      { key: "document_type", label: "Type" },
      { key: "status", label: "Status" },
      { key: "file_url", label: "File URL" },
    ],
  },
  {
    label: "Course Registrations",
    endpoint: "/students/course-registrations/",
    crud: true,
    columns: [
      { key: "student_auth_user_id", label: "Student Auth User" },
      { key: "student_admission_number", label: "Admission Number" },
      { key: "course_code", label: "Course" },
      { key: "course_name", label: "Course Name" },
      { key: "academic_year", label: "Academic Year" },
      { key: "semester", label: "Semester" },
      { key: "status", label: "Status" },
    ],
    fields: [
      {
        key: "student",
        label: "Student",
        type: "select",
        required: true,
        optionsEndpoint: "/students/profiles/",
        optionValueKey: "id",
        optionLabelKey: "admission_number",
        optionSecondaryKey: "auth_user_id",
        optionsLookupEndpoint: "/auth/users/",
        optionsLookupKey: "id",
        optionsLookupMatchKey: "auth_user_id",
        optionsLookupLabelKey: "full_name",
        optionsLookupSecondaryKey: "email",
        optionsLookupRole: "STUDENT",
      },
      {
        key: "course",
        label: "Course",
        type: "select",
        required: true,
        optionsEndpoint: "/students/courses/?is_active=true",
        optionValueKey: "id",
        optionLabelKey: "name",
        optionSecondaryKey: "code",
      },
      {
        key: "academic_year",
        label: "Academic Year",
        required: true,
        placeholder: "2026-2027",
      },
      {
        key: "semester",
        label: "Semester",
        type: "number",
        required: true,
        defaultValue: 1,
      },
      {
        key: "status",
        label: "Status",
        type: "select",
        required: true,
        defaultValue: "ACTIVE",
        options: [
          { value: "ACTIVE", label: "Active" },
          { value: "COMPLETED", label: "Completed" },
          { value: "DROPPED", label: "Dropped" },
        ],
      },
    ],
  },
];

const facultyResources = [
  {
    label: "Profiles",
    endpoint: "/faculty/profiles/",
    crud: true,
    columns: [
      { key: "auth_user_id", label: "Account ID" },
      { key: "employee_number", label: "Employee" },
      { key: "department", label: "Department" },
      { key: "designation", label: "Designation" },
      { key: "status", label: "Status" },
    ],
    fields: [
      {
        key: "auth_user_id",
        label: "Faculty Account",
        type: "select",
        required: true,
        optionsEndpoint: "/auth/users/",
        optionValueKey: "id",
        optionLabelKey: "full_name",
        optionSecondaryKey: "email",
        optionsRole: "FACULTY",
      },
      {
        key: "employee_number",
        label: "Employee Number",
        required: true,
      },
      {
        key: "department",
        label: "Department",
        type: "select",
        required: true,
        optionsEndpoint: "/faculty/departments/",
        optionValueKey: "id",
        optionLabelKey: "name",
        optionSecondaryKey: "code",
      },
      { key: "designation", label: "Designation", required: true },
      { key: "specialization", label: "Specialization" },
      { key: "phone", label: "Phone" },
      { key: "office_location", label: "Office Location" },
      { key: "joining_date", label: "Joining Date", type: "date" },
      {
        key: "status",
        label: "Status",
        type: "select",
        required: true,
        defaultValue: "ACTIVE",
        options: [
          { value: "ACTIVE", label: "Active" },
          { value: "ON_LEAVE", label: "On Leave" },
          { value: "INACTIVE", label: "Inactive" },
        ],
      },
    ],
  },
  {
    label: "Departments",
    endpoint: "/faculty/departments/",
    crud: true,
    columns: [
      { key: "name", label: "Name" },
      { key: "code", label: "Code" },
      { key: "is_active", label: "Active" },
    ],
    fields: [
      { key: "name", label: "Department Name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "description", label: "Description", type: "textarea" },
      {
        key: "is_active",
        label: "Active",
        type: "checkbox",
        defaultValue: true,
      },
    ],
  },
  {
    label: "Teaching Assignments",
    endpoint: "/faculty/assignments/",
    crud: true,
    columns: [
      { key: "faculty", label: "Faculty Profile" },
      { key: "course_code", label: "Course" },
      { key: "course_name", label: "Course Name" },
      { key: "academic_year", label: "Academic Year" },
      { key: "semester", label: "Semester" },
      { key: "section", label: "Section" },
      { key: "status", label: "Status" },
    ],
    fields: [
      {
        key: "faculty",
        label: "Faculty",
        type: "select",
        required: true,
        optionsEndpoint: "/faculty/profiles/",
        optionValueKey: "id",
        optionLabelKey: "employee_number",
        optionsLookupEndpoint: "/auth/users/",
        optionsLookupKey: "id",
        optionsLookupMatchKey: "auth_user_id",
        optionsLookupLabelKey: "full_name",
        optionsLookupSecondaryKey: "email",
        optionsLookupRole: "FACULTY",
        optionsEmptyText:
          "No faculty profiles found. Add one in Faculty > Profiles first.",
      },
      {
        key: "course_code",
        label: "Course",
        type: "select",
        required: true,
        optionsEndpoint: "/students/courses/?is_active=true",
        optionValueKey: "code",
        optionLabelKey: "name",
        optionSecondaryKey: "code",
        syncField: "course_name",
        syncOptionKey: "name",
      },
      {
        key: "course_name",
        label: "Course Name",
        required: true,
        readOnly: true,
      },
      {
        key: "academic_year",
        label: "Academic Year",
        required: true,
        placeholder: "2026-2027",
      },
      {
        key: "semester",
        label: "Semester",
        type: "number",
        required: true,
        defaultValue: 1,
      },
      { key: "section", label: "Section" },
      {
        key: "schedule",
        label: "Schedule",
        helpText: "For example: Mon/Wed 10:00–11:00",
      },
      {
        key: "status",
        label: "Status",
        type: "select",
        required: true,
        defaultValue: "ACTIVE",
        options: [
          { value: "ACTIVE", label: "Active" },
          { value: "COMPLETED", label: "Completed" },
          { value: "CANCELLED", label: "Cancelled" },
        ],
      },
    ],
  },
];

const parentResources = [
  {
    label: "Profiles",
    endpoint: "/parents/profiles/",
    columns: [
      { key: "auth_user_id", label: "Auth User" },
      { key: "phone", label: "Phone" },
      { key: "occupation", label: "Occupation" },
      { key: "status", label: "Status" },
    ],
  },
  {
    label: "Student Relationships",
    endpoint: "/parents/relationships/",
    columns: [
      { key: "student_auth_user_id", label: "Student" },
      { key: "relationship_type", label: "Relationship" },
      { key: "is_primary", label: "Primary" },
      { key: "status", label: "Status" },
    ],
  },
];

const operationsResources = [
  {
    label: "Attendance",
    endpoint: "/operations/attendance/",
    crud: true,
    columns: [
      { key: "student_auth_user_id", label: "Student" },
      { key: "course_code", label: "Course" },
      { key: "attendance_date", label: "Date" },
      { key: "status", label: "Status" },
    ],
    fields: [
      {
        key: "student_auth_user_id",
        label: "Student Auth User ID",
        required: true,
      },
      { key: "course_code", label: "Course Code", required: true },
      { key: "attendance_date", label: "Date", type: "date", required: true },
      {
        key: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "PRESENT", label: "Present" },
          { value: "ABSENT", label: "Absent" },
          { value: "LATE", label: "Late" },
          { value: "EXCUSED", label: "Excused" },
        ],
      },
      { key: "remarks", label: "Remarks", type: "textarea" },
    ],
  },
  {
    label: "Fees",
    endpoint: "/operations/fees/",
    crud: true,
    columns: [
      { key: "student_auth_user_id", label: "Student" },
      { key: "course_code", label: "Course" },
      { key: "fee_type", label: "Fee Type" },
      { key: "amount", label: "Amount" },
      { key: "due_date", label: "Due Date" },
      { key: "status", label: "Status" },
    ],
    fields: [
      {
        key: "student_auth_user_id",
        label: "Student Auth User ID",
        required: true,
      },
      {
        key: "course_code",
        label: "Course Code",
        type: "select",
        optionsEndpoint: "/students/courses/?is_active=true",
        optionValueKey: "code",
        optionLabelKey: "name",
        optionSecondaryKey: "code",
      },
      { key: "fee_type", label: "Fee Type", required: true },
      {
        key: "amount",
        label: "Amount",
        type: "number",
        step: "0.01",
        required: true,
      },
      { key: "due_date", label: "Due Date", type: "date", required: true },
      { key: "paid_date", label: "Paid Date", type: "date" },
      {
        key: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "PENDING", label: "Pending" },
          { value: "PAID", label: "Paid" },
          { value: "OVERDUE", label: "Overdue" },
          { value: "CANCELLED", label: "Cancelled" },
        ],
      },
      {
        key: "transaction_reference",
        label: "Transaction Reference",
      },
    ],
  },
  {
    label: "Examinations",
    endpoint: "/operations/examinations/",
    crud: true,
    columns: [
      { key: "student_auth_user_id", label: "Student" },
      { key: "course_code", label: "Course" },
      { key: "exam_name", label: "Exam" },
      { key: "exam_date", label: "Date" },
      { key: "status", label: "Status" },
    ],
    fields: [
      {
        key: "student_auth_user_id",
        label: "Student Auth User ID",
        required: true,
      },
      { key: "course_code", label: "Course Code", required: true },
      { key: "exam_name", label: "Exam Name", required: true },
      { key: "exam_date", label: "Exam Date", type: "date", required: true },
      {
        key: "max_marks",
        label: "Maximum Marks",
        type: "number",
        step: "0.01",
        required: true,
      },
      {
        key: "obtained_marks",
        label: "Obtained Marks",
        type: "number",
        step: "0.01",
      },
      {
        key: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "SCHEDULED", label: "Scheduled" },
          { value: "COMPLETED", label: "Completed" },
          { value: "CANCELLED", label: "Cancelled" },
        ],
      },
    ],
  },
  {
    label: "Notifications",
    endpoint: "/operations/notifications/",
    crud: true,
    columns: [
      { key: "title", label: "Title" },
      { key: "audience", label: "Audience" },
      { key: "is_read", label: "Read" },
      { key: "created_at", label: "Created" },
    ],
    fields: [
      {
        key: "recipient_auth_user_id",
        label: "Recipient Auth User ID",
        helpText: "Leave blank to send to the selected audience.",
      },
      {
        key: "audience",
        label: "Audience",
        type: "select",
        required: true,
        options: [
          { value: "ALL", label: "Everyone" },
          { value: "STUDENT", label: "Students" },
          { value: "FACULTY", label: "Faculty" },
          { value: "PARENT", label: "Parents" },
          { value: "ADMIN", label: "Administrators" },
        ],
      },
      { key: "title", label: "Title", required: true },
      { key: "message", label: "Message", type: "textarea", required: true },
      { key: "is_read", label: "Read", type: "checkbox" },
      {
        key: "send_email",
        label: "Send Email",
        type: "checkbox",
        defaultValue: true,
      },
    ],
  },
];

const academicResources = [
  {
    label: "Departments",
    endpoint: "/students/departments/",
    crud: true,
    columns: [
      { key: "name", label: "Department" },
      { key: "code", label: "Code" },
      { key: "is_active", label: "Active" },
    ],
    fields: [
      { key: "name", label: "Department Name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "description", label: "Description", type: "textarea" },
      {
        key: "is_active",
        label: "Active",
        type: "checkbox",
        defaultValue: true,
      },
    ],
  },
  {
    label: "Courses",
    endpoint: "/students/courses/",
    crud: true,
    columns: [
      { key: "name", label: "Course" },
      { key: "code", label: "Code" },
      { key: "department", label: "Department" },
      { key: "credits", label: "Credits" },
      { key: "semester", label: "Semester" },
      { key: "is_active", label: "Active" },
    ],
    fields: [
      { key: "name", label: "Course Name", required: true },
      { key: "code", label: "Course Code", required: true },
      {
        key: "department",
        label: "Department ID",
        type: "select",
        required: true,
        optionsEndpoint: "/students/departments/",
        optionValueKey: "id",
        optionLabelKey: "name",
        optionSecondaryKey: "code",
      },
      { key: "description", label: "Description", type: "textarea" },
      {
        key: "credits",
        label: "Credits",
        type: "number",
        required: true,
        defaultValue: 3,
      },
      {
        key: "semester",
        label: "Semester",
        type: "number",
        required: true,
        defaultValue: 1,
      },
      {
        key: "is_active",
        label: "Active",
        type: "checkbox",
        defaultValue: true,
      },
    ],
  },
  {
    label: "Programs",
    endpoint: "/students/programs/",
    crud: true,
    columns: [
      { key: "name", label: "Program" },
      { key: "code", label: "Code" },
      { key: "department", label: "Department ID" },
      { key: "degree_type", label: "Degree" },
      { key: "duration_years", label: "Duration (years)" },
      { key: "is_active", label: "Active" },
    ],
    fields: [
      { key: "name", label: "Program Name", required: true },
      { key: "code", label: "Program Code", required: true },
      {
        key: "department",
        label: "Department ID",
        type: "select",
        required: true,
        optionsEndpoint: "/students/departments/",
        optionValueKey: "id",
        optionLabelKey: "name",
        optionSecondaryKey: "code",
      },
      {
        key: "degree_type",
        label: "Degree Type",
        type: "select",
        required: true,
        options: [
          { value: "DIPLOMA", label: "Diploma" },
          { value: "UG", label: "Undergraduate" },
          { value: "PG", label: "Postgraduate" },
          { value: "PHD", label: "Doctoral" },
        ],
      },
      {
        key: "duration_years",
        label: "Duration (years)",
        type: "number",
        required: true,
        defaultValue: 4,
      },
      {
        key: "is_active",
        label: "Active",
        type: "checkbox",
        defaultValue: true,
      },
    ],
  },
];

const userResources = [
  {
    label: "Users",
    endpoint: "/auth/users/",
    crud: true,
    columns: [
      { key: "full_name", label: "Full Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "role", label: "Role" },
      { key: "status", label: "Status" },
      { key: "is_active", label: "Active" },
    ],
    fields: [
      { key: "full_name", label: "Full Name", required: true },
      { key: "email", label: "Email", type: "email", required: true },
      { key: "phone", label: "Phone" },
      {
        key: "password",
        label: "Password",
        type: "password",
        requiredOnCreate: true,
        helpText: "Minimum 8 characters. Leave blank when editing.",
      },
      {
        key: "role",
        label: "Role",
        type: "select",
        required: true,
        options: [
          { value: "STUDENT", label: "Student" },
          { value: "FACULTY", label: "Faculty" },
          { value: "PARENT", label: "Parent" },
          { value: "ADMIN", label: "Admin" },
        ],
      },
      {
        key: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "PENDING", label: "Pending" },
          { value: "APPROVED", label: "Approved" },
          { value: "REJECTED", label: "Rejected" },
          { value: "SUSPENDED", label: "Suspended" },
        ],
      },
      {
        key: "is_active",
        label: "Active",
        type: "checkbox",
        defaultValue: true,
      },
    ],
  },
];

function DashboardPlaceholder({ title }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="rounded-2xl bg-white p-10 text-center shadow">
        <h1 className="mb-3 text-3xl font-bold text-[#0B1F3A]">
          {title}
        </h1>
        <p className="text-slate-500">
          Your UNIVERA dashboard will be designed here.
        </p>
        <Link
          to="/settings"
          className="mt-5 inline-block rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white"
        >
          Profile Settings
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Authenticated routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/settings" element={<SettingsPage />} />
        
        {/* Super Admin */}
        <Route element={<RoleBasedRoute allowedRoles={["SUPER_ADMIN"]} />}>
          <Route
            path="/super-admin/dashboard"
            element={<DashboardPlaceholder title="Super Admin Dashboard" />}
          />
        </Route>

       <Route element={<ProtectedRoute />}>
  <Route element={<RoleBasedRoute allowedRoles={["ADMIN"]} />}>
    <Route path="/admin" element={<AdminDashboard />}>
      <Route index element={<AdminOverview />} />
      <Route
        path="users"
        element={
          <ServiceManagement
            title="User Management"
            description="Create, edit and delete authentication users."
            resources={userResources}
          />
        }
      />
      <Route path="admissions" element={<ApplicationReview />} />
      <Route
        path="courses"
        element={
          <ServiceManagement
            title="Course Management"
            description="Create course offerings and manage the course catalog."
            resources={[academicResources[1]]}
          />
        }
      />
      <Route
        path="programs"
        element={
          <ServiceManagement
            title="Program Management"
            description="Manage the programs students can apply to."
            resources={[academicResources[2]]}
          />
        }
      />
      <Route
        path="departments"
        element={
          <ServiceManagement
            title="Department Management"
            description="Create and manage academic departments."
            resources={[academicResources[0]]}
          />
        }
      />
      <Route
        path="students"
        element={
          <ServiceManagement
            title="Student Management"
            description="Profiles, enrollment, academic records and documents."
            resources={studentResources}
          />
        }
      />
      <Route
        path="faculty"
        element={
          <ServiceManagement
            title="Faculty Management"
            description="Faculty profiles, departments and teaching assignments."
            resources={facultyResources}
          />
        }
      />
      <Route
        path="parents"
        element={
          <ServiceManagement
            title="Parent Management"
            description="Parent profiles and student-parent relationships."
            resources={parentResources}
          />
        }
      />
      <Route
        path="attendance"
        element={
          <ServiceManagement
            title="Attendance"
            description="Student attendance records."
            resources={[operationsResources[0]]}
          />
        }
      />
      <Route
        path="fees"
        element={
          <ServiceManagement
            title="Fees & Payments"
            description="Student fee records and payment status."
            resources={[operationsResources[1]]}
          />
        }
      />
      <Route
        path="examinations"
        element={
          <ServiceManagement
            title="Examinations"
            description="Student examinations and marks."
            resources={[operationsResources[2]]}
          />
        }
      />
      <Route
        path="notifications"
        element={
          <ServiceManagement
            title="Notifications"
            description="University notifications and delivery status."
            resources={[operationsResources[3]]}
          />
        }
      />
      <Route path="reports" element={<ReportAnalysis />} />
    </Route>
  </Route>
</Route>

        {/* Student */}
        <Route element={<RoleBasedRoute allowedRoles={["STUDENT"]} />}>
          <Route
            path="/student/dashboard"
            element={<StudentDashboard />}
          />
        </Route>

        {/* Faculty */}
        <Route element={<RoleBasedRoute allowedRoles={["FACULTY"]} />}>
          <Route
            path="/faculty/dashboard"
            element={<FacultyDashboard />}
          />
        </Route>

        {/* Parent */}
        <Route element={<RoleBasedRoute allowedRoles={["PARENT"]} />}>
          <Route
            path="/parent/dashboard"
            element={<ParentDashboard />}
          />
        </Route>
      </Route>

      {/* Not found */}
      <Route
        path="*"
        element={<div className="p-10 text-center">404 - Page Not Found</div>}
      />
    </Routes>
  );
}

export default App;
