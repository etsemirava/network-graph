import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

const NetworkGraph = () => {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const data = {
    nodes: [
      { id: 'tool-a', label: 'Tool A', importance: 100 },
      { id: 'shadow-systems', label: 'Shadow Systems', importance: 100 },
      { id: 'residual-usage', label: 'Residual Usage', importance: 60 },
      { id: 'champion-left', label: 'Champion Left', importance: 80 },
      { id: 'ownership-vacuum', label: 'Ownership Vacuum', importance: 60 },
      { id: 'narrative-drift', label: 'Narrative Drift', importance: 60 },
      { id: 'workflow-thinking', label: 'Workflow Thinking', importance: 80 },
      { id: 'legal-security', label: 'Legal / Security Constraints', importance: 40 },
      { id: 'cheap-renewal', label: 'Cheap Renewal', importance: 40 },
      { id: 'reporting-only', label: 'Reporting-Only Use', importance: 40 }
    ],
    links: [
      { source: 'tool-a', target: 'residual-usage' },
      { source: 'residual-usage', target: 'reporting-only' },
      { source: 'tool-a', target: 'shadow-systems' },
      { source: 'shadow-systems', target: 'workflow-thinking' },
      { source: 'champion-left', target: 'ownership-vacuum' },
      { source: 'ownership-vacuum', target: 'shadow-systems' },
      { source: 'narrative-drift', target: 'shadow-systems' },
      { source: 'legal-security', target: 'shadow-systems' },
      { source: 'cheap-renewal', target: 'residual-usage' },
      { source: 'narrative-drift', target: 'tool-a' }
    ]
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const resize = () => {
      const rect = containerRef.current.getBoundingClientRect();
      setDimensions({
        width: rect.width,
        height: rect.height
      });
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    if (!dimensions.width || !dimensions.height) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g');

    svg.call(
      d3.zoom()
        .scaleExtent([0.5, 3])
        .on('zoom', (event) => {
          g.attr('transform', event.transform);
        })
    );

    const simulation = d3.forceSimulation(data.nodes)
      .force(
        'link',
        d3.forceLink(data.links)
          .id(d => d.id)
          .distance(120)
      )
      .force('charge', d3.forceManyBody().strength(-450))
      .force(
        'center',
        d3.forceCenter(dimensions.width / 2, dimensions.height / 2)
      )
      .force(
        'collision',
        d3.forceCollide().radius(d => d.importance * 0.45)
      );

    const link = g.append('g')
      .selectAll('line')
      .data(data.links)
      .enter()
      .append('line')
      .attr('stroke', '#cfcfcf')
      .attr('stroke-width', 1.2)
      .attr('opacity', 0.8);

    const node = g.append('g')
      .selectAll('g')
      .data(data.nodes)
      .enter()
      .append('g')
      .call(
        d3.drag()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    node.append('circle')
      .attr('r', d => d.importance * 0.45)
      .attr('fill', '#465b56');

    node.append('text')
      .text(d => d.label)
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.importance * 0.45 + 16)
      .attr('font-size', '11px')
      .attr('fill', '#333')
      .style('pointer-events', 'none');

    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

      node.attr('transform', d => `translate(${d.x}, ${d.y})`);
    });
  }, [dimensions]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100vw',
        height: '100vh',
        position: 'relative',
        background: '#fafafa',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    >
      {/* Title block */}
      <div
        style={{
          position: 'absolute',
          top: 24,
          left: 24,
          zIndex: 10,
          maxWidth: 420
        }}
      >
        <h1 style={{ margin: 0, fontSize: 22 }}>
          Network Map of Organizational Drift
        </h1>
        <p style={{ marginTop: 8, fontSize: 14, color: '#555' }}>
          A structural visualization of how shadow systems emerge as ownership,
          narrative, and incentives slowly drift away from the primary product.
        </p>
      </div>

      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
      />
    </div>
  );
};

export default NetworkGraph;
