import {
  Leave,
  CreateLeaveDto,
  UpdateLeaveDto,
  LeaveFilters,
  LeaveStats,
} from "./leave.types";

const API_BASE = "/api/leave";

export const leaveService = {
  async getAll(
    filters?: LeaveFilters,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: Leave[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const params = new URLSearchParams();

    params.append("page", page.toString());
    params.append("limit", limit.toString());
    if (filters?.search) params.append("search", filters.search);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.leaveType) params.append("leaveType", filters.leaveType);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await fetch(`${API_BASE}?${params.toString()}`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Failed to fetch leave requests");
    }

    return {
      data: data.data,
      total: data.total,
      page: data.page,
      limit: data.limit,
      totalPages: data.totalPages,
    };
  },

  async getById(id: string): Promise<Leave> {
    const response = await fetch(`${API_BASE}/${id}`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Failed to fetch leave request");
    }

    return data.data;
  },

  async create(data: CreateLeaveDto): Promise<Leave> {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Failed to create leave request");
    }

    return result.data;
  },

  async update(id: string, data: UpdateLeaveDto): Promise<Leave> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Failed to update leave request");
    }

    return result.data;
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Failed to delete leave request");
    }
  },

  async getStats(): Promise<LeaveStats> {
    const response = await fetch(`${API_BASE}/stats`);
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Failed to fetch leave stats");
    }

    return data.data;
  },
};

export default leaveService;
