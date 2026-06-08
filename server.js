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

app.use(
  cors()
);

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


