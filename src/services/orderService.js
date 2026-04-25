import { mockOrders, generateOrderFlowRecords } from '../mock/orderMock'

class OrderService {
  async getOrderList(params = {}) {
    const { 
      pageNum = 1, 
      pageSize = 10, 
      orderNo, 
      status, 
      startTime, 
      endTime,
      buyerName 
    } = params

    let filteredOrders = [...mockOrders]

    if (orderNo) {
      filteredOrders = filteredOrders.filter(order => 
        order.orderNo.toLowerCase().includes(orderNo.toLowerCase())
      )
    }

    if (status) {
      filteredOrders = filteredOrders.filter(order => order.status === status)
    }

    if (startTime) {
      filteredOrders = filteredOrders.filter(order => 
        new Date(order.createTime) >= new Date(startTime)
      )
    }

    if (endTime) {
      filteredOrders = filteredOrders.filter(order => 
        new Date(order.createTime) <= new Date(endTime)
      )
    }

    if (buyerName) {
      filteredOrders = filteredOrders.filter(order => 
        order.buyerName.includes(buyerName)
      )
    }

    const total = filteredOrders.length
    const startIndex = (pageNum - 1) * pageSize
    const list = filteredOrders.slice(startIndex, startIndex + pageSize)

    return {
      code: 200,
      data: {
        list,
        total,
        pageNum,
        pageSize,
      },
    }
  }

  async getOrderDetail(orderId) {
    const order = mockOrders.find(o => o.id === orderId || o.orderNo === orderId)
    
    if (!order) {
      return {
        code: 404,
        message: '订单不存在',
      }
    }

    const flowRecords = generateOrderFlowRecords(order)

    return {
      code: 200,
      data: {
        ...order,
        flowRecords,
      },
    }
  }

  async batchCancelOrders(orderIds) {
    return {
      code: 200,
      message: `成功取消 ${orderIds.length} 个订单`,
      data: {
        successCount: orderIds.length,
      },
    }
  }

  async exportOrders(params = {}) {
    const { 
      orderNo, 
      status, 
      startTime, 
      endTime,
      buyerName,
      selectedIds 
    } = params

    let ordersToExport = []

    if (selectedIds && selectedIds.length > 0) {
      ordersToExport = mockOrders.filter(order => selectedIds.includes(order.id))
    } else {
      ordersToExport = [...mockOrders]

      if (orderNo) {
        ordersToExport = ordersToExport.filter(order => 
          order.orderNo.toLowerCase().includes(orderNo.toLowerCase())
        )
      }

      if (status) {
        ordersToExport = ordersToExport.filter(order => order.status === status)
      }

      if (startTime) {
        ordersToExport = ordersToExport.filter(order => 
          new Date(order.createTime) >= new Date(startTime)
        )
      }

      if (endTime) {
        ordersToExport = ordersToExport.filter(order => 
          new Date(order.createTime) <= new Date(endTime)
        )
      }

      if (buyerName) {
        ordersToExport = ordersToExport.filter(order => 
          order.buyerName.includes(buyerName)
        )
      }
    }

    return {
      code: 200,
      message: `导出 ${ordersToExport.length} 个订单`,
      data: {
        exportCount: ordersToExport.length,
        downloadUrl: '/api/orders/export/download',
      },
    }
  }
}

const orderService = new OrderService()

export default orderService
