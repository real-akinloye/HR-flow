export type Role = "ADMIN" | "HR_MANAGER" | "EMPLOYEE";

export type EmploymentStatus = "ACTIVE" | "ON_LEAVE" | "DEACTIVATED";

export type LeaveType = "ANNUAL" | "SICK" | "PARENTAL" | "UNPAID" | "OTHER";

export type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ConversationType =
  | "DIRECT"
  | "EMPLOYEE_DEPARTMENT"
  | "DEPARTMENT_DEPARTMENT";

export type EmployeeView = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  position: string;
  role: Role;
  status: EmploymentStatus;
  dateJoined: string;
  imageKey: string | null;
  departmentId: string | null;
  departmentName: string | null;
  headedDepartmentIds: string[];
  createdAt: string;
  updatedAt: string;
};

export type DepartmentView = {
  id: string;
  name: string;
  description: string;
  parentId: string | null;
  ancestorIds: string[];
  headId: string | null;
  headName: string | null;
  memberCount: number;
};

export type AttendanceView = {
  id: string;
  employeeId: string;
  employeeName: string;
  day: string;
  clockIn: string;
  clockOut: string | null;
};

export type LeaveRequestView = {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterDepartmentName: string | null;
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  reviewerId: string | null;
  reviewerName: string | null;
  reviewNote: string | null;
  reviewedAt: string | null;
  submittedAt: string;
};

export type AttachmentView = {
  id: string;
  messageId: string;
  fileName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
};

export type MessageView = {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderDepartmentId: string | null;
  senderDepartmentName: string | null;
  content: string;
  attachments: AttachmentView[];
  createdAt: string;
};

export type ConversationView = {
  id: string;
  type: ConversationType;
  key: string;
  employeeIds: string[];
  departmentIds: string[];
  title: string;
  subtitle: string;
  lastMessageAt: string;
  lastMessagePreview: string;
};

export type ActivityLogView = {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  entity: string;
  entityId: string;
  createdAt: string;
};

export type DevRolePreset = "ADMIN" | "HR_MANAGER" | "EMPLOYEE" | "DEPT_HEAD";

export type CurrentViewer = {
  id: string;
  fullName: string;
  email: string;
  position: string;
  role: Role;
  departmentId: string | null;
  departmentName: string | null;
  headedIds: string[];
};
