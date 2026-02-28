import {
  Employee,
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeFilters,
  EmployeeStats,
} from "./employee.types";

const API_BASE = "/api/employees";

export const employeeService = {
  async getAll(
    filters?: EmployeeFilters,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: Employee[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const params = new URLSearchParams();

    params.append("page", page.toString());
    params.append("limit", limit.toString());
    if (filters?.search) params.append("search", filters.search);
    if (filters?.department) params.append("department", filters.department);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await fetch(`${API_BASE}?${params.toString()}`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Failed to fetch employees");
    }

    return {
      data: data.data,
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    };
  },

  async getById(id: string): Promise<Employee> {
    const response = await fetch(`${API_BASE}/${id}`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Failed to fetch employee");
    }

    return data.data;
  },

  async create(data: CreateEmployeeDto): Promise<Employee> {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Failed to create employee");
    }

    return result.data;
  },

  async update(id: string, data: UpdateEmployeeDto): Promise<Employee> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Failed to update employee");
    }

    return result.data;
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Failed to delete employee");
    }
  },

  async getStats(): Promise<EmployeeStats> {
    const response = await fetch(`${API_BASE}/stats`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Failed to fetch employee stats");
    }

    return data.data;
  },
};

export default employeeService;
