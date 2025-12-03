// 问题：'Button'/'MoonOutlined'/'SunOutlined' is not defined
// 修复：导入缺失的组件和图标
import React from 'react';
import { Button } from 'antd'; // 新增导入 Button
import { MoonOutlined, SunOutlined } from '@ant-design/icons'; // 新增导入图标
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setTheme } from '@/store/slices/system';
import { useStorage } from '@/hooks/useStorage';

const Header: React.FC = () => {
  const dispatch = useAppDispatch();
  const { config } = useAppSelector((state) => state.system);
  const { setItem, getItem } = useStorage();

  // 初始化主题（从本地存储读取）
  React.useEffect(() => {
    const savedTheme = getItem('theme');
    if (savedTheme) {
      dispatch(setTheme(savedTheme as 'light' | 'dark'));
    }
    // 给 body 添加主题类名
    document.body.className = `theme-${savedTheme || config.theme}`;
  }, [config.theme, dispatch, getItem]);

  // 切换主题
  const toggleTheme = () => {
    const newTheme = config.theme === 'light' ? 'dark' : 'light';
    dispatch(setTheme(newTheme));
    setItem('theme', newTheme); // 持久化到本地存储
    document.body.className = `theme-${newTheme}`;
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 20px' }}>
      <Button icon={config.theme === 'light' ? <MoonOutlined /> : <SunOutlined />} onClick={toggleTheme} type="text">
        {config.theme === 'light' ? '深色模式' : '浅色模式'}
      </Button>
    </div>
  );
};

export default Header; // 确保导出，后续在布局中使用
