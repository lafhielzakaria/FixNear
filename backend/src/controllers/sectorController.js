import { sectorService } from '../services/sectorService.js';

export async function getSectors(req, res) {
  const activeOnly = req.query.active === 'true';
  const sectors = await sectorService.getSectors(activeOnly);
  res.json({ success: true, sectors });
}
