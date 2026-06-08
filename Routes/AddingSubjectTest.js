const express = require("express");
const router = express.Router();
const verifyAdmin = require('../Middlewares/verifyAdmin');
const {addSubject, addpaper, addQuestion, deleteTestPaper} = require("../Controllers/addDeleteContents")


router.post('/add-subject' , verifyAdmin, addSubject);
router.post('/add-paper' , verifyAdmin , addpaper);
router.post('/add-question' ,verifyAdmin, addQuestion )
router.delete('/deletetestpapers/:id' , verifyAdmin , deleteTestPaper)

module.exports = router;