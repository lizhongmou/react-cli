import React, { memo } from 'react';
import type { FC, ReactNode } from 'react';

interface IProps {
  children?: ReactNode;
}

const Sidebar: FC<IProps> = () => {
  return <div>Sidebar</div>;
};

export default memo(Sidebar);
