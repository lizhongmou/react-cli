import React, { memo } from 'react';
import type { FC, ReactNode } from 'react';

interface IProps {
  children?: ReactNode;
}

const MainLayout: FC<IProps> = () => {
  return <div>MainLayout</div>;
};

export default memo(MainLayout);
