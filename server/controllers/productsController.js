const Products = require("../models/products");
const Admin = require("../models/admin");
const Team = require("../models/team");
const Driver = require("../models/drivers");
const Car = require("../models/cars");

// ===== Real-time SSE (Server-Sent Events) برای بروزرسانی لحظه‌ای فروشگاه بدون رفرش =====
const sseClients = new Set();

const broadcastProductsUpdated = async (eventType = "updated", productId = null) => {
  try {
    const products = await Products.find()
      .sort({ createdAt: -1 })
      .populate("driver")
      .populate("car")
      .populate("seller_team", "team_name logo");
    const payload = JSON.stringify({
      type: eventType,
      productId,
      timestamp: Date.now(),
      products,
    });
    for (const client of sseClients) {
      try {
        client.write(`data: ${payload}\n\n`);
      } catch {
        sseClients.delete(client);
      }
    }
  } catch (err) {
    console.error("SSE broadcast error:", err.message);
  }
};

const streamProducts = async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") res.flushHeaders();

  sseClients.add(res);
  res.write(`data: ${JSON.stringify({ type: "connected", timestamp: Date.now() })}\n\n`);

  const keepAlive = setInterval(() => {
    try {
      res.write(": ping\n\n");
    } catch {
      clearInterval(keepAlive);
      sseClients.delete(res);
    }
  }, 25000);

  req.on("close", () => {
    clearInterval(keepAlive);
    sseClients.delete(res);
  });
};


const addProduct = async (req, res) => {
  try {
    const {
      adminId,
      image,
      title,
      vipState,
      vipValue,
      coin,
      category,
      carId,
      driverId,
    } = req.body;

    if (adminId) {
      const existAdmin = await Admin.findById(adminId);
      if (!existAdmin) {
        return res.status(403).json({
          message: "شما ادمین نیستید",
        });
      }
    }

    if (!["driver", "car", "coin"].includes(category)) {
      return res.status(400).json({
        message: "دسته‌بندی محصول نامعتبر است",
      });
    }

    if (category === "driver") {
      if (!driverId) {
        return res.status(400).json({
          message: "شناسه راننده ارسال نشده است",
        });
      }

      if (vipState === true) {
        const driverExist = await Driver.findByIdAndUpdate(
          driverId,
          {
            level: 10,
            pace: 100,
            consistency: 100,
            start_skill: 100,
            wet_skill: 100,
            tire_management: 100,
            reaction: 100,
            pressure_resistance: 100,
            error_rate: 25,
            injury_risk: 25,
          },
          { new: true }
        );

        if (!driverExist) {
          return res.status(404).json({
            message: "راننده پیدا نشد",
          });
        }
      }
    }

    if (category === "car") {
      if (!carId) {
        return res.status(400).json({
          message: "شناسه ماشین ارسال نشده است",
        });
      }

      if (vipState === true) {
        const carExist = await Car.findByIdAndUpdate(
          carId,
          {
            level: 15,
            engine: 100,
            gearbox: 100,
            chassis: 100,
            front_wing: 100,
            rear_wing: 100,
            brakes: 100,
            cooling: 100,
            overall_rating: 100,
            overall_reliability: 100,
          },
          { new: true }
        );

        if (!carExist) {
          return res.status(404).json({
            message: "ماشین پیدا نشد",
          });
        }
      }
    }

    const product = new Products({
      image,
      title,
      vip_state: Boolean(vipState),
      vip_value: Number(vipValue ?? 15000),
      coin: Number(coin ?? 1000),
      category,
      status: "sell",
      seller_team: null,
      car: category === "car" ? carId : undefined,
      driver: category === "driver" ? driverId : undefined,
    });

    await product.save();
    broadcastProductsUpdated("created", product._id);

    return res.status(201).json({
      message: "محصول ساخته شد",
      product,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: `خطا در افزودن محصول: ${err.message}`,
    });
  }
};

