import { memo } from 'react';
import { Handle, Position } from 'reactflow';

export default memo(({ data }) => (
  <div className="node obj-node">
     <span>{data.label}</span>
     <Handle type="target" position={Position.Left}  />
     <Handle type="source" position={Position.Right} />
  </div>
));
