import { useState, useEffect } from 'react'
import { 
  Table, 
  Button, 
  Space, 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Card,
  message,
  Popconfirm,
  Tag
} from 'antd'
import { 
  SearchOutlined, 
  ReloadOutlined, 
  ExportOutlined, 
  DeleteOutlined,
  EyeOutlined 
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { orderService } from '../services'
import { StatusTag } from '../components'
import { ORDER_STATUS_OPTIONS } from '../mock/orderMock'

const { RangePicker } = DatePicker

const OrderList = () => {
  const [form] = Form.useForm()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  })
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectedRows, setSelectedRows] = useState([])

  const fetchOrderList = async (params = {}) => {
    setLoading(true)
    try {
      const values = await form.validateFields()
      
      const requestParams = {
        pageNum: pagination.current,
        pageSize: pagination.pageSize,
        ...params,
        ...values,
      }

      if (values.dateRange && values.dateRange.length === 2) {
        requestParams.startTime = values.dateRange[0].startOf('day').format('YYYY-MM-DD HH:mm:ss')
        requestParams.endTime = values.dateRange[1].endOf('day').format('YYYY-MM-DD HH:mm:ss')
      }

      const res = await orderService.getOrderList(requestParams)
      
      if (res.code === 200) {
        setData(res.data.list)
        setTotal(res.data.total)
      } else {
        message.error(res.message || '获取订单列表失败')
      }
    } catch (error) {
      console.error('获取订单列表失败:', error)
      message.error('获取订单列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrderList()
  }, [pagination.current, pagination.pageSize])

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }))
    fetchOrderList({ pageNum: 1 })
  }

  const handleReset = () => {
    form.resetFields()
    setPagination({ current: 1, pageSize: 10 })
    fetchOrderList({ pageNum: 1, pageSize: 10 })
  }

  const handleTableChange = (pagination) => {
    setPagination({
      current: pagination.current,
      pageSize: pagination.pageSize,
    })
  }

  const handleViewDetail = (record) => {
    navigate(`/orders/${record.id}`)
  }

  const handleBatchCancel = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要取消的订单')
      return
    }

    const pendingPaymentOrders = selectedRows.filter(row => row.status === 'pending_payment')
    
    if (pendingPaymentOrders.length !== selectedRows.length) {
      message.warning('只能取消待支付状态的订单')
      return
    }

    try {
      const res = await orderService.batchCancelOrders(selectedRowKeys)
      if (res.code === 200) {
        message.success(res.message)
        setSelectedRowKeys([])
        setSelectedRows([])
        fetchOrderList()
      } else {
        message.error(res.message || '批量取消订单失败')
      }
    } catch (error) {
      console.error('批量取消订单失败:', error)
      message.error('批量取消订单失败')
    }
  }

  const handleExport = async () => {
    try {
      const values = form.getFieldsValue()
      const params = {
        ...values,
        selectedIds: selectedRowKeys.length > 0 ? selectedRowKeys : undefined,
      }

      if (values.dateRange && values.dateRange.length === 2) {
        params.startTime = values.dateRange[0].startOf('day').format('YYYY-MM-DD HH:mm:ss')
        params.endTime = values.dateRange[1].endOf('day').format('YYYY-MM-DD HH:mm:ss')
      }

      const res = await orderService.exportOrders(params)
      if (res.code === 200) {
        message.success(res.message)
        console.log('导出下载地址:', res.data.downloadUrl)
      } else {
        message.error(res.message || '导出订单失败')
      }
    } catch (error) {
      console.error('导出订单失败:', error)
      message.error('导出订单失败')
    }
  }

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys, newSelectedRows) => {
      setSelectedRowKeys(newSelectedRowKeys)
      setSelectedRows(newSelectedRows)
    },
    getCheckboxProps: (record) => ({
      disabled: record.status !== 'pending_payment',
      name: record.orderNo,
    }),
  }

  const columns = [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
      render: (text) => <a onClick={(e) => { e.preventDefault(); const record = data.find(item => item.orderNo === text); if (record) handleViewDetail(record); }}>{text}</a>,
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (_, record) => (
        <StatusTag 
          status={record.status}
          statusLabel={record.statusLabel}
          statusColor={record.statusColor}
        />
      ),
    },
    {
      title: '订单金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 120,
      render: (value) => <span style={{ fontWeight: 'bold', color: '#ff4d4f' }}>¥{value}</span>,
    },
    {
      title: '实付金额',
      dataIndex: 'payableAmount',
      key: 'payableAmount',
      width: 120,
      render: (value) => <span style={{ fontWeight: 'bold' }}>¥{value}</span>,
    },
    {
      title: '买家信息',
      key: 'buyer',
      width: 200,
      render: (_, record) => (
        <div>
          <div>{record.buyerName}</div>
          <div style={{ color: '#999', fontSize: '12px' }}>{record.buyerPhone}</div>
        </div>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="link" 
            size="small" 
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card size="small" style={{ marginBottom: 16 }}>
        <Form
          form={form}
          layout="inline"
          initialValues={{}}
        >
          <Form.Item name="orderNo" label="订单编号">
            <Input placeholder="请输入订单编号" style={{ width: 180 }} />
          </Form.Item>
          <Form.Item name="status" label="订单状态">
            <Select placeholder="请选择订单状态" style={{ width: 150 }} allowClear>
              {ORDER_STATUS_OPTIONS.map(option => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="buyerName" label="买家名称">
            <Input placeholder="请输入买家名称" style={{ width: 150 }} />
          </Form.Item>
          <Form.Item name="dateRange" label="创建时间">
            <RangePicker 
              style={{ width: 280 }} 
              format="YYYY-MM-DD"
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card size="small">
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Button 
              type="primary" 
              icon={<ExportOutlined />}
              onClick={handleExport}
            >
              导出订单
            </Button>
            {selectedRowKeys.length > 0 && (
              <Popconfirm
                title={`确定要取消选中的 ${selectedRowKeys.length} 个订单吗？`}
                onConfirm={handleBatchCancel}
                okText="确定"
                cancelText="取消"
              >
                <Button 
                  danger
                  icon={<DeleteOutlined />}
                >
                  批量取消
                </Button>
              </Popconfirm>
            )}
          </Space>
          {selectedRowKeys.length > 0 && (
            <span style={{ marginLeft: 8, color: '#666' }}>
              已选择 <a style={{ color: '#1890ff' }}>{selectedRowKeys.length}</a> 项
            </span>
          )}
        </div>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={{
            ...pagination,
            total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          onChange={handleTableChange}
          rowSelection={rowSelection}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  )
}

export default OrderList
