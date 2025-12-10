import { Injectable, Logger } from '@nestjs/common';

export interface ClassData {
  class_id: number;
  luminosity?: number;
}

export interface RequestData {
  request_id: number;
  user_id?: number;
  callback_url?: string;
  classes: ClassData[];
}

export interface ClassResult {
  class_id: number;
  mass: number;
  message?: string;
}

export interface WebhookPayload {
  request_id: number;
  status: string;
  calculated: boolean;
  results?: ClassResult[];
  error?: string;
}

@Injectable()
export class CalculatorService {
  private readonly logger = new Logger(CalculatorService.name);
  private readonly WEBHOOK_SECRET = 'SECRET_KEY_123';

  async calculateMassForRequest(data: RequestData): Promise<void> {
    this.logger.log(`Starting calculation for request ${data.request_id}`);

    try {
      const delay = 5000 + Math.random() * 5000;
      await new Promise((resolve) => setTimeout(resolve, delay));

      const results: ClassResult[] = [];

      const promises = data.classes.map((classData) =>
        this.calculateSingleClass(data.request_id, classData),
      );

      const classResults = await Promise.all(promises);
      results.push(...classResults);

      this.logger.log(`All classes calculated for request ${data.request_id}`);

      if (data.callback_url) {
        await this.sendWebhook(data.callback_url, {
          request_id: data.request_id,
          status: 'completed',
          calculated: true,
          results: results,
        });
      }
    } catch (error) {
      this.logger.error(
        `Calculation failed for request ${data.request_id}:`,
        error,
      );

      if (data.callback_url) {
        await this.sendWebhook(data.callback_url, {
          request_id: data.request_id,
          status: 'failed',
          calculated: false,
          error: error.message || 'Calculation failed',
        });
      }
    }
  }

  private async calculateSingleClass(
    requestId: number,
    classData: ClassData,
  ): Promise<ClassResult> {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const mass = this.calculateStarMass(classData.luminosity);

    return {
      class_id: classData.class_id,
      mass: parseFloat(mass.toFixed(2)),
    };
  }

  private calculateStarMass(luminosity?: number): number {
    if (!luminosity) return 0;
    return Math.pow(luminosity, 0.25);
  }

  private async sendWebhook(
    callbackUrl: string,
    payload: WebhookPayload,
  ): Promise<void> {
    try {
      this.logger.debug(`Sending webhook to: ${callbackUrl}`);

      const response = await fetch(callbackUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': this.WEBHOOK_SECRET,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Webhook failed: ${response.status} - ${errorText}`);
      }

      this.logger.debug(
        `Webhook sent successfully for request ${payload.request_id}`,
      );
    } catch (error) {
      this.logger.error('Failed to send webhook:', error.message);
      throw error;
    }
  }
}
