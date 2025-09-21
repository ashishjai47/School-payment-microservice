import mongoose, { Schema, Document } from 'mongoose';

export interface IWebhookLog extends Document {
  payload: object;
  receivedAt: Date;
}

const WebhookLogSchema: Schema = new Schema({
  payload: { type: Object, required: true },
  receivedAt: { type: Date, default: Date.now },
});

export default mongoose.model<IWebhookLog>('WebhookLog', WebhookLogSchema);