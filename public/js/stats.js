// D3 v7 charts driven by our MongoDB aggregations (req 24 + 33.i).
// Both read live data from /api/stats/* — nothing is hard-coded.
(function () {
  const BRAND = '#e8552b';
  const TYPE_COLORS = { text: '#e8552b', image: '#f0a04b', video: '#7a9e7e', unknown: '#bbb' };

  // ---- Chart 1: posts per day (bar chart) ----
  function drawPerDay(data) {
    const el = document.getElementById('chartPerDay');
    const width = Math.max(el.clientWidth || 640, 320);
    const height = 280;
    const margin = { top: 12, right: 12, bottom: 54, left: 44 };

    const svg = d3.select(el).append('svg')
      .attr('width', width).attr('height', height)
      .attr('role', 'img').attr('aria-label', 'Bar chart of posts published per day');

    const x = d3.scaleBand()
      .domain(data.map((d) => d.day))
      .range([margin.left, width - margin.right])
      .padding(0.25);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, (d) => d.count)]).nice()
      .range([height - margin.bottom, margin.top]);

    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .attr('transform', 'rotate(-40)')
      .style('text-anchor', 'end');

    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(Math.min(5, d3.max(data, (d) => d.count))).tickFormat(d3.format('d')));

    svg.append('g').selectAll('rect')
      .data(data)
      .join('rect')
      .attr('x', (d) => x(d.day))
      .attr('width', x.bandwidth())
      .attr('y', (d) => y(d.count))
      .attr('height', (d) => y(0) - y(d.count))
      .attr('rx', 4)
      .attr('fill', BRAND)
      .append('title')
      .text((d) => `${d.day}: ${d.count} post${d.count === 1 ? '' : 's'}`);
  }

  // ---- Chart 2: posts by type (donut + legend) ----
  function drawByType(data) {
    const el = document.getElementById('chartByType');
    const size = 260;
    const radius = size / 2 - 8;
    const total = data.reduce((sum, d) => sum + d.count, 0);

    const svg = d3.select(el).append('svg')
      .attr('width', size).attr('height', size)
      .attr('role', 'img').attr('aria-label', 'Donut chart of posts by type');

    const g = svg.append('g').attr('transform', `translate(${size / 2},${size / 2})`);
    const pie = d3.pie().value((d) => d.count).sort(null);
    const arc = d3.arc().innerRadius(radius * 0.58).outerRadius(radius);
    const slices = pie(data);

    g.append('g').selectAll('path')
      .data(slices)
      .join('path')
      .attr('d', arc)
      .attr('fill', (d) => TYPE_COLORS[d.data.type] || BRAND)
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .append('title')
      .text((d) => `${d.data.type}: ${d.data.count} (${d.data.percent}%)`);

    // slice labels (skip very thin slices so they stay readable)
    g.append('g').selectAll('text')
      .data(slices.filter((d) => d.endAngle - d.startAngle > 0.3))
      .join('text')
      .attr('transform', (d) => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#fff')
      .attr('font-size', '12px')
      .attr('font-weight', '700')
      .text((d) => d.data.count);

    // total in the middle of the donut
    const center = g.append('g');
    center.append('text').attr('text-anchor', 'middle').attr('dy', '-0.1em')
      .attr('font-size', '22px').attr('font-weight', '700').text(total);
    center.append('text').attr('text-anchor', 'middle').attr('dy', '1.3em')
      .attr('font-size', '11px').attr('fill', '#888').text('posts');

    const legend = d3.select(el).append('ul').attr('class', 'chart-legend');
    legend.selectAll('li')
      .data(data)
      .join('li')
      .html((d) => `<span class="swatch" style="background:${TYPE_COLORS[d.type] || BRAND}"></span>${d.type} — ${d.count} (${d.percent}%)`);
  }

  async function load(url, drawer, emptyId) {
    try {
      const data = await api(url);
      if (!data.length) {
        document.getElementById(emptyId).hidden = false;
        return;
      }
      drawer(data);
    } catch (e) {
      document.getElementById(emptyId).hidden = false;
      document.getElementById(emptyId).textContent = 'Could not load this chart.';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('chartPerDay')) return;
    load('/api/stats/posts-per-day', drawPerDay, 'perDayEmpty');
    load('/api/stats/posts-by-type', drawByType, 'byTypeEmpty');
  });
})();
