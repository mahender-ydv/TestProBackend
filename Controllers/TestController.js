const Subject = require("../Models/Subjects");
const TestPaper = require("../Models/TestPaper");
const Result = require("../Models/TestResult");
const Feedback = require("../Models/Feedback");

const subjects = async (req, res) => {
  try {
    const subjects = await Subject.find();
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const getTestPapersBySubject = async (req, res) => {
  try {
    const testPapers = await TestPaper.find({
      subjectId: req.params.subjectId,
    });
    res.json(testPapers);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch test papers" });
  }
};

const submitResult = async (req, res) => {
  try {
    const { testPaperId, score, totalMarks, correctAnswers, wrongAnswers } =
      req.body;
    const userId = req.user._id; // assuming populated by JWT middleware

    if (!userId || !testPaperId) {
      return res.status(400).json({ error: "Missing userId or testPaperId" });
    }

    // Check if result already exists
    const existingResult = await Result.findOne({ userId, testPaperId });

    if (existingResult) {
      // Update the existing result
      existingResult.score = score;
      existingResult.totalMarks = totalMarks;
      existingResult.correctAnswers = correctAnswers;
      existingResult.wrongAnswers = wrongAnswers;

      await existingResult.save();
      return res
        .status(200)
        .json({ message: "Result updated", result: existingResult });
    }

    // ✅ If no result exists, create a new one
    const newResult = new Result({
      userId,
      testPaperId,
      score,
      totalMarks,
      correctAnswers,
      wrongAnswers,
    });

    await newResult.save();
    res.status(201).json({ message: "Result submitted", result: newResult });
  } catch (err) {
    console.error("❌ Error saving/updating result:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const getAllResultsOfUser = async (req, res) => {
  try {
    const userId = req.user._id;

    const results = await Result.find({ userId })
      .populate("testPaperId")
      .sort({ createdAt: -1 });

    res.json(results);
  } catch (err) {
    console.error("❌ Error fetching user results:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const submitFeedback = async (req, res) => {
  try {
    const { name, email, rating, message } = req.body;

    if (!name || !email || !rating || !message) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const feedback = new Feedback({ name, email, rating, message });
    await feedback.save();

    res.status(201).json({ message: "Feedback submitted successfully" });
  } catch (err) {
    console.error("Feedback error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
  subjects,
  getTestPapersBySubject,
  submitResult,
  getAllResultsOfUser,
  submitFeedback
};
