import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { Payment, PaymentDocument, PaymentStatus } from '../database/schemas/payment.schema';
import { Attempt, AttemptDocument } from '../database/schemas/attempt.schema';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { User, UserDocument } from '../database/schemas/user.schema';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Attempt.name) private attemptModel: Model<AttemptDocument>,
    @InjectModel(Quiz.name) private quizModel: Model<QuizDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private configService: ConfigService,
  ) {
    const stripeSecretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!stripeSecretKey) {
      console.warn('⚠️  STRIPE_SECRET_KEY not found in environment variables. Payment features will not work.');
      // Initialize with empty string to prevent errors, but payment will fail gracefully
      this.stripe = new Stripe('', {
        apiVersion: '2025-11-17.clover',
      });
    } else {
      this.stripe = new Stripe(stripeSecretKey, {
        apiVersion: '2025-11-17.clover',
      });
    }
  }

  // Check if student needs to pay for this attempt
  async checkPaymentRequired(quizId: string, studentId: string): Promise<{
    requiresPayment: boolean;
    attemptCount: number;
    hasValidPayment: boolean;
    paymentDate?: string;
    resetTime?: string;
  }> {
    try {
      console.log(`[checkPaymentRequired] Checking payment for quizId: ${quizId}, studentId: ${studentId}`);
      
      // Count attempts in the last 24 hours only
      const now = new Date();
      const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      
      const attemptCount = await this.attemptModel.countDocuments({
        quizId: new Types.ObjectId(quizId),
        studentId: new Types.ObjectId(studentId),
        createdAt: { $gte: twentyFourHoursAgo }, // Only count attempts in last 24 hours
      });

      console.log(`[checkPaymentRequired] Attempt count in last 24 hours: ${attemptCount}`);

      // First attempt is always free (in 24-hour window)
      if (attemptCount === 0) {
        console.log(`[checkPaymentRequired] First attempt in 24 hours - free`);
        return {
          requiresPayment: false,
          attemptCount: 0,
          hasValidPayment: true,
        };
      }

      // After first attempt, payment is required
      // Payment day: 5 attempts (1 free + 4 paid)
      // After 5 attempts in 24 hours, wait 24 hours
      
      // Check if student has made a payment for this quiz
      let validPayment = await this.paymentModel.findOne({
        quizId: new Types.ObjectId(quizId),
        studentId: new Types.ObjectId(studentId),
        status: PaymentStatus.COMPLETED,
      }).sort({ createdAt: -1 }); // Get most recent payment

      console.log(`[checkPaymentRequired] Valid payment found:`, validPayment ? `Yes (${validPayment._id})` : 'No');

      // If payment exists, check attempts in 24 hours from payment date
      if (validPayment) {
        // createdAt is added by Mongoose timestamps, access via type assertion
        const paymentDoc = validPayment as any;
        const paymentDate = new Date(paymentDoc.createdAt || paymentDoc._id.getTimestamp() || new Date());
        const payment24HoursLater = new Date(paymentDate.getTime() + 24 * 60 * 60 * 1000);
        
        // Count attempts after payment (within 24 hours of payment)
        const attemptsAfterPayment = await this.attemptModel.countDocuments({
          quizId: new Types.ObjectId(quizId),
          studentId: new Types.ObjectId(studentId),
          createdAt: { 
            $gte: paymentDate, // After payment
            $lte: payment24HoursLater, // Within 24 hours of payment
          },
        });

        console.log(`[checkPaymentRequired] Attempts after payment: ${attemptsAfterPayment}`);

        // Payment allows 5 attempts total (1 free + 4 paid) in 24 hours from payment
        if (attemptsAfterPayment < 5 && now <= payment24HoursLater) {
          console.log(`[checkPaymentRequired] Payment valid - ${5 - attemptsAfterPayment} attempts remaining`);
          return {
            requiresPayment: false,
            attemptCount: attemptsAfterPayment,
            hasValidPayment: true,
            paymentDate: paymentDate.toISOString(),
            resetTime: payment24HoursLater.toISOString(),
          };
        } else if (attemptsAfterPayment >= 5 && now <= payment24HoursLater) {
          // 5 attempts used, but payment was made - payment is still valid
          return {
            requiresPayment: true,
            attemptCount: attemptsAfterPayment,
            hasValidPayment: true, // Payment was made, so it's valid
            paymentDate: paymentDate.toISOString(),
            resetTime: payment24HoursLater.toISOString(),
          };
        } else if (now > payment24HoursLater) {
          // 24 hours passed since payment - check if first attempt in new 24-hour window
          const attemptsInNewWindow = await this.attemptModel.countDocuments({
            quizId: new Types.ObjectId(quizId),
            studentId: new Types.ObjectId(studentId),
            createdAt: { $gte: payment24HoursLater }, // After payment window
          });
          
          if (attemptsInNewWindow === 0) {
            // First attempt in new window is free
            return {
              requiresPayment: false,
              attemptCount: 0,
              hasValidPayment: true,
            };
          }
          // After first attempt in new window, need new payment
          return {
            requiresPayment: true,
            attemptCount: attemptsInNewWindow,
            hasValidPayment: false,
          };
        }
      }

      // Payment required for attempts after first free one
      if (attemptCount > 0) {
        // Check if there was ever a payment made (even if outside 24-hour window)
        const anyPayment = await this.paymentModel.findOne({
          quizId: new Types.ObjectId(quizId),
          studentId: new Types.ObjectId(studentId),
          status: PaymentStatus.COMPLETED,
        }).sort({ createdAt: -1 });
        
        const hasPaymentMade = !!anyPayment;
        
        // If 5 attempts reached, calculate reset time (24 hours from first attempt in window)
        if (attemptCount >= 5) {
          // Find the first attempt in the last 24 hours
          const firstAttempt = await this.attemptModel.findOne({
            quizId: new Types.ObjectId(quizId),
            studentId: new Types.ObjectId(studentId),
            createdAt: { $gte: twentyFourHoursAgo },
          }).sort({ createdAt: 1 });
          
          if (firstAttempt) {
            const firstAttemptDate = new Date((firstAttempt as any).createdAt || firstAttempt._id.getTimestamp() || new Date());
            const resetTime = new Date(firstAttemptDate.getTime() + 24 * 60 * 60 * 1000);
            
            console.log(`[checkPaymentRequired] 5 attempts reached. Reset time: ${resetTime.toISOString()}, Payment made: ${hasPaymentMade}`);
            return {
              requiresPayment: true,
              attemptCount,
              hasValidPayment: hasPaymentMade, // Show payment success if payment was ever made
              resetTime: resetTime.toISOString(),
            };
          }
        }
        
        console.log(`[checkPaymentRequired] Payment required for attempt ${attemptCount + 1}, Payment made: ${hasPaymentMade}`);
        return {
          requiresPayment: true,
          attemptCount,
          hasValidPayment: hasPaymentMade, // Show payment success if payment was ever made
        };
      }

      // First attempt is free
      return {
        requiresPayment: false,
        attemptCount: 0,
        hasValidPayment: true,
      };
    } catch (error: any) {
      console.error('[checkPaymentRequired] Error:', error);
      console.error('[checkPaymentRequired] Error stack:', error.stack);
      // Return safe default - assume payment required if error
      try {
        const attemptCount = await this.attemptModel.countDocuments({
          quizId: new Types.ObjectId(quizId),
          studentId: new Types.ObjectId(studentId),
        });
        
        return {
          requiresPayment: attemptCount > 0,
          attemptCount: attemptCount || 0,
          hasValidPayment: false,
        };
      } catch (fallbackError: any) {
        console.error('[checkPaymentRequired] Fallback error:', fallbackError);
        // Last resort - return default
        return {
          requiresPayment: true,
          attemptCount: 0,
          hasValidPayment: false,
        };
      }
    }
  }

  // Create Stripe checkout session
  async createCheckoutSession(quizId: string, studentId: string): Promise<{
    sessionId: string;
    url: string;
  }> {
    try {
      console.log(`[createCheckoutSession] Starting for quizId: ${quizId}, studentId: ${studentId}`);
      
      const stripeSecretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
      if (!stripeSecretKey || stripeSecretKey === '') {
        console.error('[createCheckoutSession] STRIPE_SECRET_KEY not configured');
        throw new BadRequestException('Stripe is not configured. Please contact administrator.');
      }

      console.log(`[createCheckoutSession] Stripe key found: ${stripeSecretKey.substring(0, 10)}...`);

      const quiz = await this.quizModel.findById(quizId);
      if (!quiz) {
        console.error(`[createCheckoutSession] Quiz not found: ${quizId}`);
        throw new NotFoundException('Quiz not found');
      }

      console.log(`[createCheckoutSession] Quiz found: ${quiz.title}`);

      // Get student information
      const student = await this.userModel.findById(studentId).select('name email').lean();
      const studentName = student?.name || 'Student';
      const studentEmail = student?.email || '';

      console.log(`[createCheckoutSession] Student: ${studentName} (${studentEmail})`);

      // Check if payment is required
      const paymentCheck = await this.checkPaymentRequired(quizId, studentId);
      console.log(`[createCheckoutSession] Payment check result:`, paymentCheck);
      
      if (!paymentCheck.requiresPayment) {
        throw new BadRequestException('Payment not required for this attempt');
      }

    // Check if there's already a pending payment
    const existingPayment = await this.paymentModel.findOne({
      quizId: new Types.ObjectId(quizId),
      studentId: new Types.ObjectId(studentId),
      status: PaymentStatus.PENDING,
    });

    if (existingPayment) {
      // Return existing session
      const session = await this.stripe.checkout.sessions.retrieve(existingPayment.stripeSessionId);
      return {
        sessionId: existingPayment.stripeSessionId,
        url: session.url || '',
      };
    }

    // Amount: $5.00 (500 cents) or ₹100 (10000 paise) - adjust as needed
    const amount = this.configService.get<number>('QUIZ_ATTEMPT_PRICE_CENTS') || 500; // Default $5
    const currency = this.configService.get<string>('STRIPE_CURRENCY') || 'usd';

      console.log(`[createCheckoutSession] Creating Stripe session...`);
      
      // Create Stripe checkout session with student and quiz information
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        customer_email: studentEmail, // Pre-fill student email
        line_items: [
          {
            price_data: {
              currency: currency.toLowerCase(),
              product_data: {
                name: `${quiz.title} - Quiz Attempt`,
                description: `Student: ${studentName}\nQuiz: ${quiz.title}\nAttempt #${paymentCheck.attemptCount + 1}\n\nAdditional attempt payment (First attempt was free)`,
                images: [], // Can add quiz logo if available
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: this.getFrontendUrl() + '/student/quizzes?payment=success&session_id={CHECKOUT_SESSION_ID}',
        cancel_url: this.getFrontendUrl() + '/student/quizzes?payment=cancelled',
        metadata: {
          quizId,
          quizTitle: quiz.title,
          studentId,
          studentName: studentName,
          studentEmail: studentEmail,
          attemptNumber: (paymentCheck.attemptCount + 1).toString(),
        },
        payment_intent_data: {
          description: `Quiz Attempt Payment - ${quiz.title} - ${studentName}`,
          metadata: {
            quizId,
            quizTitle: quiz.title,
            studentId,
            studentName: studentName,
          },
        },
      });

      console.log(`[createCheckoutSession] Stripe session created: ${session.id}`);

      // Create payment record
      // Note: payment_intent might be null for checkout sessions, it's created after payment
      const payment = await this.paymentModel.create({
        quizId: new Types.ObjectId(quizId),
        studentId: new Types.ObjectId(studentId),
        stripeSessionId: session.id,
        stripePaymentIntentId: (session.payment_intent as string) || undefined,
        amount,
        currency: currency.toLowerCase(),
        status: PaymentStatus.PENDING,
      });

      console.log(`[createCheckoutSession] Payment record created: ${payment._id}`);

      return {
        sessionId: session.id,
        url: session.url || '',
      };
    } catch (error: any) {
      console.error('[createCheckoutSession] Error:', error);
      console.error('[createCheckoutSession] Error stack:', error.stack);
      throw error;
    }
  }

  // Verify payment from webhook or manual check
  async verifyPayment(sessionId: string): Promise<void> {
    try {
      console.log(`[verifyPayment] Verifying payment for session: ${sessionId}`);
      const session = await this.stripe.checkout.sessions.retrieve(sessionId);

      console.log(`[verifyPayment] Session payment status: ${session.payment_status}`);
      console.log(`[verifyPayment] Session metadata:`, session.metadata);

      if (session.payment_status === 'paid') {
        const payment = await this.paymentModel.findOne({
          stripeSessionId: sessionId,
        });

        if (payment) {
          if (payment.status === PaymentStatus.PENDING) {
            payment.status = PaymentStatus.COMPLETED;
            payment.paidAt = new Date();
            payment.stripePaymentIntentId = (session.payment_intent as string) || payment.stripePaymentIntentId;
            await payment.save();
            console.log(`[verifyPayment] Payment status updated to COMPLETED: ${payment._id}`);
            console.log(`[verifyPayment] Payment details:`, {
              quizId: payment.quizId.toString(),
              studentId: payment.studentId.toString(),
              status: payment.status,
            });
          } else {
            console.log(`[verifyPayment] Payment already ${payment.status}: ${payment._id}`);
          }
        } else {
          console.error(`[verifyPayment] Payment record not found for session: ${sessionId}`);
        }
      } else {
        console.log(`[verifyPayment] Payment not paid yet. Status: ${session.payment_status}`);
      }
    } catch (error: any) {
      console.error(`[verifyPayment] Error:`, error);
      throw error;
    }
  }

  // Check payment status by session ID (for frontend to verify after redirect)
  async checkPaymentStatus(sessionId: string, studentId: string): Promise<{
    isPaid: boolean;
    paymentId?: string;
    quizId?: string;
  }> {
    try {
      console.log(`[checkPaymentStatus] Checking payment status for session: ${sessionId}, student: ${studentId}`);
      
      // First check database
      let payment = await this.paymentModel.findOne({
        stripeSessionId: sessionId,
        studentId: new Types.ObjectId(studentId),
      });

      console.log(`[checkPaymentStatus] Payment found in DB:`, payment ? {
        id: payment._id.toString(),
        status: payment.status,
        quizId: payment.quizId.toString(),
      } : 'No');

      // If payment is pending or not found, verify with Stripe
      if (!payment || payment.status === PaymentStatus.PENDING) {
        console.log(`[checkPaymentStatus] Verifying with Stripe...`);
        await this.verifyPayment(sessionId);
        
        // Re-fetch after verification
        payment = await this.paymentModel.findOne({
          stripeSessionId: sessionId,
          studentId: new Types.ObjectId(studentId),
        });
      }

      if (payment && payment.status === PaymentStatus.COMPLETED) {
        console.log(`[checkPaymentStatus] Payment is COMPLETED`);
        return {
          isPaid: true,
          paymentId: payment._id.toString(),
          quizId: payment.quizId.toString(),
        };
      }

      console.log(`[checkPaymentStatus] Payment not completed yet. Status: ${payment?.status || 'not found'}`);
      return {
        isPaid: false,
      };
    } catch (error: any) {
      console.error(`[checkPaymentStatus] Error:`, error);
      return {
        isPaid: false,
      };
    }
  }

  // Handle Stripe webhook
  async handleWebhook(event: Stripe.Event): Promise<void> {
    console.log(`[handleWebhook] Received event: ${event.type}`);
    
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object as Stripe.Checkout.Session;
        console.log(`[handleWebhook] checkout.session.completed for session: ${session.id}`);
        console.log(`[handleWebhook] Session payment status: ${session.payment_status}`);
        await this.verifyPayment(session.id);
        break;
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`[handleWebhook] payment_intent.succeeded for: ${paymentIntent.id}`);
        // Update payment status if needed
        const payment = await this.paymentModel.findOne({
          stripePaymentIntentId: paymentIntent.id,
        });
        if (payment) {
          if (payment.status === PaymentStatus.PENDING) {
            payment.status = PaymentStatus.COMPLETED;
            payment.paidAt = new Date();
            await payment.save();
            console.log(`[handleWebhook] Payment updated to COMPLETED: ${payment._id}`);
          } else {
            console.log(`[handleWebhook] Payment already ${payment.status}: ${payment._id}`);
          }
        } else {
          console.log(`[handleWebhook] Payment not found for payment_intent: ${paymentIntent.id}`);
        }
        break;
      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object as Stripe.PaymentIntent;
        console.log(`[handleWebhook] payment_intent.payment_failed for: ${failedPayment.id}`);
        const failedPaymentRecord = await this.paymentModel.findOne({
          stripePaymentIntentId: failedPayment.id,
        });
        if (failedPaymentRecord) {
          failedPaymentRecord.status = PaymentStatus.FAILED;
          failedPaymentRecord.failureReason = failedPayment.last_payment_error?.message || 'Payment failed';
          await failedPaymentRecord.save();
          console.log(`[handleWebhook] Payment marked as FAILED: ${failedPaymentRecord._id}`);
        }
        break;
      default:
        console.log(`[handleWebhook] Unhandled event type: ${event.type}`);
    }
  }

  // Link payment to attempt after quiz starts
  async linkPaymentToAttempt(paymentId: string, attemptId: string): Promise<void> {
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new BadRequestException('Payment not completed');
    }

    payment.attemptId = new Types.ObjectId(attemptId);
    await payment.save();
  }

  // Get payment by session ID
  async getPaymentBySessionId(sessionId: string): Promise<PaymentDocument | null> {
    return this.paymentModel.findOne({ stripeSessionId: sessionId });
  }

  // Get frontend URL based on environment
  private getFrontendUrl(): string {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    if (frontendUrl) {
      return frontendUrl;
    }
    
    // Auto-detect production environment
    const nodeEnv = this.configService.get<string>('NODE_ENV');
    if (nodeEnv === 'production') {
      return 'http://quiz.datastackwizard.live';
    }
    
    // Default to localhost for development
    return 'http://localhost:3001';
  }
}

