const { createDb } = require('./db'), { createApp } = require('./app');
const port = process.env.PORT || 4000;
createApp(createDb()).listen(port, () => console.log(`API on http://localhost:${port}`));
