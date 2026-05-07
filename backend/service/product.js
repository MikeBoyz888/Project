const Product = require("../models/product");
const Order = require("../models/order");
const User = require("../models/user");
const Category = require("../models/category");

const { saveImage, deleteImage } = require("../config/uploadUtils");
const createProduct = (props) => {
  return new Promise(async (resolve, reject) => {
    const { name, image, category, des, price, discount, color, specifications, gifts } = props;
    try {
      const res = await Product.findOne({ name: name });
      if (res) {
        reject({
          success: false,
          mes: "Tên đã tồn tại",
        });
        return;
      }

      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        reject({
          success: false,
          mes: "Danh mục không tồn tại",
        });
        return;
      }

      let listImage = [];
      if (image && Array.isArray(image)) {
        const uploadImagesPromises = image.map((img) => {
          return saveImage(img, "product");
        });
        listImage = await Promise.all(uploadImagesPromises);
      }

      const product = await Product.create({
        name: name,
        category: category,
        des: des,
        price: parseFloat(price) || 0,
        discount: parseFloat(discount) || 0,
        color: (color && Array.isArray(color)) ? color.map((c) => ({
          color: c.color,
          quantity: parseInt(c.quantity) || 0,
          price: c.price !== undefined && c.price !== null && c.price !== "" ? parseFloat(c.price) : undefined,
        })) : [],
        specifications: (specifications && Array.isArray(specifications)) ? specifications.map(s => ({ name: s.name, value: s.value })) : [],
        gifts: (gifts && Array.isArray(gifts)) ? gifts.map(g => ({ name: g.name, description: g.description || '', value: parseFloat(g.value) || 0 })) : [],
        image: listImage.map((item) => ({
          public_id: item.public_id,
          url: item.url,
        })),
      });
      resolve(product);
    } catch (e) {
      reject(e);
    }
  });
};

const getProducts = (options) => {
  return new Promise(async (resolve, reject) => {
    try {
      const { name, limit, category, page = 1, minPrice, maxPrice } = options;
      const pageNumber = parseInt(page) || 1;
      const limitNumber = parseInt(limit) || 10;
      const skip = (pageNumber - 1) * limitNumber;
      
      let query = {};
      
      if (name) {
        const regex = new RegExp(name, "i");
        query.name = regex;
      }
      
      if (category) {
        let categoryId = category;
        
        if (!category.match(/^[0-9a-fA-F]{24}$/)) {
          const foundCategory = await Category.findOne({ slug: category });
          if (foundCategory) {
            categoryId = foundCategory._id;
          } else {
            resolve({
              success: false,
              message: "Không tìm thấy danh mục",
            });
            return;
          }
        }
        query.category = categoryId;
      }
      
      if (minPrice !== undefined || maxPrice !== undefined) {
        query.price = {};
        if (minPrice !== undefined) {
          query.price.$gte = parseFloat(minPrice);
        }
        if (maxPrice !== undefined) {
          query.price.$lte = parseFloat(maxPrice);
        }
      }
      
      const totalProducts = await Product.countDocuments(query);
      const product = await Product.find(query)
        .populate("category")
        .skip(skip)
        .limit(limitNumber)
        .sort({ createdAt: -1 });
      
      if (product) {
        resolve({
          success: true,
          product,
          totalProducts,
          currentPage: pageNumber,
          totalPages: Math.ceil(totalProducts / limitNumber),
        });
      } else {
        resolve({
          success: false,
          message: "Không tìm thấy sản phẩm",
        });
      }
    } catch (err) {
      reject(err);
    }
  });
};
const findByIdOrSlug = async (identifier) => {
  if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
    return await Product.findById(identifier);
  }
  return await Product.findOne({ slug: identifier });
};

const getProduct = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const product = await findByIdOrSlug(id);
      if (!product) {
        resolve({
          success: false,
          message: "Không tìm thấy sản phẩm",
        });
        return;
      }
      await product.populate("category");
      resolve({
        success: true,
        product,
      });
    } catch (err) {
      reject(err);
    }
  });
};

const deleteProduct = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const product = await findByIdOrSlug(id);
      if (!product) {
        resolve({
          success: false,
          message: "Không tìm thấy sản phẩm",
        });
        return;
      }
      for (const el of product.image) {
        deleteImage(el.public_id, "product");
      }
      await Product.findByIdAndDelete(product._id);
      resolve({
        success: true,
        message: "Sản phẩm đã được xóa thành công",
      });
    } catch (err) {
      reject(err);
    }
  });
};

const updateProduct = (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const product = await findByIdOrSlug(id);
      if (!product) {
        resolve({
          success: false,
          message: "Không tìm thấy sản phẩm",
        });
        return;
      }

      const categoryExists = await Category.findById(data.category);
      if (!categoryExists) {
        resolve({
          success: false,
          message: "Danh mục không tồn tại",
        });
        return;
      }

      if (data?.image && data.image.length > 0 && typeof data.image[0] === "string" && data.image[0].startsWith("data:")) {
        for (const el of product.image) {
          deleteImage(el.public_id, "product");
        }
        const uploadImagesPromises = data.image.map((img) => {
          return saveImage(img, "product");
        });
        const listImage = await Promise.all(uploadImagesPromises);
        product.image = listImage.map((item) => ({
          public_id: item.public_id,
          url: item.url,
        }));
      }
      product.name = data.name;
      product.category = data.category;
      product.des = data.des;
      product.price = parseFloat(data.price);
      product.discount = parseFloat(data.discount);
      product.color = data.color.map((c) => ({
        color: c.color,
        quantity: parseInt(c.quantity),
        price: c.price !== undefined && c.price !== null ? parseFloat(c.price) : undefined,
      }));
      if (data.specifications) {
        product.specifications = data.specifications.map(s => ({ name: s.name, value: s.value }));
      }
      if (data.gifts) {
        product.gifts = data.gifts.map(g => ({ name: g.name, description: g.description || '', value: parseFloat(g.value) || 0 }));
      }
      await product.save();
      resolve({
        product,
      });
    } catch (err) {
      reject(err);
    }
  });
};
const createReviews = (productId, data, userId) => {
  return new Promise(async (resolve, reject) => {
    try {
      const { comment, rating } = data;
      const user = await User.findById(userId).select("name");
      const product = await Product.findById(productId);
      if (!product) {
        reject({
          success: false,
          message: "Không tìm thấy sản phẩm",
        });
        return;
      }
      const orders = await Order.find({
        user: userId,
        status: "Đã giao",
      }).populate("products.product");
      const checkOrder = orders.some((order) =>
        order.products.some((orderProduct) =>
          orderProduct.product.equals(product._id)
        )
      );
      if (!checkOrder) {
        reject({
          success: false,
          message: "Bạn chưa mua sản phẩm này",
        });
        return;
      }
      product.reviews.unshift({
        user: user,
        rating: rating,
        comment: comment,
      });
      const total =
        product.reviews.reduce((acc, cur) => acc + cur.rating, 0) /
        product.reviews.length;
      product.ratings = total;
      await product.save();
      resolve({
        success: true,
        product,
      });
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = {
  createProduct,
  getProducts,
  getProduct,
  deleteProduct,
  updateProduct,
  createReviews,
};
