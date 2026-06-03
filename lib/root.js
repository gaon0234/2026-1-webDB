var db = require('./db');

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
  home: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    var sql = 'SELECT * FROM product;';
    var sql1 = 'select * from boardtype;';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, (err, results) => {
      if (err) throw err;
      var context = {
        who: name,
        login: login,
        body: 'product.ejs',
        cls: cls,
        products: results[0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: false,
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  categoryview: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    var categ = req.params.categ;
    var sql = 'SELECT * FROM product WHERE main_id = ? AND sub_id = ?; ';
    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    var main_id = categ.substring(0, 4);
    var sub_id = categ.substring(4, 8);

    db.query(sql + sql1 + sql2, [main_id, sub_id], (err, results) => {
      if (err) throw err;
      var context = {
        who: name,
        login: login,
        body: 'product.ejs',
        cls: cls,
        products: results[0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: false,
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  search: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    var body = req.body;

    var sql = `
      SELECT * FROM product 
      WHERE name LIKE '%${body.search}%' 
         OR brand LIKE '%${body.search}%' 
         OR supplier LIKE '%${body.search}%';
    `;
    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, (err, results) => {
      if (err) throw err;

      var context = {
        who: name,
        login: login,
        body: 'product.ejs',
        cls: cls,
        products: results[0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: false,
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  detail: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    var prodId = req.params.prodId;

    var sql = 'SELECT * FROM product WHERE prod_id = ?; ';
    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, [prodId], (err, results) => {
      if (err) throw err;

      var context = {
        who: name,
        login: login,
        body: 'productDetail.ejs',
        cls: cls,
        product: results[0][0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: false,
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  tablemanage: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var sql = `
      SELECT TABLE_NAME, TABLE_COMMENT 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE table_schema = 'webdb2026'; 
    `;

    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, (err, results) => {
      if (err) throw err;

      var context = {
        who: name,
        login: login,
        body: 'tablemanage.ejs',
        cls: cls,
        tables: results[0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: true,
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  tableview: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var tableName = req.params.tableName;

    var colSql = `
      SELECT COLUMN_NAME, COLUMN_COMMENT 
      FROM information_schema.columns 
      WHERE table_schema = 'webdb2026' AND table_name = ? 
      ORDER BY ORDINAL_POSITION;
    `;

    var dataSql = `SELECT * FROM ??; `;

    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(
      colSql + dataSql + sql1 + sql2,
      [tableName, tableName],
      (err, results) => {
        if (err) throw err;
        var context = {
          who: name,
          login: login,
          body: 'tableview.ejs',
          cls: cls,
          tableName: tableName,
          columns: results[0],
          tableData: results[1],
          boardtypes: results[2],
          codes: results[3],
          is_admin_view: true,
        };
        req.app.render('mainFrame', context, (err, html) => res.end(html));
      },
    );
  },

  customeranal: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'CEO') {
      res.redirect('/');
      return;
    }

    var sql = `
      SELECT address, ROUND ((count(*) / ( SELECT count(*) FROM person )) * 100, 2) as rate 
      FROM person 
      GROUP BY address;
    `;

    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, (err, results) => {
      if (err) throw err;

      var context = {
        who: name,
        login: login,
        body: 'ceoview.ejs',
        cls: cls,
        percentage: results[0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: false,
      };

      req.app.render('mainFrame', context, (err, html) => {
        if (err) throw err;
        res.end(html);
      });
    });
  },
};
