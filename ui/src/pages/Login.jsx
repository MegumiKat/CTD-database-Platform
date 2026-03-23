import React from 'react';
import { Form, Input, Button, Checkbox, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/useAuth';
import { BASE_URL } from '@/config/config';
import '@/styles/Login.scss';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const loginUser = (username, password, remember) => {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);
    fetch(`${BASE_URL}/user/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.access_token && data.user_group) {
          message.success('Login successful!');
          login(username, data.access_token, data.user_group);
          if (remember) {
            sessionStorage.setItem('username', username);
            sessionStorage.setItem('password', password);
          } else {
            sessionStorage.removeItem('username');
            sessionStorage.removeItem('password');
          }
          navigate('/app/dashboard');
        } else if ('detail' in data) {
          message.error(data.detail);
        }
      })
      .catch(() => {
        message.error('Connection refused.');
      });
  };

  const onFinish = (values) => {
    loginUser(values.username, values.password, values.remember);
  };

  return (
    <div className='login-page'>
      <div className='login-box'>
        <div className='illustration-wrapper'>
          <img src='/background.png' alt='Login' />
        </div>
        <Form
          name='login-form'
          autoComplete='off'
          initialValues={{
            remember: true,
            username: sessionStorage.getItem('username') || '',
            password: sessionStorage.getItem('password') || '',
          }}
          onFinish={onFinish}
        >
          <p className='form-title'>
            <img src='/SYENSQO_Tagline_LOGO_H_BLACK.png' alt='Tagline Logo' />
          </p>
          <p className='form-subtitle'>CTD Aging Database</p>
          <Form.Item
            name='username'
            rules={[{ required: true, message: 'Please input your username!' }]}
          >
            <Input placeholder='Username' />
          </Form.Item>

          <Form.Item
            name='password'
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password placeholder='Password' />
          </Form.Item>

          <Form.Item name='remember' valuePropName='checked'>
            <Checkbox>Remember me</Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              type='primary'
              htmlType='submit'
              className='login-form-button rounded-md shadow-md transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1'
            >
              LOGIN
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}

export default Login;
