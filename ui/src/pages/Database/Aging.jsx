import React from 'react';
import { useState, useEffect, useContext } from 'react';
import { Table, Input, Tooltip, Button, Popconfirm, message } from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import Fuse from 'fuse.js';
import { AgingDataContext } from '@/context/AgingDataContext';
import { BASE_URL } from '@/config/config';
import { del, put, handleErrorResponse } from '@/service/request';

function toSnakeCase(obj) {
  const newObj = {};
  for (const key in obj) {
    const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
    newObj[snakeKey] = obj[key];
  }
  return newObj;
}

function AgingDB() {
  const { data, loading, fetchData } = useContext(AgingDataContext);
  const [searchGradeText, setSearchGradeText] = useState('');
  const [filteredData, setFilteredData] = useState([]);
  const [expandRowKeys, setExpandRowKeys] = useState([]);
  const [editingRow, setEditingRow] = useState(null);
  const [editCache, setEditCache] = useState({});

  const userRole = JSON.parse(sessionStorage.getItem('user'))?.userRole;
  const allowedRoles = ['admin', 'manager'];

  useEffect(() => {
    setFilteredData(data);
  }, [data]);

  const handleGradeSearch = (e) => {
    const value = e.target.value;
    setSearchGradeText(value);
    if (value === '') {
      setFilteredData(data); // Reset to original data if search text is empty
    } else {
      // Filter data by sample grade
      const fuse = new Fuse(data, {
        keys: ['sampleGrade'],
        threshold: 0.3,
      });
      const result = fuse.search(value);
      setFilteredData(result.map(({ item }) => item));
    }
  };

  const handleExpand = (expanded, record) => {
    if (expanded) {
      setExpandRowKeys([...expandRowKeys, record.sampleGrade]);
    } else {
      setExpandRowKeys(
        expandRowKeys.filter((key) => key !== record.sampleGrade)
      );
    }
  };

  const handleRefresh = async () => {
    try {
      await fetchData();
    } catch (error) {
      console.error('Failed to refresh data:', error);
    }
  };

  const handleDelete = (record) => {
    del(`${BASE_URL}/aging/delete_request_data/${record.id}`, {})
      .then((res) => {
        message.success(res.message);
        handleRefresh();
      })
      .catch((error) => {
        handleErrorResponse(error).then((errorMessage) => {
          message.error(errorMessage);
        });
      });
  };

  const handleEdit = (record) => {
    setEditingRow(record.id);
    setEditCache({ ...record });
  };

  const handleCancel = () => {
    setEditingRow(null);
    setEditCache({});
  };

  const handleSave = (record) => {
    // save data to database
    const payload = toSnakeCase(editCache);
    put(`${BASE_URL}/aging/update_existing_data/${record.id}`, payload)
      .then((res) => {
        message.success('Data saved successfully!');
        handleRefresh();
      })
      .catch((error) => {
        handleErrorResponse(error).then((errorMessage) => {
          message.error(errorMessage);
        });
      });
    setEditingRow(null);
    setEditCache({});
  };

  // eslint-disable-next-line react/display-name
  const renderEditableCell = (dataIndex) => (text, record) => {
    const isEditingRow = editingRow === record.id;
    return isEditingRow ? (
      <Input
        value={editCache[dataIndex]}
        onChange={(e) =>
          setEditCache({ ...editCache, [dataIndex]: e.target.value })
        }
        style={{ width: 80 }}
      />
    ) : (
      text
    );
  };

  const mainColumns = [
    {
      title: (
        <div className='search-input-container'>
          <span>Sample Grade</span>
          <Input
            placeholder='Search'
            value={searchGradeText}
            onChange={handleGradeSearch}
            style={{ width: 200, marginLeft: 16 }}
            suffix={<SearchOutlined />}
          />
        </div>
      ),
      dataIndex: 'sampleGrade',
      width: '40%',
      ellipsis: true,
    },
    {
      title: 'Last Updated',
      dataIndex: 'lastUpdated',
      render: (text) => new Date(text).toLocaleString(),
      sorter: {
        compare: (a, b) => new Date(a.lastUpdated) - new Date(b.lastUpdated),
      },
      defaultSortOrder: 'descend',
    },
  ];

  const subColumns = [
    {
      title: 'Test Date',
      dataIndex: 'testDate',
      render: (text) =>
        new Date(text).toLocaleDateString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }),
      fixed: 'left',
      defaultSortOrder: 'descend',
      sorter: {
        compare: (a, b) => new Date(a.testDate) - new Date(b.testDate),
      },
    },
    {
      title: 'Sampling Time (Hr)',
      dataIndex: 'samplingTime',
      fixed: 'left',
      sorter: {
        compare: (a, b) => a.samplingTime - b.samplingTime,
      },
    },
    {
      title: 'Aging Type',
      dataIndex: 'agingType',
      // fixed: 'left',
      filters: [
        { text: 'Air', value: 'Air' },
        { text: 'ATF', value: 'ATF' },
        { text: 'Coolant', value: 'Coolant' },
        { text: 'Others', value: 'Others' },
      ],
      filterSearch: true,
      onFilter: (value, record) => record.agingType.indexOf(value) === 0,
    },
    {
      title: 'Sample Type',
      dataIndex: 'sampleType',
      // fixed: 'left',
      filters: [
        { text: 'PPA', value: 'PPA' },
        { text: 'PPS', value: 'PPS' },
        { text: 'LCP', value: 'LCP' },
        { text: 'PEEK', value: 'PEEK' },
        { text: 'Others', value: 'Others' },
      ],
      filterSearch: true,
      onFilter: (value, record) => record.sampleType.indexOf(value) === 0,
    },
    {
      title: 'Fluid Grade',
      dataIndex: 'fluidGrade',
    },
    {
      title: 'Temperature (°C)',
      dataIndex: 'temperature',
    },
    {
      title: 'Lot #',
      dataIndex: 'lotNumber',
    },
    {
      title: 'Test ID',
      dataIndex: 'testId',
    },
    {
      title: 'Supplier',
      dataIndex: 'supplier',
    },
    {
      title: 'Additional Details',
      dataIndex: 'additionalDetails',
      ellipsis: {
        showTitle: false,
      },
      render: (text) => (
        <Tooltip placement='topLeft' title={text}>
          <div
            style={{
              width: '100px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {text}
          </div>
        </Tooltip>
      ),
    },
    {
      title: 'Tensile Modulus [MPa]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'tensileModulusMean',
          render: renderEditableCell('tensileModulusMean'),
        },
        {
          title: 'Std',
          dataIndex: 'tensileModulusStd',
          render: renderEditableCell('tensileModulusStd'),
        },
      ],
      editable: true,
    },
    {
      title: 'Tensile Stress at Break [MPa]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'tensileStressAtBreakMean',
          render: renderEditableCell('tensileStressAtBreakMean'),
        },
        {
          title: 'Std',
          dataIndex: 'tensileStressAtBreakStd',
          render: renderEditableCell('tensileStressAtBreakStd'),
        },
      ],
    },
    {
      title: 'Tensile Strain at Break [%]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'tensileStrainAtBreakMean',
          render: renderEditableCell('tensileStrainAtBreakMean'),
        },
        {
          title: 'Std',
          dataIndex: 'tensileStrainAtBreakStd',
          render: renderEditableCell('tensileStrainAtBreakStd'),
        },
      ],
    },
    {
      title: 'Tensile Stress at Yield [MPa]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'tensileStressAtYieldMean',
          render: renderEditableCell('tensileStressAtYieldMean'),
        },
        {
          title: 'Std',
          dataIndex: 'tensileStressAtYieldStd',
          render: renderEditableCell('tensileStressAtYieldStd'),
        },
      ],
    },
    {
      title: 'Tensile Strain at Yield [%]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'tensileStrainAtYieldMean',
          render: renderEditableCell('tensileStrainAtYieldMean'),
        },
        {
          title: 'Std',
          dataIndex: 'tensileStrainAtYieldStd',
          render: renderEditableCell('tensileStrainAtYieldStd'),
        },
      ],
    },
    {
      title: 'Charpy Impact Strength Notched [KJ/m2]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'charpyImpactStrengthNotchedMean',
          render: renderEditableCell('charpyImpactStrengthNotchedMean'),
        },
        {
          title: 'Std',
          dataIndex: 'charpyImpactStrengthNotchedStd',
          render: renderEditableCell('charpyImpactStrengthNotchedStd'),
        },
      ],
    },
    {
      title: 'Charpy Impact Strength Unnotched [KJ/m2]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'charpyImpactStrengthUnnotchedMean',
          render: renderEditableCell('charpyImpactStrengthUnnotchedMean'),
        },
        {
          title: 'Std',
          dataIndex: 'charpyImpactStrengthUnnotchedStd',
          render: renderEditableCell('charpyImpactStrengthUnnotchedStd'),
        },
      ],
    },
    {
      title: 'Izod Impact Strength Notched [KJ/m2]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'izodImpactStrengthNotchedMean',
          render: renderEditableCell('izodImpactStrengthNotchedMean'),
        },
        {
          title: 'Std',
          dataIndex: 'izodImpactStrengthNotchedStd',
          render: renderEditableCell('izodImpactStrengthNotchedStd'),
        },
      ],
    },
    {
      title: 'Izod Impact Strength Unnotched [KJ/m2]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'izodImpactStrengthUnnotchedMean',
          render: renderEditableCell('izodImpactStrengthUnnotchedMean'),
        },
        {
          title: 'Std',
          dataIndex: 'izodImpactStrengthUnnotchedStd',
          render: renderEditableCell('izodImpactStrengthUnnotchedStd'),
        },
      ],
    },
    {
      title: 'Flexural Modulus [MPa]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'flexuralModulusMean',
          render: renderEditableCell('flexuralModulusMean'),
        },
        {
          title: 'Std',
          dataIndex: 'flexuralModulusStd',
          render: renderEditableCell('flexuralModulusStd'),
        },
      ],
    },
    {
      title: 'Flexural Stress at Break [MPa]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'flexuralStressAtBreakMean',
          render: renderEditableCell('flexuralStressAtBreakMean'),
        },
        {
          title: 'Std',
          dataIndex: 'flexuralStressAtBreakStd',
          render: renderEditableCell('flexuralStressAtBreakStd'),
        },
      ],
    },
    {
      title: 'Flexural Strain at Break [%]',
      children: [
        {
          title: 'Mean',
          dataIndex: 'flexuralStrainAtBreakMean',
          render: renderEditableCell('flexuralStrainAtBreakMean'),
        },
        {
          title: 'Std',
          dataIndex: 'flexuralStrainAtBreakStd',
          render: renderEditableCell('flexuralStrainAtBreakStd'),
        },
      ],
    },
    {
      title: 'Operation',
      dataIndex: 'operation',
      align: 'center',
      render: (_, record) => {
        const isEditingRow = editingRow === record.id;
        return isEditingRow ? (
          <span>
            <Popconfirm
              title='Sure to save?'
              onConfirm={() => handleSave(record)}
            >
              <Button type='primary' className='ml-2 mr-2 w-15'>
                Save
              </Button>
            </Popconfirm>
            <Button onClick={handleCancel} className='mr-2 w-15'>
              Cancel
            </Button>
          </span>
        ) : (
          <span>
            <Button
              type='primary'
              onClick={() => handleEdit(record)}
              className='ml-2 mr-2 w-15'
            >
              Edit
            </Button>
            <Popconfirm
              title='Sure to delete?'
              onConfirm={() => handleDelete(record)}
            >
              <Button danger className='w-15 mr-2'>
                Delete
              </Button>
            </Popconfirm>
          </span>
        );
      },
      fixed: 'right',
    },
  ];

  const filteredSubColumns = allowedRoles.includes(userRole)
    ? subColumns
    : subColumns.filter((col) => col.dataIndex !== 'operation');

  const expandedRowRender = (record) => {
    return (
      <Table
        dataSource={record.data}
        columns={filteredSubColumns}
        rowKey={(record) => record.samplingTime}
        pagination={false}
        bordered
        size='small'
        scroll={{ x: 'max-content' }}
      />
    );
  };

  return (
    <div className='flex-1 overflow-hidden'>
      <Button
        className='mb-6 mt-2'
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
        loading={loading}
      >
        Refresh Data
      </Button>
      <Button
        className='mb-6 mt-2 ml-2'
        type='primary'
        icon={<DownloadOutlined />}
      >
        Export Data
      </Button>
      <Table
        dataSource={filteredData}
        columns={mainColumns}
        expandable={{
          expandedRowRender,
          expandRowKeys,
          onExpand: handleExpand,
        }}
        bordered={true}
        loading={loading}
        rowKey='sampleGrade'
        scroll={{ y: 'calc(100vh - 340px)' }} // 设置表格内容的最大高度，表头固定
        pagination={{
          // pageSize: 50,
          showTotal: (total) => `Total ${total} items`,
        }}
      />
    </div>
  );
}

export default AgingDB;