const getProducts = async (req, res) => {
  try {
    const products = await Products.find()
      .sort({ createdAt: -1 })
      .populate("driver")
      .populate("car")
      .populate("seller_team", "team_name logo");
    res.json({
      products,
    });
  } catch (err) {
    res.json({
      message: `خطا در گرفتن محصولات: ${err.message}`,
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const {
      productId,
      title,
      image,
      category,
      driverId,
      carId,
      vipState,
      vipValue,
      coin,
      status,
    } = req.body;

    const updateFields = {};
    if (title !== undefined) updateFields.title = title;
    if (image !== undefined) updateFields.image = image;
    if (category !== undefined) updateFields.category = category;
    if (vipState !== undefined) updateFields.vip_state = Boolean(vipState);
    if (vipValue !== undefined) updateFields.vip_value = Number(vipValue);
    if (coin !== undefined) updateFields.coin = Number(coin);
    if (status !== undefined) updateFields.status = status;
    if (category === "driver" && driverId) {
      updateFields.driver = driverId;
      updateFields.car = undefined;
    } else if (category === "car" && carId) {
      updateFields.car = carId;
      updateFields.driver = undefined;
    } else if (category === "coin") {
      updateFields.car = undefined;
      updateFields.driver = undefined;
    }

    const product = await Products.findByIdAndUpdate(productId, updateFields, {
      new: true,
    });

    if (!product) {
      return res.json({ message: "محصولی پیدا نشد" });
    }

    broadcastProductsUpdated("updated", product._id);
    res.json({
      message: "محصول با موفقیت بروزرسانی شد",
      product,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در بروزرسانی محصول: ${err.message}`,
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    const product = await Products.findByIdAndDelete(productId);
    if (!product) {
      return res.json({ message: "محصولی پیدا نشد" });
    }
    broadcastProductsUpdated("deleted", productId);
    res.json({
      message: "محصول با موفقیت حذف شد",
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در حذف محصول: ${err.message}`,
    });
  }
};

// فروش ماشین یا راننده توسط تیم
const listTeamItemForSale = async (req, res) => {
  try {
    const { teamId, category, itemId, price, coin } = req.body;

    if (!["car", "driver"].includes(category)) {
      return res.status(400).json({ message: "دسته‌بندی نامعتبر است" });
    }

    const salePrice = Number(price ?? coin);
    if (!salePrice || salePrice < 1) {
      return res.status(400).json({ message: "قیمت فروش باید عدد مثبت باشد" });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: "تیم پیدا نشد" });
    }

    let title = "";
    let image = "";

    if (category === "driver") {
      const ownsDriver = team.drivers.some((id) => id.toString() === itemId.toString());
      if (!ownsDriver) {
        return res.status(400).json({ message: "این راننده متعلق به تیم شما نیست" });
      }
      if (
        team.first_driver?.toString() === itemId.toString() ||
        team.second_driver?.toString() === itemId.toString()
      ) {
        return res.status(400).json({
          message: "راننده اول یا دوم را نمی‌توانید بفروشید. ابتدا ترکیب را تغییر دهید.",
        });
      }

      const existing = await Products.findOne({
        category: "driver",
        driver: itemId,
        status: "sell",
      });
      if (existing) {
        return res.status(400).json({ message: "این راننده در حال حاضر در لیست فروش است" });
      }

      const driver = await Driver.findById(itemId);
      if (!driver) return res.status(404).json({ message: "راننده پیدا نشد" });

      title = driver.fullname;
      image = driver.image || "";
      driver.status = "available";
      await driver.save();
    } else {
      const ownsCar = team.cars.some((id) => id.toString() === itemId.toString());
      if (!ownsCar) {
        return res.status(400).json({ message: "این ماشین متعلق به تیم شما نیست" });
      }
      if (team.current_car?.toString() === itemId.toString()) {
        return res.status(400).json({
          message: "ماشین انتخاب‌شده اصلی را نمی‌توانید بفروشید. ابتدا ماشین دیگری انتخاب کنید.",
        });
      }

      const existing = await Products.findOne({
        category: "car",
        car: itemId,
        status: "sell",
      });
      if (existing) {
        return res.status(400).json({ message: "این ماشین در حال حاضر در لیست فروش است" });
      }

      const car = await Car.findById(itemId);
      if (!car) return res.status(404).json({ message: "ماشین پیدا نشد" });

      title = car.name;
      image = car.image || "";
    }

    const product = new Products({
      title,
      image,
      category,
      driver: category === "driver" ? itemId : undefined,
      car: category === "car" ? itemId : undefined,
      seller_team: teamId,
      vip_state: false,
      vip_value: 0,
      coin: salePrice,
      status: "sell",
    });

    await product.save();
    broadcastProductsUpdated("listed", product._id);

    res.status(201).json({
      message: "آیتم با موفقیت برای فروش ثبت شد",
      product,
    });
  } catch (err) {
    res.status(500).json({
      message: `خطا در ثبت برای فروش: ${err.message}`,
    });
  }
};

