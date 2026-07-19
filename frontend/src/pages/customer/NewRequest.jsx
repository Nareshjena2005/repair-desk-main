import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UploadCloud, X } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Spinner from '../../components/common/Spinner';
import repairService from '../../services/repairService';

const DEVICE_TYPES = ['Mobile', 'Laptop', 'Tablet', 'Smartwatch', 'Television', 'Gaming Console', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const NewRequest = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    deviceType: 'Mobile',
    brand: '',
    model: '',
    issueDescription: '',
    priority: 'Medium',
    phone: '',
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImages(files);
  };

  const removeImage = (idx) => setImages((imgs) => imgs.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => formData.append(key, val));
      images.forEach((img) => formData.append('images', img));

      const { data } = await repairService.create(formData);
      toast.success('Repair request submitted successfully!');
      navigate(`/customer/my-requests/${data.data.repair._id}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="New Repair Request" subtitle="Tell us about your device and the issue">
      <form onSubmit={handleSubmit} className="card p-6 md:p-8 max-w-3xl space-y-6">
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Device Type</label>
            <select
              className="input-field"
              value={form.deviceType}
              onChange={(e) => setForm({ ...form, deviceType: e.target.value })}
            >
              {DEVICE_TYPES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Priority</label>
            <select className="input-field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Brand</label>
            <input
              required
              className="input-field"
              placeholder="e.g. Apple, Samsung, Dell"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Model</label>
            <input
              required
              className="input-field"
              placeholder="e.g. iPhone 14 Pro"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-sm font-medium mb-1.5 block">Contact Phone Number</label>
            <input
              required
              className="input-field"
              placeholder="9876543210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 block">Issue Description</label>
          <textarea
            required
            rows={4}
            maxLength={1000}
            className="input-field"
            placeholder="Describe the problem in as much detail as possible..."
            value={form.issueDescription}
            onChange={(e) => setForm({ ...form, issueDescription: e.target.value })}
          />
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 block">Device Images (up to 5)</label>
          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-black/15 dark:border-white/15 rounded-xl2 p-8 cursor-pointer hover:border-primary transition-colors">
            <UploadCloud className="w-8 h-8 text-dark/40" />
            <span className="text-sm text-dark/60 dark:text-cream/60">Click to upload images (JPEG, PNG, WEBP)</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
          </label>
          {images.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-4">
              {images.map((img, i) => (
                <div key={i} className="relative">
                  <img src={URL.createObjectURL(img)} alt="preview" className="w-20 h-20 object-cover rounded-xl" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? <Spinner size={18} /> : 'Submit Repair Request'}
        </button>
      </form>
    </DashboardLayout>
  );
};

export default NewRequest;
