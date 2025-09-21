import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  school_id: string;
  school_name: string;
  trustee_id: string;
  student_info: {
    name: string;
    id: string;
    email: string;
  };
  gateway_name: string;
}

const OrderSchema: Schema = new Schema({
  school_id: { type: String, required: true, index: true },
  school_name: { type: String },
  trustee_id: { type: String, required: true },
  student_info: {
    name: { type: String, required: true },
    id: { type: String, required: true },
    email: { type: String, required: true },
  },
  gateway_name: { type: String, default: "Edviron" },
}, { timestamps: true });

export default mongoose.model<IOrder>('Order', OrderSchema);