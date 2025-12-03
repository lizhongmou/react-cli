// src/pages/Edit/Edit.tsx（动态编辑页）
import React from 'react';
import { useParams } from 'react-router-dom';

const Edit: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return <div>编辑任务 - ID: {id}1122</div>;
};

export default Edit;
