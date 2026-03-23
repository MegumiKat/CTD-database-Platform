import React, { useState, useContext, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Select,
  Button,
  message,
  Row,
  Col,
  Card,
  Empty,
  Space,
  Divider,
  Tag,
  Typography,
  Switch,
} from 'antd';
import { LineChartOutlined, SettingOutlined } from '@ant-design/icons';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import { AgingDataContext } from '@/context/AgingDataContext';
import '@/styles/Dashboard.scss';
import noDataSvg from '@/assets/no_data.svg';
import PropTypes from 'prop-types';

const { Option } = Select;
const { Text } = Typography;

// Color array for assigning different colors to each data field
const COLORS = [
  '#1890ff',
  '#52c41a',
  '#faad14',
  '#f5222d',
  '#722ed1',
  '#13c2c2',
  '#eb2f96',
  '#fa8c16',
];

// Function to get display name for data fields
const getFieldDisplayName = (field) => {
  const displayNames = {
    tensileModulusMean: 'Tensile Modulus [MPa]',
    tensileStressAtBreakMean: 'Tensile Stress at Break [MPa]',
    tensileStrainAtBreakMean: 'Tensile Strain at Break [%]',
    tensileStressAtYieldMean: 'Tensile Stress at Yield [MPa]',
    tensileStrainAtYieldMean: 'Tensile Strain at Yield [%]',
    flexuralModulusMean: 'Flexural Modulus [MPa]',
    flexuralStressAtBreakMean: 'Flexural Stress at Break [MPa]',
    flexuralStrainAtBreakMean: 'Flexural Strain at Break [%]',
    charpyImpactStrengthNotchedMean: 'Charpy Impact Strength Notched [KJ/m²]',
    charpyImpactStrengthUnnotchedMean:
      'Charpy Impact Strength Unnotched [KJ/m²]',
    izodImpactStrengthNotchedMean: 'Izod Impact Strength Notched [KJ/m²]',
    izodImpactStrengthUnnotchedMean: 'Izod Impact Strength Unnotched [KJ/m²]',
    // Add other field display names as needed
  };

  return displayNames[field] || field;
};

