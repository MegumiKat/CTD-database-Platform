import React, { useRef } from 'react';
import { useState } from 'react';
import { Sender, Bubble, Welcome } from '@ant-design/x';
import { UserOutlined, RobotOutlined } from '@ant-design/icons';

import FaceRetouchingNaturalTwoToneIcon from '@mui/icons-material/FaceRetouchingNaturalTwoTone';
import { post } from '@/service/request.js';
import { BASE_URL } from '@/config/config.js';

const AIChatbot = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  // 定义角色样式
  const roles = {
    user: {
      placement: 'end',
      avatar: { icon: <UserOutlined />, style: { background: '#87d068' } },
    },
    assistant: {
      placement: 'start',
      avatar: { icon: <RobotOutlined />, style: { background: '#fde3cf' } },
      typing: { step: 5, interval: 20 },
      style: {
        maxWidth: 600,
      },
    },
  };

  // Message send handler
  const handleSend = async (inputText) => {
    setLoading(true);

    const loadingMessageKey = `assistant-loading-${Date.now()}`;

    // Add user message
    setMessages((prev) => [
      ...prev,
      {
        content: inputText,
        role: 'user',
        timestamp: new Date().toISOString(),
        key: `user-${Date.now()}`,
      },
      // 添加一个loading状态的assistant消息
      {
        content: '...',
        role: 'assistant',
        timestamp: new Date().toISOString(),
        key: loadingMessageKey,
        loading: true,
      },
    ]);

    // 滚动到最新消息
    if (listRef.current) {
      setTimeout(() => {
        listRef.current.scrollTo({ key: messages.length + 1, block: 'end' });
      }, 100);
    }

    try {
      // Call your backend API
      const aiResponse = await post(`${BASE_URL}/llm/chat`, {
        prompt: inputText,
        path: ['ctd/aging-requests', 'ctd/aging-data'],
      });

      // 替换掉loading消息
      setMessages((prev) =>
        prev.map((msg) =>
          msg.key === loadingMessageKey
            ? {
                content: aiResponse.value,
                role: 'assistant',
                timestamp: new Date().toISOString(),
                key: loadingMessageKey,
              }
            : msg
        )
      );

      // 滚动到最新消息
      if (listRef.current) {
        setTimeout(() => {
          listRef.current.scrollTo({ key: messages.length + 1, block: 'end' });
        }, 100);
      }
    } catch (error) {
      console.error('API request failed:', error);

      // 如果出错，替换掉loading消息
      setMessages((prev) =>
        prev.map((msg) =>
          msg.key === loadingMessageKey
            ? {
                content: '对不起，发生了错误，请稍后再试。',
                role: 'assistant',
                timestamp: new Date().toISOString(),
                key: loadingMessageKey,
              }
            : msg
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: 1000,
        margin: '0 auto',
        height: 'calc(100vh - 150px)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* 消息列表区域 */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {messages.length === 0 ? (
          <Welcome
            // variant='borderless'
            icon={
              <FaceRetouchingNaturalTwoToneIcon
                style={{ fontSize: 60, color: '#1890ff' }}
              />
            }
            title='CTD Aging Database AI Assistant'
            description='You can ask any questions about the aging database'
          />
        ) : (
          <Bubble.List
            ref={listRef}
            style={{ flex: 1, overflow: 'auto', padding: '40px' }}
            roles={roles}
            items={messages}
          />
        )}
      </div>

      {/* 输入发送组件 */}
      <div style={{ padding: '5px 0' }}>
        <Sender
          loading={loading}
          onSubmit={handleSend}
          placeholder='输入您的问题...'
          style={{ borderRadius: 20 }}
        />
      </div>
    </div>
  );
};

export default AIChatbot;
