import React, { memo } from 'react';
// import { Button } from 'antd'; // 新增导入 Button
// import { MoonOutlined, SunOutlined } from '@ant-design/icons'; // 新增导入图标
// import { setTheme } from '@/store/slices/system';
// import { useStorage } from '@/hooks/useStorage';
import type { Dispatch, FC, ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { Button } from 'antd';
// import { useDispatch, useSelector } from 'react-redux';
// import { AnyAction } from '@reduxjs/toolkit';

interface IProps {
  children?: ReactNode;
}

const Header: FC<IProps> = () => {
  // const dispatch: Dispatch<AnyAction> = useDispatch();
  // const { config } = useSelector((state) => state.system);
  // const { setItem, getItem } = useStorage();
  // 初始化主题（从本地存储读取）
  // useEffect(() => {
  //   const savedTheme = getItem('theme');
  //   if (savedTheme) {
  //     // dispatch(setTheme(savedTheme as 'light' | 'dark'));
  //   }
  //   // 给 body 添加主题类名
  //   // document.body.className = `theme-${savedTheme || config.theme}`;
  // }, [config.theme, dispatch, getItem]);

  // 切换主题
  const toggleTheme = () => {
    // const newTheme = config.theme === 'light' ? 'dark' : 'light';
    // dispatch(setTheme(newTheme));
    // setItem('theme', newTheme); // 持久化到本地存储
    // document.body.className = `theme-${newTheme}`;
    console.log('11');
  };

  return (
    // style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 20px' }}
    <div>
      {/* <Button icon={config.theme === 'light' ? <MoonOutlined /> : <SunOutlined />}  type="text">
        {config.theme === 'light' ? '深色模式' : '浅色模式'}
      </Button> */}
      <Button onClick={toggleTheme}>123</Button>
      <Outlet />
      <Button>123</Button>
    </div>
  );
};

export default memo(Header);
