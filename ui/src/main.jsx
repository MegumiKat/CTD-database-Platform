import React from 'react';
import ReactDOM from 'react-dom/client'
import router from '@/router';
import {RouterProvider} from "react-router-dom";
import {ConfigProvider} from 'antd'
import zhCN from 'antd/locale/zh_CN'
import {AuthProvider} from '@/context/AuthContext';
import './index.css'


ReactDOM.createRoot(document.getElementById("root")).render(
    <ConfigProvider locale={zhCN}>
        <AuthProvider>
            <RouterProvider router={router}/>
        </AuthProvider>
    </ConfigProvider>
);
