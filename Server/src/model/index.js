/**
 * Điểm import duy nhất cho tầng model.
 *   const { Item, Category, Message } = require('../model');
 */
const User = require('./user.model');
const Category = require('./category.model');
const Item = require('./item.model');
const Settings = require('./settings.model');
const Message = require('./message.model');
const Gallery = require('./gallery.model');
const Appointment = require('./appointment.model');

module.exports = { User, Category, Item, Settings, Message, Gallery, Appointment };
