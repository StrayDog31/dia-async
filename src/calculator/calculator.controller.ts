import {
  Controller,
  Post,
  Body,
  BadRequestException,
  HttpCode,
  Logger,
} from '@nestjs/common';
import { CalculatorService } from './calculator.service';

@Controller('calculator')
export class CalculatorController {
  private readonly logger = new Logger(CalculatorController.name);

  constructor(private readonly calculatorService: CalculatorService) {}

  @Post('star-mass')
  @HttpCode(200)
  async calculateStarMass(@Body() body: any) {
    this.logger.log(
      `Received calculation request ID: ${body.request_id} with ${body.classes?.length || 0} classes`,
    );

    if (!body.request_id || !body.classes) {
      throw new BadRequestException('Invalid payload');
    }

    this.calculatorService
      .calculateMassForRequest(body)
      .then(() => {
        this.logger.log(`Webhook sent for request ${body.request_id}`);
      })
      .catch((error) => {
        this.logger.error(
          `Failed to process request ${body.request_id}: ${error.message}`,
        );
      });

    return {
      status: 'ok',
      message: 'Calculation started',
      request_id: body.request_id,
    };
  }
}
