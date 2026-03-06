import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { TabPill } from '../components/UI'
import SendPage from './SendPage'
import RequestPage from './RequestPage'

export default function PayPage() {
  const location = useLocation()
  const fromRequest = location.pathname === '/request' || location.state?.tab === 'request'
  const [activeTab, setActiveTab] = useState(fromRequest ? 'request' : 'send')

  return (
    <div
      style={{
        maxWidth: 448,
        margin: '0 auto',
        padding: '24px 16px',
        animation: 'fadeIn 0.3s ease',
      }}
    >
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#FFFFFF', marginBottom: 16 }}>Pay</h1>
      <TabPill
        tabs={[
          { value: 'send', label: 'Send' },
          { value: 'request', label: 'Request' },
        ]}
        activeValue={activeTab}
        onChange={setActiveTab}
        style={{ marginBottom: 24 }}
      />
      {activeTab === 'send' ? <SendPage embedded /> : <RequestPage embedded />}
    </div>
  )
}