function Dashboard() {
  const location = useLocation();
  const { data, loading } = useContext(AgingDataContext); // Get shared data
  const [selectedGrades, setSelectedGrades] = useState([]);
  const [selectedDataField, setSelectedDataField] = useState(null);
  const [selectedTemperature, setSelectedTemperature] = useState(null);
  const [selectedAgingTimes, setSelectedAgingTimes] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [showLabels, setShowLabels] = useState(true);

  // 使用useMemo缓存availableDataFields的计算结果
  const availableDataFields = useMemo(() => {
    // Find the first valid sample data
    for (const item of data) {
      if (item.data && item.data.length > 0) {
        const sampleData = item.data[0];
        return Object.keys(sampleData).filter(
          (key) =>
            key.endsWith('Mean') &&
            !key.startsWith('id') &&
            key !== 'samplingTime' &&
            key !== 'temperature'
        );
      }
    }
    return [];
  }, [data]);

  // 获取当前选择的sample grades的所有temperature
  const availableTemperatures = useMemo(() => {
    const temperatures = new Set();

    if (selectedGrades.length === 0) return [];

    data.forEach((item) => {
      if (selectedGrades.includes(item.sampleGrade)) {
        item.data.forEach((d) => {
          if (d.temperature !== null && d.temperature !== undefined) {
            temperatures.add(d.temperature);
          }
        });
      }
    });

    return [...temperatures].sort((a, b) => a - b);
  }, [data, selectedGrades]);

  // Get all aging times for selected grades based on current temperature
  const availableAgingTimes = useMemo(() => {
    const agingTimes = new Set();

    if (selectedGrades.length === 0) return [];

    data.forEach((item) => {
      if (selectedGrades.includes(item.sampleGrade)) {
        item.data.forEach((d) => {
          if (
            (!selectedTemperature || d.temperature === selectedTemperature) &&
            d.samplingTime !== null &&
            d.samplingTime !== undefined &&
            d.samplingTime !== ''
          ) {
            agingTimes.add(d.samplingTime);
          }
        });
      }
    });

    return [...agingTimes].sort((a, b) => a - b);
  }, [data, selectedGrades, selectedTemperature]);

  // Reset temperature and aging times when sample grades change
  useEffect(() => {
    setSelectedTemperature(null);
    setSelectedAgingTimes([]);
  }, [selectedGrades]);

  // Reset aging times when temperature changes
  useEffect(() => {
    setSelectedAgingTimes([]);
  }, [selectedTemperature]);

  // 用于在UI中显示哪些样品有特定温度的数据
  const getSampleGradesWithTemperature = (temp) => {
    return data
      .filter(
        (item) =>
          selectedGrades.includes(item.sampleGrade) &&
          item.data.some((d) => d.temperature === temp)
      )
      .map((item) => item.sampleGrade);
  };

  // 用于在UI中显示哪些样品有特定老化时间的数据
  const getSampleGradesWithAgingTime = (time) => {
    return data
      .filter(
        (item) =>
          selectedGrades.includes(item.sampleGrade) &&
          item.data.some(
            (d) =>
              d.samplingTime === time &&
              (!selectedTemperature || d.temperature === selectedTemperature)
          )
      )
      .map((item) => item.sampleGrade);
  };

  // 移除useEffect中availableDataFields的依赖，避免循环更新
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const selectedGrades = query.get('grades')?.split(',') || [];

    // Initialize data source
    const initialData = data.filter((item) =>
      selectedGrades.includes(item.sampleGrade)
    );

    const newSelectedGrades = [];
    let validAgingTimes = [];

    initialData.forEach((item) => {
      newSelectedGrades.push(item.sampleGrade);
      // 只收集有效的samplingTime值
      const firstValidSamplingTime = item.data.find(
        (d) =>
          d.samplingTime !== null &&
          d.samplingTime !== undefined &&
          d.samplingTime !== ''
      )?.samplingTime;

      if (firstValidSamplingTime) {
        validAgingTimes.push(firstValidSamplingTime);
      }
    });

    setSelectedGrades(newSelectedGrades);
    setSelectedAgingTimes(validAgingTimes);

    // 只在初始化时设置dataField，避免每次更新都重置
    if (!selectedDataField && availableDataFields.length > 0) {
      setSelectedDataField(availableDataFields[0]);
    }
  }, [location.search, data, selectedDataField, availableDataFields]);

  // Get all available sample grades
  const allSampleGrades = [...new Set(data.map((item) => item.sampleGrade))];

  // Generate chart
  const generateChart = () => {
    if (selectedGrades.length === 0) {
      message.warning('Please select at least one sample grade!');
      return;
    }

    if (!selectedDataField) {
      message.warning('Please select a data field!');
      return;
    }

    if (selectedAgingTimes.length === 0) {
      message.warning('Please select at least one aging time!');
      return;
    }

    const newChartData = [];

    // Create a data point for each sample grade
    selectedGrades.forEach((grade) => {
      const gradeItem = data.find((item) => item.sampleGrade === grade);
      if (gradeItem) {
        const dataPoint = {
          sampleGrade: grade,
        };

        // 标记该样品可能没有某些老化时间的数据
        let hasAnyData = false;

        // Add data for each selected aging time
        selectedAgingTimes.forEach((agingTime) => {
          const agingData = gradeItem.data.find(
            (d) =>
              d.samplingTime === agingTime &&
              (!selectedTemperature || d.temperature === selectedTemperature)
          );

          if (agingData && agingData[selectedDataField] !== undefined) {
            // Store as "agingTime_dataField"
            const key = `t${agingTime}`;
            dataPoint[key] = agingData[selectedDataField];
            // Store temperature information for tooltip
            dataPoint[`${key}_temp`] = agingData.temperature;
            hasAnyData = true;
          }
        });

        // 只有当样品至少有一个时间点的数据时才添加
        if (hasAnyData) {
          newChartData.push(dataPoint);
        }
      }
    });

    if (newChartData.length === 0) {
      message.warning(
        'No data available for the selected combination. Try different criteria.'
      );
      return;
    }

    setChartData(newChartData);
  };

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className='custom-tooltip'>
          <p className='tooltip-label'>{`Sample Grade: ${label}`}</p>
          <Divider style={{ margin: '8px 0' }} />
          {payload.map((entry, index) => {
            const dataKey = entry.dataKey;
            const agingTime = dataKey.substring(1); // Remove 't' prefix
            const temperature = payload[0].payload[`${dataKey}_temp`];

            return (
              <div key={index} className='tooltip-item'>
                <div
                  className='tooltip-marker'
                  style={{ backgroundColor: entry.color }}
                ></div>
                <div className='tooltip-content'>
                  <div>{getFieldDisplayName(selectedDataField)}</div>
                  <div>Aging Time: {agingTime} hours</div>
                  {temperature && <div>Temperature: {temperature}°C</div>}
                  <div className='tooltip-value'>{entry.value}</div>
                </div>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  };

  CustomTooltip.propTypes = {
    active: PropTypes.bool,
    payload: PropTypes.arrayOf(
      PropTypes.shape({
        dataKey: PropTypes.string,
        value: PropTypes.number,
        payload: PropTypes.object,
        color: PropTypes.string,
      })
    ),
    label: PropTypes.string,
  };

  return (
    <div className='dashboard-container'>
      <Card className='filter-card'>
        <div className='filter-header'>
          <Text strong>
            <SettingOutlined style={{ marginRight: '8px' }} />
            Chart Configuration
          </Text>
          <Space>
            <Switch
              checkedChildren='Show Labels'
              unCheckedChildren='Hide Labels'
              checked={showLabels}
              onChange={setShowLabels}
            />
            <Button
              className='ml-2'
              type='primary'
              icon={<LineChartOutlined />}
              onClick={generateChart}
            >
              Generate Chart
            </Button>
          </Space>
        </div>

        <Divider style={{ margin: '16px 0' }} />

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={24} md={12} lg={6}>
            <div className='filter-item'>
              <Text className='filter-label'>Sample Grade</Text>
              <Select
                mode='multiple'
                placeholder='Select Sample Grade'
                value={selectedGrades}
                onChange={setSelectedGrades}
                className='filter-select'
                showSearch
                autoClearSearchValue={false}
                optionFilterProp='children'
                filterOption={(input, option) =>
                  option.children.toLowerCase().indexOf(input.toLowerCase()) >=
                  0
                }
              >
                {allSampleGrades.map((grade) => (
                  <Option key={grade} value={grade}>
                    {grade}
                  </Option>
                ))}
              </Select>
            </div>
          </Col>

          <Col xs={24} sm={24} md={12} lg={6}>
            <div className='filter-item'>
              <Text className='filter-label'>Temperature (°C)</Text>
              <Select
                placeholder={
                  selectedGrades.length
                    ? 'Select Temperature (Optional)'
                    : 'Select Sample Grade first'
                }
                value={selectedTemperature}
                onChange={setSelectedTemperature}
                disabled={!selectedGrades.length}
                className='filter-select'
                allowClear
              >
                {availableTemperatures.map((temp) => {
                  const gradesWithTemp = getSampleGradesWithTemperature(temp);
                  const label =
                    gradesWithTemp.length < selectedGrades.length
                      ? `${temp}°C (${gradesWithTemp.length}/${selectedGrades.length} grades)`
                      : `${temp}°C`;

                  return (
                    <Option key={temp} value={temp}>
                      {label}
                    </Option>
                  );
                })}
              </Select>
            </div>
          </Col>

          <Col xs={24} sm={24} md={12} lg={6}>
            <div className='filter-item'>
              <Text className='filter-label'>Data Field</Text>
              <Select
                placeholder='Select Data Field'
                value={selectedDataField}
                onChange={setSelectedDataField}
                className='filter-select'
              >
                {availableDataFields.map((field) => (
                  <Option key={field} value={field}>
                    {getFieldDisplayName(field)}
                  </Option>
                ))}
              </Select>
            </div>
          </Col>

          <Col xs={24} sm={24} md={12} lg={6}>
            <div className='filter-item'>
              <Text className='filter-label'>Aging Time (hours)</Text>
              <Select
                mode='multiple'
                placeholder={
                  selectedGrades.length
                    ? 'Select Aging Time'
                    : 'Select Sample Grade first'
                }
                value={selectedAgingTimes}
                onChange={setSelectedAgingTimes}
                disabled={!selectedGrades.length}
                className='filter-select'
                maxTagCount='responsive'
              >
                {availableAgingTimes.map((time) => {
                  const gradesWithTime = getSampleGradesWithAgingTime(time);
                  const label =
                    gradesWithTime.length < selectedGrades.length
                      ? `${time}h (${gradesWithTime.length}/${selectedGrades.length} grades)`
                      : `${time}h`;

                  return (
                    <Option key={time} value={time}>
                      {label}
                    </Option>
                  );
                })}
              </Select>
            </div>
          </Col>
        </Row>
      </Card>

      {chartData.length > 0 ? (
        <Card className='chart-card'>
          <div className='chart-header'>
            <Text strong className='chart-title'>
              {getFieldDisplayName(selectedDataField)} Comparison
            </Text>
            {selectedTemperature && (
              <Tag color='blue'>Temperature: {selectedTemperature}°C</Tag>
            )}
          </div>

          <div className='chart-container'>
            <ResponsiveContainer width='100%' height={500}>
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                <XAxis
                  dataKey='sampleGrade'
                  angle={-45}
                  textAnchor='end'
                  tick={{ fontSize: 12 }}
                  interval={0}
                  height={70}
                />
                <YAxis
                  label={{
                    value: getFieldDisplayName(selectedDataField),
                    angle: -90,
                    position: 'insideLeft',
                    style: { textAnchor: 'middle' },
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => {
                    const agingTime = value.substring(1); // Remove 't' prefix
                    return `Aging Time: ${agingTime} hours`;
                  }}
                  wrapperStyle={{ paddingTop: 20 }} //
                  layout='horizontal'
                  verticalAlign='bottom'
                  align='center'
                />
                {selectedAgingTimes.map((agingTime, index) => {
                  const key = `t${agingTime}`;
                  return (
                    <Bar
                      key={key}
                      dataKey={key}
                      name={key}
                      fill={COLORS[index % COLORS.length]}
                      barSize={35}
                    >
                      {showLabels && (
                        <>
                          {/* 数值标签 - 保持在顶部 */}
                          <LabelList
                            dataKey={key}
                            position='top'
                            formatter={(value) =>
                              value ? value.toFixed(1) : ''
                            }
                          />

                          {/* 老化时间标签 - 显示在柱子中间 */}
                          <LabelList
                            content={({ x, y, width, height }) => {
                              return (
                                <text
                                  x={x + width / 2}
                                  y={y + height / 2}
                                  fill='#fff'
                                  fontSize={11}
                                  fontWeight='bold'
                                  textAnchor='middle'
                                  dominantBaseline='middle'
                                >
                                  {agingTime}h
                                </text>
                              );
                            }}
                          />
                        </>
                      )}
                    </Bar>
                  );
                })}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      ) : (
        <Empty
          image={noDataSvg}
          imageStyle={{
            height: 300,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
          description={
            <span>
              No data available. Please set filter criteria and generate a
              chart.
            </span>
          }
        ></Empty>
      )}
    </div>
  );
}

export default Dashboard;
