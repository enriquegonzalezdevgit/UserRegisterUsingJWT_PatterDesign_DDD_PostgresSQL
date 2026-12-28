const express = require('express');
const userRoutes = require('./routes/user_routes');
const jwtRoutes = require('./routes/jwt_routes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/users', userRoutes);
app.use('/jwt', jwtRoutes);

module.exports = app;
