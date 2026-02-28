// Employee type definitions

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  startDate: string;
  salary: number;
  status: "active" | "inactive" | "onLeave";
  avatar?: string;
  address?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeDto {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  startDate: string;
  salary: number;
  address?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface UpdateEmployeeDto extends Partial<CreateEmployeeDto> {
  status?: "active" | "inactive" | "onLeave";
}

export interface EmployeeFilters {
  search?: string;
  department?: string;
  status?: "active" | "inactive" | "onLeave";
  startDate?: string;
  endDate?: string;
}

export interface EmployeeStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  onLeaveEmployees: number;
}
