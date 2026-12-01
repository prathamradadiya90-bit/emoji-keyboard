import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HealthService } from '../services/health.service.js';

export class HealthController {
  static check = asyncHandler(async (req, res) => {
    const health = HealthService.getHealthStatus();
    return ApiResponse.success(res, health, 'Service is healthy');
  });
}

export default HealthController;
