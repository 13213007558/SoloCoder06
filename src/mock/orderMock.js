import dayjs from 'dayjs'

export const ORDER_STATUS = {
  PENDING_PAYMENT: { value: 'pending_payment', label: '待支付', color: 'orange' },
  PENDING_SHIPMENT: { value: 'pending_shipment', label: '待发货', color: 'blue' },
  SHIPPED: { value: 'shipped', label: '已发货', color: 'cyan' },
  COMPLETED: { value: 'completed', label: '已完成', color: 'green' },
  CANCELLED: { value: 'cancelled', label: '已取消', color: 'red' },
}

export const ORDER_STATUS_OPTIONS = Object.values(ORDER_STATUS).map(item => ({
  label: item.label,
  value: item.value,
}))

const generateOrders = (count) => {
  const orders = []
  const statuses = Object.values(ORDER_STATUS)
  const products = [
    'iPhone 15 Pro Max',
    'MacBook Pro 14寸',
    'AirPods Pro 2代',
    'iPad Air',
    'Apple Watch Series 9',
    'Magic Keyboard',
    'Magic Mouse',
    'HomePod mini',
  ]

  for (let i = 1; i <= count; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const productCount = Math.floor(Math.random() * 3) + 1
    const items = []
    let totalAmount = 0

    for (let j = 0; j < productCount; j++) {
      const product = products[Math.floor(Math.random() * products.length)]
      const price = Math.floor(Math.random() * 10000) + 100
      const quantity = Math.floor(Math.random() * 5) + 1
      const amount = price * quantity
      totalAmount += amount

      items.push({
        id: `item-${i}-${j}`,
        productName: product,
        price,
        quantity,
        amount,
        image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(product + ' product photo white background')}&image_size=square`,
      })
    }

    orders.push({
      id: `ORD${String(i).padStart(8, '0')}`,
      orderNo: `ORD${String(i).padStart(8, '0')}`,
      status: status.value,
      statusLabel: status.label,
      statusColor: status.color,
      totalAmount,
      discountAmount: Math.floor(totalAmount * 0.1),
      payableAmount: Math.floor(totalAmount * 0.9),
      buyerName: `买家${i}`,
      buyerPhone: `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
      shippingAddress: `北京市朝阳区某某街道${i}号`,
      items,
      createTime: dayjs().subtract(Math.floor(Math.random() * 30), 'day').format('YYYY-MM-DD HH:mm:ss'),
      payTime: status.value !== 'pending_payment' 
        ? dayjs().subtract(Math.floor(Math.random() * 29), 'day').format('YYYY-MM-DD HH:mm:ss')
        : null,
      shipTime: ['shipped', 'completed'].includes(status.value)
        ? dayjs().subtract(Math.floor(Math.random() * 20), 'day').format('YYYY-MM-DD HH:mm:ss')
        : null,
      completeTime: status.value === 'completed'
        ? dayjs().subtract(Math.floor(Math.random() * 15), 'day').format('YYYY-MM-DD HH:mm:ss')
        : null,
      remark: i % 3 === 0 ? '买家要求尽快发货' : '',
    })
  }
  return orders
}

export const generateOrderFlowRecords = (order) => {
  const records = []
  
  records.push({
    id: 'flow-1',
    action: '创建订单',
    operator: '系统',
    time: order.createTime,
    remark: '订单创建成功',
  })

  if (order.payTime) {
    records.push({
      id: 'flow-2',
      action: '支付成功',
      operator: order.buyerName,
      time: order.payTime,
      remark: `支付金额：¥${order.payableAmount}`,
    })
  }

  if (order.shipTime) {
    records.push({
      id: 'flow-3',
      action: '发货',
      operator: '仓库管理员',
      time: order.shipTime,
      remark: '顺丰速运，运单号：SF1234567890',
    })
  }

  if (order.completeTime) {
    records.push({
      id: 'flow-4',
      action: '确认收货',
      operator: order.buyerName,
      time: order.completeTime,
      remark: '订单已完成',
    })
  }

  if (order.status === 'cancelled') {
    records.push({
      id: 'flow-5',
      action: '取消订单',
      operator: order.buyerName,
      time: dayjs(order.createTime).add(2, 'hour').format('YYYY-MM-DD HH:mm:ss'),
      remark: '买家主动取消订单',
    })
  }

  return records.sort((a, b) => new Date(a.time) - new Date(b.time))
}

export const mockOrders = generateOrders(50)
