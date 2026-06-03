const express = require('express');
const router = express.Router();

var db = require('../lib/db');
var root = require('../lib/root');
var purchase = require('../lib/purchase');

router.get('/', (req, res) => {
  root.home(req, res);
});

router.get('/category/:categ', (req, res) => {
  root.categoryview(req, res);
});

router.post('/search', (req, res) => {
  root.search(req, res);
});

router.get('/detail/:prodId', (req, res) => {
  root.detail(req, res);
});

router.get('/cartview', (req, res) => {
  purchase.cartview(req, res);
});
router.get('/cartupdate/:purchaseId', (req, res) => {
  purchase.cartupdate(req, res);
});
router.post('/cartupdate_process', (req, res) => {
  purchase.cartupdate_process(req, res);
});
router.get('/cartdelete/:purchaseId', (req, res) => {
  purchase.cartdelete_process(req, res);
});

router.get('/purchaseview', (req, res) => {
  purchase.purchaseview(req, res);
});
router.get('/purchaseupdate/:purchaseId', (req, res) => {
  purchase.purchaseupdate(req, res);
});
router.post('/purchaseupdate_process', (req, res) => {
  purchase.purchaseupdate_process(req, res);
});
router.get('/purchasedelete/:purchaseId', (req, res) => {
  purchase.purchasedelete_process(req, res);
});

router.get('/table', (req, res) => {
  root.tablemanage(req, res);
});

router.get('/table/view/:tableName', (req, res) => {
  root.tableview(req, res);
});

router.get('/table/create/:tableName', (req, res) => {
  var tb = req.params.tableName;

  if (tb === 'product') return res.redirect('/product/create');
  if (tb === 'person') return res.redirect('/auth/register');
  if (tb === 'boardtype') return res.redirect('/board/type/create');

  if (tb === 'code') return res.redirect('/code/create');
  if (tb === 'board') {
    db.query('SELECT type_id FROM boardtype LIMIT 1', (err, results) => {
      if (results && results.length > 0) {
        res.redirect(
          `/board/update/${results[0].board_id}/${results[0].type_id}/1`,
        );
      } else {
        res.redirect('/table/view/board');
      }
    });
    return;
  }

  res.redirect(`/table/view/${tb}`);
});

router.get('/table/update/:tableName/:pkName/:pkValue', (req, res) => {
  var tb = req.params.tableName;
  var pkName = req.params.pkName;
  var pk = req.params.pkValue;

  if (tb === 'product') return res.redirect('/product/update/' + pk);
  if (tb === 'person') return res.redirect('/person/update/' + pk);
  if (tb === 'boardtype') return res.redirect('/board/type/update/' + pk);
  if (tb === 'cart') return res.redirect('/cartupdate/' + pk);
  if (tb === 'purchase') return res.redirect('/purchaseupdate/' + pk);

  if (tb === 'code') {
    db.query(
      'SELECT * FROM code WHERE main_id = ? LIMIT 1',
      [pk],
      (err, results) => {
        if (results && results.length > 0) {
          res.redirect(
            `/code/update/${results[0].main_id}/${results[0].sub_id}/${results[0].start}/${results[0].end}`,
          );
        } else {
          res.redirect('/table/view/code');
        }
      },
    );
    return;
  }

  if (tb === 'board') {
    db.query(
      'SELECT board_id, type_id FROM board WHERE ?? = ? LIMIT 1',
      [pkName, pk],
      (err, results) => {
        if (results && results.length > 0) {
          res.redirect(
            `/board/update/${results[0].board_id}/${results[0].type_id}/1`,
          );
        }
      },
    );
    return;
  }

  res.redirect(`/table/view/${tb}`);
});

router.get('/table/delete/:tableName/:pkName/:pkValue', (req, res) => {
  var tb = req.params.tableName;
  var pkName = req.params.pkName;
  var pkValue = req.params.pkValue;

  if (tb === 'product') return res.redirect('/product/delete/' + pkValue);
  if (tb === 'person') return res.redirect('/person/delete/' + pkValue);
  if (tb === 'boardtype') return res.redirect('/board/type/delete/' + pkValue);
  if (tb === 'cart') return res.redirect('/cartdelete/' + pkValue);
  if (tb === 'purchase') return res.redirect('/purchasedelete/' + pkValue);

  if (tb === 'code' || tb === 'board') {
    db.query(
      'DELETE FROM ?? WHERE ?? = ?',
      [tb, pkName, pkValue],
      (err, result) => {
        res.redirect(`/table/view/${tb}`);
      },
    );
    return;
  }

  res.redirect(`/table/view/${tb}`);
});

router.get('/anal/customer', (req, res) => {
  root.customeranal(req, res);
});

module.exports = router;
