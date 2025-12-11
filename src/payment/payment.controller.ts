import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  RawBodyRequest,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../database/schemas/user.schema';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@ApiTags('Payment')
@Controller('payment')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly configService: ConfigService,
  ) {}

  @Post('create-checkout-session')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create Stripe checkout session for quiz attempt' })
  @ApiResponse({ status: 200, description: 'Checkout session created' })
  async createCheckoutSession(
    @Body() body: { quizId: string },
    @CurrentUser() user: any,
  ) {
    try {
      console.log(`[PaymentController] createCheckoutSession called for quizId: ${body.quizId}, studentId: ${user.sub}`);
      const result = await this.paymentService.createCheckoutSession(body.quizId, user.sub);
      console.log(`[PaymentController] Checkout session created:`, result);
      return result;
    } catch (error: any) {
      console.error(`[PaymentController] Error creating checkout session:`, error);
      console.error(`[PaymentController] Error stack:`, error.stack);
      throw error;
    }
  }

  @Get('check-payment/:quizId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Check if payment is required for quiz attempt' })
  @ApiResponse({ status: 200, description: 'Payment status' })
  async checkPayment(
    @Param('quizId') quizId: string,
    @CurrentUser() user: any,
  ) {
    try {
      console.log(`[PaymentController] checkPayment called for quizId: ${quizId}, studentId: ${user.sub}`);
      const result = await this.paymentService.checkPaymentRequired(quizId, user.sub);
      console.log(`[PaymentController] Payment check result:`, result);
      return result;
    } catch (error: any) {
      console.error(`[PaymentController] Error checking payment:`, error);
      throw error;
    }
  }

  @Get('verify-payment/:sessionId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Verify payment status by session ID' })
  @ApiResponse({ status: 200, description: 'Payment verification result' })
  async verifyPaymentStatus(
    @Param('sessionId') sessionId: string,
    @CurrentUser() user: any,
  ) {
    try {
      console.log(`[PaymentController] verifyPaymentStatus called for sessionId: ${sessionId}, studentId: ${user.sub}`);
      const result = await this.paymentService.checkPaymentStatus(sessionId, user.sub);
      console.log(`[PaymentController] Payment verification result:`, result);
      return result;
    } catch (error: any) {
      console.error(`[PaymentController] Error verifying payment:`, error);
      throw error;
    }
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  async handleWebhook(@Req() req: RawBodyRequest<Request>) {
    const stripe = new Stripe(this.configService.get<string>('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2025-11-17.clover',
    });

    const sig = req.headers['stripe-signature'] as string;
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');

    if (!webhookSecret) {
      console.error('STRIPE_WEBHOOK_SECRET not configured');
      return { received: false, error: 'Webhook secret not configured' };
    }

    let event: Stripe.Event;

    try {
      const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body));
      event = stripe.webhooks.constructEvent(
        rawBody,
        sig,
        webhookSecret,
      );
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return { received: false, error: `Webhook Error: ${err.message}` };
    }

    await this.paymentService.handleWebhook(event);

    return { received: true };
  }
}

