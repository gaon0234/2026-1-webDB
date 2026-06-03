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
  purchasedetail: (req, res) => {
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
        body: 'purchaseDetail.ejs',
        cls: cls,
        product: results[0][0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: false,
      };

      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  purchase: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (!login) {
      res.redirect('/auth/login');
      return;
    }

    var userId = req.session.loginid;

    var cancelId = req.query.cancel_id;

    var selectSql = `
      SELECT purchase.purchase_id, product.prod_id, product.name, product.price, product.image, purchase.qty, purchase.total, purchase.date, purchase.cancel 
      FROM purchase 
      JOIN product ON purchase.prod_id = product.prod_id 
      WHERE purchase.loginid = ? AND purchase.payYN = 'Y' 
      ORDER BY purchase.date DESC; 
    `;
    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    if (cancelId) {
      //cansel
      var updateSql =
        "UPDATE purchase SET cancel = 'Y' WHERE purchase_id = ? AND loginid = ?;";
      db.query(updateSql, [cancelId, userId], (err, result) => {
        if (err) throw err;

        db.query(selectSql + sql1 + sql2, [userId], (err, results) => {
          if (err) throw err;
          var context = {
            who: name,
            login: login,
            body: 'purchase.ejs',
            cls: cls,
            products: results[0],
            boardtypes: results[1],
            codes: results[2],
            is_admin_view: false,
          };
          req.app.render('mainFrame', context, (err, html) => res.end(html));
        });
      });
    } else if (req.method === 'POST') {
      var prodId = req.body.prod_id;
      var qty = req.body.qty;

      var insertSql = `
        INSERT INTO purchase (loginid, prod_id, date, price, qty, total, payYN, cancel) 
        SELECT ?, prod_id, NOW(), price, ?, (price * ?), 'Y', 'N'
        FROM product 
        WHERE prod_id = ?;
      `;

      db.query(insertSql, [userId, qty, qty, prodId], (err, result) => {
        if (err) throw err;

        db.query(selectSql + sql1 + sql2, [userId], (err, results) => {
          if (err) throw err;
          var context = {
            who: name,
            login: login,
            body: 'purchase.ejs',
            cls: cls,
            products: results[0],
            boardtypes: results[1],
            codes: results[2],
            is_admin_view: false,
          };
          req.app.render('mainFrame', context, (err, html) => res.end(html));
        });
      });
    } else {
      //get
      db.query(selectSql + sql1 + sql2, [userId], (err, results) => {
        if (err) throw err;
        var context = {
          who: name,
          login: login,
          body: 'purchase.ejs',
          cls: cls,
          products: results[0],
          boardtypes: results[1],
          codes: results[2],
          is_admin_view: false,
        };
        req.app.render('mainFrame', context, (err, html) => res.end(html));
      });
    }
  },

  cart: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    var userId = req.session.loginid;

    if (!login) {
      res.redirect('/auth/login');
      return;
    }

    var sql = `
      SELECT cart.cart_id AS purchase_id, product.prod_id, product.name, product.price, product.image, cart.date 
      FROM cart 
      JOIN product ON cart.prod_id = product.prod_id 
      WHERE cart.loginid = ? 
      ORDER BY cart.date DESC; 
    `;
    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, [userId], (err, results) => {
      if (err) throw err;
      var context = {
        who: name,
        login: login,
        body: 'cart.ejs',
        cls: cls,
        products: results[0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: false,
      };
      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  cancel_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    var userId = req.session.loginid;
    var purchaseId = req.params.purchaseId;
    if (!login) {
      res.redirect('/auth/login');
      return;
    }

    var updateSql =
      "UPDATE purchase SET cancel = 'Y' WHERE purchase_id = ? AND loginid = ?;";

    db.query(updateSql, [purchaseId, userId], (err, result) => {
      if (err) throw err;

      var sql = `
      SELECT purchase.purchase_id, product.prod_id, product.name, product.price, product.image, purchase.qty, purchase.total, purchase.date, purchase.cancel 
      FROM purchase 
      JOIN product ON purchase.prod_id = product.prod_id 
      WHERE purchase.loginid = ? AND purchase.payYN = 'Y' 
      ORDER BY purchase.date DESC; 
    `;
      var sql1 = 'SELECT * FROM boardtype; ';
      var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

      db.query(sql + sql1 + sql2, [userId], (err, results) => {
        if (err) throw err;

        var context = {
          who: name,
          login: login,
          body: 'purchase.ejs',
          cls: cls,
          products: results[0],
          boardtypes: results[1],
          codes: results[2],
          is_admin_view: false,
        };
        req.app.render('mainFrame', context, (err, html) => res.end(html));
      });
    });
  },

  cart_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);

    if (!login) {
      res.redirect('/auth/login');
      return;
    }

    var prodId = req.body.prod_id;
    var userId = req.session.loginid;

    var checkSql = 'SELECT * FROM cart WHERE loginid = ? AND prod_id = ?;';
    db.query(checkSql, [userId, prodId], (err, rows) => {
      if (err) throw err;

      if (rows.length > 0) {
        res.send(
          "<script>alert('장바구니에 이미 있는 제품입니다.'); location.href='/purchase/cart';</script>",
        );
      } else {
        var insertSql =
          'INSERT INTO cart (loginid, prod_id, date) VALUES (?, ?, NOW());';

        db.query(insertSql, [userId, prodId], (err, result) => {
          if (err) throw err;
          res.redirect('/purchase/cart');
        });
      }
    });
  },

  cart_delete_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    var userId = req.session.loginid;

    if (!login) {
      res.redirect('/auth/login');
      return;
    }

    var cartSelectIds = req.body.cart_select;

    if (!Array.isArray(cartSelectIds)) {
      cartSelectIds = [cartSelectIds];
    }

    var deleteSql = 'DELETE FROM cart WHERE cart_id IN (?) AND loginid = ?;';

    db.query(deleteSql, [cartSelectIds, userId], (err, result) => {
      if (err) throw err;
      res.redirect('/purchase/cart');
    });
  },

  cart_purchase_process: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    var userId = req.session.loginid;

    if (!login) {
      res.redirect('/auth/login');
      return;
    }

    var cartSelectIds = req.body.cart_select;
    var qtys = req.body.qty;

    if (!Array.isArray(cartSelectIds)) {
      cartSelectIds = [cartSelectIds];
      qtys = [qtys];
    }

    var completedRequests = 0;

    cartSelectIds.forEach((cartId, index) => {
      var currentQty = qtys[index] ? parseInt(qtys[index]) : 1;

      var insertPurchaseSql = `
        INSERT INTO purchase (loginid, prod_id, date, price, qty, total, payYN, cancel)
        SELECT cart.loginid, cart.prod_id, NOW(), product.price, ?, (product.price * ?), 'Y', 'N'
        FROM cart
        JOIN product ON cart.prod_id = product.prod_id
        WHERE cart.cart_id = ? AND cart.loginid = ?;
      `;

      db.query(
        insertPurchaseSql,
        [currentQty, currentQty, cartId, userId],
        (err, result) => {
          if (err) throw err;

          db.query(
            'DELETE FROM cart WHERE cart_id = ?;',
            [cartId],
            (err2, result2) => {
              if (err2) throw err2;

              completedRequests++;
              if (completedRequests === cartSelectIds.length) {
                res.redirect('/purchase'); // 결제 완료 후 구매 내역으로 이동
              }
            },
          );
        },
      );
    });
  },

  cartview: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var sql = `
      SELECT cart.cart_id AS purchase_id, cart.loginid, person.name AS user_name, cart.prod_id, product.name AS prod_name, cart.date 
      FROM cart 
      JOIN person ON cart.loginid = person.loginid 
      JOIN product ON cart.prod_id = product.prod_id 
      ORDER BY cart.date DESC;`;
    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, (err, results) => {
      if (err) throw err;
      var context = {
        who: name,
        login: login,
        body: 'cartView.ejs',
        cls: cls,
        carts: results[0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: true,
      };
      req.app.render('mainFrame', context, (err, html) => {
        res.end(html);
      });
    });
  },

  cartupdate: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var purchaseId = req.params.purchaseId;

    var sql =
      'SELECT cart_id AS purchase_id, loginid, prod_id, date FROM cart WHERE cart_id = ?; ';
    var sql1 = 'SELECT loginid, name FROM person; ';
    var sql2 = 'SELECT prod_id, name FROM product; ';
    var sql3 = 'SELECT * FROM boardtype; ';
    var sql4 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2 + sql3 + sql4, [purchaseId], (err, results) => {
      if (err) throw err;
      var context = {
        who: name,
        login: login,
        body: 'cartU.ejs',
        cls: cls,
        cart: results[0][0],
        clients: results[1],
        products: results[2],
        boardtypes: results[3],
        codes: results[4],
        is_admin_view: true,
      };
      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  cartupdate_process: (req, res) => {
    if (req.session.cls !== 'MNG') {
      res.redirect('/');
      return;
    }
    var post = req.body;
    var sql = 'UPDATE cart SET loginid = ?, prod_id = ? WHERE cart_id = ?;';
    db.query(
      sql,
      [post.loginid, post.prod_id, post.purchase_id],
      (err, result) => {
        if (err) throw err;
        res.redirect('/cartview');
      },
    );
  },

  cartdelete_process: (req, res) => {
    if (req.session.cls !== 'MNG') {
      res.redirect('/');
      return;
    }
    var purchaseId = req.params.purchaseId;
    db.query(
      'DELETE FROM cart WHERE cart_id = ?;',
      [purchaseId],
      (err, result) => {
        if (err) throw err;
        res.redirect('/cartview');
      },
    );
  },

  purchaseview: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var sql = `
      SELECT purchase.purchase_id, purchase.loginid, person.name AS user_name, purchase.prod_id, product.name AS prod_name, 
             purchase.date, purchase.price, purchase.point, purchase.qty, purchase.total, purchase.payYN, purchase.cancel 
      FROM purchase 
      JOIN person ON purchase.loginid = person.loginid 
      JOIN product ON purchase.prod_id = product.prod_id 
      WHERE purchase.payYN = 'Y' 
      ORDER BY purchase.date DESC;`;
    var sql1 = 'SELECT * FROM boardtype; ';
    var sql2 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2, (err, results) => {
      if (err) throw err;
      var context = {
        who: name,
        login: login,
        body: 'purchaseView.ejs',
        cls: cls,
        purchases: results[0],
        boardtypes: results[1],
        codes: results[2],
        is_admin_view: true,
      };
      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  purchaseupdate: (req, res) => {
    var { login, name, cls } = authisowner(req, res);
    if (cls !== 'MNG') {
      res.redirect('/');
      return;
    }

    var purchaseId = req.params.purchaseId;

    var sql = 'SELECT * FROM purchase WHERE purchase_id = ?; ';
    var sql1 = 'SELECT loginid, name FROM person; ';
    var sql2 = 'SELECT prod_id, name FROM product; ';
    var sql3 = 'SELECT * FROM boardtype; ';
    var sql4 = `SELECT * FROM code WHERE DATE_FORMAT(NOW(), '%Y%m%d') BETWEEN start AND end; `;

    db.query(sql + sql1 + sql2 + sql3 + sql4, [purchaseId], (err, results) => {
      if (err) throw err;
      var context = {
        who: name,
        login: login,
        body: 'purchaseU.ejs',
        cls: cls,
        purchase: results[0][0],
        clients: results[1],
        products: results[2],
        boardtypes: results[3],
        codes: results[4],
        is_admin_view: true,
      };
      req.app.render('mainFrame', context, (err, html) => res.end(html));
    });
  },

  purchaseupdate_process: (req, res) => {
    if (req.session.cls !== 'MNG') {
      res.redirect('/');
      return;
    }
    var post = req.body;

    var inputPoint = post.point === '' ? null : post.point;

    var sql = `
      UPDATE purchase 
      SET loginid = ?, prod_id = ?, price = ?, point = ?, qty = ?, total = ?, payYN = ?, cancel = ? 
      WHERE purchase_id = ?;`;
    db.query(
      sql,
      [
        post.loginid,
        post.prod_id,
        post.price,
        inputPoint,
        post.qty,
        post.total,
        post.payYN,
        post.cancel,
        post.purchase_id,
      ],
      (err, result) => {
        if (err) throw err;
        res.redirect('/purchaseview');
      },
    );
  },

  purchasedelete_process: (req, res) => {
    if (req.session.cls !== 'MNG') {
      res.redirect('/');
      return;
    }
    var purchaseId = req.params.purchaseId;
    db.query(
      'DELETE FROM purchase WHERE purchase_id = ?;',
      [purchaseId],
      (err, result) => {
        if (err) throw err;
        res.redirect('/purchaseview');
      },
    );
  },
};
