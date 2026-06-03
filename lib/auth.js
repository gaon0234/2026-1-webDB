var db = require('./db');
var sanitizehtml = require('sanitize-html');

function authisowner(req, res) {
  var name = 'Guest';
  var login = false;
  var cls = 'NON';
  if (req.session.is_logined) {
    name = req.session.name;
    login = true;
    cls = req.session.cls;
  }
  return { name, login, cls };
}

module.exports = {
  login: (req, res) => {
    var { name, login, cls } = authisowner(req, res);

    var sql1 = 'select * from boardtype;';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql1 + sql2, (err, results) => {
      var context = {
        who: name,
        login: login,
        body: 'login.ejs',
        cls: cls,
        boardtypes: results[0],
        codes: results[1],
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  login_process: (req, res) => {
    var post = req.body;
    var sntzedlogin = sanitizehtml(post.loginid);
    var sntzedpassword = sanitizehtml(post.password);

    db.query(
      'select count(*) as num from person where loginid = ? and password = ?',
      [sntzedlogin, sntzedpassword],
      (err, result) => {
        if (result[0].num == 1) {
          db.query(
            'select name, class,loginid from person where loginid =? and password = ?',
            [sntzedlogin, sntzedpassword],
            (err, results) => {
              req.session.is_logined = true;
              req.session.loginid = results[0].loginid;
              req.session.name = results[0].name;
              req.session.cls = results[0].class;
              req.session.save(() => {
                res.redirect('/');
              });
            },
          );
        } else {
          req.session.is_logined = false;
          req.session.name = 'Guest';
          req.session.cls = 'NON';
          req.session.save(() => {
            res.redirect('/');
          });
        }
      },
    );
  },

  logout_process: (req, res) => {
    req.session.destroy((err) => {
      res.redirect('/');
    });
  },

  register: (req, res) => {
    var { name, login, cls } = authisowner(req, res);

    if (cls !== 'NON') {
      res.redirect('/');
      return;
    }

    var sql1 = 'select * from boardtype;';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql1 + sql2, (err, results) => {
      var context = {
        who: name,
        login: login,
        body: 'personcreate.ejs',
        cls: cls,
        boardtypes: results[0],
        codes: results[1],
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  register_process: (req, res) => {
    var post = req.body;

    var loginid = sanitizehtml(post.loginid);
    var password = sanitizehtml(post.password);
    var name = sanitizehtml(post.name);
    var mf = sanitizehtml(post.mf);
    var address = sanitizehtml(post.address);
    var tel = sanitizehtml(post.tel);
    var birth = sanitizehtml(post.birth);
    var cls = 'CST';

    var { name, login, cls } = authisowner(req, res);

    db.query(
      `INSERT INTO person (loginid, password, name, mf, address, tel, birth, class) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [loginid, password, name, mf, address, tel, birth, cls],
      (err, result) => {
        if (err) throw err;

        res.redirect('/');
      },
    );
  },
};
