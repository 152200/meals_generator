const express = require('express');
const cors    = require('cors');
require('dotenv').config();

// Boot DB connection (runs the test on startup)
require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',  require('./src/routes/auth'));
app.use('/api/meals', require('./src/routes/meals'));
app.use('/api/chat',  require('./src/routes/chat'));
app.use('/api/user',  require('./src/routes/user'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
