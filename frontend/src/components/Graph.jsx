import React from "react";
import Plot from "react-plotly.js";

function Graph({ data, dataset }) {
  if (!data) {
    return (
      <p className="text-sm text-gray-500 italic">
        No data for <span className="font-medium">{dataset}</span>
      </p>
    );
  }

  const timeseries = Array.isArray(data.timeseries) ? data.timeseries : [];

  const hasStats =
    data.min != null ||
    data.max != null ||
    data.avg != null ||
    data.total != null;

  // ✅ CASE 1: Timeseries exists → Line chart
  if (timeseries.length > 0) {
    const sortedData = timeseries
      .filter((p) => p.t && p.v != null)
      .map((p) => ({ t: new Date(p.t), v: p.v }))
      .sort((a, b) => a.t - b.t);

    if (sortedData.length === 0) {
      return hasStats
        ? renderBarChart(data, dataset)
        : (
          <p className="text-sm text-gray-500 italic">
            No valid timeseries for <span className="font-medium">{dataset}</span>
          </p>
        );
    }

    const xValues = sortedData.map((p) => p.t);
    const yValues = sortedData.map((p) => p.v);

    const minDate = xValues[0];
    const maxDate = xValues[xValues.length - 1];
    const yearDiff = (maxDate - minDate) / (1000 * 60 * 60 * 24 * 365);
    const tickFormat = yearDiff > 2 ? "%Y" : "%b %Y";

    return (
      <div className="my-5">
        <Plot
          data={[
            {
              x: xValues,
              y: yValues,
              type: "scatter",
              mode: "lines+markers",
              marker: { color: "#007bff", size: 5 },
              line: { color: "#007bff", width: 2, shape: "spline" },
            },
          ]}
          layout={{
            title: `${dataset} Timeseries`,
            xaxis: { title: "Time", tickformat: tickFormat },
            yaxis: { title: "Value" },
            margin: { l: 50, r: 30, t: 50, b: 50 },
            plot_bgcolor: "#f8f9fa",
            paper_bgcolor: "#ffffff",
          }}
          style={{ width: "100%", height: "400px" }}
          config={{ responsive: true }}
        />
      </div>
    );
  }

  // ✅ CASE 2: No timeseries but stats → Bar chart
  if (hasStats) {
    return renderBarChart(data, dataset);
  }

  // ✅ CASE 3: No data at all
  return (
    <p className="text-sm text-gray-500 italic">
      No data available for <span className="font-medium">{dataset}</span>
    </p>
  );
}

function renderBarChart(data, dataset) {
  const metrics = [
    { label: "Min", value: data.min },
    { label: "Avg", value: data.avg },
    { label: "Max", value: data.max },
    { label: "Total", value: data.total },
  ];

  const filteredMetrics = metrics.filter((m) => m.value != null);

  if (filteredMetrics.length === 0) {
    return (
      <p className="text-sm text-gray-500 italic">
        No data available for <span className="font-medium">{dataset}</span>
      </p>
    );
  }

  const labels = filteredMetrics.map((m) => m.label);
  const values = filteredMetrics.map((m) => m.value);

  return (
    <div className="my-5">
      <Plot
        data={[
          {
            x: labels,
            y: values,
            type: "bar",
            marker: { color: "#007bff" },
          },
        ]}
        layout={{
          title: `${dataset} Summary`,
          xaxis: { title: "Metric" },
          yaxis: { title: "Value" },
          margin: { l: 50, r: 30, t: 50, b: 50 },
          plot_bgcolor: "#f8f9fa",
          paper_bgcolor: "#ffffff",
        }}
        style={{ width: "100%", height: "400px" }}
        config={{ responsive: true }}
      />
    </div>
  );
}

export default Graph;
