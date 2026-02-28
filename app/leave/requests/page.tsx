"use client";

import { useState, useEffect } from "react";
import {
  Card,
  Table,
  Button,
  Tag,
  Modal,
  message,
  Space,
  Row,
  Col,
  Statistic,
  Spin,
  Input,
  Select,
} from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  DeleteOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import leaveService from "@/features/leave/leave.service";
import { Leave, LeaveStatus, LeaveType } from "@/features/leave/leave.types";
import { useAuth } from "@/hooks/useAuth";

const { Search } = Input;

export default function LeaveRequestsManagementPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "superadmin";
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewingLeave, setViewingLeave] = useState<Leave | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  useEffect(() => {
    if (isSuperAdmin) {
      fetchLeaves();
      fetchStats();
    }
  }, [isSuperAdmin, searchText, statusFilter]);

  const fetchLeaves = async () => {
    if (!isSuperAdmin) return;
    try {
      setLoading(true);
      const filters: any = {};
      if (searchText) filters.search = searchText;
      if (statusFilter) filters.status = statusFilter;

      const data = await leaveService.getAll(filters, 1, 100);
      setLeaves(data.data);
    } catch (error) {
      console.error("Error fetching leaves:", error);
      message.error("Failed to fetch leave requests");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    if (!isSuperAdmin) return;
    try {
      const data = await leaveService.getStats();
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  // Show access denied for non-superadmin
  if (!isSuperAdmin) {
    return (
      <div style={{ textAlign: "center", padding: 50 }}>
        <h2 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
          Access Denied
        </h2>
        <p style={{ color: "#666" }}>
          You do not have permission to view this page.
        </p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "green";
      case "pending":
        return "orange";
      case "rejected":
        return "red";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "approved":
        return "Approved";
      case "pending":
        return "Pending";
      case "rejected":
        return "Rejected";
      default:
        return status;
    }
  };

  const getLeaveTypeLabel = (type: string) => {
    switch (type) {
      case "annual":
        return "Annual Leave";
      case "sick":
        return "Sick Leave";
      case "personal":
        return "Personal Leave";
      case "other":
        return "Other";
      default:
        return type;
    }
  };

  const handleView = (leave: Leave) => {
    setViewingLeave(leave);
    setViewModalVisible(true);
  };

  const handleStatusChange = async (id: string, status: LeaveStatus) => {
    try {
      await leaveService.update(id, { status });
      message.success(`Leave request ${status} successfully`);
      fetchLeaves();
      fetchStats();
    } catch (error) {
      console.error("Error updating leave status:", error);
      message.error("Failed to update leave status");
    }
  };

  const handleDelete = async (id: string) => {
    Modal.confirm({
      title: "Are you sure you want to delete this leave request?",
      onOk: async () => {
        try {
          await leaveService.delete(id);
          message.success("Leave request deleted successfully");
          fetchLeaves();
          fetchStats();
        } catch (error) {
          console.error("Error deleting leave:", error);
          message.error("Failed to delete leave request");
        }
      },
    });
  };

  const columns = [
    {
      title: "Employee",
      dataIndex: "employeeName",
      key: "employeeName",
    },
    {
      title: "Type",
      dataIndex: "leaveType",
      key: "leaveType",
      render: (type: LeaveType) => getLeaveTypeLabel(type),
    },
    {
      title: "Start Date",
      dataIndex: "startDate",
      key: "startDate",
      render: (date: string) => dayjs(date).format("YYYY-MM-DD"),
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      key: "endDate",
      render: (date: string) => dayjs(date).format("YYYY-MM-DD"),
    },
    {
      title: "Days",
      dataIndex: "days",
      key: "days",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: LeaveStatus) => (
        <Tag color={getStatusColor(status)}>{getStatusLabel(status)}</Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Leave) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
            size="small"
          >
            View
          </Button>

          {record.status === "pending" && (
            <>
              <Button
                type="link"
                icon={<CheckOutlined />}
                onClick={() => handleStatusChange(record._id, "approved")}
                style={{ color: "#52c41a" }}
                size="small"
              >
                Approve
              </Button>
              <Button
                type="link"
                danger
                icon={<CloseOutlined />}
                onClick={() => handleStatusChange(record._id, "rejected")}
                size="small"
              >
                Reject
              </Button>
            </>
          )}

          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record._id)}
            size="small"
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 8 }}>
        Leave Requests Management
      </h1>
      <p style={{ marginBottom: 24, color: "#666" }}>
        View and manage all employee leave requests. Approve or reject pending
        requests.
      </p>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic title="Total Requests" value={stats.total} />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Pending"
              value={stats.pending}
              valueStyle={{ color: "#faad14" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Approved"
              value={stats.approved}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Rejected"
              value={stats.rejected}
              valueStyle={{ color: "#ff4d4f" }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="All Leave Requests">
        <div
          style={{
            marginBottom: 16,
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <Search
            placeholder="Search by employee name"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onSearch={() => fetchLeaves()}
            style={{ width: 250 }}
            allowClear
          />
          <Select
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
            style={{ width: 150 }}
            placeholder="Filter by status"
            allowClear
          >
            <Select.Option value="">All Status</Select.Option>
            <Select.Option value="pending">Pending</Select.Option>
            <Select.Option value="approved">Approved</Select.Option>
            <Select.Option value="rejected">Rejected</Select.Option>
          </Select>
          <Button icon={<SearchOutlined />} onClick={() => fetchLeaves()}>
            Search
          </Button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 50 }}>
            <Spin size="large" />
          </div>
        ) : (
          <Table
            dataSource={leaves}
            columns={columns}
            rowKey="_id"
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>

      {/* View Details Modal */}
      <Modal
        title="Leave Request Details"
        open={viewModalVisible}
        onCancel={() => {
          setViewModalVisible(false);
          setViewingLeave(null);
        }}
        footer={
          viewingLeave?.status === "pending"
            ? [
                <Button
                  key="close"
                  onClick={() => {
                    setViewModalVisible(false);
                    setViewingLeave(null);
                  }}
                >
                  Close
                </Button>,
                <Button
                  key="approve"
                  type="primary"
                  icon={<CheckOutlined />}
                  onClick={() => {
                    if (viewingLeave) {
                      handleStatusChange(viewingLeave._id, "approved");
                      setViewModalVisible(false);
                      setViewingLeave(null);
                    }
                  }}
                  style={{ backgroundColor: "#52c41a" }}
                >
                  Approve
                </Button>,
                <Button
                  key="reject"
                  type="primary"
                  danger
                  icon={<CloseOutlined />}
                  onClick={() => {
                    if (viewingLeave) {
                      handleStatusChange(viewingLeave._id, "rejected");
                      setViewModalVisible(false);
                      setViewingLeave(null);
                    }
                  }}
                >
                  Reject
                </Button>,
              ]
            : [
                <Button
                  key="close"
                  onClick={() => {
                    setViewModalVisible(false);
                    setViewingLeave(null);
                  }}
                >
                  Close
                </Button>,
              ]
        }
      >
        {viewingLeave && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <p>
                  <strong>Employee:</strong> {viewingLeave.employeeName}
                </p>
              </Col>
              <Col span={12}>
                <p>
                  <strong>Type:</strong>{" "}
                  {getLeaveTypeLabel(viewingLeave.leaveType)}
                </p>
              </Col>
              <Col span={12}>
                <p>
                  <strong>Start Date:</strong>{" "}
                  {dayjs(viewingLeave.startDate).format("YYYY-MM-DD")}
                </p>
              </Col>
              <Col span={12}>
                <p>
                  <strong>End Date:</strong>{" "}
                  {dayjs(viewingLeave.endDate).format("YYYY-MM-DD")}
                </p>
              </Col>
              <Col span={12}>
                <p>
                  <strong>Days:</strong> {viewingLeave.days}
                </p>
              </Col>
              <Col span={12}>
                <p>
                  <strong>Status:</strong>{" "}
                  <Tag color={getStatusColor(viewingLeave.status)}>
                    {getStatusLabel(viewingLeave.status)}
                  </Tag>
                </p>
              </Col>
              <Col span={24}>
                <p>
                  <strong>Reason:</strong>
                </p>
                <p>{viewingLeave.reason}</p>
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </div>
  );
}
