import React from 'react';
import LazyLoad from 'react-lazyload';
import { Spin } from 'antd';

interface LazyImageProps {
  src: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  placeholder?: React.ReactNode;
}

const LazyImage: React.FC<LazyImageProps> = ({ src, alt = '', width = '100%', height = 'auto', placeholder }) => {
  const defaultPlaceholder = (
    <div
      style={{ width, height, display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f5f5f5' }}
    >
      <Spin size="small" />
    </div>
  );

  return (
    <LazyLoad
      placeholder={placeholder || defaultPlaceholder}
      offset={200} // 替换为 offset（提前 200px 加载）
      once // 只加载一次
    >
      <img
        src={src}
        alt={alt}
        style={{ width, height, objectFit: 'cover' }}
        onError={(e) => {
          // 图片加载失败时显示默认图
          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/100?text=图片加载失败';
        }}
      />
    </LazyLoad>
  );
};

export default LazyImage;
