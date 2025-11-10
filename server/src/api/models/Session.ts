import mongoose, { Document, Schema } from 'mongoose';

export interface ISession extends Document {
  questId: mongoose.Types.ObjectId;
  currentStep: number;
  unlockedSteps: number[];
}

const SessionSchema: Schema = new Schema({
  questId: {
    type: Schema.Types.ObjectId,
    ref: 'Quest',
    required: true,
  },
  currentStep: {
    type: Number,
    required: true,
    default: 1,
  },
  unlockedSteps: {
    type: [Number],
    required: true,
    default: [1],
  },
}, { timestamps: true });

export const Session = mongoose.model<ISession>('Session', SessionSchema);