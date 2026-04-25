import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Card, 
  Descriptions, 
  Table, 
  Timeline, 
  Button, 
  Space,
  Spin,
  message,
  Row,
  Col,
  Divider,
  Tag,
  Image
} from 'antd'
import { ArrowLeftOutlined, EnvironmentOutlined, UserOutlined, ClockCircleOutlined } from '@ant-design/icons'
import { orderService } from '../services'
import { StatusTag } from '../components'

const OrderDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState(null)

  useEffect(() => {
    fetchOrderDetail()
  }, [id])

  const fetchOrderDetail = async () => {
    if (!id) return
    
    setLoading(true)
    try {
      const res = await orderService.getOrderDetail(id)
      
      if (res.code === 200) {
        setOrder(res.data)
      } else {
        message.error(res.message || '获取订单详情失败')
      }
    } catch (error) {
      console.error('获取订单详情失败:', error)
      message.error('获取订单详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    navigate(-1)
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!order) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <p>订单不存在</p>
        <Button onClick={handleBack}>返回列表</Button>
      </div>
    )
  }

  const itemColumns = [
    {
      title: '商品图片',
      dataIndex: 'image',
      key: 'image',
      width: 100,
      render: (image) => (
        <Image
          width={60}
          height={60}
          src={image}
          style={{ objectFit: 'cover', borderRadius: 4 }}
        />
      ),
    },
    {
      title: '商品名称',
      dataIndex: 'productName',
      key: 'productName',
    },
    {
      title: '单价',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      render: (value) => `¥${value}`,
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
    },
    {
      title: '小计',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (value) => <span style={{ fontWeight: 'bold' }}>¥{value}</span>,
    },
  ]

  const getTimelineColor = (action) => {
    const colorMap = {
      '创建订单': 'blue',
      '支付成功': 'green',
      '发货': 'cyan',
      '确认收货': 'green',
      '取消订单': 'red',
    }
    return colorMap[action] || 'gray'
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>
          返回列表
        </Button>
      </div>

      <Row gutter={16}>
        <Col span={16}>
          <Card title="订单信息" size="small" style={{ marginBottom: 16 }}>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="订单编号">{order.orderNo}</Descriptions.Item>
              <Descriptions.Item label="订单状态">
                <StatusTag 
                  status={order.status}
                  statusLabel={order.statusLabel}
                  statusColor={order.statusColor}
                />
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                <Space>
                  <ClockCircleOutlined />
                  {order.createTime}
                </Space>
              </Descriptions.Item>
              {order.payTime && (
                <Descriptions.Item label="支付时间">{order.payTime}</Descriptions.Item>
              )}
              {order.shipTime && (
                <Descriptions.Item label="发货时间">{order.shipTime}</Descriptions.Item>
              )}
              {order.completeTime && (
                <Descriptions.Item label="完成时间">{order.completeTime}</Descriptions.Item>
              )}
              {order.remark && (
                <Descriptions.Item label="订单备注" span={2}>{order.remark}</Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Card title="商品信息" size="small" style={{ marginBottom: 16 }}>
            <Table
              rowKey="id"
              columns={itemColumns}
              dataSource={order.items}
              pagination={false}
            />
          </Card>

          <Card title="金额信息" size="small" style={{ marginBottom: 16 }}>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="商品总额">
                <span>¥{order.totalAmount}</span>
              </Descriptions.Item>
              <Descriptions.Item label="优惠金额">
                <span style={{ color: '#ff4d4f' }}>-¥{order.discountAmount}</span>
              </Descriptions.Item>
              <Descriptions.Item label="实付金额" span={2}>
                <span style={{ fontSize: 18, fontWeight: 'bold', color: '#ff4d4f' }}>
                  ¥{order.payableAmount}
                </span>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col span={8}>
          <Card title="收货信息" size="small" style={{ marginBottom: 16 }}>
            <div style={{ marginBottom: 12 }}>
              <div style={{ marginBottom: 8 }}>
                <UserOutlined style={{ marginRight: 8 }} />
                <span>{order.buyerName}</span>
                <span style={{ marginLeft: 16 }}>{order.buyerPhone}</span>
              </div>
              <div>
                <EnvironmentOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                <span>{order.shippingAddress}</span>
              </div>
            </div>
          </Card>

          <Card title="订单流转记录" size="small">
            <Timeline
              mode="left"
              items={order.flowRecords?.map(record => ({
                color: getTimelineColor(record.action),
                children: (
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{record.action}</div>
                    <div style={{ color: '#666', fontSize: 12, marginBottom: 4 }}>
                      {record.time}
                    </div>
                    <div style={{ fontSize: 13 }}>
                      <Tag color="blue">操作人：{record.operator}</Tag>
                    </div>
                    {record.remark && (
                      <div style={{ marginTop: 4, color: '#888', fontSize: 12 }}>
                        备注：{record.remark}
                      </div>
                    )}
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default OrderDetail
