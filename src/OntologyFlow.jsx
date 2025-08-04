import { useEffect, useState, useCallback } from 'react';
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import { Parser } from 'n3';
import 'reactflow/dist/style.css';


// ───────────────────────────────────────────
// 1) Функция: TTL → nodes / edges (React Flow)
// ───────────────────────────────────────────
async function ttlToFlowElements(url) {
  const ttl = await fetch(url).then(r => {
    if (!r.ok) throw new Error('Cannot load ' + url);
    return r.text();
  });
  const quads = new Parser().parse(ttl);
  const extent = [[ -2000, -2000 ], [ 2000, 2000 ]]

  const nodeMap = new Map();      // iri → flow-node
  const edges   = [];

  const addNode = (iri, type = 'Class') => {
    if (!nodeMap.has(iri)) {
      const label = iri.split(/[\/#]/).pop();
      const idx   = nodeMap.size;
      nodeMap.set(iri, {
        id: iri,
        data: { label, type },
        position: { x: (idx % 5) * 200, y: Math.floor(idx / 5) * 120 }
      });
    }
  };

  quads.forEach(q => {
    const s = q.subject.value,
          p = q.predicate.value,
          o = q.object.value;

    if (p.endsWith('#type') && o.endsWith('#Class'))    addNode(s, 'Class');
    if (p.endsWith('#type') && o.endsWith('#Property')) addNode(s, 'Property');

    if (p.endsWith('#subClassOf')) {
      addNode(s); addNode(o);
      edges.push({ id: `sub_${s}_${o}`, source: s, target: o, label: 'subClassOf' });
    }

    if (p.endsWith('#domain') || p.endsWith('#range')) {
      addNode(s, 'Property'); addNode(o);
      const kind = p.split('#').pop(); // domain | range
      edges.push({ id: `${kind}_${s}_${o}`, source: s, target: o, label: kind });
    }
  });

  return { nodes: [...nodeMap.values()], edges };
}

// ───────────────────────────────────────────
// 2) React-компонент
// ───────────────────────────────────────────
export default function OntologyFlow() {
  const [elements, setElements] = useState({ nodes: [], edges: [] });

  useEffect(() => {
    ttlToFlowElements('/ontology.ttl').then(setElements)
                                      .catch(err => alert(err.message));
  }, []);

  // цвет узла через Node-style
  const nodeTypes = {};
  const defaultEdgeOptions = { animated: false };

  const proOptions = { fitView: true };

  return (
    <div style={{ width: '100%', height: 600 }}>
      <ReactFlow
        nodes={elements.nodes}
        edges={elements.edges}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        proOptions={proOptions}
        nodeClassName={n =>
          n.data.type === 'Property' ? 'rf-node-prop' : 'rf-node-class'}
      >
        <Background />
        <MiniMap pannable />
        <Controls />
      </ReactFlow>
      {/* немножко CSS прямо в компоненте */}
      <style>{`
        .rf-node-class  rect, .rf-node-class  .react-flow__node-default {
          fill:#4682b4; color:#fff;
        }
        .rf-node-prop   rect, .rf-node-prop   .react-flow__node-default {
          fill:#ffbf00; color:#000;
        }
      `}</style>
    </div>
  );
}
