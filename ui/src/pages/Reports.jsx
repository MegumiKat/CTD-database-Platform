import React from 'react';
import { useState, useEffect } from 'react';
import {
  Tree,
  Empty,
  Button,
  Input,
  List,
  Divider,
  Spin,
  message,
  Upload,
  Popconfirm,
} from 'antd';
import {
  FileOutlined,
  FolderOpenOutlined,
  DownloadOutlined,
  UploadOutlined,
  DeleteOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FilePptOutlined,
  FileTextOutlined,
  FileImageOutlined,
  FileZipOutlined,
} from '@ant-design/icons';
import Fuse from 'fuse.js';
import { BASE_URL } from '@/config/config.js';
import { get, del, download, handleErrorResponse } from '@/service/request.js';
import '@/styles/Reports.scss';

const { DirectoryTree } = Tree;

const getFileIcon = (fileName) => {
  const ext = fileName.split('.').pop().toLowerCase();
  const style = { fontSize: '48px' };

  switch (ext) {
    case 'xlsx':
    case 'xls':
      return <FileExcelOutlined style={style} />;
    case 'pdf':
      return <FilePdfOutlined style={style} />;
    case 'doc':
    case 'docx':
      return <FileWordOutlined style={style} />;
    case 'ppt':
    case 'pptx':
      return <FilePptOutlined style={style} />;
    case 'txt':
      return <FileTextOutlined style={style} />;
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
      return <FileImageOutlined style={style} />;
    case 'zip':
    case 'rar':
    case '7z':
      return <FileZipOutlined style={style} />;
    default:
      return <FileOutlined style={style} />;
  }
};

