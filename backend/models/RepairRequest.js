const mongoose = require('mongoose');

const REPAIR_STATUSES = [
  'Submitted',
  'Accepted',
  'Assigned',
  'Diagnosing',
  'Repairing',
  'Quality Check',
  'Completed',
  'Delivered',
  'Cancelled',
];

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: REPAIR_STATUSES, required: true },
    note: { type: String, default: '' },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const repairRequestSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      unique: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    customerName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },

    deviceType: {
      type: String,
      required: true,
      enum: ['Mobile', 'Laptop', 'Tablet', 'Smartwatch', 'Television', 'Gaming Console', 'Other'],
    },
    brand: { type: String, required: true },
    model: { type: String, required: true },
    issueDescription: { type: String, required: true, maxlength: 1000 },
    images: [{ url: String, publicId: String }],

    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },

    estimatedCost: { type: Number, default: 0, min: 0 },
    finalCost: { type: Number, default: 0, min: 0 },

    status: {
      type: String,
      enum: REPAIR_STATUSES,
      default: 'Submitted',
    },
    statusHistory: [statusHistorySchema],

    assignedTechnician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Technician',
      default: null,
    },
    repairNotes: [
      {
        note: String,
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        addedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

repairRequestSchema.pre('save', async function (next) {
  if (!this.ticketNumber) {
    const count = await mongoose.model('RepairRequest').countDocuments();
    this.ticketNumber = `RD-${String(count + 1).padStart(5, '0')}`;
  }
  if (this.isNew) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
  }
  next();
});

repairRequestSchema.index({ customer: 1, status: 1 });
repairRequestSchema.index({ ticketNumber: 'text', customerName: 'text', brand: 'text', model: 'text' });

module.exports = mongoose.model('RepairRequest', repairRequestSchema);
module.exports.REPAIR_STATUSES = REPAIR_STATUSES;
