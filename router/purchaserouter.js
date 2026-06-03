const express = require('express');
const router = express.Router();

var purchase = require('../lib/purchase');

router.post('/detail/:prodId', (req, res) => {
  purchase.purchasedetail(req, res);
});

router.get('/', (req, res) => {
  purchase.purchase(req, res);
});

router.post('/', (req, res) => {
  purchase.purchase(req, res);
});

router.get('/cart', (req, res) => {
  purchase.cart(req, res);
});

router.post('/cart', (req, res) => {
  purchase.cart_process(req, res);
});

router.post('/cart_delete', (req, res) => {
  purchase.cart_delete_process(req, res);
});

router.post('/cart_purchase', (req, res) => {
  purchase.cart_purchase_process(req, res);
});

router.get('/cancel/:purchaseId', (req, res) => {
  purchase.cancel_process(req, res);
});

module.exports = router;
