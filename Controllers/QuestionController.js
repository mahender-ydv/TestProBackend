const Question = require('../Models/Question')
const leetcodeQuestions= require('../Models/leetcodeQuestions')

const getQuestionsByTestPaper = async (req, res) => {
  try {
    const questions = await Question.find({ testPaperId: req.params.testPaperId });
    res.json(questions);
  } catch (error) {
    console.error('Get Questions Error:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
};

const dsaQuestions= async (req , res)=>{
  try {
    const questions = await leetcodeQuestions.find();
    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
}

module.exports = { getQuestionsByTestPaper ,dsaQuestions };