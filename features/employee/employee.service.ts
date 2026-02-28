import { PaginatedResponse } from "@/types/global.types";
import axiosInstance from "@/lib/axios";
import {
  Employee,
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeFilters,
  EmployeeStats,
} from "./employee.types";

export const employeeService = {
  async getAll(
    filters?: EmployeeFilters,
  ): Promise<PaginatedResponse<Employee>> {
    const params = new URLSearchParams();

    if (filters?.search) params.append("search", filters.search);
    if (filters?.department) params.append("department", filters.department);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await axiosInstance.get<PaginatedResponse<Employee>>(
      `/employees?${params.toString()}`,
    );
    return response.data;
  },

  async getById(id: string): Promise<Employee> {
    const response = await axiosInstance.get<Employee>(`/employees/${id}`);
    return response.data;
  },

  async create(data: CreateEmployeeDto): Promise<Employee> {
    const response = await axiosInstance.post<Employee>("/employees", data);
    return response.data;
  },

  async update(id: string, data: UpdateEmployeeDto): Promise<Employee> {
    const response = await axiosInstance.patch<Employee>(
      `/employees/${id}`,
      data,
    );
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await axiosInstance.delete(`/employees/${id}`);
  },

  async getStats(): Promise<EmployeeStats> {
    const response = await axiosInstance.get<EmployeeStats>("/employees/stats");
    return response.data;
  },
};

export default employeeService;
