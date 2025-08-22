import React, { useEffect, useState } from "react";
import { Card, CardContent, Typography, Grid } from "@mui/material";
import { Bar, Pie } from "react-chartjs-2";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function Dashboard() {
  const [cases, setCases] = useState([]);
  const [riskData, setRiskData] = useState({});
  const [imageData, setImageData] = useState({});

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      // You can create a /cases endpoint in FastAPI to return all cases
      const response = await axios.get("http://127.0.0.1:8000/cases");
      setCases(response.data);

      // Process risk levels
      const riskCount = {};
      const imgCount = { COVID: 0, Lung_Opacity: 0, Normal: 0, "Viral Pneumonia": 0 };

      response.data.forEach((c) => {
        // Risk level
        const risk = c.risk_level || "Unknown";
        riskCount[risk] = (riskCount[risk] || 0) + 1;

        // Image prediction
        if (c.img_probs_json) {
          const imgProbs = JSON.parse(c.img_probs_json);
          const topClass = Object.keys(imgProbs).reduce((a, b) =>
            imgProbs[a] > imgProbs[b] ? a : b
          );
          imgCount[topClass] += 1;
        }
      });

      setRiskData(riskCount);
      setImageData(imgCount);
    } catch (error) {
      console.error("Error fetching cases:", error);
    }
  };

  const riskChart = {
    labels: Object.keys(riskData),
    datasets: [
      {
        label: "Number of Patients",
        data: Object.values(riskData),
        backgroundColor: ["#4caf50", "#f44336", "#ff9800", "#2196f3"],
      },
    ],
  };

  const imageChart = {
    labels: Object.keys(imageData),
    datasets: [
      {
        label: "Image Predictions",
        data: Object.values(imageData),
        backgroundColor: ["#ff6384", "#36a2eb", "#ffce56", "#8bc34a"],
      },
    ],
  };

  return (
    <Grid container spacing={3} sx={{ mt: 2 }}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Risk Level Distribution
            </Typography>
            <Bar data={riskChart} />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Image Prediction Distribution
            </Typography>
            <Pie data={imageChart} />
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

export default Dashboard;
