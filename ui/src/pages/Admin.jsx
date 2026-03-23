import React from 'react';
import { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Modal, message, Table, Tabs } from 'antd';
import {
  UserOutlined,
  LockOutlined,
  PlusOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { useAuth } from '@/context/useAuth';
import { BASE_URL } from '@/config/config';
import { post, get, del } from '@/service/request';
import '@/styles/Admin.scss';

const Admin = () => {
  const [form] = Form.useForm();
  const [categoryForm] = Form.useForm();
  const [deleteForm] = Form.useForm();
  const [isUserModalVisible, setIsUserModalVisible] = useState(false);
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [modalType, setModalType] = useState(''); // 'user' or 'category'
  const [userGroup, setUserGroup] = useState('');
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('1');
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedCategoryForDeletion, setSelectedCategoryForDeletion] =
    useState(null);
  const { user } = useAuth();
  const currentUser = user?.username;

  const options = [
    { label: 'user', value: 'user' },
    { label: 'manager', value: 'manager' },
  ];

  useEffect(() => {
    fetchUsers();
    fetchCategories();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await get(`${BASE_URL}/user/all_users_info`);
      setUsers(response);
    } catch (error) {
      message.error('Failed to fetch users');
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await get(`${BASE_URL}/sample/get_all_categories`);
      const filteredCategories = response.filter(
        (cat) => cat.category !== 'batch_number'
      );
      setCategories(filteredCategories);
    } catch (error) {
      message.error('Failed to fetch categories');
    }
  };

  const clearInput = () => {
    form.resetFields();
    categoryForm.resetFields();
  };

  const selectUserGroup = (value) => {
    setUserGroup(value);
  };

  const showDeleteModal = (type) => {
    setModalType(type);
    setIsDeleteModalVisible(true);
  };

  const handleDelete = async () => {
    if (modalType === 'category') {
      // First trigger form validation through deleteForm.validateFields
      try {
        await deleteForm.validateFields([
          'categoryToDelete',
          'optionsToDelete',
        ]);
      } catch (error) {
        // If validation fails, don't continue execution
        console.log('Validation Failed:', error);
        return;
      }

      try {
        for (const optionValue of selectedItems) {
          await del(
            `${BASE_URL}/sample/delete_category_option/${selectedCategoryForDeletion}/${optionValue}`
          );
        }
        message.success('Selected category options deleted successfully');
        fetchCategories(); // Re-fetch categories
        setIsDeleteModalVisible(false); // Close modal
        setSelectedCategoryForDeletion(null); // Reset state
        setSelectedItems([]);
        deleteForm.resetFields(); // Reset form
      } catch (error) {
        message.error(error.response?.data?.detail || 'Delete failed');
      }
    } else if (modalType === 'user') {
      // User deletion logic
      if (!selectedItems.length) {
        message.warning('Please select users to delete');
        return;
      }
      if (selectedItems.includes(currentUser)) {
        message.error('You cannot delete yourself');
        setIsDeleteModalVisible(false);
        setSelectedItems([]);
        deleteForm.resetFields();
        return;
      }
      if (selectedItems.includes('ssd')) {
        message.error('Admin user cannot be deleted');
        setIsDeleteModalVisible(false);
        setSelectedItems([]);
        deleteForm.resetFields();
        return;
      }
      try {
        for (const username of selectedItems) {
          await del(`${BASE_URL}/user/delete_user/${username}`);
        }
        message.success(
          `User${selectedItems.length > 1 ? 's' : ''} deleted successfully`
        );
        fetchUsers();
        setIsDeleteModalVisible(false);
        setSelectedItems([]);
        deleteForm.resetFields();
      } catch (error) {
        message.error(error.response?.data?.detail || 'Delete failed');
      }
    }
  };

  const onUserFinish = async (values) => {
    const data = {
      username: values.username,
      password: values.password,
      user_group: userGroup,
    };
    try {
      await post(`${BASE_URL}/user/register`, data);
      message.success('User created successfully');
      clearInput();
      setIsUserModalVisible(false);
      fetchUsers();
    } catch (error) {
      message.error(error.response?.data?.detail || 'Operation failed');
    }
  };

  const onCategoryFinish = async (values) => {
    try {
      const optionData = {
        value: values.categoryOption,
        label: values.categoryOption,
      };

      await post(
        `${BASE_URL}/sample/create_new_category_option/${values.category}`,
        optionData
      );

      message.success('Category option created successfully');
      clearInput();
      setIsCategoryModalVisible(false);
      fetchCategories();
    } catch (error) {
      message.error(error.response?.data?.detail || 'Operation failed');
    }
  };

  const userColumns = [
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: 'User Group',
      dataIndex: 'user_group',
      key: 'user_group',
    },
  ];

  const categoryColumns = [
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
    },
    {
      title: 'Options',
      dataIndex: 'options',
      key: 'options',
      render: (options) => options?.map((opt) => opt.label).join(', ') || '-',
      width: '60%',
    },
  ];

  const items = [
    {
      key: '1',
      label: 'User Management',
      children: (
        <div className='content-section'>
          <div className='admin-action-buttons'>
            <Button
              type='primary'
              icon={<PlusOutlined />}
              onClick={() => setIsUserModalVisible(true)}
              className='bg-blue-500'
            >
              New User
            </Button>
            <Button
              type='primary'
              danger
              icon={<DeleteOutlined />}
              onClick={() => showDeleteModal('user')}
            >
              Delete User
            </Button>
          </div>
          <Table
            columns={userColumns}
            dataSource={users}
            rowKey='username'
            className='admin-table'
          />
        </div>
      ),
    },
    {
      key: '2',
      label: 'Category Management',
      children: (
        <div className='content-section'>
          <div className='admin-action-buttons'>
            <Button
              type='primary'
              icon={<PlusOutlined />}
              onClick={() => setIsCategoryModalVisible(true)}
              className='bg-blue-500'
            >
              New Category Option
            </Button>
            <Button
              type='primary'
              danger
              icon={<DeleteOutlined />}
              onClick={() => showDeleteModal('category')}
            >
              Delete Category Option(s)
            </Button>
          </div>
          <Table
            columns={categoryColumns}
            dataSource={categories}
            rowKey='category'
            className='admin-table'
          />
        </div>
      ),
    },
  ];

  return (
    <div className='p-6'>
      <div className='admin-tabs'>
        <Tabs
          items={items}
          onChange={setActiveTab}
          activeKey={activeTab}
          size='middle'
          className='admin-tabs-bar'
        />
      </div>

      {/* User Creation Modal */}
      <Modal
        title='Create New User'
        open={isUserModalVisible}
        onCancel={() => {
          setIsUserModalVisible(false);
          clearInput();
        }}
        footer={null}
        centered
        className='admin-modal'
      >
        <Form
          form={form}
          className='admin-form'
          autoComplete='off'
          name='register'
          onFinish={onUserFinish}
          layout='vertical'
          size='middle'
        >
          <Form.Item
            name='username'
            rules={[{ required: true, message: 'Please input username!' }]}
          >
            <Input prefix={<UserOutlined />} placeholder='Username' />
          </Form.Item>

          <Form.Item
            name='password'
            rules={[{ required: true, message: 'Please input password!' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder='Password' />
          </Form.Item>

          <Form.Item
            name='userGroup'
            rules={[{ required: true, message: 'Please select user group!' }]}
          >
            <Select
              placeholder='User Group'
              options={options}
              onSelect={selectUserGroup}
            />
          </Form.Item>

          <Form.Item>
            <Button type='primary' htmlType='submit' block>
              Create
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Category Option Creation Modal */}
      <Modal
        title='Create Category Option'
        open={isCategoryModalVisible}
        onCancel={() => {
          setIsCategoryModalVisible(false);
          categoryForm.resetFields();
        }}
        footer={null}
        centered
        className='admin-modal'
      >
        <Form
          form={categoryForm}
          className='admin-form'
          autoComplete='off'
          onFinish={onCategoryFinish}
          layout='vertical'
          size='middle'
        >
          <Form.Item
            name='category'
            rules={[{ required: true, message: 'Please select a category!' }]}
          >
            <Select
              placeholder='Select Category'
              options={categories.map((cat) => ({
                label: cat.category,
                value: cat.category,
              }))}
            />
          </Form.Item>

          <Form.Item
            name='categoryOption'
            rules={[
              { required: true, message: 'Please input category option!' },
            ]}
          >
            <Input
              prefix={<PlusOutlined />}
              placeholder='New Category Option'
            />
          </Form.Item>

          <Form.Item>
            <Button type='primary' htmlType='submit' block>
              Create
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        title={`Delete ${modalType === 'user' ? 'User' : 'Category Option'}`}
        open={isDeleteModalVisible}
        onOk={handleDelete}
        onCancel={() => {
          setIsDeleteModalVisible(false);
          setSelectedItems([]);
          setSelectedCategoryForDeletion(null);
          deleteForm.resetFields();
        }}
        okText='Delete'
        cancelText='Cancel'
        okButtonProps={{ danger: true }}
        className='admin-modal'
      >
        <Form form={deleteForm} layout='vertical' className='admin-form'>
          {modalType === 'category' && (
            <>
              <Form.Item
                name='categoryToDelete'
                label='Category'
                rules={[
                  { required: true, message: 'Please select a category!' },
                ]}
              >
                <Select
                  placeholder='Select category'
                  onChange={(value) => {
                    setSelectedCategoryForDeletion(value);
                    setSelectedItems([]);
                    deleteForm.setFieldsValue({ optionsToDelete: [] });
                  }}
                  options={categories.map((cat) => ({
                    label: cat.category,
                    value: cat.category,
                  }))}
                />
              </Form.Item>

              <Form.Item
                name='optionsToDelete'
                label='Options to Delete'
                rules={[
                  {
                    required: true,
                    message: 'Please select at least one option to delete!',
                  },
                ]}
              >
                <Select
                  mode='multiple'
                  placeholder='Select options'
                  disabled={!selectedCategoryForDeletion}
                  onChange={(values) => setSelectedItems(values)}
                  value={selectedItems}
                  options={
                    selectedCategoryForDeletion
                      ? categories
                          .find(
                            (cat) =>
                              cat.category === selectedCategoryForDeletion
                          )
                          ?.options?.map((opt) => ({
                            label: opt.label,
                            value: opt.value,
                          })) || []
                      : []
                  }
                />
              </Form.Item>
            </>
          )}
          {modalType === 'user' && (
            <Form.Item
              name='items'
              rules={[
                { required: true, message: `Please select items to delete!` },
              ]}
            >
              <Select
                mode='multiple'
                placeholder='Select users to delete'
                onChange={(values) => setSelectedItems(values)}
                options={users.map((user) => ({
                  label: user.username,
                  value: user.username,
                }))}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default Admin;
