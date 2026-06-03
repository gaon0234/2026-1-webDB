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
  typeview: (req, res) => {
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
        body: 'boardtype.ejs',
        cls: cls,
        boardtypes: results[0],
        codes: results[1],
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  typecreate: (req, res) => {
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
        body: 'boardtypecreate.ejs',
        cls: cls,
        boardtypes: results[0],
        codes: results[1],
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  typecreate_process: (req, res) => {
    var post = req.body;

    db.query(
      'INSERT INTO boardtype (title, description, numPerPage, write_YN, re_YN) VALUES(?, ?, ?, ?, ?)',
      [
        post.title,
        post.description,
        post.numPerPage,
        post.write_YN,
        post.re_YN,
      ],
      (err, result) => {
        if (err) throw err;

        res.redirect('/board/type/view');
      },
    );
  },

  typeupdate: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var type_id = req.params.typeId;

    db.query(
      'SELECT * FROM boardtype WHERE type_id = ?',
      [type_id],
      (err, result) => {
        if (err) throw err;

        var sql1 = 'select * from boardtype;';
        var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

        db.query(sql1 + sql2, (err, results) => {
          var context = {
            who: name,
            login: login,
            body: 'boardtypeupdate.ejs',
            cls: cls,
            boardtype: result[0],
            boardtypes: results[0],
            codes: results[1],
          };

          req.app.render('mainFrame', context, (err, html) => res.end(html));
        });
      },
    );
  },

  typeupdate_process: (req, res) => {
    var post = req.body;

    db.query(
      'UPDATE boardtype SET title=?, description=?, numPerPage=?, write_YN=?, re_YN=? WHERE type_id=?',
      [
        post.title,
        post.description,
        post.numPerPage,
        post.write_YN,
        post.re_YN,
        post.type_id,
      ],
      (err, result) => {
        if (err) throw err;
        res.redirect('/board/type/view');
      },
    );
  },

  typedelete_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var type_id = req.params.typeId;

    db.query(
      'SELECT COUNT(*) AS count FROM board WHERE type_id = ?',
      [type_id],
      (err, rows) => {
        if (err) throw err;

        if (rows[0].count > 0) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.write(
            `<script>
              alert("해당 게시판에 게시글이 남아있어 삭제할 수 없습니다.\\n먼저 게시글을 모두 삭제해 주세요.");
              location.href = '/board/type/view';
            </script>`,
          );
          res.end();
          return;
        }

        db.query(
          'DELETE FROM boardtype WHERE type_id = ?',
          [type_id],
          (err, result) => {
            if (err) throw err;
            res.redirect('/board/type/view');
          },
        );
      },
    );
  },

  view: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    var sntzedTypeId = req.params.typeId;
    var pNum = req.params.pNum;

    var sql1 = `select * from boardtype;`;
    var sql2 = ` select * from boardtype where type_id = ${sntzedTypeId};`;
    var sql3 = ` select count(*) as total from board b inner join person p on b.loginid = p.loginid where b.type_id = ${sntzedTypeId};`;
    var sql4 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql1 + sql2 + sql3 + sql4, (error, results) => {
      if (error) throw error;

      var numPerPage = Number(results[1][0].numPerPage);
      var pNumInt = Number(pNum);
      var offs = (pNumInt - 1) * numPerPage;
      var totalPages = Math.ceil(results[2][0].total / numPerPage);

      db.query(
        `select b.board_id as board_id, b.title as title, b.date as date, p.name as name, b.p_id as p_id
         from board b inner join person p on b.loginid = p.loginid 
         where b.type_id = ? 
         ORDER BY IF(b.p_id = 0, b.board_id, b.p_id) desc, b.board_id asc LIMIT ? OFFSET ?`,
        [Number(sntzedTypeId), numPerPage, offs],
        (err, boards) => {
          if (err) throw err;

          var context = {
            who: name,
            login: login,
            body: 'board.ejs',
            cls: cls,
            boardtypes: results[0],
            btname: results[1],
            boards: boards,
            totalPages: totalPages,
            pNum: pNumInt,
            codes: results[3],
          };

          req.app.render('mainFrame', context, (err, html) => res.end(html));
        },
      );
    });
  },

  create: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (!login) {
      res.redirect('/');
      return;
    }

    var type_id = req.params.typeId;

    var sql1 = 'select * from boardtype;';
    var sql2 = `select * from boardtype where type_id = ${type_id};`;
    var sql3 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql1 + sql2 + sql3, (err, results) => {
      if (err) throw err;

      var context = {
        who: name,
        login: login,
        body: 'boardcreate.ejs',
        cls: cls,
        boardtypes: results[0],
        btname: results[1],
        codes: results[2],
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  create_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    var loginid = req.session.loginid;
    var post = req.body;

    var sntzedTypeId = sanitizehtml(post.type_id);
    var sntzedTitle = sanitizehtml(post.title);
    var sntzedContent = sanitizehtml(post.content);

    if (cls === 'MNG') {
      db.query(
        'INSERT INTO board (type_id, p_id, title, content, loginid, password, date) VALUES(?, ?, ?, ?, ?, ?, NOW())',
        [sntzedTypeId, 0, sntzedTitle, sntzedContent, loginid, ''],
        (err, result) => {
          if (err) throw err;
          var insertId = result.insertId;
          db.query(
            'UPDATE board SET p_id = ? WHERE board_id = ?',
            [insertId, insertId],
            (err2, result2) => {
              if (err2) throw err2;
              res.redirect(`/board/view/${sntzedTypeId}/1`);
            },
          );
        },
      );
    } else {
      var sntzedPassword = sanitizehtml(post.password);
      db.query(
        'INSERT INTO board (type_id, p_id, title, content, loginid, password, date) VALUES(?, ?, ?, ?, ?, ?, NOW())',
        [sntzedTypeId, 0, sntzedTitle, sntzedContent, loginid, sntzedPassword],
        (err, result) => {
          if (err) throw err;
          var insertId = result.insertId;
          db.query(
            'UPDATE board SET p_id = ? WHERE board_id = ?',
            [insertId, insertId],
            (err2, result2) => {
              if (err2) throw err2;
              res.redirect(`/board/view/${sntzedTypeId}/1`);
            },
          );
        },
      );
    }
  },

  update: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (!login) {
      res.redirect('/');
      return;
    }

    var boardId = req.params.boardId;
    var type_id = req.params.typeId;
    var pNum = req.params.pNum;

    var sql1 = 'select * from boardtype;';
    var sql2 = `select b.*, p.name as name from board b inner join person p on b.loginid = p.loginid where b.board_id = ${boardId};`;
    var sql3 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql1 + sql2 + sql3, (err, results) => {
      if (err) throw err;

      if (cls !== 'MNG' && name !== results[1][0].name) {
        res.redirect(`/board/view/${type_id}/${pNum}`);
        return;
      }

      var context = {
        who: name,
        login: login,
        body: 'boardupdate.ejs',
        cls: cls,
        boardtypes: results[0],
        btname: results[0],
        board: results[1][0],
        pNum: pNum,
        codes: results[2],
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  update_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    var post = req.body;

    var sntzedBoardId = sanitizehtml(post.board_id);
    var sntzedpNum = sanitizehtml(post.pNum);
    var sntzedTypeId = sanitizehtml(post.type_id);
    var sntzedTitle = sanitizehtml(post.title);
    var sntzedContent = sanitizehtml(post.content);

    if (cls === 'MNG') {
      db.query(
        'UPDATE board SET title=?, content=? WHERE board_id=?',
        [sntzedTitle, sntzedContent, sntzedBoardId],
        (err, updateResult) => {
          if (err) throw err;
          res.redirect(`/board/detail/${sntzedBoardId}/${sntzedpNum}`);
        },
      );
    } else {
      var sntzedPassword = sanitizehtml(post.password);
      db.query(
        'SELECT password FROM board WHERE board_id = ?',
        [sntzedBoardId],
        (err, result) => {
          if (err) throw err;

          if (sntzedPassword !== result[0].password) {
            res.writeHead(200, { 'content-Type': 'text/html; charset=utf-8' });
            res.end(
              `<script language=JavaScript type='text/JavaScript'>
                alert("비밀번호가 일치하지 않습니다.");
                setTimeout("location.href='http://localhost:3000/board/update/${sntzedBoardId}/${sntzedTypeId}/${sntzedpNum}'", 1000);
              </script>`,
            );
            return;
          }

          // 비밀번호 맞으면 업데이트
          db.query(
            'UPDATE board SET title=?, content=? WHERE board_id=?',
            [sntzedTitle, sntzedContent, sntzedBoardId],
            (err, updateResult) => {
              if (err) throw err;
              res.redirect(`/board/detail/${sntzedBoardId}/${sntzedpNum}`);
            },
          );
        },
      );
    }
  },

  delete_process: (req, res) => {
    var boardId = req.params.boardId;
    var type_id = req.params.typeId;
    var pNum = req.params.pNum;

    db.query(
      'DELETE FROM board WHERE board_id = ?',
      [boardId],
      (err, result) => {
        if (err) throw err;
        res.redirect(`/board/view/${type_id}/${pNum}`);
      },
    );
  },

  detail: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    var boardId = req.params.boardId;
    var pNum = req.params.pNum;

    var sql1 = 'select * from boardtype;';
    var sql2 = `select b.*, p.name as name from board b inner join person p on b.loginid = p.loginid where b.board_id = ${boardId};`;
    var sql3 = `select b.*, p.name as name from board b inner join person p on b.loginid = p.loginid where b.p_id = ${boardId} order by date desc;`;
    var sql4 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql1 + sql2 + sql3 + sql4, (err, results) => {
      if (err) throw err;

      if (results[1].length === 0) {
        res.redirect('/board/type/view');
        return;
      }

      var context = {
        who: name,
        login: login,
        body: 'boarddetail.ejs',
        cls: cls,
        boardtypes: results[0],
        board: results[1][0],
        replies: results[2],
        pNum: pNum,
        codes: results[3],
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  answer: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var boardId = req.params.boardId;
    var pNum = req.params.pNum;

    var sql = `
      SELECT b.*, p.name 
      FROM board b 
      JOIN person p ON b.loginid = p.loginid 
      WHERE b.board_id = ?;
    `;
    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, [boardId], (err, results) => {
      if (err) throw err;

      var context = {
        who: name,
        login: login,
        body: 'boardanswer.ejs',
        cls: cls,
        board: results[0][0],
        pNum: pNum,
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: false,
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  answer_process: (req, res) => {
    if (req.session.cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var post = req.body;
    var loginid = req.session.loginid;
    var p_id = post.p_id;
    var type_id = post.type_id;
    var pNum = post.pNum;

    var replyTitle = '[답변]: ' + post.title;

    var insertSql = `
      INSERT INTO board (type_id, p_id, loginid, password, title, date, content) 
      VALUES (?, ?, ?, 'admin123', ?, NOW(), ?);
    `;

    db.query(
      insertSql,
      [type_id, p_id, loginid, replyTitle, post.content],
      (err, result) => {
        if (err) throw err;
        res.redirect('/board/view/' + type_id + '/' + pNum);
      },
    );
  },
};