function Reports() {
  const [treeData, setTreeData] = useState([]);
  const [filteredTreeData, setFilteredTreeData] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [fileList, setFileList] = useState([]);
  const [expandedKeys, setExpandedKeys] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFolder, setSelectedFolder] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = JSON.parse(sessionStorage.getItem('user')).access_token;

  useEffect(() => {
    setLoading(true);
    get(`${BASE_URL}/report/get_directory_tree`, {})
      .then((res) => {
        setTreeData(res);
        setFilteredTreeData(res);
      })
      .catch((error) => {
        message.error(error.response.data.detail || 'Failed to load data');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const onSelect = (keys, info) => {
    if (keys.length > 0) {
      const selectedNode = info.node;
      const isDirectory = selectedNode.isLeaf;
      setSelectedFolder([selectedNode.key]);
      if (!isDirectory) {
        // 处理文件夹的展开逻辑
        const isExpanded = expandedKeys.includes(selectedNode.key);
        if (isExpanded) {
          // 如果文件夹已展开，则关闭它
          setExpandedKeys(
            expandedKeys.filter((key) => key !== selectedNode.key)
          );
        } else {
          // 如果文件夹未展开，则展开它
          setExpandedKeys([...expandedKeys, selectedNode.key]);
        }

        // 如果文件夹下有文件，则更新 fileList
        if (
          selectedNode.children &&
          selectedNode.children.every((child) => !child.isDirectory)
        ) {
          setFileList(selectedNode.children || []);
        } else {
          setFileList([]);
        }
        setSelectedFile(null); // 点击文件夹时，清空 selectedFile
      } else {
        // 处理文件的逻辑
        setSelectedFile(selectedNode); // 点击文件时，设置 selectedFile
      }
    }
  };

  const onExpand = (expandedKeys) => {
    setExpandedKeys(expandedKeys);
  };

  const downloadFile = () => {
    if (!selectedFile) {
      message.error('Please select a file to download');
      return;
    }
    download(`${BASE_URL}/report/download_file/${selectedFile.key}`, {})
      .then((response) => {
        const url = window.URL.createObjectURL(
          new Blob([response.data], { type: response.headers['content-type'] })
        );
        const link = document.createElement('a');
        link.href = url;
        const contentDisposition = response.headers['content-disposition'];
        const fileName = contentDisposition
          ? contentDisposition.split('filename=')[1].replace(/"/g, '')
          : 'downloaded_file';
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
      })
      .catch((error) => {
        handleErrorResponse(error).then((errorMessage) => {
          message.error(errorMessage);
        });
      });
  };

  // Helper: recursively find node by key
  const findNodeByKey = (nodes, key) => {
    for (const node of nodes) {
      if (node.key === key) return node;
      if (node.children) {
        const found = findNodeByKey(node.children, key);
        if (found) return found;
      }
    }
    return null;
  };

  // Refresh file list for the selected folder by re-fetching the tree
  const refreshFileList = () => {
    if (selectedFolder && selectedFolder.length > 0) {
      setLoading(true);
      get(`${BASE_URL}/report/get_directory_tree`, {})
        .then((res) => {
          setTreeData(res);
          setFilteredTreeData(res);
          const folderNode = findNodeByKey(res, selectedFolder[0]);
          if (folderNode && folderNode.children) {
            setFileList(folderNode.children);
          } else {
            setFileList([]);
          }
        })
        .catch((error) => {
          message.error(
            error.response?.data?.detail || 'Failed to refresh file list'
          );
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  const uploadFile = (file) => {
    console.log(selectedFolder);
    if (!selectedFolder) {
      message.error('Please select a folder in the directory tree first');
      return Promise.reject();
    }
    const formData = new FormData();
    formData.append('file', file);
    return fetch(`${BASE_URL}/report/upload_file/${selectedFolder[0]}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        // Do NOT set Content-Type
      },
      body: formData,
    })
      .then(async (response) => {
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.detail || 'Upload failed');
        }
        message.success('Upload successful');
        // Refresh file list after successful upload
        refreshFileList();
      })
      .catch((error) => {
        message.error(error.message);
      });
  };

  const deleteFile = () => {
    if (!selectedFile) {
      message.error('Please select a file to delete');
      return;
    }
    del(`${BASE_URL}/report/delete_file/${selectedFile.key}`, {})
      .then((response) => {
        message.success('File deleted successfully');
        refreshFileList();
      })
      .catch((error) => {
        message.error(error.message);
      });
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchText(value);
    if (value === '') {
      setFilteredTreeData(treeData); // Reset to original data if search text is empty
    } else {
      const fuse = new Fuse(treeData, {
        keys: ['title'], // Adjust the keys based on your tree data structure
        threshold: 0.3, // Adjust the threshold as needed
      });
      const result = fuse.search(value);
      setFilteredTreeData(result.map(({ item }) => item));
    }
  };

  const handleItemClick = (item) => {
    if (!item.isDirectory) {
      setSelectedFile(item);
    }
  };

  return (
    <div className='reports-container'>
      <div className='left-panel'>
        <div className='search-download-container'>
          <Input
            placeholder='Search'
            value={searchText}
            onChange={handleSearch}
            style={{ flex: 1 }}
          />
          <Button
            className='submit-button'
            type='primary'
            size='large'
            onClick={downloadFile}
            icon={<DownloadOutlined />}
            style={{ marginLeft: 20, maxWidth: 110 }}
          />
          <Upload
            showUploadList={false}
            beforeUpload={(file) => {
              uploadFile(file);
              return false; // Prevent default upload
            }}
          >
            <Button
              className='upload-button'
              type='default'
              size='large'
              icon={<UploadOutlined />}
              style={{ marginLeft: 6, maxWidth: 110 }}
            />
          </Upload>
          <Popconfirm
            title='Are you sure you want to delete this file?'
            onConfirm={deleteFile}
            okText='Yes'
            cancelText='No'
          >
            <Button
              className='delete-button'
              danger
              size='large'
              icon={<DeleteOutlined />}
              style={{ marginLeft: 6, maxWidth: 110 }}
            />
          </Popconfirm>
        </div>
        <Divider type='horizontal' className='divider' />
        <div className='tree-container'>
          <Spin spinning={loading}>
            {filteredTreeData.length > 0 ? (
              <DirectoryTree
                multiple
                showLine
                defaultExpandAll={false}
                treeData={filteredTreeData}
                onSelect={onSelect}
                onExpand={onExpand}
                expandedKeys={expandedKeys}
                selectable
              />
            ) : (
              <Empty description='No Data' />
            )}
          </Spin>
        </div>
      </div>
      <Divider type='vertical' className='divider' />
      <div className='right-panel'>
        <div className='file-list'>
          <Spin spinning={loading}>
            {fileList.length > 0 ? (
              <List
                grid={{ gutter: 16, column: 4 }}
                dataSource={fileList}
                renderItem={(item) => (
                  <List.Item>
                    <div
                      className={`file-item ${
                        selectedFile && selectedFile.key === item.key
                          ? 'selected'
                          : ''
                      }`}
                      onClick={() => handleItemClick(item)}
                    >
                      {item.isDirectory ? (
                        <FolderOpenOutlined style={{ fontSize: '48px' }} />
                      ) : (
                        getFileIcon(item.title)
                      )}
                      <div className='file-name'>{item.title}</div>
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description='No Files' />
            )}
          </Spin>
        </div>
      </div>
    </div>
  );
}

export default Reports;
