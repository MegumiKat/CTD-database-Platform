import React from 'react';
import { useState, useEffect } from 'react';
import { NavLink, useLocation, Outlet } from 'react-router-dom';
import { Menu, Layout, Button, Breadcrumb, theme } from 'antd';
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import StorageIcon from '@mui/icons-material/Storage';
import ScienceIcon from '@mui/icons-material/Science';
import FolderTwoToneIcon from '@mui/icons-material/FolderTwoTone';
import SupervisorAccountTwoToneIcon from '@mui/icons-material/SupervisorAccountTwoTone';
import FaceRetouchingNaturalTwoToneIcon from '@mui/icons-material/FaceRetouchingNaturalTwoTone';
import logo from '@/assets/syensqo_logo.svg';
import { useAuth } from '@/context/useAuth';
import { AgingDataProvider } from '@/context/AgingDataContext';

const MenuItems = [
  {
    key: '/app/dashboard',
    label: 'Dashboard',
    icon: <DashboardIcon style={{ fontSize: '20px' }} />,
    roles: ['admin', 'user', 'manager'],
  },
  {
    key: '/app/upload',
    label: 'Upload',
    icon: <CloudUploadIcon style={{ fontSize: '20px' }} />,
    roles: ['admin', 'manager'],
  },
  {
    key: '/app/database',
    label: 'Database',
    icon: <StorageIcon style={{ fontSize: '20px' }} />,
    roles: ['admin', 'manager', 'user'],
    children: [
      {
        key: '/app/database/aging',
        label: 'AgingDB',
        icon: <ScienceIcon style={{ fontSize: '18px' }} />,
        roles: ['admin', 'manager', 'user'],
      },
    ],
  },
  {
    key: '/app/reports',
    label: 'Reports',
    icon: <FolderTwoToneIcon style={{ fontSize: '20px' }} />,
    roles: ['admin', 'manager', 'user'],
  },
  {
    key: '/app/llm',
    label: 'AI Assistant',
    icon: <FaceRetouchingNaturalTwoToneIcon style={{ fontSize: '20px' }} />,
    roles: ['admin', 'manager', 'user'],
  },
  {
    key: '/app/admin',
    label: 'Admin',
    icon: <SupervisorAccountTwoToneIcon style={{ fontSize: '20px' }} />,
    roles: ['admin', 'manager'],
  },
];

const { Header, Sider, Content } = Layout;

function App() {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const [collapsed, setCollapsed] = useState(false);
  const [currentMenu, setCurrentMenu] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const location = useLocation();
  const { user } = useAuth();
  const userRole = user?.userRole;

  useEffect(() => {
    setSelectedKeys([location.pathname]);
    const findMenuItem = (items, key) => {
      for (let item of items) {
        if (item.key === key) {
          return [item];
        }
        if (item.children) {
          const found = findMenuItem(item.children, key);
          if (found.length) {
            return [item, ...found];
          }
        }
      }
      return [];
    };
    const currentMenuPath = findMenuItem(MenuItems, location.pathname);
    setCurrentMenu(currentMenuPath);
  }, [location]);

  const renderMenuItems = (items) => {
    return items
      .filter((item) => item.roles && item.roles.includes(userRole))
      .map((item) => {
        if (item.children) {
          return {
            key: item.key,
            label: item.label,
            icon: item.icon,
            children: renderMenuItems(item.children),
          };
        }
        return {
          key: item.key,
          label: <NavLink to={item.key}>{item.label}</NavLink>,
          icon: item.icon,
        };
      });
  };

  const breadcrumbItems = [
    {
      href: '/',
      title: <HomeOutlined />,
    },
    ...currentMenu.map((item) => ({
      title: item.label,
    })),
  ];

  return (
    <AgingDataProvider>
      <Layout className='h-screen'>
        <Sider
          className='sidebar h-full'
          trigger={null}
          collapsible
          collapsed={collapsed}
        >
          <div className='logo flex w-auto h-[100px] items-center justify-center bg-[#001529]'>
            <img
              className='logo-icon flex w-[75px] h-auto items-center justify-center mb-2.5'
              src={logo}
              alt=''
            />
          </div>
          <Menu
            className='menu flex flex-col gap-4 text-base relative'
            theme='dark'
            defaultOpenKeys={['/app/database']}
            selectedKeys={selectedKeys}
            mode='inline'
            items={renderMenuItems(MenuItems)}
          />
        </Sider>
        <Layout className='flex flex-col'>
          <Header
            style={{
              padding: 0,
              background: colorBgContainer,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <Button
                type='text'
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  fontSize: '8px',
                  width: 64,
                  height: 64,
                }}
              />
              <Breadcrumb
                items={breadcrumbItems}
                style={{
                  display: 'inline-block',
                  margin: '16px 10px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  fontFamily: 'monospace',
                }}
              />
            </div>
          </Header>
          <Content
            className='flex-1 overflow-auto'
            style={{
              margin: '16px 16px',
              padding: 24,
              minHeight: 200,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </AgingDataProvider>
  );
}

export default App;
