import { Tag } from 'antd'

const StatusTag = ({ status, statusLabel, statusColor }) => {
  const colorMap = {
    orange: 'orange',
    blue: 'blue',
    cyan: 'cyan',
    green: 'green',
    red: 'red',
  }

  return (
    <Tag color={colorMap[statusColor] || 'default'}>
      {statusLabel}
    </Tag>
  )
}

export default StatusTag