// لغو فروش توسط تیم فروشنده
const cancelSale = async (req, res) => {
  try {
    const { teamId, productId } = req.body;
    const product = await Products.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "آگهی فروش پیدا نشد" });
    }
    if (product.status === "buyed") {
      return res.status(400).json({ message: "این آیتم قبلاً فروخته شده است" });
    }
    if (teamId && product.seller_team?.toString() !== teamId.toString()) {
      return res.status(403).json({ message: "شما فروشنده این آیتم نیستید" });
    }

    if (product.category === "driver" && product.driver) {
      await Driver.findByIdAndUpdate(product.driver, { status: "contracted" });
    }

    await Products.findByIdAndDelete(productId);
    broadcastProductsUpdated("cancelled", productId);
    res.json({ message: "آگهی فروش با موفقیت لغو شد" });
  } catch (err) {
    res.status(500).json({
      message: `خطا در لغو فروش: ${err.message}`,
    });
  }
};

const buyProduct = async (req, res) => {
  try {
    const { teamId, selectedItem } = req.body;

    const product = await Products.findById(selectedItem);
    if (!product) {
      return res.json({
        message: "محصولی پیدا نشد",
      });
    }

    if (product.category !== "coin" && product.status === "buyed") {
      return res.json({
        message: "این محصول قبلاً خریداری شده است",
      });
    }

    if (product.seller_team && product.seller_team.toString() === teamId.toString()) {
      return res.json({
        message: "شما نمی‌توانید آیتم خودتان را خریداری کنید",
      });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.json({
        message: "تیمی پیدا نشد",
      });
    }

    if (product.vip_state === true || product.category === "coin") {
      const itemValue = product.vip_value;

      if (team.wallet < itemValue) {
        return res.json({
          message: "موجودی کیف پول شما کافی نمیباشد!",
        });
      }

      switch (product.category) {
        case "driver":
          if (!team.drivers.some((id) => id.toString() === product.driver.toString())) {
            team.drivers.push(product.driver);
          }
          await Driver.findByIdAndUpdate(product.driver, { status: "contracted" });
          product.status = "buyed";
          break;

        case "car":
          if (!team.cars.some((id) => id.toString() === product.car.toString())) {
            team.cars.push(product.car);
          }
          product.status = "buyed";
          break;

        case "coin":
          team.coin += product.coin;
          break;
      }

      team.wallet -= itemValue;
    } else {
      const itemValue = product.coin;

      if (team.coin < itemValue) {
        return res.json({
          message: "موجودی سکه‌های شما کافی نمیباشد!",
        });
      }

      // If sold by another team, transfer ownership & coins
      let seller = null;
      if (product.seller_team) {
        seller = await Team.findById(product.seller_team);
      }

      switch (product.category) {
        case "driver":
          if (seller) {
            seller.drivers = seller.drivers.filter(
              (id) => id.toString() !== product.driver.toString()
            );
            if (seller.first_driver?.toString() === product.driver.toString()) {
              seller.first_driver = null;
            }
            if (seller.second_driver?.toString() === product.driver.toString()) {
              seller.second_driver = null;
            }
            seller.coin += itemValue;
            await seller.save();
          }
          if (!team.drivers.some((id) => id.toString() === product.driver.toString())) {
            team.drivers.push(product.driver);
          }
          await Driver.findByIdAndUpdate(product.driver, { status: "contracted" });
          product.status = "buyed";
          break;

        case "car":
          if (seller) {
            seller.cars = seller.cars.filter(
              (id) => id.toString() !== product.car.toString()
            );
            if (seller.current_car?.toString() === product.car.toString()) {
              seller.current_car = null;
            }
            seller.coin += itemValue;
            await seller.save();
          }
          if (!team.cars.some((id) => id.toString() === product.car.toString())) {
            team.cars.push(product.car);
          }
          product.status = "buyed";
          break;
      }

      team.coin -= itemValue;
    }

    await team.save();
    await product.save();

    broadcastProductsUpdated("sold", product._id);
    res.json({
      message: "محصول با موفقیت خریداری شد",
    });
  } catch (err) {
    res.json({
      message: `خطا در خرید آیتم: ${err.message}`,
    });
  }
};

module.exports = {
  addProduct,
  getProducts,
  streamProducts,
  updateProduct,
  deleteProduct,
  listTeamItemForSale,
  cancelSale,
  buyProduct,
};
