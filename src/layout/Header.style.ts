import styled from 'styled-components';

export const HeaderWrapper = styled.header`
  height: 100vh; /* 占据整个视口高度 */
  display: flex;
  align-items: center;
  flex-direction: column;
  padding: 0 20px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  .header {
    padding: 0;
    background: white;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
  }
`;
