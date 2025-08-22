// src/App.js
import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Card,
  CardContent,
  TextField,
  Button,
  Box,
  Paper,
  Tabs,
  Tab,
} from "@mui/material";
import HealingIcon from "@mui/icons-material/Healing";
import Dashboard from "./components/Dashboard";
import api from "./api"; // axios instance using API_BASE_URL

function App() {
  const [symptoms, setSymptoms] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [aiReply, setAiReply] = useState("");
  const [riskLevel, setRiskLevel] = useState("");
  const [imageProbs, setImageProbs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleSubmit = async () => {
    if (!symptoms && !imageFile) {
      alert("Please enter symptoms or upload an image.");
      return;
    }

    setLoading(true);
    try {
      // Build multipart form data for /analyze-case
      const formData = new FormData();
      // The backend expects a form field named 'patient_json'
      const patientPayload = {
        symptoms,
        // add other fields here if you have them (age, sex, etc.)
      };
      formData.append("patient_json", JSON.stringify(patientPayload));
      if (imageFile) {
        formData.append("file", imageFile, imageFile.name);
      }

      // Call analyze-case -> returns image_probs, risk_level, confidence etc.
      const analyzeResp = await api.post("/analyze-case", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const analyzeData = analyzeResp.data || {};
      setRiskLevel(analyzeData.risk_level ?? "");
      setImageProbs(analyzeData.image_probs ?? null);

      // Call chatbot to get AI Doctor reply (send message + patient_data)
      // We keep image_file null (backend will only call predict-image if a path is provided)
      const chatPayload = {
        message: symptoms || "Patient uploaded an image - please review results",
        patient_data: patientPayload, // send the same patient info
        image_file: null, // we don't have a server-side path here
      };

      const chatResp = await api.post("/chatbot", chatPayload);
      const chatData = chatResp.data || {};
      setAiReply(chatData.reply ?? "No reply received from chatbot.");

    } catch (err) {
      console.error("Error:", err);
      // Friendly error message
      alert("Error communicating with backend. Check console and make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AppBar position="static" sx={{ backgroundColor: "#1976d2" }}>
        <Toolbar>
          <HealingIcon sx={{ mr: 1 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Lung Health AI
          </Typography>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="AI Doctor" />
          <Tab label="Dashboard" />
        </Tabs>

        {tabValue === 0 && (
          <Paper
            elevation={4}
            sx={{
              p: 4,
              background: "linear-gradient(135deg, #e3f2fd, #ffffff)",
              borderRadius: 3,
              mt: 2,
            }}
          >
            <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold" }}>
              Check Your Lung Health
            </Typography>
            <Typography variant="body1" gutterBottom color="text.secondary">
              Enter your symptoms or upload a lung X-ray image for analysis.
            </Typography>

            <Card sx={{ mt: 3, p: 2 }}>
              <CardContent>
                <TextField
                  label="Enter symptoms..."
                  multiline
                  rows={4}
                  fullWidth
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  variant="outlined"
                  sx={{ mb: 2 }}
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0])}
                  style={{ marginBottom: "16px" }}
                />

                <Box sx={{ mt: 2, textAlign: "center" }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? "Analyzing..." : "Check Diagnosis"}
                  </Button>
                </Box>
              </CardContent>
            </Card>

            {(aiReply || riskLevel || imageProbs) && (
              <Card
                sx={{
                  mt: 3,
                  p: 2,
                  backgroundColor: "#f1f8e9",
                  borderLeft: "6px solid #4caf50",
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                  AI Doctor Reply:
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  {aiReply}
                </Typography>

                <Typography variant="body1">
                  Risk Level: <strong>{riskLevel || "N/A"}</strong>
                </Typography>

                {imageProbs && (
                  <>
                    <Typography variant="body1" sx={{ mt: 1 }}>
                      Image Prediction Probabilities:
                    </Typography>
                    <pre style={{ whiteSpace: "pre-wrap" }}>
                      {JSON.stringify(imageProbs, null, 2)}
                    </pre>
                  </>
                )}
              </Card>
            )}
          </Paper>
        )}

        {tabValue === 1 && <Dashboard />}
      </Container>
    </>
  );
}

export default App;
