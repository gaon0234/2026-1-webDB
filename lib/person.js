const { update_process } = require('./code');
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
  view: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var sql = 'select * from person;';
    var sql1 = 'select * from boardtype;';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, (err, results) => {
      var context = {
        who: name,
        login: login,
        body: 'person.ejs',
        cls: cls,
        persons: results[0],
        boardtypes: results[1],
        codes: results[1],
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  create: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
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

  create_process: (req, res) => {
    var post = req.body;

    db.query(
      'INSERT INTO person (loginid, password, name, mf, address, tel, birth, class) VALUES(?, ?, ?, ?, ?, ?, ?, ?)',
      [
        post.loginid,
        post.password,
        post.name,
        post.mf,
        post.address,
        post.tel,
        post.birth,
        post.class,
      ],
      (err, result) => {
        if (err) throw err;

        res.redirect('/person/view');
      },
    );
  },

  update: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var loginid = req.params.loginid;
    db.query(
      'SELECT * FROM person WHERE loginid=?',
      [loginid],
      (err, result) => {
        if (err) throw err;

        var sql1 = 'select * from boardtype;';
        var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

        db.query(sql1 + sql2, (err, results) => {
          var context = {
            who: name,
            login: login,
            body: 'personupdate.ejs',
            cls: cls,
            person: result[0],
            boardtypes: results[0],
            codes: results[1],
          };

          req.app.render('mainFrame', context, (err, html) => res.end(html));
        });
      },
    );
  },

  update_process: (req, res) => {
    var post = req.body;
    db.query(
      'UPDATE person SET password=?, name=?, mf=?, address=?, tel=?, birth=?, class=? WHERE loginid=?',
      [
        post.password,
        post.name,
        post.mf,
        post.address,
        post.tel,
        post.birth,
        post.class,
        post.loginid,
      ],
      (err, result) => {
        if (err) throw err;
        res.redirect('/person/view');
      },
    );
  },

  delete_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var loginid = req.params.loginid;
    db.query('DELETE FROM person WHERE loginid=?', [loginid], (err, result) => {
      if (err) throw err;
      res.redirect('/person/view');
    });
  },
};
