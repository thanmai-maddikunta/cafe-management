const express = require('express');
const connection = require('../connection');
const router = express.Router();

const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
require('dotenv').config();


router.post('/signup', (req, res) => {
    let user = req.body;
    query = "select email, password, role, status from user where email=?"
    connection.query(query, [user.email], (err, results) => {
        if(err){
            return res.status(500).json(err);
        }else{
            if(results.length <= 0){
                query = 'insert into user(name, contactNumber, email, password, status, role) values(?,?,?,?,"false", "user")';
                connection.query(query, [user.name, user.contactNumber, user.email, user.password], (err, results) => {
                    if(err){
                        return res.status(500).json(err);
                    }
                    return res.status(200).json({message: "Successfully Registered"});
                });
            }else{
                return res.status(400).json({message: "User already exists."});
            }}
    });
});

router.post('/login', (req, res) => {
    const user = req.body;
    query = "select email, password, role, status from user where email=? and password=?";
    connection.query(query, [user.email, user.password], (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }
        if (results.length <= 0 || results[0].password != user.password) {
            return res.status(401).json({ message: "Invalid Credentials" });
        }
        else if (results[0].status === "false") {
            return res.status(401).json({ message: "Wait for Admin Approval" });
        }
        else if (results[0].password === user.password) {
            const response = { email: results[0].email, role: results[0].role };
            const accessToken = jwt.sign(response, process.env.ACCESS_TOKEN, { expiresIn: '8h' });
            return res.status(200).json({ token: accessToken });
        }
        else {
            return res.status(400).json({ message: "Something went wrong. Please try again later" });
        }
    });
});

var transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASSWORD
    }
});

router.post('/forgotPassword', (req, res) => {
    const user = req.body;
    query = "select email, password from user where email=?";
    connection.query(query, [user.email], (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }
        if (results.length <= 0) {
            return res.status(200).json({ message: "Password sent to your email." });
        }
        const mailOptions = {
            from: process.env.EMAIL,
            to: user.email,
            subject: "Forgot Password",
            html: `Your login credentials for Cafe Management System are as follows: </br> <b>Email:</b> ${results[0].email}</br><b>Password:</b> ${results[0].password}
                   <br> <a href="http://localhost:4200">Click here to login</a>
                   <br/><br/>Please keep this information secure and do not share it with anyone. If you did not request this email, please ignore it.
                   <br/><br/>Best regards,<br/>Cafe Management Team`
        };
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log('Email Error:', error);
                return res.status(500).json(error);
            }
            console.log('Email sent successfully to:', user.email);
            return res.status(200).json({ message: "Password sent to your email" });
        });
    });

});

module.exports = router;