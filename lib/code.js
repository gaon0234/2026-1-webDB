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

    var sql1 = 'select * from boardtype;';
    // 🌟 1. 사이드바용 (기간 안에 있는 것만)
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;
    // 🌟 2. 관리자 테이블용 (조건 없이 전부 다!)
    var sql3 = `SELECT * FROM code; `;

    db.query(sql1 + sql2 + sql3, (err, results) => {
      var context = {
        who: name,
        login: login,
        body: 'code.ejs',
        cls: cls,
        boardtypes: results[0],
        codes: results[1], //사이드바
        allCodes: results[2], //관리자용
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
        body: 'codecreate.ejs',
        cls: cls,
        boardtypes: results[0],
        codes: results[1],
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  create_process: (req, res) => {
    var post = req.body;

    var main_id = sanitizehtml(post.main_id);
    var main_name = sanitizehtml(post.main_name);
    var sub_id = sanitizehtml(post.sub_id);
    var sub_name = sanitizehtml(post.sub_name);
    var start = sanitizehtml(post.start);
    var end = sanitizehtml(post.end);

    db.query(
      'INSERT INTO code (main_id, sub_id, main_name, sub_name, start, end) VALUES(?, ?, ?, ?, ?, ?)',
      [main_id, sub_id, main_name, sub_name, start, end],
      (error, result) => {
        if (error) {
          throw error;
        }
        res.redirect('/code/view');
      },
    );
  },

  update: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var main = req.params.main;
    var sub = req.params.sub;
    var start = req.params.start;
    var end = req.params.end;

    db.query(
      'SELECT * FROM code WHERE main_id=? AND sub_id=? AND start=? AND end=?',
      [main, sub, start, end],
      (error, result) => {
        if (error) {
          throw error;
        }

        var sql1 = 'select * from boardtype;';
        var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

        db.query(sql1 + sql2, (err, results) => {
          var context = {
            who: name,
            login: login,
            body: 'codeupdate.ejs',
            cls: cls,
            code: result[0],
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
    var main_id = sanitizehtml(post.main_id);
    var sub_id = sanitizehtml(post.sub_id);
    var main_name = sanitizehtml(post.main_name);
    var sub_name = sanitizehtml(post.sub_name);
    var start = sanitizehtml(post.start);
    var end = sanitizehtml(post.end);

    db.query(
      'UPDATE code SET main_name=?, sub_name=?, end=? WHERE main_id=? AND sub_id=? AND start=?',
      [main_name, sub_name, end, main_id, sub_id, start],
      (error, result) => {
        if (error) {
          throw error;
        }
        res.redirect('/code/view');
      },
    );
  },

  delete_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var main = req.params.main;
    var sub = req.params.sub;
    var start = req.params.start;
    var end = req.params.end;

    db.query(
      'SELECT COUNT(*) AS count FROM product WHERE main_id = ? AND sub_id = ?',
      [main, sub],
      (err, rows) => {
        if (err) throw err;

        if (rows[0].count > 0) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.write(
            `<script>
              alert("해당 분류코드에 등록된 상품이 남아있어 삭제할 수 없습니다.\\n먼저 상품 마스터(product CRUD)에서 관련 상품을 모두 삭제해 주세요.");
              location.href = '/code/view';
            </script>`,
          );
          res.end();
          return;
        }

        db.query(
          'DELETE FROM code WHERE main_id=? AND sub_id=? AND start=? AND end=?',
          [main, sub, start, end],
          (error, result) => {
            if (error) throw error;
            res.redirect('/code/view');
          },
        );
      },
    );
  },
};
