const { signup, login , updateProfile , changePassword ,updateProfilePic, verifyOtp, resendOtp, forgotPassword, resetPassword, deleteAccount, profile } = require('../Controllers/AuthController');
const { signupValidation, loginValidation } = require('../Middlewares/AuthValidation');
const ensureAuthenticated = require('../Middlewares/Auth');
const verifyAdmin = require('../Middlewares/verifyAdmin');
const upload = require("../Middlewares/upload")
const router = require('express').Router();

router.get('/profile' , verifyAdmin , profile);
router.post('/login' , loginValidation, login );
router.post('/signup' , signupValidation, signup);
router.post('/verify-otp' , verifyOtp);
router.post('/resend-otp' ,resendOtp);
router.post('/forgot-password' ,forgotPassword);
router.post('/reset-password/:token' ,resetPassword);
router.post('/update-profile', ensureAuthenticated, updateProfile)
router.post('/change-password', ensureAuthenticated, changePassword)
router.delete('/delete-account',ensureAuthenticated, deleteAccount)
router.post('/update-profile-pic',upload.single("profile"),ensureAuthenticated  ,updateProfilePic )


module.exports =router;

