export class HealthService {
  /**
   * Get application health status and metrics
   */
  static getHealthStatus() {
    return {
      status: 'UP',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      memoryUsage: {
        rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB`,
        heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`,
      },
      nodeVersion: process.version,
    };
  }
}

export default HealthService;
