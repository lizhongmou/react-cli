import React, { memo } from 'react';
import type { FC, ReactNode } from 'react';

interface IProps {
  children?: ReactNode;
}

const SearchInput: FC<IProps> = () => {
  return <div>SearchInput</div>;
};

export default memo(SearchInput);
