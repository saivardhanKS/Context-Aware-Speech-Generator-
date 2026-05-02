import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const dataLabelsPlugin = {
  id: 'dataLabelsPlugin',
  afterDatasetsDraw(chart, args, options) {
    const { ctx, data } = chart;
    ctx.save();
    ctx.font = 'bold 12px Arial';
    ctx.fillStyle = '#e2e8f0'; 
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';

    data.datasets.forEach((dataset, i) => {
      const meta = chart.getDatasetMeta(i);
      meta.data.forEach((element, index) => {
        const dataValue = dataset.data[index] + '%';
        ctx.fillText(dataValue, element.x, element.y - 8);
      });
    });
    ctx.restore();
  }
};

const labels = [
  'Unimodal Audio', 
  'Unimodal Text', 
  'Late Fusion', 
  'Early Fusion', 
  'VoxAura-Multimodal'
];

const getStandardOptions = (title) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    title: {
      display: true,
      text: title,
      color: '#38bdf8',
      font: { size: 16, weight: 'bold' },
      padding: { bottom: 20 }
    },
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: function(context) {
          return context.parsed.y + '%';
        }
      }
    }
  },
  scales: {
    y: {
      min: 60,
      max: 100,
      grid: { color: 'rgba(255, 255, 255, 0.1)' },
      ticks: {
        color: '#94a3b8',
        callback: function(value) {
          return (value / 100).toFixed(2);
        }
      }
    },
    x: {
      grid: { display: false },
      ticks: {
        color: '#94a3b8',
        maxRotation: 25,
        minRotation: 25,
        font: { size: 11 }
      }
    }
  }
});

const Metrics = () => {
  return (
    <div className="glass-card metrics-container" style={{maxWidth: '1000px', margin: '0 auto'}}>
      <h1>Performance Metrics <span style={{color: 'var(--primary)'}}>🏆</span></h1>
      <p className="subtitle" style={{marginBottom: '2rem'}}>Architectural comparison of multimodal speech intelligence models.</p>
      
      <div className="metrics-grid" style={{
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '2rem'
      }}>
        
        <div className="chart-wrapper" style={{height: '350px', background: 'rgba(15, 23, 42, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)'}}>
          <Bar 
            data={{
              labels: labels,
              datasets: [{
                data: [76.0, 78.0, 84.0, 86.0, 92.0],
                backgroundColor: ['#2c6b9b', '#488ebf', '#81b8d6', '#badcf2', '#38bdf8'],
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1
              }]
            }}
            options={getStandardOptions('ACCURACY COMPARISON')}
            plugins={[dataLabelsPlugin]}
          />
        </div>

        <div className="chart-wrapper" style={{height: '350px', background: 'rgba(15, 23, 42, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)'}}>
          <Bar 
            data={{
              labels: labels,
              datasets: [{
                data: [74.0, 77.0, 82.0, 85.0, 91.0],
                backgroundColor: ['#65438c', '#8974a8', '#ac9dc1', '#cdcae1', '#c084fc'],
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1
              }]
            }}
            options={getStandardOptions('MACRO F1-SCORE')}
            plugins={[dataLabelsPlugin]}
          />
        </div>

        <div className="chart-wrapper" style={{height: '350px', background: 'rgba(15, 23, 42, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)'}}>
          <Bar 
            data={{
              labels: labels,
              datasets: [{
                data: [82.0, 85.0, 90.0, 92.0, 96.0],
                backgroundColor: ['#2e769a', '#5ba4bc', '#8fcdba', '#c1e5c3', '#4ade80'],
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1
              }]
            }}
            options={getStandardOptions('MACRO AUC')}
            plugins={[dataLabelsPlugin]}
          />
        </div>

        <div className="chart-wrapper" style={{height: '350px', background: 'rgba(15, 23, 42, 0.5)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)'}}>
          <Line 
            data={{
              labels: labels,
              datasets: [{
                label: 'Accuracy Score',
                data: [76.0, 78.0, 84.0, 86.0, 92.0],
                borderColor: '#38bdf8',
                backgroundColor: 'rgba(56, 189, 248, 0.2)',
                borderWidth: 3,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#38bdf8',
                pointBorderWidth: 3,
                pointRadius: 6,
                tension: 0.1
              }]
            }}
            options={{
              ...getStandardOptions('ACCURACY TREND'),
              plugins: {
                ...getStandardOptions('ACCURACY TREND').plugins,
                legend: {
                  display: true,
                  position: 'bottom',
                  labels: { color: '#94a3b8' }
                }
              }
            }}
            plugins={[dataLabelsPlugin]}
          />
        </div>

      </div>
    </div>
  );
};

export default Metrics;
