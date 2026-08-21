const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();
require('./Models/db');

// Routers
const AuthRouter = require('./Routes/AuthRouter');
const TestRouter = require('./Routes/TestRouter');
const addingSubjectTest = require('./Routes/AddingSubjectTest')
const FileRoutes = require("./Routes/FileRoutes")

const PORT = process.env.PORT || 8000;

const allowedOrigins = [
  "http://localhost:3000",
  "https://test-pro-app.vercel.app"
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

app.use(express.json());
// app.use("/uploads", express.static("uploads"));

app.get('/', (req, res) => {
  res.send('Hello ');
});


// app.use("/new" , FileRoutes);

app.use('/auth', AuthRouter);
app.use('/api', TestRouter);
app.use('/add' , addingSubjectTest)

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


