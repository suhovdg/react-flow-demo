import { memo } from 'react';
import { Handle, Position } from 'reactflow';

export default memo(({ data }) => (
  <div className="node data-node">
    {data.label}
    <Handle type="target" position={Position.Left}/>
    <Handle type="source" position={Position.Right}/>
  </div>
));
