import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import './nodeStyles.css';

export default memo(({ id, data }) => (
  <div className="node class-node">
    {data.label}
    {/* входящие / исходящие коннекторы */}
    <Handle type="target" position={Position.Top} />
    <Handle type="source" position={Position.Bottom} />
  </div>
));
