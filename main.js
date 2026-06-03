const express = require('express');
const app = express();
const session = require('express-session');
const mysqlstore = require('express-mysql-session')(session);

var options = {
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'webdb2026',
};

var sessionstore = new mysqlstore(options);

app.use(
  session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true,
    store: sessionstore,
  }),
);

app.set('views', __dirname + '/views');
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));

var rootrouter = require('./router/rootrouter');
var authrouter = require('./router/authrouter');
var coderouter = require('./router/coderouter');
var personrouter = require('./router/personrouter');
var productrouter = require('./router/productrouter');
var boardrouter = require('./router/boardrouter');
var purchaserouter = require('./router/purchaserouter');

app.use('/', rootrouter);
app.use('/auth', authrouter);
app.use('/code', coderouter);
app.use('/person', personrouter);
app.use('/product', productrouter);
app.use('/board', boardrouter);
app.use('/purchase', purchaserouter);

app.get('/favicon.ico', (req, res) => res.writeHead(404));
app.listen(3000, () => console.log('example app listening on port 3000'));
