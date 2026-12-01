import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { SyncService } from '../../services/sync.service.js';

export class PublicSyncController {
  /**
   * GET /public/sync/status?timestamp=<ISO_TIMESTAMP>
   * Lightweight check to see if any admin changes occurred since `timestamp`
   */
  static status = asyncHandler(async (req, res) => {
    const { timestamp } = req.query;
    const result = await SyncService.getStatus(timestamp);
    return ApiResponse.success(res, result, 'Sync status fetched successfully');
  });

  /**
   * GET /public/sync?timestamp=<ISO_TIMESTAMP>
   * Returns only created/updated/deleted records since `timestamp` (or full dataset if omitted)
   */
  static sync = asyncHandler(async (req, res) => {
    const { timestamp } = req.query;
    const result = await SyncService.getDelta(timestamp);
    return ApiResponse.success(
      res,
      result,
      result.hasChanges ? 'Sync updates fetched successfully' : 'No changes since last sync'
    );
  });
}

export default PublicSyncController;
