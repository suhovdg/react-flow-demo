import { useEffect, useState } from 'react';
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';
import { Parser } from 'n3';

// кастомные узлы и рёбра
import ClassNode   from './nodes/ClassNode';
import ObjPropNode from './nodes/ObjPropNode';
import DataPropNode from './nodes/DataPropNode';

import SubClassEdge from './edges/SubClassEdge';
import DomainEdge   from './edges/DomainEdge';
import RangeEdge    from './edges/RangeEdge';

// таблицы соответствий
const nodeTypes = {
  class: ClassNode,
  obj:   ObjPropNode,
  data:  DataPropNode
};

const edgeTypes = {
  sub:    SubClassEdge,
  domain: DomainEdge,
  range:  RangeEdge
};

// ────────────────────────────────────
async function ttlToFlowElements(url) {
  const ttl = await fetch(url).then(r => r.text());
  const quads = new Parser().parse(ttl);

  const nodeMap = new Map();
  const edges   = [];

  const addNode = (iri, kind='class') => {
    if (!nodeMap.has(iri)) {
      const label = iri.split(/[/#]/).pop();
      const idx   = nodeMap.size;
      nodeMap.set(iri, {
        id: iri,
        type: kind,                   // ключ для nodeTypes
        data: { label },
        position: { x: (idx%4)*230, y: Math.floor(idx/4)*180 }
      });
    }
  };

  quads.forEach(q => {
    const s=q.subject.value, p=q.predicate.value, o=q.object.value;

    // определяем тип узла
    if (p.endsWith('#type')) {
      if (o.endsWith('#Class'))            addNode(s,'class');
      if (o.endsWith('#ObjectProperty'))   addNode(s,'obj');
      if (o.endsWith('#DatatypeProperty')) addNode(s,'data');
    }

    // subClassOf
    if (p.endsWith('#subClassOf')) {
      addNode(s,'class'); addNode(o,'class');
      edges.push({ id:`sub_${s}_${o}`, type:'sub',
                   source:s, target:o, label:'subClassOf' });
    }

    // domain / range
    if (p.endsWith('#domain') || p.endsWith('#range')) {
      const kind = p.split('#').pop();         // domain | range
      addNode(s); addNode(o);
      edges.push({ id:`${kind}_${s}_${o}`, type:kind,
                   source:s, target:o, label:kind });
    }
  });

  return { nodes:[...nodeMap.values()], edges };
}
// ────────────────────────────────────

export default function OntologyFlow() {
  const [els, setEls] = useState({nodes:[],edges:[]});

  useEffect(() => {
    ttlToFlowElements('/ontology.ttl').then(setEls)
      .catch(e => alert(e.message));
  }, []);

  return (
    <div style={{ width:'100%', height:600 }}>
      <ReactFlow
        nodes={els.nodes}
        edges={els.edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
      >
        <Background />
        <MiniMap pannable />
        <Controls />
        {/* одноразовое объявление SVG-маркера для RangeEdge */}
        <svg style={{height:0}}>
          <defs>
            <marker id="triangle" markerWidth="10" markerHeight="10"
                    refX="10" refY="5" orient="auto" markerUnits="strokeWidth">
              <path d="M 0 0 10 5 0 10 z" fill="#333" />
            </marker>
          </defs>
        </svg>
      </ReactFlow>
    </div>
  );
}
