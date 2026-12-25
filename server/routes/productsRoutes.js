const express = require("express");
const router = express.Router();
const {
  addProduct,
  getProducts,
  streamProducts,
  updateProduct,
  deleteProduct,
  listTeamItemForSale,
  cancelSale,
  buyProduct,
} = require("../controllers/productsController");

router.get("/", getProducts);
router.get("/stream", streamProducts);
router.post("/new-product", addProduct);
router.post("/update-product", updateProduct);
router.post("/delete-product", deleteProduct);
router.post("/sell-item", listTeamItemForSale);
router.post("/cancel-sale", cancelSale);
router.post("/buy-product", buyProduct);

module.exports = router;
