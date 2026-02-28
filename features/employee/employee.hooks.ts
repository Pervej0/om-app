"use client";

import { useState, useEffect, useCallback } from "react";
import { Employee, EmployeeFilters, EmployeeStats } from "./employee.types";
import { PaginatedResponse } from "@/types/global.types";
import employeeService from "./employee.service";

export function useEmployees(filters?: EmployeeFilters) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await employeeService.getAll(filters);
      setEmployees(response.data);
      setPagination({
        page: response.page,
        limit: response.limit,
        total: response.total,
        totalPages: response.totalPages,
      });
    } catch (err) {
      setError("Failed to fetch employees");
    } finally {
      setIsLoading(false);
    }
  }, [filters?.search, filters?.department, filters?.status]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  return {
    employees,
    isLoading,
    error,
    pagination,
    refetch: fetchEmployees,
  };
}

export function useEmployee(id: string) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEmployee = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await employeeService.getById(id);
      setEmployee(data);
    } catch (err) {
      setError("Failed to fetch employee");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchEmployee();
    }
  }, [id, fetchEmployee]);

  return {
    employee,
    isLoading,
    error,
    refetch: fetchEmployee,
  };
}

export function useEmployeeStats() {
  const [stats, setStats] = useState<EmployeeStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await employeeService.getStats();
      setStats(data);
    } catch (err) {
      setError("Failed to fetch employee stats");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    isLoading,
    error,
    refetch: fetchStats,
  };
}
