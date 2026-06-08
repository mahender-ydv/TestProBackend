const Subject = require("../Models/Subjects");
const TestPaperModel = require("../Models/TestPaper");
const QuestionModel = require("../Models/Question");
const TestResultModel = require("../Models/TestResult")


const addSubject = async (req, res) => {
  const { name, description } = req.body;
  try {
    const newSubject = new Subject({ name, description });
    await newSubject.save();
    res
      .status(201)
      .json({ message: "Subject added successfully", subject: newSubject });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const addpaper = async (req, res) => {
  try {
    const { title, duration, totalMarks, subjectId } = req.body;
    const newTest = new TestPaperModel({
      title,
      duration,
      totalMarks,
      subjectId,
    });
    await newTest.save();
    res.status(201).json({ message: "Test paper added." });
  } catch (err) {
    res.status(500).json({ message: "Error creating test paper." });
  }
};

const addQuestion = async (req, res) => {
  try {
    const { testPaperId, questionText, options, correctAnswer } = req.body;

    const newQuestion = new QuestionModel({
      testPaperId,
      questionText,
      options,
      correctAnswer,
    });

    await newQuestion.save();
    res.status(201).json({ message: "Question added successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding question" });
  }
};



const deleteTestPaper = async (req , res) =>{
  const testPaperId = req.params.id;

  try {
    // Check if the test paper exists
    const testPaper = await TestPaperModel.findById(testPaperId);
    if (!testPaper) {
      return res.status(404).json({ message: "Test paper not found" });
    }

    
    await TestPaperModel.findByIdAndDelete(testPaperId);

    await QuestionModel.deleteMany({ testPaperId });
    await TestResultModel.deleteMany({testPaperId});

    res.json({ message: "Test paper and related questions deleted successfully" });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}

module.exports = { addSubject, addpaper, addQuestion,deleteTestPaper };
