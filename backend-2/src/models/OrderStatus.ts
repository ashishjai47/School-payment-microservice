import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderStatus extends Document {
  collect_id: mongoose.Types.ObjectId;
  order_amount: number;
  transaction_amount: number;
  payment_mode: string;
  payment_details: string;
  bank_reference: string;
  payment_message: string;
  status: string;
  error_message: string;
  payment_time: Date;
}

const OrderStatusSchema: Schema = new Schema({
  collect_id: { type: Schema.Types.ObjectId, ref: 'Order', required: true, unique: true, index: true },
  order_amount: { type: Number, required: true },
  transaction_amount: { type: Number },
  payment_mode: { type: String },
  payment_details: { type: String },
  bank_reference: { type: String },
  payment_message: { type: String },
  status: { type: String, required: true, default: 'PENDING', index: true },
  error_message: { type: String },
  payment_time: { type: Date },
}, { timestamps: true });

export default mongoose.model<IOrderStatus>('OrderStatus', OrderStatusSchema);