const express = require('express');
const router = express.Router();
const { subjects,getTestPapersBySubject , getAllResultsOfUser , submitResult ,submitFeedback} = require('../Controllers/TestController');
const {getQuestionsByTestPaper, dsaQuestions } = require('../Controllers/QuestionController') 

const ensureAuthenticated = require('../Middlewares/Auth')

// Route to get all subjects
router.get('/subjects', subjects);
router.get('/testpapers/:subjectId', getTestPapersBySubject);
router.get('/questions/:testPaperId', getQuestionsByTestPaper);
router.post('/submit' , ensureAuthenticated , submitResult);
router.get('/my-results' , ensureAuthenticated,getAllResultsOfUser);
router.post('/feedback' , ensureAuthenticated ,submitFeedback );
router.get('/dsa-questions' , dsaQuestions);

module.exports = router;
