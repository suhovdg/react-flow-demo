import { BaseEdge, getBezierPath, EdgeLabelRenderer } from 'reactflow';

export default function RangeEdge(props){
  const { id, sourceX, sourceY, targetX, targetY,
          sourcePosition, targetPosition, label } = props;
  const [path, labelX, labelY] = getBezierPath(
      { sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });

  return (
    <>
      <BaseEdge id={id} path={path}
        markerEnd="url(#triangle)"
        style={{ stroke:'#999', strokeWidth:2, strokeDasharray:'2 4' }} />
      <EdgeLabelRenderer>
        <div style={{ position:'absolute',
                      transform:`translate(-50%,-50%) translate(${labelX}px,${labelY}px)`,
                      fontSize:10, background:'#fff' }}>{label}</div>
      </EdgeLabelRenderer>
    </>
  );
}
