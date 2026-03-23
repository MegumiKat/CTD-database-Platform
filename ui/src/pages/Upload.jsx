import React from 'react';
import { useState, useEffect, useContext } from 'react';
import {
  Button,
  Form,
  Select,
  Input,
  Space,
  Upload,
  Tooltip,
  Result,
  DatePicker,
  message,
  Modal,
} from 'antd';
import {
  PlusOutlined,
  TagsOutlined,
  UploadOutlined,
  QuestionCircleTwoTone,
  DeleteOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
// import uploadOptions from '@/config/options.js';
import { BASE_URL } from '@/config/config.js';
import { get, post, del } from '@/service/request.js';
import { AgingDataContext } from '@/context/AgingDataContext';
import '@/styles/Upload.scss';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale('zh-cn');

const { Option } = Select;

function UploadData() {
  const [sampleGrade, setSampleGrade] = useState([]);
  const [samplingTime, setSamplingTime] = useState(0);
  const [agingTimes, setAgingTimes] = useState([
    {
      time: '',
      filesByGrade: {},
    },
  ]);
  const [sampleGradeOptions, setSampleGradeOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState({});
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const { fetchData } = useContext(AgingDataContext);

  const [form] = Form.useForm();
  const token = JSON.parse(sessionStorage.getItem('user')).access_token;
  const agingType = Form.useWatch('aging_type', form);
  const navigate = useNavigate();

  useEffect(() => {
    // save draft
    const saved = localStorage.getItem('request_form_draft');
    if (saved) {
      Modal.confirm({
        title: 'Draft Detected',
        content: 'Do you want to restore the last saved draft?',
        okText: 'Restore',
        cancelText: 'Ignore',
        onOk: () => {
          try {
            const parsed = JSON.parse(saved);

            // Handle old format (just form values)
            if (parsed.formValues) {
              // New format with all state
              if (parsed.formValues.testing_date) {
                parsed.formValues.testing_date = dayjs(
                  parsed.formValues.testing_date
                );
              }
              form.setFieldsValue(parsed.formValues);

              // Restore sample grade and aging times
              const restoredSampleGrade = parsed.sampleGrade || [];
              const restoredAgingTimes = parsed.agingTimes || [
                {
                  time: '',
                  filesByGrade: {},
                },
              ];

              setSampleGrade(restoredSampleGrade);
              setAgingTimes(restoredAgingTimes);
              setSamplingTime(parsed.samplingTime || 0);

              // Ensure file structure is properly initialized for all grades
              if (restoredSampleGrade.length > 0) {
                setAgingTimes(
                  restoredAgingTimes.map((agingTime) => {
                    const newFilesByGrade = { ...agingTime.filesByGrade };
                    restoredSampleGrade.forEach((grade) => {
                      if (!newFilesByGrade[grade]) {
                        newFilesByGrade[grade] = {
                          tensileFile: [],
                          flexuralFile: [],
                          impactFiles: [],
                        };
                      }
                    });
                    return { ...agingTime, filesByGrade: newFilesByGrade };
                  })
                );
              }
            } else {
              // Old format (just form values)
              if (parsed.testing_date) {
                parsed.testing_date = dayjs(parsed.testing_date);
              }
              form.setFieldsValue(parsed);

              // For old format, also restore sample grade if it exists
              if (parsed.sample_grade && Array.isArray(parsed.sample_grade)) {
                setSampleGrade(parsed.sample_grade);
                // Initialize file structure for the restored sample grades
                const initialAgingTimes = [
                  {
                    time: '',
                    filesByGrade: {},
                  },
                ];
                setAgingTimes(
                  initialAgingTimes.map((agingTime) => {
                    const newFilesByGrade = { ...agingTime.filesByGrade };
                    parsed.sample_grade.forEach((grade) => {
                      if (!newFilesByGrade[grade]) {
                        newFilesByGrade[grade] = {
                          tensileFile: [],
                          flexuralFile: [],
                          impactFiles: [],
                        };
                      }
                    });
                    return { ...agingTime, filesByGrade: newFilesByGrade };
                  })
                );
              }
            }
          } catch (e) {
            console.error('Error restoring draft:', e);
            // ignore
          }
        },
        onCancel: () => {
          localStorage.removeItem('request_form_draft');
        },
      });
    }

    get(`${BASE_URL}/aging/all_requests`)
      .then((data) => {
        const sampleGrades = data.map((item) => ({
          label: item.sample_grade,
          value: item.sample_grade,
        }));
        setSampleGradeOptions(sampleGrades);
      })
      .catch((error) => {
        message.error(
          error.response.data.detail || 'Failed to fetch request numbers'
        );
      });

    get(`${BASE_URL}/sample/get_all_categories`, {})
      .then((res) => {
        const newOptions = res.reduce((acc, category) => {
          if (category.options && Array.isArray(category.options)) {
            acc[category.category] = category.options.map((option) => ({
              value: option.value,
              label: option.label,
            }));
          } else {
            acc[category.category] = [];
          }
          return acc;
        }, {});

        setOptions(newOptions);
      })
      .catch((error) => {
        message.error(error.response.data.detail);
      });
  }, [form]);

  const handleViewDatabase = async () => {
    try {
      await fetchData();
      navigate('/app/database/aging');
    } catch (error) {
      message.error('Failed to refresh database');
    }
  };

  const getCategoryOptions = (categoryName) => {
    return options[categoryName] || [];
  };

  const handleSaveDraft = async () => {
    const values = form.getFieldsValue();
    const draftData = {
      formValues: values,
      sampleGrade: sampleGrade,
      agingTimes: agingTimes,
      samplingTime: samplingTime,
    };
    localStorage.setItem('request_form_draft', JSON.stringify(draftData));
    message.success('Draft saved successfully');
  };

  // add aging time
  const addAgingTime = () => {
    const newFilesByGrade = {};
    sampleGrade.forEach((grade) => {
      newFilesByGrade[grade] = {
        tensileFile: [],
        flexuralFile: [],
        impactFiles: [],
      };
    });

    setAgingTimes([
      ...agingTimes,
      {
        time: '',
        filesByGrade: newFilesByGrade,
      },
    ]);
  };

  // remove aging time
  const removeAgingTime = (index) => {
    const newAgingTimes = [...agingTimes];
    newAgingTimes.splice(index, 1);
    setAgingTimes(newAgingTimes);
  };

  // update aging time
  const updateAgingTime = (index, field, value) => {
    const newAgingTimes = [...agingTimes];
    newAgingTimes[index][field] = value;
    setAgingTimes(newAgingTimes);

    // if update time field, also update samplingTime state
    if (field === 'time' && index === 0) {
      setSamplingTime(value);
    }
  };

  function generateFileProps(index, grade, field, fileType, maxCount) {
    const fileTypes = {
      pdf: 'application/pdf',
      excel:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    };
    const errorMessage = `You can only upload ${
      fileType === 'pdf' ? 'PDF' : 'Excel'
    } file!`;

    const fileList = agingTimes[index].filesByGrade?.[grade]?.[field] || [];

    return {
      name: 'file',
      multiple: true,
      headers: { Authorization: `Bearer ${token}` },
      beforeUpload: (file) => {
        const isCorrectType = file.type === fileTypes[fileType];
        if (!isCorrectType) {
          message.error(errorMessage);
          return Upload.LIST_IGNORE;
        }
        if (fileList.length >= maxCount) {
          message.error(`You can only upload up to ${maxCount} files.`);
          return Upload.LIST_IGNORE;
        }
        return false;
      },
      onChange: (info) => {
        let newFileList = [...info.fileList];
        if (newFileList.length > maxCount) {
          newFileList = newFileList.slice(-maxCount);
        }

        // update agingTimes
        const newAgingTimes = [...agingTimes];
        newAgingTimes[index] = {
          ...newAgingTimes[index],
          filesByGrade: {
            ...newAgingTimes[index].filesByGrade,
            [grade]: {
              ...newAgingTimes[index].filesByGrade?.[grade],
              [field]: newFileList,
            },
          },
        };
        setAgingTimes(newAgingTimes);

        const { status, name } = info.file;
        if (status === 'done') {
          message.success(`${name} file uploaded successfully.`);
        } else if (status === 'error') {
          message.error(`${name} file upload failed.`);
        }

        if (status !== 'uploading' && info.file.status !== 'removed') {
          const currentTime = agingTimes[index].time;
          const formData = new FormData();
          formData.append('file', info.file);

          fetch(`${BASE_URL}/aging/upload_report/${grade}/${currentTime}`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          })
            .then((response) => {
              if (response.ok) {
                message.success(
                  `${name} file uploaded successfully for ${grade} at ${currentTime}hr.`
                );
              } else {
                message.error(`${name} file upload failed for ${grade}.`);
              }
            })
            .catch(() => {
              message.error(`${name} file upload failed for ${grade}.`);
            });
        }
      },
      onRemove: (file) => {
        const currentTime = agingTimes[index].time;
        deleteFile(sampleGrade, currentTime, file.name);

        // update file list
        const newFileList = fileList.filter((item) => item.uid !== file.uid);
        const newAgingTimes = [...agingTimes];
        newAgingTimes[index] = {
          ...newAgingTimes[index],
          filesByGrade: {
            ...newAgingTimes[index].filesByGrade,
            [grade]: {
              ...newAgingTimes[index].filesByGrade?.[grade],
              [field]: newFileList,
            },
          },
        };
        setAgingTimes(newAgingTimes);
      },
    };
  }

  const deleteFile = (sampleGrade, samplingTime, fileName) => {
    sampleGrade.forEach((grade) => {
      del(`${BASE_URL}/aging/remove_report/${grade}/${samplingTime}`, {
        file_name: fileName,
      })
        .then(() => {
          message.success('File deleted successfully!');
        })
        .catch((error) => {
          message.error(error.response.data.detail || 'Failed to delete file');
        });
    });
  };

  const selectSampleGrade = (value) => {
    setSampleGrade(value);

    setAgingTimes((prevAgingTimes) =>
      prevAgingTimes.map((agingTime) => {
        const newFilesByGrade = { ...agingTime.filesByGrade };
        value.forEach((grade) => {
          if (!newFilesByGrade[grade]) {
            newFilesByGrade[grade] = {
              tensileFile: [],
              flexuralFile: [],
              impactFiles: [],
            };
          }
        });
        // remove deleted grade
        Object.keys(newFilesByGrade).forEach((grade) => {
          if (!value.includes(grade)) {
            delete newFilesByGrade[grade];
          }
        });
        return { ...agingTime, filesByGrade: newFilesByGrade };
      })
    );
  };

  const clearInput = () => {
    form.resetFields();
    setSamplingTime(0);
    setSampleGrade([]);
    setAgingTimes([
      {
        time: '',
        filesByGrade: {},
      },
    ]);
  };

  const onReset = () => {
    const currentSampleGrade = [...sampleGrade];
    clearInput();
    if (currentSampleGrade.length > 0) {
      deleteFile(currentSampleGrade, samplingTime, '');
    }
    message.success('Form reset successfully!');
  };

  const onUpload = async () => {
    try {
      setLoading(true);

      // Base Point at least one file
      const base = agingTimes[0];
      const hasBasePointFiles = sampleGrade.some((grade) => {
        const gradeFiles = base.filesByGrade[grade];
        return (
          gradeFiles &&
          ((gradeFiles.tensileFile && gradeFiles.tensileFile.length > 0) ||
            (gradeFiles.flexuralFile && gradeFiles.flexuralFile.length > 0) ||
            (gradeFiles.impactFiles && gradeFiles.impactFiles.length > 0))
        );
      });

      if (!hasBasePointFiles) {
        message.error('Upload at least one file for Base Point!');
        setLoading(false);
        return;
      }

      for (const grade of sampleGrade) {
        await post(`${BASE_URL}/aging/create_request`, {
          sample_grade: grade,
        });

        const formData = form.getFieldsValue();
        // Convert date to local time ISO string
        const localTestDate = formData.testing_date
          ? dayjs(formData.testing_date).format('YYYY-MM-DD')
          : null;

        for (const agingTimeData of agingTimes) {
          if (!agingTimeData.time) {
            message.error('Please input the aging time!');
            setLoading(false);
            return;
          }

          await post(
            `${BASE_URL}/aging/update_request_data/${grade}/${agingTimeData.time}`,
            {
              filenames: {
                tensile:
                  agingTimeData.filesByGrade[grade]?.tensileFile?.[0]?.name ||
                  null,
                flexural:
                  agingTimeData.filesByGrade[grade]?.flexuralFile?.[0]?.name ||
                  null,
                impact: (
                  agingTimeData.filesByGrade[grade]?.impactFiles || []
                ).map((file) => file.name),
              },
              aging_data: {
                sampling_time: agingTimeData.time,
                test_date: localTestDate,
                aging_type: formData.aging_type,
                fluid_grade: formData.fluid_grade,
                sample_type: formData.sample_type,
                lot_number: formData.lot_number[grade],
                test_id: formData.test_id,
                supplier: formData.supplier,
                temperature: formData.temperature,
                additional_details: formData.additional_details,
              },
            }
          );
        }
      }

      message.success('All data uploaded successfully!');
      setUploadSuccess(true);
      clearInput();
    } catch (error) {
      // structured error handling
      const detail = error.response?.data?.detail;
      if (Array.isArray(detail)) {
        // backend returns structured error array
        Modal.error({
          title: 'Upload failed, detailed information:',
          width: 600,
          okText: 'OK',
          content: (
            <div>
              {detail.map((err, idx) => (
                <div key={idx} style={{ marginBottom: 8 }}>
                  <b>{err.type?.toUpperCase() || 'Unknown Type'}</b>
                  {err.file ? ` File: ${err.file}` : ''}
                  <br />
                  Error Message: {err.message}
                </div>
              ))}
            </div>
          ),
        });
      } else if (typeof detail === 'string') {
        // normal string error
        message.error(detail);
      } else {
        // unknown error
        message.error('Upload failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const formItemLayout = {
    labelCol: {
      xs: {
        span: 24,
      },
      sm: {
        span: 4,
      },
    },
    wrapperCol: {
      xs: {
        span: 24,
      },
      sm: {
        span: 10,
      },
    },
  };

  if (uploadSuccess) {
    return (
      <Result
        status='success'
        title='Upload Successful!'
        subTitle='Your files have been uploaded successfully.'
        extra={[
          <Button type='primary' key='database' onClick={handleViewDatabase}>
            View Database
          </Button>,
          <Button key='upload' onClick={() => setUploadSuccess(false)}>
            Upload New Data
          </Button>,
        ]}
      />
    );
  }

  return (
    <Form
      form={form}
      {...formItemLayout}
      autoComplete='off'
      className='space-y-8 upload-form'
      onFinish={onUpload}
    >
      {/* Module 1: Material Information */}
      <div className='upload-form-module'>
        <h2 className='upload-form-module-title'>
          <span role='img' aria-label='material' className='emoji-icon'>
            📦
          </span>
          Module 1: Material
        </h2>
        <div className='upload-form-module-content'>
          <Form.Item
            label='Sample Grade'
            name='sample_grade'
            rules={[
              { required: true, message: 'Please input the sample grade!' },
            ]}
          >
            <Select
              showSearch
              size='middle'
              placeholder='Select Sample Grade'
              mode='tags'
              options={sampleGradeOptions}
              onChange={selectSampleGrade}
              tokenSeparators={[',']}
              filterOption={(input, option) =>
                (option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            label='Test ID'
            name='test_id'
            rules={[{ required: false, message: 'Please input the test ID!' }]}
          >
            <Input
              size='middle'
              placeholder='Enter Test ID'
              suffix={
                <Tooltip title='Enter the request number of the test'>
                  <QuestionCircleTwoTone />
                </Tooltip>
              }
            />
          </Form.Item>

          {sampleGrade.map((grade) => (
            <Form.Item
              key={grade}
              label={`Lot # for ${grade}`}
              rules={[
                {
                  required: false,
                  message: `Please input the lot number for ${grade}!`,
                },
              ]}
              name={['lot_number', grade]}
            >
              <Input
                size='middle'
                placeholder={`Enter Lot Number for ${grade}`}
              />
            </Form.Item>
          ))}

          <Form.Item
            label='Sample Type'
            name='sample_type'
            rules={[
              { required: true, message: 'Please input the sample type!' },
            ]}
          >
            <Select showSearch size='middle' placeholder='Select Sample Type'>
              {getCategoryOptions('sample_type').map((opt) => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label='Supplier'
            name='supplier'
            rules={[{ required: true, message: 'Please input the supplier!' }]}
          >
            <Select size='middle' placeholder='Select Supplier'>
              {getCategoryOptions('supplier').map((opt) => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </div>
      </div>

      {/* Module 2: Aging Test Information */}
      <div className='upload-form-module'>
        <h2 className='upload-form-module-title'>
          <span role='img' aria-label='test' className='emoji-icon'>
            🧪
          </span>
          Module 2: Aging Test
        </h2>
        <div className='upload-form-module-content'>
          <Form.Item
            label='Testing Date'
            name='testing_date'
            rules={[
              { required: true, message: 'Please input the testing date!' },
            ]}
          >
            <DatePicker
              size='middle'
              placeholder='Select Testing Date'
              style={{ width: '100%' }}
              showTime={false}
              format='YYYY-MM-DD'
              onChange={(date) => {
                // Ensure date value uses local time
                const localDate = date
                  ? dayjs(date).format('YYYY-MM-DD')
                  : null;
                form.setFieldValue(
                  'testing_date',
                  localDate ? dayjs(localDate) : null
                );
              }}
            />
          </Form.Item>

          <Form.Item
            label='Aging Type'
            name='aging_type'
            rules={[
              { required: true, message: 'Please input the aging type!' },
            ]}
          >
            <Select showSearch size='middle' placeholder='Select Aging Type'>
              {getCategoryOptions('aging_type').map((opt) => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label='Temperature(°C)'
            name='temperature'
            rules={[
              {
                required: true,
                message: 'Please input the aging temperature!',
              },
            ]}
          >
            <Input
              size='middle'
              placeholder='Enter Aging Temperature'
              type='number'
              onWheel={(e) => e.target.blur()}
            />
          </Form.Item>

          {agingType === 'Coolant' || agingType === 'ATF' ? (
            <Form.Item
              label='Fluid Grade'
              name='fluid_grade'
              rules={[
                { required: true, message: 'Please input the fluid grade!' },
              ]}
            >
              <Input size='middle' placeholder='Enter Fluid Grade' />
            </Form.Item>
          ) : null}

          <Form.Item label='Additional Details' name='additional_details'>
            <Input.TextArea
              size='middle'
              placeholder='Enter Additional Details'
              rows={4}
            />
          </Form.Item>
        </div>
      </div>

      {/* Module 3: Data Files */}
      <div className='upload-form-module'>
        <h2 className='upload-form-module-title'>
          <span role='img' aria-label='files' className='emoji-icon'>
            📄
          </span>
          Module 3: Data Files
        </h2>
        {agingTimes.map((agingTime, index) => (
          <div
            key={index}
            className={`upload-form-module-content aging-time-card ${
              index === 0 ? 'aging-time-card-base' : ''
            }`}
          >
            <div className='aging-time-header'>
              <h3 className='aging-time-title'>
                <span role='img' aria-label='clock'>
                  ⏱️
                </span>
                Aging Time #{index + 1}
              </h3>
              {index > 0 && (
                <Button
                  type='text'
                  danger
                  onClick={() => removeAgingTime(index)}
                  icon={<DeleteOutlined />}
                  className='aging-time-delete-btn'
                />
              )}
            </div>

            <Form.Item
              label='Aging Time(hr)'
              required
              className='aging-time-input'
            >
              <Input
                size='middle'
                placeholder='Enter Aging Time'
                value={agingTime.time}
                onChange={(e) => updateAgingTime(index, 'time', e.target.value)}
                type='number'
                onWheel={(e) => e.target.blur()}
              />
            </Form.Item>

            <div className='aging-time-reports-grid'>
              {sampleGrade.map((grade) => (
                <div key={grade} className='aging-time-grade-upload-row'>
                  <div className='grade-label-cell'>{grade}</div>
                  <div>
                    <Form.Item
                      label='Tensile'
                      labelCol={{ span: 24 }}
                      wrapperCol={{ span: 24 }}
                      className='aging-time-report-item'
                    >
                      <Upload
                        fileList={
                          agingTime.filesByGrade?.[grade]?.tensileFile || []
                        }
                        {...generateFileProps(
                          index,
                          grade,
                          'tensileFile',
                          'pdf',
                          1
                        )}
                        maxCount={1}
                        listType='picture-card'
                        disabled={!sampleGrade.length || !agingTime.time}
                        className='upload-form-upload-card'
                      >
                        {(agingTime.filesByGrade?.[grade]?.tensileFile
                          ?.length || 0) < 1 && (
                          <button
                            className='upload-form-upload-button'
                            type='button'
                          >
                            <PlusOutlined className='upload-icon' />
                            <div>Upload PDF</div>
                          </button>
                        )}
                      </Upload>
                    </Form.Item>
                  </div>
                  <div>
                    <Form.Item
                      label='Flexural'
                      labelCol={{ span: 24 }}
                      wrapperCol={{ span: 24 }}
                      className='aging-time-report-item'
                    >
                      <Upload
                        fileList={
                          agingTime.filesByGrade?.[grade]?.flexuralFile || []
                        }
                        {...generateFileProps(
                          index,
                          grade,
                          'flexuralFile',
                          'pdf',
                          1
                        )}
                        maxCount={1}
                        listType='picture-card'
                        disabled={!sampleGrade.length || !agingTime.time}
                        className='upload-form-upload-card'
                      >
                        {(agingTime.filesByGrade?.[grade]?.flexuralFile
                          ?.length || 0) < 1 && (
                          <button
                            className='upload-form-upload-button'
                            type='button'
                          >
                            <PlusOutlined className='upload-icon' />
                            <div>Upload PDF</div>
                          </button>
                        )}
                      </Upload>
                    </Form.Item>
                  </div>
                  <div>
                    <Form.Item
                      label='Impact'
                      labelCol={{ span: 24 }}
                      wrapperCol={{ span: 24 }}
                      className='aging-time-report-item'
                    >
                      <Upload
                        fileList={
                          agingTime.filesByGrade?.[grade]?.impactFiles || []
                        }
                        {...generateFileProps(
                          index,
                          grade,
                          'impactFiles',
                          'excel',
                          4
                        )}
                        maxCount={4}
                        listType='picture-card'
                        disabled={!sampleGrade.length || !agingTime.time}
                        className='upload-form-upload-card'
                      >
                        {(agingTime.filesByGrade?.[grade]?.impactFiles
                          ?.length || 0) < 4 && (
                          <button
                            className='upload-form-upload-button'
                            type='button'
                          >
                            <PlusOutlined className='upload-icon' />
                            <div>Upload Excel</div>
                          </button>
                        )}
                      </Upload>
                    </Form.Item>
                  </div>
                </div>
              ))}
            </div>

            {index === 0 && (
              <div className='aging-time-base-badge'>Base Point</div>
            )}
          </div>
        ))}

        <div className='aging-time-add-container'>
          <Button
            type='dashed'
            onClick={addAgingTime}
            icon={<PlusOutlined />}
            className='aging-time-add-btn'
          >
            Add New Aging Time
          </Button>
        </div>
      </div>

      {/* Action Buttons */}
      <Form.Item className='upload-form-actions'>
        <Space size='middle'>
          <Button
            className='submit-button'
            type='primary'
            size='large'
            loading={loading}
            icon={<UploadOutlined />}
            onClick={() => form.submit()}
          >
            Upload
          </Button>

          <Button
            className='save-draft-button'
            size='large'
            onClick={handleSaveDraft}
          >
            Save Draft
          </Button>

          <Button size='large' onClick={() => onReset()}>
            Reset
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
}

export default UploadData;
