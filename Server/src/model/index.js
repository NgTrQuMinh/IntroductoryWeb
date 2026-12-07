/**
 * Điểm import duy nhất cho tầng model.
 *   const { Item, Category } = require('../model');
 */
const User = require('./user.model');
const Category = require('./category.model');
const Item = require('./item.model');
const Settings = require('./settings.model');

module.exports = { User, Category, Item, Settings };
