"use client";

import { useState, useEffect } from "react";
import {
  Card,
  Table,
  Button,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Space,
  Row,
  Col,
  Statistic,
  Spin,
} from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import leaveService from "@/features/leave/leave.service";
import { Leave, LeaveStatus, LeaveType } from "@/features/leave/leave.types";
import { useAuth } from "@/hooks/useAuth";

const { TextArea } = Input;

export default function MyLeavePage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "superadmin";
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewingLeave, setViewingLeave] = useState<Leave | null>(null);
  const [form] = Form.useForm();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  useEffect(() => {
    fetchLeaves();
  }, [user?.id, searchText, statusFilter]);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      if (searchText) filters.search = searchText;
      if (statusFilter) filters.status = statusFilter;

      const data = await leaveService.getAll(filters, 1, 100);

      // Filter by current user ID only
      const userLeaves = data.data.filter(
        (leave: Leave) => leave.employeeId === user?.id,
      );
      setLeaves(userLeaves);

      // Calculate stats for current user only
      setStats({
        total: userLeaves.length,
        pending: userLeaves.filter((l: Leave) => l.status === "pending").length,
        approved: userLeaves.filter((l: Leave) => l.status === "approved")
          .length,
        rejected: userLeaves.filter((l: Leave) => l.status === "rejected")
          .length,
      });
    } catch (error) {
      console.error("Error fetching leaves:", error);
      message.error("Failed to fetch leave requests");
    } finally {
      setLoading(false);
    }
  };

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

  const handleSubmit = async (values: any) => {
    try {
      const leaveData = {
        employeeId: user?.id || "",
        employeeName: user?.name || "Current User",
        leaveType: values.leaveType,
        startDate: values.dates[0].format("YYYY-MM-DD"),
        endDate: values.dates[1].format("YYYY-MM-DD"),
        reason: values.reason,
      };

      await leaveService.create(leaveData);
      message.success("Leave request submitted successfully");

      setModalVisible(false);
      form.resetFields();
      fetchLeaves();
    } catch (error) {
      console.error("Error creating leave:", error);
      message.error("Failed to submit leave request");
    }
  };

  const handleView = (leave: Leave) => {
    setViewingLeave(leave);
    setViewModalVisible(true);
  };

  const handleStatusChange = async (id: string, status: LeaveStatus) => {
    if (!isSuperAdmin) {
      message.warning("Only superadmin can approve/reject leave requests");
      return;
    }
    try {
      await leaveService.update(id, { status });
      message.success(`Leave request ${status} successfully`);
      fetchLeaves();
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
        } catch (error) {
          console.error("Error deleting leave:", error);
          message.error("Failed to delete leave request");
        }
      },
    });
  };

  const columns = [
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
      title: "Reason",
      dataIndex: "reason",
      key: "reason",
      ellipsis: true,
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
          {isSuperAdmin && record.status === "pending" && (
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
          {isSuperAdmin && (
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record._id)}
              size="small"
            >
              Delete
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 24 }}>
        My Leave Requests
      </h1>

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

      <Card
        title="My Leave History"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              form.resetFields();
              setModalVisible(true);
            }}
          >
            Request Leave
          </Button>
        }
      >
        <div style={{ marginBottom: 16, display: "flex", gap: 16 }}>
          <input
            placeholder="Search by reason"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{
              width: 250,
              padding: "4px 11px",
              borderRadius: 6,
              border: "1px solid #d9d9d9",
            }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              width: 150,
              padding: "4px 11px",
              borderRadius: 6,
              border: "1px solid #d9d9d9",
            }}
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 50 }}>
            <Spin size="large" />
          </div>
        ) : leaves.length === 0 ? (
          <div style={{ textAlign: "center", padding: 50, color: "#999" }}>
            <p>No leave requests found.</p>
            <p>Click &quot;Request Leave&quot; to submit your first request.</p>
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

      {/* Request Leave Modal */}
      <Modal
        title="Request Leave"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            leaveType: "annual",
          }}
        >
          <Form.Item
            name="leaveType"
            label="Leave Type"
            rules={[{ required: true, message: "Please select leave type" }]}
          >
            <Select>
              <Select.Option value="annual">Annual Leave</Select.Option>
              <Select.Option value="sick">Sick Leave</Select.Option>
              <Select.Option value="personal">Personal Leave</Select.Option>
              <Select.Option value="other">Other</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="dates"
            label="Date Range"
            rules={[{ required: true, message: "Please select date range" }]}
          >
            <DatePicker.RangePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            name="reason"
            label="Reason"
            rules={[{ required: true, message: "Please enter reason" }]}
          >
            <TextArea rows={4} />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
              <Button
                onClick={() => {
                  setModalVisible(false);
                  form.resetFields();
                }}
              >
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        title="Leave Request Details"
        open={viewModalVisible}
        onCancel={() => {
          setViewModalVisible(false);
          setViewingLeave(null);
        }}
        footer={
          viewingLeave?.status === "pending" && isSuperAdmin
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
                  <strong>Type:</strong>{" "}
                  {getLeaveTypeLabel(viewingLeave.leaveType)}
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
