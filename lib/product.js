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

    var sql = 'select * from product;';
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
        is_admin_view: true,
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
      if (err) throw err;

      var context = {
        who: name,
        login: login,
        body: 'productcreate.ejs',
        cls: cls,
        boardtypes: results[0],
        codes: results[1],
        is_admin_view: true,
      };
      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  create_process: (req, res) => {
    var post = req.body;

    var image = req.file ? req.file.filename : '';

    var category = post.category.split(':');
    var main_id = category[0];
    var sub_id = category[1];

    db.query(
      'INSERT INTO product (main_id, sub_id, name, price, stock, brand, supplier, image) VALUES(?, ?, ?, ?, ?, ?, ?, ?)',
      [
        main_id,
        sub_id,
        post.name,
        post.price,
        post.stock,
        post.brand,
        post.supplier,
        image,
      ],
      (err, result) => {
        if (err) throw err;
        res.redirect('/product/view');
      },
    );
  },

  update: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var prod_id = req.params.prod_id;

    db.query(
      'SELECT * FROM product WHERE prod_id=?',
      [prod_id],
      (err, result) => {
        if (err) throw err;

        var sql1 = 'select * from boardtype;';
        var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

        db.query(sql1 + sql2, (err, results) => {
          if (err) throw err;

          var context = {
            who: name,
            login: login,
            body: 'productupdate.ejs',
            cls: cls,
            product: result[0],
            boardtypes: results[0],
            codes: results[1],
            is_admin_view: true,
          };
          req.app.render('mainFrame', context, (err, html) => res.end(html));
        });
      },
    );
  },

  update_process: (req, res) => {
    var post = req.body;
    var category = post.category.split(':');
    var main_id = category[0];
    var sub_id = category[1];
    var prod_id = post.prod_id;

    var image = req.file ? req.file.filename : post.old_image;

    db.query(
      'UPDATE product SET main_id=?, sub_id=?, name=?, price=?, stock=?, brand=?, supplier=?, image=? WHERE prod_id=?',
      [
        main_id,
        sub_id,
        post.name,
        post.price,
        post.stock,
        post.brand,
        post.supplier,
        image,
        prod_id,
      ],
      (err, result) => {
        if (err) throw err;
        res.redirect('/product/view');
      },
    );
  },

  delete_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var prod_id = req.params.prod_id;

    db.query(
      'DELETE FROM product WHERE prod_id=?',
      [prod_id],
      (err, result) => {
        if (err) throw err;
        res.redirect('/product/view');
      },
    );
  },
};
