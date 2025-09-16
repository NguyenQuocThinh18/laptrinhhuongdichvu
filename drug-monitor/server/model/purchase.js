const mongoose = require('mongoose');
const PurchaseSchema = new mongoose.Schema({
  drugId: { type: mongoose.Schema.Types.ObjectId, ref: 'Drug', required: true },
  drugName: String,
  quantity: Number,
  date: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Purchase', PurchaseSchema);