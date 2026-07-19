const mongoose = require('mongoose');

const technicianSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialization: {
      type: [String],
      default: [],
      enum: ['Mobile', 'Laptop', 'Tablet', 'Smartwatch', 'Television', 'Gaming Console', 'Other'],
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: 0,
    },
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 5,
      min: 0,
      max: 5,
    },
    totalRepairsCompleted: {
      type: Number,
      default: 0,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Technician', technicianSchema);
