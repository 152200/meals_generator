const express = require('express');
const cors    = require('cors');
require('dotenv').config();

// Boot DB connection (runs the test on startup)
require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',  require('./routes/auth'));
app.use('/api/meals', require('./routes/meals'));
app.use('/api/chat',  require('./routes/chat'));
app.use('/api/user',  require('./routes/user'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
